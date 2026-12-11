import { Group, Line, Rect, Text } from 'react-konva';
import type { RoadType, ZoneConfig } from '../../../backend/types';
import type { RoadSceneLayout } from './roadScene';
import type { LuxEnvironment, RoadThemePalette } from './roadTheme';

interface RoadGeometryLayerProps {
  roadType: RoadType;
  zones: ZoneConfig[];
  scene: RoadSceneLayout;
  palette: RoadThemePalette;
  luxEnv: LuxEnvironment;
}

function DirectionArrow({
  x,
  y,
  rotation,
  color,
}: {
  x: number;
  y: number;
  rotation: number;
  color: string;
}) {
  return (
    <Group x={x} y={y} rotation={rotation} listening={false} opacity={0.38}>
      <Line
        points={[-14, 0, 10, 0]}
        stroke={color}
        strokeWidth={2.5}
        lineCap="round"
      />
      <Line
        points={[3, -6, 12, 0, 3, 6]}
        stroke={color}
        strokeWidth={2.5}
        lineCap="round"
        lineJoin="round"
      />
    </Group>
  );
}

function ZebraCrosswalk({
  x,
  y,
  vertical,
  color,
}: {
  x: number;
  y: number;
  vertical: boolean;
  color: string;
}) {
  const stripes = [0, 1, 2, 3, 4, 5, 6];
  return (
    <Group x={x} y={y} listening={false} opacity={0.72}>
      {stripes.map((i) =>
        vertical ? (
          <Rect
            key={i}
            x={-72 + i * 22}
            y={-12}
            width={12}
            height={24}
            cornerRadius={2}
            fill={color}
          />
        ) : (
          <Rect
            key={i}
            x={-12}
            y={-72 + i * 22}
            width={24}
            height={12}
            cornerRadius={2}
            fill={color}
          />
        ),
      )}
    </Group>
  );
}

function RoadGeometryLayer({
  roadType,
  zones,
  scene,
  palette,
  luxEnv,
}: RoadGeometryLayerProps) {
  const { width, height } = scene.size;

  if (roadType === 'single-lane') {
    const roadTop = 132;
    const roadH = 86;
    const roadCenterY = roadTop + roadH / 2;

    return (
      <Group listening={false}>
        {/* Ambient verge ground */}
        <Rect width={width} height={height} fill={luxEnv.background} />

        {/* Paved sidewalks / shoulders */}
        <Rect x={0} y={88} width={width} height={44} fill={luxEnv.verge} />
        <Rect x={0} y={roadTop + roadH} width={width} height={44} fill={luxEnv.verge} />

        {/* Curb borders */}
        <Rect x={0} y={roadTop - 6} width={width} height={6} fill={palette.curb} />
        <Rect x={0} y={roadTop + roadH} width={width} height={6} fill={palette.curb} />

        {/* Main asphalt */}
        <Rect x={0} y={roadTop} width={width} height={roadH} fill={palette.asphalt} />
        <Rect
          x={0}
          y={roadTop + 10}
          width={width}
          height={roadH - 20}
          fill={palette.asphaltInner}
          opacity={0.45}
        />

        {/* Edge lines */}
        <Line
          points={[0, roadTop + 8, width, roadTop + 8]}
          stroke={palette.marking}
          strokeWidth={2}
          opacity={0.7}
        />
        <Line
          points={[0, roadTop + roadH - 8, width, roadTop + roadH - 8]}
          stroke={palette.marking}
          strokeWidth={2}
          opacity={0.7}
        />

        {/* Subtle lane centerline */}
        <Line
          points={[0, roadCenterY, width, roadCenterY]}
          stroke={palette.marking}
          strokeWidth={1.5}
          dash={[16, 20]}
          opacity={0.32}
        />

        {/* Zone boundaries & pavement direction arrows */}
        {zones.map((zone, index) => {
          const point = scene.positions[zone.id];
          if (!point) return null;

          const prevPoint =
            index > 0 ? scene.positions[zones[index - 1].id] : null;
          const dividerX = prevPoint ? (prevPoint.x + point.x) / 2 : null;

          return (
            <Group key={`geo-${zone.id}`}>
              {dividerX !== null && (
                <Line
                  points={[dividerX, roadTop + 4, dividerX, roadTop + roadH - 4]}
                  stroke={palette.marking}
                  strokeWidth={1}
                  dash={[4, 6]}
                  opacity={0.25}
                />
              )}
              <DirectionArrow
                x={point.x + 34}
                y={roadCenterY}
                rotation={0}
                color={palette.marking}
              />
              <Text
                x={point.labelX - 24}
                y={point.labelY - 6}
                width={48}
                text={zone.id}
                align="center"
                fontSize={11}
                fontStyle="bold"
                fill={palette.textSecondary}
                opacity={0.85}
              />
            </Group>
          );
        })}

        {/* Flow hint */}
        <Text
          x={18}
          y={roadTop + 13}
          text="1-WAY  →"
          fontSize={10}
          fontStyle="bold"
          fill={palette.marking}
          opacity={0.55}
        />
      </Group>
    );
  }

  if (roadType === 'double-lane') {
    const roadTop = 112;
    const roadH = 176;
    const centerY = roadTop + roadH / 2; // 200

    return (
      <Group listening={false}>
        <Rect width={width} height={height} fill={luxEnv.background} />

        {/* Outer paved sidewalks */}
        <Rect x={0} y={66} width={width} height={46} fill={luxEnv.verge} />
        <Rect x={0} y={roadTop + roadH} width={width} height={46} fill={luxEnv.verge} />

        {/* Curbs */}
        <Rect x={0} y={roadTop - 6} width={width} height={6} fill={palette.curb} />
        <Rect x={0} y={roadTop + roadH} width={width} height={6} fill={palette.curb} />

        {/* Asphalt */}
        <Rect x={0} y={roadTop} width={width} height={roadH} fill={palette.asphalt} />
        <Rect
          x={0}
          y={roadTop + 8}
          width={width}
          height={74}
          fill={palette.asphaltInner}
          opacity={0.42}
        />
        <Rect
          x={0}
          y={centerY + 6}
          width={width}
          height={74}
          fill={palette.asphaltInner}
          opacity={0.42}
        />

        {/* White outer lane edge lines */}
        <Line
          points={[0, roadTop + 7, width, roadTop + 7]}
          stroke={palette.marking}
          strokeWidth={2}
          opacity={0.72}
        />
        <Line
          points={[0, roadTop + roadH - 7, width, roadTop + roadH - 7]}
          stroke={palette.marking}
          strokeWidth={2}
          opacity={0.72}
        />

        {/* Double yellow median lines */}
        <Line
          points={[0, centerY - 3, width, centerY - 3]}
          stroke={palette.markingCenter}
          strokeWidth={2.2}
          opacity={0.85}
        />
        <Line
          points={[0, centerY + 3, width, centerY + 3]}
          stroke={palette.markingCenter}
          strokeWidth={2.2}
          opacity={0.85}
        />

        {/* Zone markers, dividers, and arrows */}
        {zones.map((zone) => {
          const point = scene.positions[zone.id];
          if (!point) return null;
          const isLaneA = zone.lane === 'A';
          const index = Number(zone.id.slice(1));

          return (
            <Group key={`geo-${zone.id}`}>
              {index > 1 && isLaneA && (
                <Line
                  points={[
                    point.x - scene.zoneSpacing / 2,
                    roadTop + 4,
                    point.x - scene.zoneSpacing / 2,
                    roadTop + roadH - 4,
                  ]}
                  stroke={palette.marking}
                  strokeWidth={1}
                  dash={[4, 6]}
                  opacity={0.22}
                />
              )}

              <DirectionArrow
                x={point.x + (isLaneA ? 34 : -34)}
                y={point.y}
                rotation={point.rotation}
                color={palette.marking}
              />

              <Text
                x={point.labelX - 24}
                y={point.labelY - 6}
                width={48}
                text={zone.id}
                align="center"
                fontSize={10.5}
                fontStyle="bold"
                fill={palette.textSecondary}
                opacity={0.85}
              />
            </Group>
          );
        })}

        {/* Lane direction captions */}
        <Text
          x={18}
          y={roadTop + 14}
          text="LANE A  →"
          fontSize={10}
          fontStyle="bold"
          fill={palette.marking}
          opacity={0.62}
        />
        <Text
          x={18}
          y={roadTop + roadH - 24}
          text="←  LANE B"
          fontSize={10}
          fontStyle="bold"
          fill={palette.marking}
          opacity={0.62}
        />
      </Group>
    );
  }

  // Symmetrical 4-Way Intersection (760 x 760, centered at 380)
  const c = 380;
  const roadHalf = 88;
  const sidewalkW = 36;

  return (
    <Group listening={false}>
      <Rect width={width} height={height} fill={luxEnv.background} />

      {/* Four corner sidewalk quadrants */}
      <Rect x={0} y={0} width={c - roadHalf} height={c - roadHalf} fill={luxEnv.verge} />
      <Rect
        x={c + roadHalf}
        y={0}
        width={width - (c + roadHalf)}
        height={c - roadHalf}
        fill={luxEnv.verge}
      />
      <Rect
        x={0}
        y={c + roadHalf}
        width={c - roadHalf}
        height={height - (c + roadHalf)}
        fill={luxEnv.verge}
      />
      <Rect
        x={c + roadHalf}
        y={c + roadHalf}
        width={width - (c + roadHalf)}
        height={height - (c + roadHalf)}
        fill={luxEnv.verge}
      />

      {/* Sidewalk apron bands along road edges */}
      <Rect
        x={c - roadHalf - sidewalkW}
        y={0}
        width={roadHalf * 2 + sidewalkW * 2}
        height={height}
        fill={palette.shoulder}
        opacity={0.35}
      />
      <Rect
        x={0}
        y={c - roadHalf - sidewalkW}
        width={width}
        height={roadHalf * 2 + sidewalkW * 2}
        fill={palette.shoulder}
        opacity={0.35}
      />

      {/* Curb borders */}
      <Rect
        x={c - roadHalf - 6}
        y={0}
        width={roadHalf * 2 + 12}
        height={height}
        fill={palette.curb}
      />
      <Rect
        x={0}
        y={c - roadHalf - 6}
        width={width}
        height={roadHalf * 2 + 12}
        fill={palette.curb}
      />

      {/* Crossroad Asphalt */}
      <Rect
        x={c - roadHalf}
        y={0}
        width={roadHalf * 2}
        height={height}
        fill={palette.asphalt}
      />
      <Rect
        x={0}
        y={c - roadHalf}
        width={width}
        height={roadHalf * 2}
        fill={palette.asphalt}
      />

      {/* Junction box inner tone */}
      <Rect
        x={c - roadHalf}
        y={c - roadHalf}
        width={roadHalf * 2}
        height={roadHalf * 2}
        fill={palette.asphaltInner}
        opacity={0.6}
      />

      {/* Double yellow centerlines on all 4 arms */}
      {/* North arm */}
      <Line points={[c - 3, 0, c - 3, c - roadHalf - 36]} stroke={palette.markingCenter} strokeWidth={2} opacity={0.82} />
      <Line points={[c + 3, 0, c + 3, c - roadHalf - 36]} stroke={palette.markingCenter} strokeWidth={2} opacity={0.82} />
      {/* South arm */}
      <Line points={[c - 3, c + roadHalf + 36, c - 3, height]} stroke={palette.markingCenter} strokeWidth={2} opacity={0.82} />
      <Line points={[c + 3, c + roadHalf + 36, c + 3, height]} stroke={palette.markingCenter} strokeWidth={2} opacity={0.82} />
      {/* West arm */}
      <Line points={[0, c - 3, c - roadHalf - 36, c - 3]} stroke={palette.markingCenter} strokeWidth={2} opacity={0.82} />
      <Line points={[0, c + 3, c - roadHalf - 36, c + 3]} stroke={palette.markingCenter} strokeWidth={2} opacity={0.82} />
      {/* East arm */}
      <Line points={[c + roadHalf + 36, c - 3, width, c - 3]} stroke={palette.markingCenter} strokeWidth={2} opacity={0.82} />
      <Line points={[c + roadHalf + 36, c + 3, width, c + 3]} stroke={palette.markingCenter} strokeWidth={2} opacity={0.82} />

      {/* Zebra crosswalks on all 4 sides */}
      <ZebraCrosswalk x={c} y={c - roadHalf - 16} vertical color={palette.crosswalk} />
      <ZebraCrosswalk x={c} y={c + roadHalf + 16} vertical color={palette.crosswalk} />
      <ZebraCrosswalk x={c - roadHalf - 16} y={c} vertical={false} color={palette.crosswalk} />
      <ZebraCrosswalk x={c + roadHalf + 16} y={c} vertical={false} color={palette.crosswalk} />

      {/* Stop bars on approach lanes */}
      <Line points={[c - roadHalf + 8, c - roadHalf - 34, c - 6, c - roadHalf - 34]} stroke={palette.marking} strokeWidth={3.5} opacity={0.8} />
      <Line points={[c + 6, c + roadHalf + 34, c + roadHalf - 8, c + roadHalf + 34]} stroke={palette.marking} strokeWidth={3.5} opacity={0.8} />
      <Line points={[c - roadHalf - 34, c + 6, c - roadHalf - 34, c + roadHalf - 8]} stroke={palette.marking} strokeWidth={3.5} opacity={0.8} />
      <Line points={[c + roadHalf + 34, c - roadHalf + 8, c + roadHalf + 34, c - 6]} stroke={palette.marking} strokeWidth={3.5} opacity={0.8} />

      {/* Subtle junction guide box */}
      <Rect
        x={c - 44}
        y={c - 44}
        width={88}
        height={88}
        cornerRadius={12}
        stroke={palette.marking}
        strokeWidth={1}
        dash={[6, 6]}
        opacity={0.28}
      />

      {/* Approach/Exit directional arrows & zone labels */}
      {zones.map((zone) => {
        const pt = scene.positions[zone.id];
        if (!pt || zone.id === 'CENTER') return null;

        const arrowOffset = 52;
        const rad = (pt.rotation * Math.PI) / 180;
        const ax = pt.x + Math.cos(rad) * arrowOffset;
        const ay = pt.y + Math.sin(rad) * arrowOffset;

        return (
          <Group key={`geo-int-${zone.id}`}>
            <DirectionArrow x={ax} y={ay} rotation={pt.rotation} color={palette.marking} />
            <Text
              x={pt.labelX - 30}
              y={pt.labelY - 6}
              width={60}
              text={zone.id}
              align="center"
              fontSize={10}
              fontStyle="bold"
              fill={palette.textSecondary}
              opacity={0.85}
            />
          </Group>
        );
      })}

      {/* Center junction label */}
      <Text
        x={c - 40}
        y={c - 5}
        width={80}
        text="CENTER"
        align="center"
        fontSize={10}
        fontStyle="bold"
        fill={palette.marking}
        opacity={0.45}
      />
    </Group>
  );
}

export default RoadGeometryLayer;
