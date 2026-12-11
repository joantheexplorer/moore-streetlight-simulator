import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type Konva from 'konva';
import { Layer, Rect, Stage } from 'react-konva';
import { FiMaximize2, FiMinus, FiPlus } from 'react-icons/fi';

import type { SimulationSnapshot } from '../../backend/types';
import Button from '../ui/Button';
import { buildRoadSceneLayout } from './road/roadScene';
import {
  getLuxEnvironment,
  getStreetlightStyles,
  getVehicleColor,
  useRoadThemePalette,
} from './road/roadTheme';
import RoadGeometryLayer from './road/RoadGeometryLayer';
import {
  RoadTooltip,
  RoadVehicle,
  StreetlightFixture,
  StreetlightGlow,
  ZoneSensorMarker,
  type HoverPayload,
} from './road/RoadActors';

interface RoadVisualizationProps {
  snapshot: SimulationSnapshot;
}

interface CameraState {
  scale: number;
  x: number;
  y: number;
}

const MIN_SCALE = 0.25;
const MAX_SCALE = 2.6;
const ZOOM_STEP = 1.18;

function computeFitCamera(
  viewportW: number,
  viewportH: number,
  sceneW: number,
  sceneH: number,
): CameraState {
  if (viewportW <= 0 || viewportH <= 0 || sceneW <= 0 || sceneH <= 0) {
    return { scale: 1, x: 0, y: 0 };
  }

  const padding = 24;
  const availW = Math.max(120, viewportW - padding * 2);
  const availH = Math.max(120, viewportH - padding * 2);
  const fitScale = Math.min(availW / sceneW, availH / sceneH, 1.15);
  const clampedScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, fitScale));

  return {
    scale: clampedScale,
    x: (viewportW - sceneW * clampedScale) / 2,
    y: (viewportH - sceneH * clampedScale) / 2,
  };
}

function RoadVisualization({ snapshot }: RoadVisualizationProps) {
  const palette = useRoadThemePalette();
  const roadType = snapshot.roadConfig.type;

  const luxEnv = useMemo(
    () => getLuxEnvironment(snapshot.luxValue, snapshot.luxOutput, palette),
    [snapshot.luxValue, snapshot.luxOutput, palette],
  );

  const lightStyles = useMemo(
    () => getStreetlightStyles(palette, luxEnv.glowBoost),
    [palette, luxEnv.glowBoost],
  );

  const scene = useMemo(
    () => buildRoadSceneLayout(roadType, snapshot.zones),
    [roadType, snapshot.zones],
  );

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState({ width: 640, height: 400 });
  const [cameraOverride, setCameraOverride] = useState<{
    key: string;
    state: CameraState;
  } | null>(null);
  const [hovered, setHovered] = useState<HoverPayload | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Measure the locked viewport container without ever altering its dimensions.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateSize = () => {
      const nextW = Math.floor(el.clientWidth);
      const nextH = Math.floor(el.clientHeight);
      if (nextW > 0 && nextH > 0) {
        setViewport((prev) =>
          prev.width === nextW && prev.height === nextH
            ? prev
            : { width: nextW, height: nextH },
        );
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  const fitCamera = useMemo(
    () =>
      computeFitCamera(
        viewport.width,
        viewport.height,
        scene.size.width,
        scene.size.height,
      ),
    [viewport.width, viewport.height, scene.size.width, scene.size.height],
  );

  const sceneKey = `${roadType}-${snapshot.zones.length}-${viewport.width}x${viewport.height}`;
  const camera =
    cameraOverride && cameraOverride.key === sceneKey
      ? cameraOverride.state
      : fitCamera;

  const fitToViewport = useCallback(() => {
    setCameraOverride(null);
  }, []);

  const zoomAtPoint = useCallback(
    (nextScaleRaw: number, pointerX: number, pointerY: number) => {
      setCameraOverride((prev) => {
        const base = prev && prev.key === sceneKey ? prev.state : fitCamera;
        const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, nextScaleRaw));
        if (Math.abs(nextScale - base.scale) < 0.001) return prev;

        const worldX = (pointerX - base.x) / base.scale;
        const worldY = (pointerY - base.y) / base.scale;

        return {
          key: sceneKey,
          state: {
            scale: nextScale,
            x: pointerX - worldX * nextScale,
            y: pointerY - worldY * nextScale,
          },
        };
      });
    },
    [sceneKey, fitCamera],
  );

  // Attach a non-passive wheel listener so zooming over the road never scrolls the page.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      const pointerX = event.clientX - rect.left;
      const pointerY = event.clientY - rect.top;
      const factor = event.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP;

      setCameraOverride((prev) => {
        const base = prev && prev.key === sceneKey ? prev.state : fitCamera;
        const nextScale = Math.max(
          MIN_SCALE,
          Math.min(MAX_SCALE, base.scale * factor),
        );
        if (Math.abs(nextScale - base.scale) < 0.001) return prev;

        const worldX = (pointerX - base.x) / base.scale;
        const worldY = (pointerY - base.y) / base.scale;

        return {
          key: sceneKey,
          state: {
            scale: nextScale,
            x: pointerX - worldX * nextScale,
            y: pointerY - worldY * nextScale,
          },
        };
      });
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [sceneKey, fitCamera]);

  const handleStageDragEnd = (event: Konva.KonvaEventObject<DragEvent>) => {
    const stage = event.target;
    if (stage === stage.getStage()) {
      setCameraOverride((prev) => {
        const base = prev && prev.key === sceneKey ? prev.state : fitCamera;
        return {
          key: sceneKey,
          state: {
            ...base,
            x: stage.x(),
            y: stage.y(),
          },
        };
      });
    }
    setIsDragging(false);
  };

  const lightByZone = useMemo(
    () => new Map(snapshot.zoneLights.map((light) => [light.zoneId, light])),
    [snapshot.zoneLights],
  );

  const zoomPercent = Math.round((camera.scale / Math.max(0.01, fitCamera.scale)) * 100);

  const roadTitle =
    roadType === 'single-lane'
      ? '1-Way Single Lane'
      : roadType === 'double-lane'
        ? '2-Way Double Lane'
        : '4-Way Intersection';

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      {/* COMPACT HEADER ROW */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="text-xs font-bold"
            style={{ color: 'var(--color-text)' }}
          >
            {roadTitle}
          </span>
          <span
            className="text-xs"
            style={{ color: 'var(--color-text-muted)' }}
          >
            &middot; {snapshot.zones.length} zones &middot; {snapshot.vehicles.length}{' '}
            {snapshot.vehicles.length === 1 ? 'vehicle' : 'vehicles'}
          </span>
        </div>

        <span
          className="text-[11px]"
          style={{ color: 'var(--color-text-muted)' }}
        >
          Scroll to zoom &middot; Drag to pan
        </span>
      </div>

      {/* LOCKED VIEWPORT — FILLS FIXED PANEL WITHOUT EVER GROWING OR SHRINKING */}
      <div
        ref={viewportRef}
        className={`relative min-h-0 w-full flex-1 overflow-hidden rounded-xl border transition-colors duration-500 select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{
          backgroundColor: luxEnv.background,
          borderColor: 'var(--color-border)',
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.03)',
        }}
      >
        <Stage
          width={viewport.width}
          height={viewport.height}
          x={camera.x}
          y={camera.y}
          scaleX={camera.scale}
          scaleY={camera.scale}
          draggable
          onDragStart={() => setIsDragging(true)}
          onDragEnd={handleStageDragEnd}
        >
          <Layer>
            {/* Road base, sidewalks, curbs, markings, crosswalks & zone labels */}
            <RoadGeometryLayer
              roadType={roadType}
              zones={snapshot.zones}
              scene={scene}
              palette={palette}
              luxEnv={luxEnv}
            />

            {/* Ambient low-lux night shading over the road before light pools are drawn */}
            {luxEnv.nightShadeOpacity > 0.01 && (
              <Rect
                x={-1000}
                y={-1000}
                width={scene.size.width + 2000}
                height={scene.size.height + 2000}
                fill="#060810"
                opacity={luxEnv.nightShadeOpacity}
                listening={false}
              />
            )}

            {/* Streetlight ground illumination pools */}
            {snapshot.zones.map((zone) => {
              const point = scene.positions[zone.id];
              const light = lightByZone.get(zone.id);
              if (!point || !light || light.level === 'off') return null;

              const glowX = point.lampX + (point.x - point.lampX) * 0.72;
              const glowY = point.lampY + (point.y - point.lampY) * 0.72;

              return (
                <StreetlightGlow
                  key={`glow-${zone.id}`}
                  x={glowX}
                  y={glowY}
                  level={light.level}
                  lightStyles={lightStyles}
                />
              );
            })}

            {/* Zone IR sensors & streetlamp fixtures */}
            {snapshot.zones.map((zone) => {
              const point = scene.positions[zone.id];
              if (!point) return null;
              const light = lightByZone.get(zone.id);

              return (
                <ZoneSensorMarker
                  key={`sensor-${zone.id}`}
                  x={point.x}
                  y={point.y}
                  zoneId={zone.id}
                  occupied={light?.occupied ?? false}
                  level={light?.level ?? 'off'}
                  palette={palette}
                  onHover={setHovered}
                />
              );
            })}

            {/* Vehicles positioned cleanly along lane centerlines */}
            {snapshot.vehicles.map((vehicle) => {
              const point = scene.positions[vehicle.zoneId];
              if (!point) return null;

              const vehiclesInZone = snapshot.vehicles.filter(
                (item) => item.zoneId === vehicle.zoneId,
              );
              const vehicleIndex = vehiclesInZone.findIndex(
                (item) => item.id === vehicle.id,
              );
              const spacingOffset =
                (vehicleIndex - (vehiclesInZone.length - 1) / 2) * 32;
              const rad = (point.rotation * Math.PI) / 180;
              const vx = point.x - Math.cos(rad) * spacingOffset;
              const vy = point.y - Math.sin(rad) * spacingOffset;

              return (
                <RoadVehicle
                  key={vehicle.id}
                  x={vx}
                  y={vy}
                  rotation={point.rotation}
                  vehicleId={vehicle.id}
                  color={getVehicleColor(vehicle.id)}
                  zoneId={vehicle.zoneId}
                  isIntersection={roadType === 'intersection'}
                  zonePositions={scene.positions}
                  headlightOpacity={luxEnv.headlightOpacity}
                  palette={palette}
                  onHover={setHovered}
                />
              );
            })}

            {/* Streetlight poles & lamp heads rendered above road glow */}
            {snapshot.zones.map((zone) => {
              const point = scene.positions[zone.id];
              if (!point) return null;
              const light = lightByZone.get(zone.id);

              return (
                <StreetlightFixture
                  key={`lamp-${zone.id}`}
                  x={point.lampX}
                  y={point.lampY}
                  armAngle={point.armAngle}
                  level={light?.level ?? 'off'}
                  zoneId={zone.id}
                  palette={palette}
                  lightStyles={lightStyles}
                  onHover={setHovered}
                />
              );
            })}

            {/* Interactive hover tooltip */}
            {hovered && <RoadTooltip info={hovered} palette={palette} />}
          </Layer>
        </Stage>

        {/* FLOATING TOP-LEFT LUX AMBIENCE HUD */}
        <div
          className="pointer-events-none absolute top-2.5 left-2.5 flex items-center gap-2 rounded-lg border px-2.5 py-1 text-[11px] font-medium backdrop-blur-sm"
          style={{
            backgroundColor: 'var(--road-hud-bg)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text)',
          }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor:
                snapshot.luxOutput === 'LOW'
                  ? 'var(--color-info)'
                  : snapshot.luxOutput === 'MED'
                    ? 'var(--color-warning)'
                    : snapshot.luxOutput === 'HIGH'
                      ? 'var(--color-primary)'
                      : 'var(--color-text-muted)',
            }}
          />
          <span className="tabular-nums font-semibold">
            {snapshot.luxValue !== null ? `${snapshot.luxValue} lux` : 'No lux'}
          </span>
          <span style={{ color: 'var(--color-text-secondary)' }}>
            {luxEnv.label}
          </span>
        </div>

        {/* FLOATING BOTTOM-RIGHT ZOOM CONTROLS */}
        <div
          className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-lg border p-1 backdrop-blur-sm"
          style={{
            backgroundColor: 'var(--road-hud-bg)',
            borderColor: 'var(--color-border)',
          }}
        >
          <Button
            variant="ghost"
            onClick={() =>
              zoomAtPoint(
                camera.scale / ZOOM_STEP,
                viewport.width / 2,
                viewport.height / 2,
              )
            }
            disabled={camera.scale <= MIN_SCALE + 0.01}
            aria-label="Zoom out"
            title="Zoom out"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md disabled:opacity-40"
            style={{ color: 'var(--color-text)' }}
          >
            <FiMinus size={13} aria-hidden="true" />
          </Button>

          <span
            className="min-w-11 text-center text-[11px] font-semibold tabular-nums"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {zoomPercent}%
          </span>

          <Button
            variant="ghost"
            onClick={() =>
              zoomAtPoint(
                camera.scale * ZOOM_STEP,
                viewport.width / 2,
                viewport.height / 2,
              )
            }
            disabled={camera.scale >= MAX_SCALE - 0.01}
            aria-label="Zoom in"
            title="Zoom in"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md disabled:opacity-40"
            style={{ color: 'var(--color-text)' }}
          >
            <FiPlus size={13} aria-hidden="true" />
          </Button>

          <span
            aria-hidden="true"
            className="mx-0.5 h-4 w-px"
            style={{ backgroundColor: 'var(--color-border)' }}
          />

          <Button
            variant="ghost"
            onClick={fitToViewport}
            title="Fit road to view"
            className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-semibold"
            style={{ color: 'var(--color-primary-text)' }}
          >
            <FiMaximize2 size={11} aria-hidden="true" />
            <span>Fit</span>
          </Button>
        </div>
      </div>

      {/* COMPACT LEGEND */}
      <div
        className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px]"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: 'var(--color-text-muted)' }}
            />
            Off
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full opacity-55"
              style={{ backgroundColor: 'var(--color-warning)' }}
            />
            Dim
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: 'var(--color-primary)' }}
            />
            Normal
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: 'var(--color-primary-hover)',
                boxShadow: '0 0 6px var(--shadow-gold)',
              }}
            />
            Full
          </span>
        </div>

        <span style={{ color: 'var(--color-text-muted)' }}>
          Hover any lamp, zone, or vehicle for details
        </span>
      </div>
    </div>
  );
}

export default RoadVisualization;
