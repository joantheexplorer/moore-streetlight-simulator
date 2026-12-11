import type { RoadType, ZoneConfig } from '../../../backend/types';

export interface ZonePoint {
  x: number;
  y: number;
  lampX: number;
  lampY: number;
  labelX: number;
  labelY: number;
  rotation: number;
  armAngle: number;
}

export interface SceneSize {
  width: number;
  height: number;
}

export interface RoadSceneLayout {
  size: SceneSize;
  positions: Record<string, ZonePoint>;
  zoneSpacing: number;
  roadY: number;
  roadHeight: number;
}

export function buildRoadSceneLayout(
  roadType: RoadType,
  zones: ZoneConfig[],
): RoadSceneLayout {
  const positions: Record<string, ZonePoint> = {};

  if (roadType === 'single-lane') {
    const count = Math.max(1, zones.length);
    const spacing = 148;
    const marginX = 95;
    const width = Math.max(760, marginX * 2 + Math.max(0, count - 1) * spacing);
    const height = 320;
    const roadCenterY = 175;
    const effectiveSpacing =
      count > 1 ? (width - marginX * 2) / (count - 1) : 0;

    zones.forEach((zone, index) => {
      const x = count === 1 ? width / 2 : marginX + index * effectiveSpacing;
      positions[zone.id] = {
        x,
        y: roadCenterY,
        lampX: x,
        lampY: 106,
        labelX: x,
        labelY: 244,
        rotation: 0,
        armAngle: 90, // points down toward road
      };
    });

    return {
      size: { width, height },
      positions,
      zoneSpacing: effectiveSpacing || spacing,
      roadY: 132,
      roadHeight: 86,
    };
  }

  if (roadType === 'double-lane') {
    const laneAZones = zones.filter((zone) => zone.lane === 'A');
    const count = Math.max(1, laneAZones.length);
    const spacing = 148;
    const marginX = 95;
    const width = Math.max(760, marginX * 2 + Math.max(0, count - 1) * spacing);
    const height = 400;
    const effectiveSpacing =
      count > 1 ? (width - marginX * 2) / (count - 1) : 0;

    zones.forEach((zone) => {
      const numericIndex = Math.max(0, Number(zone.id.slice(1)) - 1);
      const isLaneA = zone.lane === 'A';
      const x =
        count === 1 ? width / 2 : marginX + numericIndex * effectiveSpacing;

      positions[zone.id] = {
        x,
        y: isLaneA ? 156 : 244,
        lampX: x,
        lampY: isLaneA ? 86 : 314,
        labelX: x,
        labelY: isLaneA ? 56 : 344,
        rotation: isLaneA ? 0 : 180,
        armAngle: isLaneA ? 90 : 270,
      };
    });

    return {
      size: { width, height },
      positions,
      zoneSpacing: effectiveSpacing || spacing,
      roadY: 112,
      roadHeight: 176,
    };
  }

  // Symmetrical 4-Way Intersection (760 x 760, centered at 380, 380)
  const size: SceneSize = { width: 760, height: 760 };
  const c = 380;

  const intersectionPoints: Record<string, ZonePoint> = {
    N_IN: {
      x: c - 44,
      y: 120,
      lampX: c - 116,
      lampY: 120,
      labelX: c - 154,
      labelY: 120,
      rotation: 90,
      armAngle: 0,
    },
    N_OUT: {
      x: c + 44,
      y: 120,
      lampX: c + 116,
      lampY: 120,
      labelX: c + 154,
      labelY: 120,
      rotation: 270,
      armAngle: 180,
    },
    S_IN: {
      x: c + 44,
      y: 640,
      lampX: c + 116,
      lampY: 640,
      labelX: c + 154,
      labelY: 640,
      rotation: 270,
      armAngle: 180,
    },
    S_OUT: {
      x: c - 44,
      y: 640,
      lampX: c - 116,
      lampY: 640,
      labelX: c - 154,
      labelY: 640,
      rotation: 90,
      armAngle: 0,
    },
    W_IN: {
      x: 120,
      y: c + 44,
      lampX: 120,
      lampY: c + 116,
      labelX: 120,
      labelY: c + 148,
      rotation: 0,
      armAngle: 270,
    },
    W_OUT: {
      x: 120,
      y: c - 44,
      lampX: 120,
      lampY: c - 116,
      labelX: 120,
      labelY: c - 148,
      rotation: 180,
      armAngle: 90,
    },
    E_IN: {
      x: 640,
      y: c - 44,
      lampX: 640,
      lampY: c - 116,
      labelX: 640,
      labelY: c - 148,
      rotation: 180,
      armAngle: 90,
    },
    E_OUT: {
      x: 640,
      y: c + 44,
      lampX: 640,
      lampY: c + 116,
      labelX: 640,
      labelY: c + 148,
      rotation: 0,
      armAngle: 270,
    },
    CENTER: {
      x: c,
      y: c,
      lampX: c + 114,
      lampY: c + 114,
      labelX: c,
      labelY: c,
      rotation: 0,
      armAngle: 225,
    },
  };

  zones.forEach((zone) => {
    positions[zone.id] = intersectionPoints[zone.id] ?? intersectionPoints.CENTER;
  });

  return {
    size,
    positions,
    zoneSpacing: 140,
    roadY: c - 90,
    roadHeight: 180,
  };
}
