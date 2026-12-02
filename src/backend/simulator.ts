import {
  buildIRGraph,
  buildIRTable,
  buildLuxGraph,
  buildLuxTable,
  buildMainGraph,
  buildMainTable,
  buildRoadGraph,
} from './graphs';
import { createIRMachine, type IRMachine } from './irMachine';
import { classifyLux, getPresetLux } from './luxClassifier';
import { createLuxMachine, type LuxMachine } from './luxMachine';
import { createMainMachine, type MainMachine } from './mainMachine';
import { buildRoad, getEntryZones } from './roadBuilder';
import type {
  AnyInput,
  AnyOutput,
  AnyState,
  IROutput,
  LuxInput,
  MachineKind,
  RoadConfig,
  SimulationGraphs,
  SimulationSnapshot,
  SimulationTransitionTables,
  TransitionLogEntry,
  TransitionResult,
  Vehicle,
  WeatherPreset,
  ZoneConfig,
  ZoneLightLevel,
  ZoneLightStatus,
} from './types';

export interface StreetlightSimulator {
  setRoadConfig: (config: RoadConfig) => void;
  reset: () => void;
  setLux: (lux: number) => void;
  setWeatherPreset: (preset: WeatherPreset) => void;
  spawnVehicle: (zoneId?: string) => Vehicle;
  stepVehicle: (vehicleId: string, nextZoneId?: string) => Vehicle | null;
  stepAllVehicles: () => void;
  removeVehicle: (vehicleId: string) => void;
  getSnapshot: () => SimulationSnapshot;
  getGraphs: () => SimulationGraphs;
  getTransitionTables: () => SimulationTransitionTables;
  getLogs: () => TransitionLogEntry[];
}

export function createSimulator(initialConfig: RoadConfig): StreetlightSimulator {
  let roadConfig: RoadConfig = { ...initialConfig };
  let zones: ZoneConfig[] = [];
  let zoneMap = new Map<string, ZoneConfig>();

  let luxMachine: LuxMachine = createLuxMachine();
  let irMachines: Record<string, IRMachine> = {};
  let mainMachine: MainMachine = createMainMachine();

  let luxValue: number | null = null;
  let luxCategory: LuxInput | null = null;
  let weatherPreset: WeatherPreset | null = null;

  let vehicles: Vehicle[] = [];
  let logs: TransitionLogEntry[] = [];
  let nextLogId = 1;
  let nextVehicleId = 1;

  // reset lahat pag nagbago road config para di mag-mutate ung ir machines mid-run
  function init(config: RoadConfig): void {
    roadConfig = { ...config };
    zones = buildRoad(config);
    zoneMap = new Map(zones.map((z) => [z.id, z]));

    luxMachine = createLuxMachine();
    irMachines = {};
    for (const zone of zones) {
      irMachines[zone.id] = createIRMachine(zone.id);
    }
    mainMachine = createMainMachine();

    luxValue = null;
    luxCategory = null;
    weatherPreset = null;

    vehicles = [];
    logs = [];
    nextLogId = 1;
    nextVehicleId = 1;
  }

  function recordLog(
    machine: MachineKind,
    res: TransitionResult<AnyState, AnyInput, AnyOutput>,
    zoneId?: string,
  ): void {
    logs.push({
      id: nextLogId++,
      timestamp: Date.now(),
      machine,
      ...(zoneId !== undefined ? { zoneId } : {}),
      fromState: res.fromState,
      input: res.input,
      toState: res.toState,
      output: res.output,
    });
  }

  function getAggregatedIR(): IROutput {
    for (const zone of zones) {
      if (irMachines[zone.id].getOutput() === 'SIG_DETECT') {
        return 'SIG_DETECT';
      }
    }
    return 'SIG_CLEAR';
  }

  function hasVehicleInZone(zoneId: string): boolean {
    return vehicles.some((v) => v.zoneId === zoneId);
  }

  function syncMainWithIR(): void {
    const signal = getAggregatedIR();
    const res = mainMachine.step(signal);
    recordLog('main', res);
  }

  function applyLux(lux: number, preset: WeatherPreset | null): void {
    const category = classifyLux(lux);
    luxValue = lux;
    luxCategory = category;
    weatherPreset = preset;

    const luxRes = luxMachine.step(category);
    recordLog('lux', luxRes);

    if (luxRes.output !== 'WAIT') {
      const mainRes = mainMachine.step(luxRes.output);
      recordLog('main', mainRes);

      // pag may nakatambay nang sasakyan habang lumipat pa-dim/baseline, i-trigger agad ung active ir
      if (
        getAggregatedIR() === 'SIG_DETECT' &&
        (mainRes.toState === 'Dim-Mode' || mainRes.toState === 'Baseline-Mode')
      ) {
        syncMainWithIR();
      }
    }
  }

  function computeZoneLights(): ZoneLightStatus[] {
    const mainOutput = mainMachine.getOutput();
    const advanceZones = new Set<string>();

    if (mainOutput === 'advance_illumination') {
      for (const zone of zones) {
        if (irMachines[zone.id].getOutput() === 'SIG_DETECT') {
          advanceZones.add(zone.id);
          for (const nextId of zone.nextZones) {
            advanceZones.add(nextId);
          }
        }
      }
    }

    const ambientFallback: ZoneLightLevel =
      luxMachine.getOutput() === 'MED' ? 'dim' : 'normal';

    return zones.map((zone) => {
      const ir = irMachines[zone.id];
      const occupied = ir.getOutput() === 'SIG_DETECT';
      const isAdvanceIlluminated = advanceZones.has(zone.id);

      let level: ZoneLightLevel = 'off';
      if (mainOutput === 'lights_dim') {
        level = 'dim';
      } else if (mainOutput === 'lights_normal') {
        level = 'normal';
      } else if (mainOutput === 'advance_illumination') {
        level = isAdvanceIlluminated ? 'bright' : ambientFallback;
      }

      return {
        zoneId: zone.id,
        label: zone.label,
        occupied,
        isAdvanceIlluminated,
        level,
        irState: ir.getState(),
        irOutput: ir.getOutput(),
      };
    });
  }

  init(initialConfig);

  return {
    setRoadConfig(config: RoadConfig) {
      init(config);
    },

    reset() {
      init(roadConfig);
    },

    setLux(lux: number) {
      applyLux(lux, null);
    },

    setWeatherPreset(preset: WeatherPreset) {
      applyLux(getPresetLux(preset), preset);
    },

    spawnVehicle(zoneId?: string): Vehicle {
      const targetId = zoneId ?? getEntryZones(zones)[0]?.id;
      if (!targetId || !zoneMap.has(targetId)) {
        throw new Error(`Invalid zoneId for spawnVehicle: ${targetId}`);
      }

      const vehicle: Vehicle = { id: `V${nextVehicleId++}`, zoneId: targetId };
      vehicles.push(vehicle);

      const irRes = irMachines[targetId].step('DETECT');
      recordLog('ir', irRes, targetId);
      syncMainWithIR();

      return { ...vehicle };
    },

    stepVehicle(vehicleId: string, nextZoneId?: string): Vehicle | null {
      const idx = vehicles.findIndex((v) => v.id === vehicleId);
      if (idx === -1) {
        throw new Error(`Vehicle not found: ${vehicleId}`);
      }

      const vehicle = vehicles[idx];
      const fromZoneId = vehicle.zoneId;
      const fromZone = zoneMap.get(fromZoneId)!;

      let targetZoneId: string | undefined;
      if (nextZoneId !== undefined) {
        if (!fromZone.nextZones.includes(nextZoneId)) {
          throw new Error(
            `Zone ${nextZoneId} is not reachable from ${fromZoneId} (allowed: ${fromZone.nextZones.join(', ') || 'none'})`,
          );
        }
        targetZoneId = nextZoneId;
      } else {
        targetZoneId = fromZone.nextZones[0];
      }

      if (targetZoneId) {
        vehicle.zoneId = targetZoneId;
      } else {
        vehicles.splice(idx, 1);
      }

      if (!hasVehicleInZone(fromZoneId)) {
        const clearRes = irMachines[fromZoneId].step('CLEAR');
        recordLog('ir', clearRes, fromZoneId);
      }

      if (targetZoneId) {
        const detectRes = irMachines[targetZoneId].step('DETECT');
        recordLog('ir', detectRes, targetZoneId);
      }

      syncMainWithIR();
      return targetZoneId ? { ...vehicle } : null;
    },

    stepAllVehicles(): void {
      if (vehicles.length === 0) return;

      const leftZones = new Set<string>();
      const enteredZones = new Set<string>();
      const remaining: Vehicle[] = [];

      for (const vehicle of vehicles) {
        const fromZone = zoneMap.get(vehicle.zoneId)!;

        // wag muna pumili ng exit kusa pag nasa branching zone (tulad ng center)
        if (fromZone.nextZones.length > 1) {
          remaining.push(vehicle);
          continue;
        }

        const targetZoneId = fromZone.nextZones[0];
        leftZones.add(vehicle.zoneId);

        if (targetZoneId) {
          vehicle.zoneId = targetZoneId;
          enteredZones.add(targetZoneId);
          remaining.push(vehicle);
        }
      }

      if (leftZones.size === 0 && enteredZones.size === 0) {
        return;
      }

      vehicles = remaining;

      for (const zoneId of leftZones) {
        if (!hasVehicleInZone(zoneId)) {
          const res = irMachines[zoneId].step('CLEAR');
          recordLog('ir', res, zoneId);
        }
      }

      for (const zoneId of enteredZones) {
        const res = irMachines[zoneId].step('DETECT');
        recordLog('ir', res, zoneId);
      }

      syncMainWithIR();
    },

    removeVehicle(vehicleId: string): void {
      const idx = vehicles.findIndex((v) => v.id === vehicleId);
      if (idx === -1) {
        throw new Error(`Vehicle not found: ${vehicleId}`);
      }

      const [removed] = vehicles.splice(idx, 1);
      if (!hasVehicleInZone(removed.zoneId)) {
        const res = irMachines[removed.zoneId].step('CLEAR');
        recordLog('ir', res, removed.zoneId);
      }
      syncMainWithIR();
    },

    getSnapshot(): SimulationSnapshot {
      return {
        roadConfig: { ...roadConfig },
        zones: zones.map((z) => ({ ...z, nextZones: [...z.nextZones] })),
        luxValue,
        luxCategory,
        weatherPreset,
        luxState: luxMachine.getState(),
        luxOutput: luxMachine.getOutput(),
        mainState: mainMachine.getState(),
        mainOutput: mainMachine.getOutput(),
        aggregatedIR: getAggregatedIR(),
        vehicles: vehicles.map((v) => ({ ...v })),
        zoneLights: computeZoneLights(),
        logs: logs.map((entry) => ({ ...entry })),
      };
    },

    getGraphs(): SimulationGraphs {
      const zoneLights = computeZoneLights();
      const ir: SimulationGraphs['ir'] = {};

      for (const zone of zones) {
        const machine = irMachines[zone.id];
        ir[zone.id] = buildIRGraph(
          zone.id,
          machine.getState(),
          machine.getLastTransition(),
        );
      }

      return {
        lux: buildLuxGraph(luxMachine.getState(), luxMachine.getLastTransition()),
        ir,
        main: buildMainGraph(
          mainMachine.getState(),
          mainMachine.getLastTransition(),
        ),
        road: buildRoadGraph(roadConfig.type, zones, zoneLights),
      };
    },

    getTransitionTables(): SimulationTransitionTables {
      const ir: SimulationTransitionTables['ir'] = {};

      for (const zone of zones) {
        const machine = irMachines[zone.id];
        ir[zone.id] = buildIRTable(
          zone.id,
          machine.getState(),
          machine.getLastTransition(),
        );
      }

      return {
        lux: buildLuxTable(luxMachine.getState(), luxMachine.getLastTransition()),
        ir,
        main: buildMainTable(
          mainMachine.getState(),
          mainMachine.getLastTransition(),
        ),
      };
    },

    getLogs(): TransitionLogEntry[] {
      return logs.map((entry) => ({ ...entry }));
    },
  };
}
