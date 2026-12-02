import { createSimulator, type StreetlightSimulator } from './simulator';
import type {
  ScenarioAction,
  ScenarioDefinition,
  ScenarioExpectation,
  ScenarioRunResult,
  ScenarioStepResult,
} from './types';

export const DEFENSE_SCENARIOS: readonly ScenarioDefinition[] = [
  {
    id: 'daytime-override',
    title: 'Daytime Override',
    description:
      'Proves HIGH ambient light blocks vehicle illumination and overrides active Object-Detected mode back to Daytime.',
    roadConfig: { type: 'single-lane', lightCount: 4 },
    steps: [
      {
        label: 'Set Sunny (500 lux → HIGH)',
        action: { type: 'setWeatherPreset', preset: 'sunny' },
        expected: { mainState: 'Daytime', mainOutput: 'lights_off', brightZones: [] },
      },
      {
        label: 'Spawn vehicle at Z1 during Daytime',
        action: { type: 'spawnVehicle', zoneId: 'Z1', alias: 'car1' },
        expected: { mainState: 'Daytime', mainOutput: 'lights_off', brightZones: [] },
      },
      {
        label: 'Switch to Rainy (25 lux → MED) while car is at Z1',
        action: { type: 'setWeatherPreset', preset: 'rainy' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['Z1', 'Z2'],
        },
      },
      {
        label: 'Override with 200 lux (HIGH) while in Object-Detected',
        action: { type: 'setLux', value: 200 },
        expected: { mainState: 'Daytime', mainOutput: 'lights_off', brightZones: [] },
      },
    ],
  },
  {
    id: 'dim-to-baseline-on-clear',
    title: 'Dim → Object-Detected → Baseline on Clear',
    description:
      'Demonstrates formal rule #4: clearing all zones from Object-Detected transitions directly to Baseline-Mode even when entered from Dim-Mode.',
    roadConfig: { type: 'single-lane', lightCount: 3 },
    steps: [
      {
        label: 'Set Cloudy (55 lux → MED)',
        action: { type: 'setWeatherPreset', preset: 'cloudy' },
        expected: { mainState: 'Dim-Mode', mainOutput: 'lights_dim', brightZones: [] },
      },
      {
        label: 'Vehicle enters Z1 (triggers SIG_DETECT)',
        action: { type: 'spawnVehicle', zoneId: 'Z1', alias: 'car1' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['Z1', 'Z2'],
        },
      },
      {
        label: 'Vehicle clears Z1 (SIG_CLEAR → Baseline-Mode)',
        action: { type: 'removeVehicle', alias: 'car1' },
        expected: {
          mainState: 'Baseline-Mode',
          mainOutput: 'lights_normal',
          brightZones: [],
        },
      },
    ],
  },
  {
    id: 'single-lane-advance-wave',
    title: 'Single-Lane Advance Wave',
    description:
      'Tracks a vehicle across 4 zones under moonlit conditions, lighting the occupied zone plus 1 zone ahead at each step.',
    roadConfig: { type: 'single-lane', lightCount: 4 },
    steps: [
      {
        label: 'Set Moonlit (5 lux → LOW)',
        action: { type: 'setWeatherPreset', preset: 'moonlit' },
        expected: {
          mainState: 'Baseline-Mode',
          mainOutput: 'lights_normal',
          brightZones: [],
        },
      },
      {
        label: 'Spawn vehicle at Z1',
        action: { type: 'spawnVehicle', zoneId: 'Z1', alias: 'car1' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['Z1', 'Z2'],
        },
      },
      {
        label: 'Step Z1 → Z2',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['Z2', 'Z3'],
        },
      },
      {
        label: 'Step Z2 → Z3',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['Z3', 'Z4'],
        },
      },
      {
        label: 'Step Z3 → Z4 (last zone)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['Z4'],
        },
      },
      {
        label: 'Vehicle exits road (SIG_CLEAR)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          mainState: 'Baseline-Mode',
          mainOutput: 'lights_normal',
          brightZones: [],
        },
      },
    ],
  },
  {
    id: 'double-lane-opposite-flow',
    title: 'Double-Lane Opposite Flow',
    description:
      'Runs two oncoming vehicles on Lane A (A1→A3) and Lane B (B3→B1) with independent per-zone IR machines.',
    roadConfig: { type: 'double-lane', lightsPerLane: 3 },
    steps: [
      {
        label: 'Set Cloudy (55 lux → MED)',
        action: { type: 'setWeatherPreset', preset: 'cloudy' },
        expected: { mainState: 'Dim-Mode', mainOutput: 'lights_dim', brightZones: [] },
      },
      {
        label: 'Spawn eastbound car at A1',
        action: { type: 'spawnVehicle', zoneId: 'A1', alias: 'east' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['A1', 'A2'],
        },
      },
      {
        label: 'Spawn westbound car at B3',
        action: { type: 'spawnVehicle', zoneId: 'B3', alias: 'west' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['A1', 'A2', 'B2', 'B3'],
        },
      },
      {
        label: 'Step all vehicles (A2 & B2)',
        action: { type: 'stepAllVehicles' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['A2', 'A3', 'B1', 'B2'],
        },
      },
      {
        label: 'Step all vehicles (A3 & B1)',
        action: { type: 'stepAllVehicles' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['A3', 'B1'],
        },
      },
      {
        label: 'Both vehicles exit road',
        action: { type: 'stepAllVehicles' },
        expected: {
          mainState: 'Baseline-Mode',
          mainOutput: 'lights_normal',
          brightZones: [],
        },
      },
    ],
  },
  {
    id: 'intersection-diverting-paths',
    title: '4-Way Intersection Diverting Paths',
    description:
      'Illuminates CENTER and all four possible exits (N/S/E/W) while a vehicle is inside the junction before diverting east.',
    roadConfig: { type: 'intersection' },
    steps: [
      {
        label: 'Set Foggy (35 lux → MED)',
        action: { type: 'setWeatherPreset', preset: 'foggy' },
        expected: { mainState: 'Dim-Mode', mainOutput: 'lights_dim', brightZones: [] },
      },
      {
        label: 'Vehicle enters North Approach (N_IN)',
        action: { type: 'spawnVehicle', zoneId: 'N_IN', alias: 'car1' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['N_IN', 'CENTER'],
        },
      },
      {
        label: 'Enter CENTER (lights all 4 diverting exits)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['CENTER', 'N_OUT', 'S_OUT', 'E_OUT', 'W_OUT'],
        },
      },
      {
        label: 'Divert to East Exit (E_OUT)',
        action: { type: 'stepVehicle', alias: 'car1', nextZoneId: 'E_OUT' },
        expected: {
          mainState: 'Object-Detected',
          mainOutput: 'advance_illumination',
          brightZones: ['E_OUT'],
        },
      },
      {
        label: 'Exit intersection (SIG_CLEAR)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          mainState: 'Baseline-Mode',
          mainOutput: 'lights_normal',
          brightZones: [],
        },
      },
    ],
  },
];

function applyAction(
  sim: StreetlightSimulator,
  action: ScenarioAction,
  aliases: Map<string, string>,
): void {
  switch (action.type) {
    case 'setLux':
      sim.setLux(action.value);
      return;
    case 'setWeatherPreset':
      sim.setWeatherPreset(action.preset);
      return;
    case 'spawnVehicle': {
      const vehicle = sim.spawnVehicle(action.zoneId);
      if (action.alias) aliases.set(action.alias, vehicle.id);
      return;
    }
    case 'stepVehicle': {
      const id = aliases.get(action.alias);
      if (!id) throw new Error(`Unknown vehicle alias: ${action.alias}`);
      const updated = sim.stepVehicle(id, action.nextZoneId);
      if (!updated) aliases.delete(action.alias);
      return;
    }
    case 'stepAllVehicles':
      sim.stepAllVehicles();
      return;
    case 'removeVehicle': {
      const id = aliases.get(action.alias);
      if (!id) throw new Error(`Unknown vehicle alias: ${action.alias}`);
      sim.removeVehicle(id);
      aliases.delete(action.alias);
      return;
    }
  }
}

function compareExpectation(
  expected: ScenarioExpectation,
  actual: ScenarioExpectation,
): string[] {
  const mismatches: string[] = [];

  if (actual.mainState !== expected.mainState) {
    mismatches.push(`mainState: expected ${expected.mainState}, got ${actual.mainState}`);
  }
  if (actual.mainOutput !== expected.mainOutput) {
    mismatches.push(`mainOutput: expected ${expected.mainOutput}, got ${actual.mainOutput}`);
  }

  const expZones = [...expected.brightZones].sort().join(',');
  const actZones = [...actual.brightZones].sort().join(',');
  if (actZones !== expZones) {
    mismatches.push(`brightZones: expected [${expZones}], got [${actZones}]`);
  }

  return mismatches;
}

export interface ScenarioRunner {
  readonly scenario: ScenarioDefinition;
  nextStep: () => ScenarioStepResult | null;
  runRemaining: () => ScenarioRunResult;
  reset: () => void;
  isDone: () => boolean;
  getProgress: () => { current: number; total: number; results: ScenarioStepResult[] };
  getSimulator: () => StreetlightSimulator;
}

// pwedeng ipasa ung live simulator ng ui para makita step-by-step sa defense
export function createScenarioRunner(
  scenario: ScenarioDefinition,
  externalSim?: StreetlightSimulator,
): ScenarioRunner {
  const sim = externalSim ?? createSimulator(scenario.roadConfig);
  const aliases = new Map<string, string>();
  let index = 0;
  let results: ScenarioStepResult[] = [];

  function reset(): void {
    sim.setRoadConfig(scenario.roadConfig);
    aliases.clear();
    index = 0;
    results = [];
  }

  if (externalSim) {
    reset();
  }

  function nextStep(): ScenarioStepResult | null {
    if (index >= scenario.steps.length) return null;

    const stepDef = scenario.steps[index];
    applyAction(sim, stepDef.action, aliases);

    const snap = sim.getSnapshot();
    const actual: ScenarioExpectation = {
      mainState: snap.mainState,
      mainOutput: snap.mainOutput,
      brightZones: snap.zoneLights
        .filter((z) => z.level === 'bright')
        .map((z) => z.zoneId),
    };

    const mismatches = compareExpectation(stepDef.expected, actual);
    const stepResult: ScenarioStepResult = {
      step: index + 1,
      label: stepDef.label,
      passed: mismatches.length === 0,
      expected: {
        ...stepDef.expected,
        brightZones: [...stepDef.expected.brightZones],
      },
      actual,
      mismatches,
    };

    results.push(stepResult);
    index++;
    return stepResult;
  }

  return {
    scenario,
    nextStep,
    runRemaining(): ScenarioRunResult {
      while (index < scenario.steps.length) {
        nextStep();
      }
      return {
        scenarioId: scenario.id,
        title: scenario.title,
        passed: results.every((r) => r.passed),
        steps: [...results],
      };
    },
    reset,
    isDone: () => index >= scenario.steps.length,
    getProgress: () => ({
      current: index,
      total: scenario.steps.length,
      results: [...results],
    }),
    getSimulator: () => sim,
  };
}

export function runScenario(scenario: ScenarioDefinition): ScenarioRunResult {
  return createScenarioRunner(scenario).runRemaining();
}

export function runAllScenarios(): ScenarioRunResult[] {
  return DEFENSE_SCENARIOS.map((scenario) => runScenario(scenario));
}
