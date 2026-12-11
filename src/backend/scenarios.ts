import { createSimulator, type StreetlightSimulator } from './simulator';
import type {
  MainState,
  ScenarioAction,
  ScenarioDefinition,
  ScenarioExpectation,
  ScenarioRunResult,
  ScenarioStepResult,
} from './types';

// 5 scripted scenarios n pwedeng i-demo step-by-step o run-all habang defense
export const DEFENSE_SCENARIOS: readonly ScenarioDefinition[] = [
  // scenario 1: daytime override kahit may sasakyan s kalsada
  {
    id: 'daytime-override',
    title: 'Daytime Override',
    description:
      'Proves HIGH ambient light forces all zone controllers to Daytime (off, 0) and ignores vehicle detection.',
    roadConfig: { type: 'single-lane', lightCount: 5 },
    steps: [
      {
        label: 'Set Sunny (500 lux → HIGH)',
        action: { type: 'setWeatherPreset', preset: 'sunny' },
        expected: {
          zoneStates: { Z1: 'Daytime', Z2: 'Daytime', Z5: 'Daytime' },
          fullZones: [],
          requestingZones: [],
        },
      },
      {
        label: 'Spawn vehicle at Z1 during Daytime',
        action: { type: 'spawnVehicle', zoneId: 'Z1', alias: 'car1' },
        expected: {
          zoneStates: { Z1: 'Daytime', Z2: 'Daytime', Z4: 'Daytime' },
          fullZones: [],
          requestingZones: [],
        },
      },
      {
        label: 'Switch to Rainy (25 lux → MED) while car is at Z1',
        action: { type: 'setWeatherPreset', preset: 'rainy' },
        expected: {
          zoneStates: {
            Z1: 'Object-Detected',
            Z2: 'Advance-Illumination',
            Z3: 'Advance-Illumination',
            Z4: 'Advance-Illumination',
            Z5: 'Dim-Mode',
          },
          fullZones: ['Z1', 'Z2', 'Z3', 'Z4'],
          requestingZones: ['Z1'],
        },
      },
      {
        label: 'Override with 200 lux (HIGH) while Z1–Z4 are full',
        action: { type: 'setLux', value: 200 },
        expected: {
          zoneStates: {
            Z1: 'Daytime',
            Z2: 'Daytime',
            Z3: 'Daytime',
            Z4: 'Daytime',
            Z5: 'Daytime',
          },
          fullZones: [],
          requestingZones: [],
        },
      },
    ],
  },
  // scenario 2: dalawang kotse n magkatabi (binary or + q4 priority) tsaka clear s med lux
  {
    id: 'two-car-overlap-and-clear',
    title: 'Two-Car Overlap & Clear (MED Lux)',
    description:
      'Verifies binary OR bidirectional advance requests when cars occupy Z1 and Z2, and clean return to Dim-Mode via q3 → q2 on clear.',
    roadConfig: { type: 'single-lane', lightCount: 5 },
    steps: [
      {
        label: 'Set Cloudy (55 lux → MED)',
        action: { type: 'setWeatherPreset', preset: 'cloudy' },
        expected: {
          zoneStates: { Z1: 'Dim-Mode', Z5: 'Dim-Mode' },
          fullZones: [],
          requestingZones: [],
        },
      },
      {
        label: 'Spawn Car 1 at Z1 (Z1 q4 + Z2–Z4 q5 ahead)',
        action: { type: 'spawnVehicle', zoneId: 'Z1', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Object-Detected',
            Z2: 'Advance-Illumination',
            Z3: 'Advance-Illumination',
            Z4: 'Advance-Illumination',
            Z5: 'Dim-Mode',
          },
          fullZones: ['Z1', 'Z2', 'Z3', 'Z4'],
          requestingZones: ['Z1'],
        },
      },
      {
        label: 'Spawn Car 2 at Z2 (Z2 upgrades q5→q4, Z3 non-accumulating, Z5 lights q5)',
        action: { type: 'spawnVehicle', zoneId: 'Z2', alias: 'car2' },
        expected: {
          zoneStates: {
            Z1: 'Object-Detected',
            Z2: 'Object-Detected',
            Z3: 'Advance-Illumination',
            Z4: 'Advance-Illumination',
            Z5: 'Advance-Illumination',
          },
          fullZones: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'],
          requestingZones: ['Z1', 'Z2'],
        },
      },
      {
        label: 'Clear Car 1 from Z1 (Z1 stays q5 behind Z2; Z2 stays q4)',
        action: { type: 'removeVehicle', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Advance-Illumination',
            Z2: 'Object-Detected',
            Z3: 'Advance-Illumination',
            Z4: 'Advance-Illumination',
            Z5: 'Advance-Illumination',
          },
          fullZones: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'],
          requestingZones: ['Z2'],
        },
      },
      {
        label: 'Clear Car 2 from Z2 (all zones return to Dim-Mode)',
        action: { type: 'removeVehicle', alias: 'car2' },
        expected: {
          zoneStates: {
            Z1: 'Dim-Mode',
            Z2: 'Dim-Mode',
            Z3: 'Dim-Mode',
            Z4: 'Dim-Mode',
            Z5: 'Dim-Mode',
          },
          fullZones: [],
          requestingZones: [],
        },
      },
    ],
  },
  // scenario 3: 7-light single-lane pra kita ung 3 ahead tsaka 3 behind pag nasa gitna ung kotse
  {
    id: 'single-lane-advance-wave',
    title: 'Single-Lane Bidirectional Advance Wave (3 Ahead & 3 Behind)',
    description:
      'Tracks a vehicle across 7 zones under moonlit (LOW) conditions, illuminating up to 3 streetlights ahead and 3 behind.',
    roadConfig: { type: 'single-lane', lightCount: 7 },
    steps: [
      {
        label: 'Set Moonlit (5 lux → LOW)',
        action: { type: 'setWeatherPreset', preset: 'moonlit' },
        expected: {
          zoneStates: { Z1: 'Baseline-Mode', Z4: 'Baseline-Mode', Z7: 'Baseline-Mode' },
          fullZones: [],
          requestingZones: [],
        },
      },
      {
        label: 'Spawn vehicle at Z1 (Z1 q4, Z2–Z4 q5 ahead, Z5–Z7 q3)',
        action: { type: 'spawnVehicle', zoneId: 'Z1', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Object-Detected',
            Z2: 'Advance-Illumination',
            Z4: 'Advance-Illumination',
            Z5: 'Baseline-Mode',
          },
          fullZones: ['Z1', 'Z2', 'Z3', 'Z4'],
          requestingZones: ['Z1'],
        },
      },
      {
        label: 'Step Z1 → Z2 (Z1 stays q5 behind, Z3–Z5 q5 ahead)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Advance-Illumination',
            Z2: 'Object-Detected',
            Z5: 'Advance-Illumination',
            Z6: 'Baseline-Mode',
          },
          fullZones: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'],
          requestingZones: ['Z2'],
        },
      },
      {
        label: 'Step Z2 → Z3 (Z1–Z2 q5 behind, Z4–Z6 q5 ahead)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Advance-Illumination',
            Z3: 'Object-Detected',
            Z6: 'Advance-Illumination',
            Z7: 'Baseline-Mode',
          },
          fullZones: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6'],
          requestingZones: ['Z3'],
        },
      },
      {
        label: 'Step Z3 → Z4 (middle: Z1–Z3 q5 behind & Z5–Z7 q5 ahead)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Advance-Illumination',
            Z2: 'Advance-Illumination',
            Z3: 'Advance-Illumination',
            Z4: 'Object-Detected',
            Z5: 'Advance-Illumination',
            Z6: 'Advance-Illumination',
            Z7: 'Advance-Illumination',
          },
          fullZones: ['Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6', 'Z7'],
          requestingZones: ['Z4'],
        },
      },
      {
        label: 'Step Z4 → Z5 (Z1 drops to q3 outside 3-behind window)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Baseline-Mode',
            Z2: 'Advance-Illumination',
            Z5: 'Object-Detected',
            Z7: 'Advance-Illumination',
          },
          fullZones: ['Z2', 'Z3', 'Z4', 'Z5', 'Z6', 'Z7'],
          requestingZones: ['Z5'],
        },
      },
      {
        label: 'Clear vehicle at Z5 (all 7 zones return to Baseline-Mode)',
        action: { type: 'removeVehicle', alias: 'car1' },
        expected: {
          zoneStates: {
            Z1: 'Baseline-Mode',
            Z2: 'Baseline-Mode',
            Z5: 'Baseline-Mode',
            Z7: 'Baseline-Mode',
          },
          fullZones: [],
          requestingZones: [],
        },
      },
    ],
  },
  // scenario 4: double-lane kasalubong n kotse, hiwalay ung advance targets ng lane a at lane b
  {
    id: 'double-lane-opposite-flow',
    title: 'Double-Lane Opposite Flow',
    description:
      'Runs two oncoming vehicles on Lane A (A1→A5) and Lane B (B5→B1) with independent bidirectional advance illumination per lane.',
    roadConfig: { type: 'double-lane', lightsPerLane: 5 },
    steps: [
      {
        label: 'Set Cloudy (55 lux → MED)',
        action: { type: 'setWeatherPreset', preset: 'cloudy' },
        expected: {
          zoneStates: { A1: 'Dim-Mode', B5: 'Dim-Mode' },
          fullZones: [],
          requestingZones: [],
        },
      },
      {
        label: 'Spawn eastbound car at A1 (A1 q4, A2–A4 q5, A5 q2)',
        action: { type: 'spawnVehicle', zoneId: 'A1', alias: 'east' },
        expected: {
          zoneStates: {
            A1: 'Object-Detected',
            A4: 'Advance-Illumination',
            A5: 'Dim-Mode',
            B5: 'Dim-Mode',
          },
          fullZones: ['A1', 'A2', 'A3', 'A4'],
          requestingZones: ['A1'],
        },
      },
      {
        label: 'Spawn westbound car at B5 (B5 q4, B2–B4 q5, B1 q2)',
        action: { type: 'spawnVehicle', zoneId: 'B5', alias: 'west' },
        expected: {
          zoneStates: {
            A1: 'Object-Detected',
            B5: 'Object-Detected',
            B2: 'Advance-Illumination',
            B1: 'Dim-Mode',
          },
          fullZones: ['A1', 'A2', 'A3', 'A4', 'B2', 'B3', 'B4', 'B5'],
          requestingZones: ['A1', 'B5'],
        },
      },
      {
        label: 'Step all vehicles (A2 & B4; A1 and B5 stay q5 behind, A5 and B1 light up ahead)',
        action: { type: 'stepAllVehicles' },
        expected: {
          zoneStates: {
            A1: 'Advance-Illumination',
            A2: 'Object-Detected',
            A5: 'Advance-Illumination',
            B5: 'Advance-Illumination',
            B4: 'Object-Detected',
            B1: 'Advance-Illumination',
          },
          fullZones: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5'],
          requestingZones: ['A2', 'B4'],
        },
      },
    ],
  },
  // scenario 5: 4-way intersection n umiilaw ahead at behind hanggang depth 3
  {
    id: 'intersection-diverting-paths',
    title: '4-Way Intersection Bidirectional Paths',
    description:
      'Traverses up to depth 3 in both forward (nextZones) and backward (prevZones) directions across the 4-way junction.',
    roadConfig: { type: 'intersection' },
    steps: [
      {
        label: 'Set Foggy (35 lux → MED)',
        action: { type: 'setWeatherPreset', preset: 'foggy' },
        expected: {
          zoneStates: { N_IN: 'Dim-Mode', CENTER: 'Dim-Mode' },
          fullZones: [],
          requestingZones: [],
        },
      },
      {
        label: 'Vehicle enters North Approach (N_IN q4 lights CENTER + all 4 exits q5)',
        action: { type: 'spawnVehicle', zoneId: 'N_IN', alias: 'car1' },
        expected: {
          zoneStates: {
            N_IN: 'Object-Detected',
            CENTER: 'Advance-Illumination',
            N_OUT: 'Advance-Illumination',
            E_OUT: 'Advance-Illumination',
            S_IN: 'Dim-Mode',
          },
          fullZones: ['N_IN', 'CENTER', 'N_OUT', 'S_OUT', 'E_OUT', 'W_OUT'],
          requestingZones: ['N_IN'],
        },
      },
      {
        label: 'Enter CENTER (lights all 4 exits ahead & all 4 approaches behind)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: {
            N_IN: 'Advance-Illumination',
            S_IN: 'Advance-Illumination',
            CENTER: 'Object-Detected',
            N_OUT: 'Advance-Illumination',
            E_OUT: 'Advance-Illumination',
          },
          fullZones: [
            'N_IN',
            'S_IN',
            'E_IN',
            'W_IN',
            'CENTER',
            'N_OUT',
            'S_OUT',
            'E_OUT',
            'W_OUT',
          ],
          requestingZones: ['CENTER'],
        },
      },
      {
        label: 'Divert to East Exit (E_OUT q4 lights CENTER + approaches behind; other exits clear)',
        action: { type: 'stepVehicle', alias: 'car1', nextZoneId: 'E_OUT' },
        expected: {
          zoneStates: {
            CENTER: 'Advance-Illumination',
            N_IN: 'Advance-Illumination',
            N_OUT: 'Dim-Mode',
            S_OUT: 'Dim-Mode',
            W_OUT: 'Dim-Mode',
            E_OUT: 'Object-Detected',
          },
          fullZones: ['N_IN', 'S_IN', 'E_IN', 'W_IN', 'CENTER', 'E_OUT'],
          requestingZones: ['E_OUT'],
        },
      },
      {
        label: 'Exit intersection (all zones return to Dim-Mode)',
        action: { type: 'stepVehicle', alias: 'car1' },
        expected: {
          zoneStates: { E_OUT: 'Dim-Mode', CENTER: 'Dim-Mode', N_IN: 'Dim-Mode' },
          fullZones: [],
          requestingZones: [],
        },
      },
    ],
  },
];

// i-execute ung isang scripted action s simulator gamit ung vehicle aliases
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

// compare ng expected vs actual per-zone states, fullZones, at requestingZones (sorted pra di maapektuhan ng order)
function compareExpectation(
  expected: ScenarioExpectation,
  actual: {
    zoneStates: Record<string, MainState>;
    fullZones: string[];
    requestingZones: string[];
  },
): string[] {
  const mismatches: string[] = [];

  if (expected.zoneStates) {
    for (const [zoneId, expectedState] of Object.entries(expected.zoneStates)) {
      if (expectedState && actual.zoneStates[zoneId] !== expectedState) {
        mismatches.push(
          `${zoneId} state: expected ${expectedState}, got ${actual.zoneStates[zoneId]}`,
        );
      }
    }
  }

  const expFull = [...expected.fullZones].sort().join(',');
  const actFull = [...actual.fullZones].sort().join(',');
  if (actFull !== expFull) {
    mismatches.push(`fullZones: expected [${expFull}], got [${actFull}]`);
  }

  if (expected.requestingZones) {
    const expReq = [...expected.requestingZones].sort().join(',');
    const actReq = [...actual.requestingZones].sort().join(',');
    if (actReq !== expReq) {
      mismatches.push(`requestingZones: expected [${expReq}], got [${actReq}]`);
    }
  }

  return mismatches;
}

// public interface ng step-by-step scenario runner
export interface ScenarioRunner {
  readonly scenario: ScenarioDefinition;
  nextStep: () => ScenarioStepResult | null;
  runRemaining: () => ScenarioRunResult;
  reset: () => void;
  isDone: () => boolean;
  getProgress: () => { current: number; total: number; results: ScenarioStepResult[] };
  getSimulator: () => StreetlightSimulator;
}

// pwedeng ipasa ung live simulator ng ui pra makita step-by-step habang nagde-defense
export function createScenarioRunner(
  scenario: ScenarioDefinition,
  externalSim?: StreetlightSimulator,
): ScenarioRunner {
  const sim = externalSim ?? createSimulator(scenario.roadConfig);
  const aliases = new Map<string, string>();
  let index = 0;
  let results: ScenarioStepResult[] = [];

  // balik s umpisa ng scenario at i-reset ung road config
  function reset(): void {
    sim.setRoadConfig(scenario.roadConfig);
    aliases.clear();
    index = 0;
    results = [];
  }

  if (externalSim) {
    reset();
  }

  // patakbuhin ung susunod n step at i-verify kung tugma s expected outputs
  function nextStep(): ScenarioStepResult | null {
    if (index >= scenario.steps.length) return null;

    const stepDef = scenario.steps[index];
    applyAction(sim, stepDef.action, aliases);

    const snap = sim.getSnapshot();
    const actual = {
      zoneStates: { ...snap.mainStates },
      fullZones: snap.zoneLights
        .filter((z) => z.level === 'full')
        .map((z) => z.zoneId),
      requestingZones: snap.zoneLights
        .filter((z) => z.advanceRequest === 1)
        .map((z) => z.zoneId),
    };

    const mismatches = compareExpectation(stepDef.expected, actual);
    const stepResult: ScenarioStepResult = {
      step: index + 1,
      label: stepDef.label,
      passed: mismatches.length === 0,
      expected: {
        ...(stepDef.expected.zoneStates
          ? { zoneStates: { ...stepDef.expected.zoneStates } }
          : {}),
        fullZones: [...stepDef.expected.fullZones],
        ...(stepDef.expected.requestingZones
          ? { requestingZones: [...stepDef.expected.requestingZones] }
          : {}),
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
    // tapusin lahat ng natitirang steps at ibalik ung overall pass/fail result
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

// shortcut pra patakbuhin buong scenario s isang tawag
export function runScenario(scenario: ScenarioDefinition): ScenarioRunResult {
  return createScenarioRunner(scenario).runRemaining();
}

// patakbuhin lahat ng defense scenarios pra s automated validation
export function runAllScenarios(): ScenarioRunResult[] {
  return DEFENSE_SCENARIOS.map((scenario) => runScenario(scenario));
}
