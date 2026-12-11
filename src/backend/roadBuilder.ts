import type { RoadConfig, ZoneConfig } from './types';

// hanggang 3 streetlights ahead tsaka 3 streetlights behind ung abot ng advance illumination
export const ADVANCE_ILLUMINATION_DEPTH = 3;

type BaseZone = Omit<ZoneConfig, 'advanceTargets'>;

// siguraduhin n positive integer ung binigay n light count
function assertPositiveInt(value: number, name: string): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${name} must be an integer >= 1, received: ${value}`);
  }
}

// build ng single-lane road (z1 -> z2 -> ... -> zn)
function buildSingleLane(lightCount: number): BaseZone[] {
  assertPositiveInt(lightCount, 'lightCount');

  const zones: BaseZone[] = [];
  // bawat zone nakakonekta lng s susunod n streetlight hanggang dulo
  for (let i = 1; i <= lightCount; i++) {
    zones.push({
      id: `Z${i}`,
      label: `Zone ${i}`,
      nextZones: i < lightCount ? [`Z${i + 1}`] : [],
      role: 'segment',
    });
  }
  return zones;
}

// build ng double-lane road n may kasalubong n direction bawat lane
function buildDoubleLane(lightsPerLane: number): BaseZone[] {
  assertPositiveInt(lightsPerLane, 'lightsPerLane');

  const zones: BaseZone[] = [];

  // lane a: papuntang kanan (a1 -> a2 -> ... -> an)
  for (let i = 1; i <= lightsPerLane; i++) {
    zones.push({
      id: `A${i}`,
      label: `Lane A - Zone ${i}`,
      nextZones: i < lightsPerLane ? [`A${i + 1}`] : [],
      lane: 'A',
      role: 'segment',
    });
  }

  // lane b: kasalubong n direction (bn -> ... -> b2 -> b1)
  for (let i = 1; i <= lightsPerLane; i++) {
    zones.push({
      id: `B${i}`,
      label: `Lane B - Zone ${i}`,
      nextZones: i > 1 ? [`B${i - 1}`] : [],
      lane: 'B',
      role: 'segment',
    });
  }

  return zones;
}

// standard 4-way intersection: 4 approaches papasok ng center, tapos 4 exits palabas
function buildIntersection(): BaseZone[] {
  return [
    { id: 'N_IN', label: 'North Approach', nextZones: ['CENTER'], role: 'approach' },
    { id: 'S_IN', label: 'South Approach', nextZones: ['CENTER'], role: 'approach' },
    { id: 'E_IN', label: 'East Approach', nextZones: ['CENTER'], role: 'approach' },
    { id: 'W_IN', label: 'West Approach', nextZones: ['CENTER'], role: 'approach' },
    {
      id: 'CENTER',
      label: 'Center Junction',
      nextZones: ['N_OUT', 'S_OUT', 'E_OUT', 'W_OUT'],
      role: 'center',
    },
    { id: 'N_OUT', label: 'North Exit', nextZones: [], role: 'exit' },
    { id: 'S_OUT', label: 'South Exit', nextZones: [], role: 'exit' },
    { id: 'E_OUT', label: 'East Exit', nextZones: [], role: 'exit' },
    { id: 'W_OUT', label: 'West Exit', nextZones: [], role: 'exit' },
  ];
}

// bfs hanggang maxDepth s binigay n adjacency map, may visited set pra iwas cycle at duplicates
function traverseBfs(
  adjacency: Map<string, string[]>,
  startId: string,
  maxDepth: number,
): string[] {
  const results: string[] = [];
  const visited = new Set<string>([startId]);
  const queue: Array<{ id: string; depth: number }> = [{ id: startId, depth: 0 }];

  // ikot habang may node p s queue at di p lagpas s maxDepth
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.depth >= maxDepth) continue;

    // idagdag lahat ng katabing zone n di p napupuntahan
    for (const neighborId of adjacency.get(current.id) ?? []) {
      if (!visited.has(neighborId) && adjacency.has(neighborId)) {
        visited.add(neighborId);
        results.push(neighborId);
        queue.push({ id: neighborId, depth: current.depth + 1 });
      }
    }
  }

  return results;
}

// hanapin ung 3 lights ahead (nextZones) tsaka 3 lights behind (prevZones) gamit bfs
export function computeAdvanceTargets(
  zones: readonly BaseZone[],
  startId: string,
  maxDepth = ADVANCE_ILLUMINATION_DEPTH,
): string[] {
  const nextMap = new Map<string, string[]>();
  const prevMap = new Map<string, string[]>();

  // init ng forward tsaka reverse adjacency maps
  for (const zone of zones) {
    nextMap.set(zone.id, [...zone.nextZones]);
    prevMap.set(zone.id, []);
  }

  // baliktarin ung nextZones edges pra mabuo ung prevMap (papuntang likod)
  for (const zone of zones) {
    for (const nextId of zone.nextZones) {
      prevMap.get(nextId)?.push(zone.id);
    }
  }

  // hiwalay ung forward at backward bfs pra di mag-zigzag s intersection, tapos merge nang walang duplicate
  const forward = traverseBfs(nextMap, startId, maxDepth);
  const backward = traverseBfs(prevMap, startId, maxDepth);
  const targetSet = new Set<string>([...backward, ...forward]);
  targetSet.delete(startId);

  // ibalik s original order ng zones pra malinis tingnan
  return zones.filter((zone) => targetSet.has(zone.id)).map((zone) => zone.id);
}

// lagyan ng advanceTargets ung bawat zone bago ibalik s simulator
function attachAdvanceTargets(baseZones: BaseZone[]): ZoneConfig[] {
  return baseZones.map((zone) => ({
    ...zone,
    advanceTargets: computeAdvanceTargets(baseZones, zone.id),
  }));
}

// entry point pra gumawa ng road topology base s napiling config
export function buildRoad(config: RoadConfig): ZoneConfig[] {
  switch (config.type) {
    case 'single-lane':
      return attachAdvanceTargets(buildSingleLane(config.lightCount));
    case 'double-lane':
      return attachAdvanceTargets(buildDoubleLane(config.lightsPerLane));
    case 'intersection':
      return attachAdvanceTargets(buildIntersection());
  }
}

// kunin lahat ng entry zones (ung walang papasok n edge galing s ibang zone)
export function getEntryZones(zones: ZoneConfig[]): ZoneConfig[] {
  const referenced = new Set<string>();

  // markahan lahat ng zones n target ng ibang zone
  for (const zone of zones) {
    for (const nextId of zone.nextZones) {
      referenced.add(nextId);
    }
  }

  return zones.filter((zone) => !referenced.has(zone.id));
}
