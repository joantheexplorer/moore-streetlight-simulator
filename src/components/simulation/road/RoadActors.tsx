import { useEffect, useRef } from 'react';
import Konva from 'konva';
import { Circle, Group, Line, Rect, Text } from 'react-konva';

import type { ZoneLightLevel } from '../../../backend/types';
import type { ZonePoint } from './roadScene';
import type { LightGlowStyle, RoadThemePalette } from './roadTheme';

export interface HoverPayload {
  title: string;
  subtitle?: string;
  x: number;
  y: number;
}

export function StreetlightGlow({
  x,
  y,
  level,
  lightStyles,
}: {
  x: number;
  y: number;
  level: ZoneLightLevel;
  lightStyles: Record<ZoneLightLevel, LightGlowStyle>;
}) {
  const style = lightStyles[level];
  if (style.intensity <= 0) return null;
  const alpha = style.intensity;

  return (
    <Group x={x} y={y} listening={false}>
      <Circle
        radius={style.radius}
        scaleX={style.spillX}
        scaleY={style.spillY}
        fillRadialGradientStartPoint={{ x: 0, y: 0 }}
        fillRadialGradientStartRadius={0}
        fillRadialGradientEndPoint={{ x: 0, y: 0 }}
        fillRadialGradientEndRadius={style.radius}
        fillRadialGradientColorStops={[
          0, `rgba(255, 224, 120, ${alpha * 0.72})`,
          0.3, `rgba(248, 208, 72, ${alpha * 0.45})`,
          0.65, `rgba(229, 185, 40, ${alpha * 0.18})`,
          1, 'rgba(181, 139, 25, 0)',
        ]}
      />
      <Circle
        radius={style.radius * 0.52}
        scaleX={1.15}
        scaleY={0.86}
        fillRadialGradientStartPoint={{ x: 0, y: 0 }}
        fillRadialGradientStartRadius={0}
        fillRadialGradientEndPoint={{ x: 0, y: 0 }}
        fillRadialGradientEndRadius={style.radius * 0.52}
        fillRadialGradientColorStops={[
          0, `rgba(255, 250, 225, ${alpha * 0.85})`,
          0.4, `rgba(248, 208, 72, ${alpha * 0.38})`,
          1, 'rgba(248, 208, 72, 0)',
        ]}
      />
    </Group>
  );
}

export function StreetlightFixture({
  x,
  y,
  armAngle,
  level,
  zoneId,
  palette,
  lightStyles,
  onHover,
}: {
  x: number;
  y: number;
  armAngle: number;
  level: ZoneLightLevel;
  zoneId: string;
  palette: RoadThemePalette;
  lightStyles: Record<ZoneLightLevel, LightGlowStyle>;
  onHover: (payload: HoverPayload | null) => void;
}) {
  const style = lightStyles[level];
  const isOn = level !== 'off';
  const rad = (armAngle * Math.PI) / 180;
  const armLen = 18;
  const headX = Math.cos(rad) * armLen;
  const headY = Math.sin(rad) * armLen;

  const hoverInfo: HoverPayload = {
    title: `Lamp ${zoneId}`,
    subtitle: `Output: ${level.toUpperCase()}`,
    x,
    y: y - 8,
  };

  return (
    <Group
      x={x}
      y={y}
      onMouseEnter={() => onHover(hoverInfo)}
      onMouseLeave={() => onHover(null)}
      onTap={() => onHover(hoverInfo)}
    >
      {/* Generous invisible hit circle */}
      <Circle radius={18} fill="transparent" />

      {/* Pole pedestal */}
      <Circle
        radius={5.2}
        fill={palette.lampHousing}
        stroke={palette.pole}
        strokeWidth={1.5}
      />

      {/* Cantilever arm */}
      <Line
        points={[0, 0, headX, headY]}
        stroke={palette.pole}
        strokeWidth={2.6}
        lineCap="round"
      />

      {/* Lamp head casing */}
      <Circle
        x={headX}
        y={headY}
        radius={6}
        fill={palette.lampHousing}
        stroke={palette.pole}
        strokeWidth={1.2}
      />

      {/* Emitter bulb */}
      <Circle
        x={headX}
        y={headY}
        radius={3.8}
        fill={isOn ? style.core : palette.textMuted}
        shadowColor={style.glow}
        shadowBlur={isOn ? 14 + style.intensity * 18 : 0}
        shadowOpacity={isOn ? 1 : 0}
      />
    </Group>
  );
}

export function ZoneSensorMarker({
  x,
  y,
  zoneId,
  occupied,
  level,
  palette,
  onHover,
}: {
  x: number;
  y: number;
  zoneId: string;
  occupied: boolean;
  level: ZoneLightLevel;
  palette: RoadThemePalette;
  onHover: (payload: HoverPayload | null) => void;
}) {
  const hoverInfo: HoverPayload = {
    title: `Zone ${zoneId}`,
    subtitle: `${occupied ? 'IR Active' : 'IR Clear'} · ${level.toUpperCase()}`,
    x,
    y: y - 6,
  };

  return (
    <Group
      x={x}
      y={y}
      onMouseEnter={() => onHover(hoverInfo)}
      onMouseLeave={() => onHover(null)}
      onTap={() => onHover(hoverInfo)}
    >
      <Circle radius={20} fill="transparent" />
      {/* Subtle IR sensor induction ring */}
      <Circle
        radius={occupied ? 10 : 7}
        stroke={occupied ? palette.primary : palette.marking}
        strokeWidth={occupied ? 1.8 : 1}
        opacity={occupied ? 0.85 : 0.25}
      />
      <Circle
        radius={3.2}
        fill={occupied ? palette.primary : palette.marking}
        opacity={occupied ? 0.95 : 0.45}
      />
    </Group>
  );
}

export function RoadVehicle({
  x,
  y,
  rotation,
  vehicleId,
  color,
  zoneId,
  isIntersection,
  zonePositions,
  headlightOpacity,
  palette,
  onHover,
}: {
  x: number;
  y: number;
  rotation: number;
  vehicleId: string;
  color: string;
  zoneId: string;
  isIntersection: boolean;
  zonePositions: Record<string, ZonePoint>;
  headlightOpacity: number;
  palette: RoadThemePalette;
  onHover: (payload: HoverPayload | null) => void;
}) {
  const groupRef = useRef<Konva.Group | null>(null);
  const previousZoneRef = useRef(zoneId);
  const hasPositioned = useRef(false);

  useEffect(() => {
    const node = groupRef.current;
    if (!node) return;

    if (!hasPositioned.current) {
      node.position({ x, y });
      node.rotation(rotation);
      hasPositioned.current = true;
      previousZoneRef.current = zoneId;
      return;
    }

    const fromZone = previousZoneRef.current;
    previousZoneRef.current = zoneId;
    const start = { x: node.x(), y: node.y() };
    let destination = { x, y };
    let control = {
      x: (start.x + destination.x) / 2,
      y: (start.y + destination.y) / 2,
    };

    if (isIntersection && zoneId === 'CENTER' && fromZone !== 'CENTER') {
      const approach = zonePositions[fromZone];
      const center = zonePositions.CENTER;
      if (approach && center) {
        const dx = center.x - approach.x;
        const dy = center.y - approach.y;
        const length = Math.hypot(dx, dy) || 1;
        destination = {
          x: center.x - (dx / length) * 48,
          y: center.y - (dy / length) * 48,
        };
        control = {
          x: (start.x + destination.x) / 2,
          y: (start.y + destination.y) / 2,
        };
      }
    } else if (isIntersection && fromZone === 'CENTER' && zoneId !== 'CENTER') {
      const center = zonePositions.CENTER;
      if (center) {
        control = { x: center.x, y: center.y };
      }
    }

    const isTurn = isIntersection && fromZone === 'CENTER' && zoneId !== 'CENTER';
    const duration = isTurn ? 950 : 680;
    let elapsed = 0;
    const layer = node.getLayer();
    if (!layer) {
      node.position(destination);
      node.rotation(rotation);
      return;
    }

    const animation = new Konva.Animation((frame) => {
      elapsed += frame.timeDiff;
      const t = Math.min(1, elapsed / duration);
      const eased = t * t * (3 - 2 * t);
      const inverse = 1 - eased;

      const nextX =
        inverse * inverse * start.x +
        2 * inverse * eased * control.x +
        eased * eased * destination.x;
      const nextY =
        inverse * inverse * start.y +
        2 * inverse * eased * control.y +
        eased * eased * destination.y;

      const tangentX =
        2 * inverse * (control.x - start.x) +
        2 * eased * (destination.x - control.x);
      const tangentY =
        2 * inverse * (control.y - start.y) +
        2 * eased * (destination.y - control.y);

      node.position({ x: nextX, y: nextY });
      if (Math.hypot(tangentX, tangentY) > 0.01) {
        node.rotation((Math.atan2(tangentY, tangentX) * 180) / Math.PI);
      }

      if (t >= 1) {
        node.position(destination);
        node.rotation(rotation);
        animation.stop();
      }
    }, layer);

    animation.start();
    return () => {
      animation.stop();
    };
  }, [x, y, rotation, zoneId, isIntersection, zonePositions]);

  const handleHover = () => {
    const node = groupRef.current;
    onHover({
      title: `Vehicle ${vehicleId}`,
      subtitle: `Zone ${zoneId}`,
      x: node ? node.x() : x,
      y: (node ? node.y() : y) - 10,
    });
  };

  return (
    <Group
      ref={groupRef}
      onMouseEnter={handleHover}
      onMouseLeave={() => onHover(null)}
      onTap={handleHover}
    >
      {/* Headlight beams at low / medium lux */}
      {headlightOpacity > 0.02 && (
        <Group listening={false} opacity={headlightOpacity}>
          <Line
            points={[20, -6, 68, -22, 68, 22, 20, 6]}
            closed
            fillLinearGradientStartPoint={{ x: 20, y: 0 }}
            fillLinearGradientEndPoint={{ x: 68, y: 0 }}
            fillLinearGradientColorStops={[
              0, 'rgba(255, 248, 210, 0.55)',
              0.6, 'rgba(255, 240, 175, 0.16)',
              1, 'rgba(255, 240, 175, 0)',
            ]}
          />
        </Group>
      )}

      {/* Ground shadow */}
      <Rect
        x={-20}
        y={-10}
        width={42}
        height={22}
        cornerRadius={8}
        fill="#000000"
        opacity={0.28}
        offsetY={-2}
      />

      {/* Tires */}
      <Rect x={-16} y={-11.5} width={8} height={3.5} cornerRadius={1.5} fill="#141414" />
      <Rect x={8} y={-11.5} width={8} height={3.5} cornerRadius={1.5} fill="#141414" />
      <Rect x={-16} y={8} width={8} height={3.5} cornerRadius={1.5} fill="#141414" />
      <Rect x={8} y={8} width={8} height={3.5} cornerRadius={1.5} fill="#141414" />

      {/* Chassis */}
      <Rect
        x={-21}
        y={-10}
        width={42}
        height={20}
        cornerRadius={7}
        fill={color}
        stroke="rgba(16, 16, 16, 0.65)"
        strokeWidth={1.1}
      />

      {/* Cabin roof & windshields */}
      <Rect
        x={-11}
        y={-7.5}
        width={21}
        height={15}
        cornerRadius={4.5}
        fill="#1e293b"
        opacity={0.78}
      />
      <Rect
        x={-7}
        y={-6}
        width={11}
        height={12}
        cornerRadius={3}
        fill={color}
        opacity={0.85}
      />

      {/* Headlights */}
      <Rect x={18} y={-7} width={3} height={4.2} cornerRadius={1.2} fill="#fef9c3" />
      <Rect x={18} y={2.8} width={3} height={4.2} cornerRadius={1.2} fill="#fef9c3" />

      {/* Taillights */}
      <Rect x={-21} y={-7} width={2.5} height={4.2} cornerRadius={1} fill={palette.danger} />
      <Rect x={-21} y={2.8} width={2.5} height={4.2} cornerRadius={1} fill={palette.danger} />
    </Group>
  );
}

export function RoadTooltip({
  info,
  palette,
}: {
  info: HoverPayload;
  palette: RoadThemePalette;
}) {
  const longest = Math.max(info.title.length, info.subtitle?.length ?? 0);
  const width = Math.max(82, longest * 6.4 + 20);
  const height = info.subtitle ? 36 : 24;

  return (
    <Group x={info.x - width / 2} y={info.y - height - 12} listening={false}>
      <Rect
        width={width}
        height={height}
        cornerRadius={7}
        fill={palette.surfaceElevated}
        stroke={palette.borderStrong}
        strokeWidth={1.1}
        shadowColor="#000000"
        shadowBlur={10}
        shadowOpacity={0.28}
        shadowOffsetY={3}
      />
      <Text
        text={info.title}
        width={width}
        y={info.subtitle ? 5 : 6}
        align="center"
        fontSize={11}
        fontStyle="bold"
        fill={palette.text}
      />
      {info.subtitle && (
        <Text
          text={info.subtitle}
          width={width}
          y={19}
          align="center"
          fontSize={9.5}
          fill={palette.textSecondary}
        />
      )}
    </Group>
  );
}
