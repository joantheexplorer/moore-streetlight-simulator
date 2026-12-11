import {
  evaluateCoupledSequence,
  evaluateIRSequence,
  evaluateLuxSequence,
  evaluateMainSequence,
} from './evaluator';
import { getMachineDefinitions, getTransitionTables } from './graphs';
import { exportLogsToCsv, exportLogsToJson } from './logExporter';
import { classifyLux } from './luxClassifier';
import {
  createScenarioRunner,
  DEFENSE_SCENARIOS,
  runAllScenarios,
} from './scenarios';
import { createSimulator, type StreetlightSimulator } from './simulator';
import { formatOutput } from './types';

// simple equality check gamit json stringify pra pure ts at di need ng node assert
function assertEqual<T>(actual: T, expected: T, label?: string): void {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) {
    throw new Error(
      `Assertion failed${label ? ` (${label})` : ''}: expected ${b}, got ${a}`,
    );
  }
}

// check kung true ung condition, mag-throw pag nag-fail
function assertOk(condition: boolean, label?: string): void {
  if (!condition) {
    throw new Error(`Assertion failed${label ? ` (${label})` : ''}`);
  }
}

// print ng live zone lights tsaka advanceRequest s console pra madaling i-trace
function printZoneOutputs(label: string, sim: StreetlightSimulator): void {
  const snap = sim.getSnapshot();
  const zones = snap.zoneLights
    .map((z) => {
      const marker = z.occupied ? '*' : z.isAdvanceIlluminated ? '+' : ' ';
      return `${z.zoneId}[${marker}${z.level},req=${z.advanceRequest}]`;
    })
    .join('  ');

  console.log(`  ${label} | Lux: ${snap.luxState} (${snap.luxOutput})`);
  console.log(`    Zones (*=q4, +=q5): ${zones}`);
}

let logCursor = 0;

// print lng ung mga bagong transition logs simula s huling flush
function flushLogs(sim: StreetlightSimulator): void {
  const logs = sim.getLogs();
  for (let i = logCursor; i < logs.length; i++) {
    const l = logs[i];
    const tag = l.zoneId ? `${l.machine}:${l.zoneId}` : l.machine;
    console.log(
      `    [#${l.id} ${tag}] ${l.fromState} --(${l.input})--> ${l.toState} => ${formatOutput(l.output)}`,
    );
  }
  logCursor = logs.length;
}

// test 1: check lahat ng ansi c136.10 lux boundaries
console.log('=== 1. ANSI C136.10 Lux Classification ===');
assertEqual(classifyLux(0), 'LOW LUX');
assertEqual(classifyLux(16), 'LOW LUX');
assertEqual(classifyLux(17), 'MED LUX');
assertEqual(classifyLux(65), 'MED LUX');
assertEqual(classifyLux(66), 'HIGH LUX');
console.log('  Thresholds 0, 16, 17, 65, 66 passed.');

// test 2: check ung 3 ahead tsaka 3 behind s 7-light road pag nasa gitna ung kotse
console.log('\n=== 2. Bidirectional Advance Illumination (7-Light Single-Lane) ===');
const sim7 = createSimulator({ type: 'single-lane', lightCount: 7 });
assertEqual(sim7.getSnapshot().zones[0].advanceTargets, ['Z2', 'Z3', 'Z4']);
assertEqual(sim7.getSnapshot().zones[3].advanceTargets, [
  'Z1',
  'Z2',
  'Z3',
  'Z5',
  'Z6',
  'Z7',
]);
assertEqual(sim7.getSnapshot().zones[6].advanceTargets, ['Z4', 'Z5', 'Z6']);

// car s gitna (z4) -> dapat z1..z3 (behind) at z5..z7 (ahead) lahat nasa q5
sim7.setWeatherPreset('moonlit');
const midCar = sim7.spawnVehicle('Z4');
printZoneOutputs('Car at Z4 on 7-light road (LOW lux)', sim7);
assertEqual(sim7.getSnapshot().mainStates, {
  Z1: 'Advance-Illumination',
  Z2: 'Advance-Illumination',
  Z3: 'Advance-Illumination',
  Z4: 'Object-Detected',
  Z5: 'Advance-Illumination',
  Z6: 'Advance-Illumination',
  Z7: 'Advance-Illumination',
});
assertEqual(sim7.getSnapshot().mainOutputs.Z4, { zoneLight: 'full', advanceRequest: 1 });
assertEqual(sim7.getSnapshot().mainOutputs.Z1, { zoneLight: 'full', advanceRequest: 0 });
assertEqual(sim7.getSnapshot().mainOutputs.Z7, { zoneLight: 'full', advanceRequest: 0 });

// pag inalis car s z4 -> advance_clear s parehong side, balik lahat s q3
sim7.removeVehicle(midCar.id);
printZoneOutputs('Cleared Z4 (both sides return to q3)', sim7);
assertOk(
  Object.values(sim7.getSnapshot().mainStates).every((s) => s === 'Baseline-Mode'),
);

// same bidirectional clear check habang med lux -> balik lahat s q2 (dim-mode)
sim7.setWeatherPreset('cloudy');
const midCarMed = sim7.spawnVehicle('Z4');
assertEqual(sim7.getSnapshot().mainStates.Z1, 'Advance-Illumination');
assertEqual(sim7.getSnapshot().mainStates.Z7, 'Advance-Illumination');
sim7.removeVehicle(midCarMed.id);
assertOk(
  Object.values(sim7.getSnapshot().mainStates).every((s) => s === 'Dim-Mode'),
);

// test 3: dalawang kotse s z1 at z2 pra ma-check ung binary or tsaka q4 priority
console.log('\n=== 3. Two-Car Overlap & Clear (5-Light Single-Lane, MED Lux) ===');
const sim = createSimulator({ type: 'single-lane', lightCount: 5 });
assertEqual(sim.getSnapshot().zones[0].advanceTargets, ['Z2', 'Z3', 'Z4']);
assertEqual(sim.getSnapshot().zones[2].advanceTargets, ['Z1', 'Z2', 'Z4', 'Z5']);
assertEqual(sim.getSnapshot().zones[4].advanceTargets, ['Z2', 'Z3', 'Z4']);
assertEqual(sim.getSnapshot().luxState, 'Start');
assertEqual(sim.getSnapshot().mainStates.Z1, 'Check');
assertEqual(sim.getSnapshot().mainOutputs.Z1, { zoneLight: 'off', advanceRequest: 0 });

sim.setWeatherPreset('cloudy');
flushLogs(sim);
const car1 = sim.spawnVehicle('Z1');
flushLogs(sim);
printZoneOutputs('Car 1 at Z1 (MED lux)', sim);
assertEqual(sim.getSnapshot().mainStates, {
  Z1: 'Object-Detected',
  Z2: 'Advance-Illumination',
  Z3: 'Advance-Illumination',
  Z4: 'Advance-Illumination',
  Z5: 'Dim-Mode',
});

// car2 s z2 -> dapat mag-upgrade z2 s q4 at di mag-stack ung brightness s z3
const car2 = sim.spawnVehicle('Z2');
flushLogs(sim);
printZoneOutputs('Car 1 at Z1 + Car 2 at Z2', sim);
assertEqual(sim.getSnapshot().mainStates, {
  Z1: 'Object-Detected',
  Z2: 'Object-Detected',
  Z3: 'Advance-Illumination',
  Z4: 'Advance-Illumination',
  Z5: 'Advance-Illumination',
});
assertEqual(sim.getSnapshot().mainOutputs.Z2, { zoneLight: 'full', advanceRequest: 1 });
assertEqual(sim.getSnapshot().mainOutputs.Z3, { zoneLight: 'full', advanceRequest: 0 });

// alisin car1 habang nandiyan p car2 -> z1 mananatiling q5 kasi 1 light behind z2
sim.removeVehicle(car1.id);
flushLogs(sim);
printZoneOutputs('Cleared Z1 (stays q5 behind Z2)', sim);
assertEqual(sim.getSnapshot().mainStates, {
  Z1: 'Advance-Illumination',
  Z2: 'Object-Detected',
  Z3: 'Advance-Illumination',
  Z4: 'Advance-Illumination',
  Z5: 'Advance-Illumination',
});

// pag inalis n rin car2 -> balik lahat s dim-mode
sim.removeVehicle(car2.id);
flushLogs(sim);
printZoneOutputs('Cleared Z2 (all return to Dim-Mode)', sim);
assertEqual(sim.getSnapshot().mainStates, {
  Z1: 'Dim-Mode',
  Z2: 'Dim-Mode',
  Z3: 'Dim-Mode',
  Z4: 'Dim-Mode',
  Z5: 'Dim-Mode',
});

// test 4: biglang umaraw -> daytime override agad s lahat ng zones kahit nasa q4/q5
console.log('\n=== 4. HIGH Lux Daytime Override ===');
const dayCar = sim.spawnVehicle('Z3');
assertEqual(sim.getSnapshot().mainStates.Z1, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.Z5, 'Advance-Illumination');
sim.setLux(200);
flushLogs(sim);
printZoneOutputs('HIGH lux override (200 lux)', sim);
assertOk(
  Object.values(sim.getSnapshot().mainStates).every((s) => s === 'Daytime'),
);
assertOk(
  sim
    .getSnapshot()
    .zoneLights.every((z) => z.level === 'off' && z.advanceRequest === 0),
);
sim.removeVehicle(dayCar.id);

// test 5: double-lane kasalubong at 4-way intersection bidirectional traversal + reset
console.log('\n=== 5. Double-Lane & 4-Way Intersection (Bidirectional + Config Reset) ===');
sim.setRoadConfig({ type: 'double-lane', lightsPerLane: 5 });
logCursor = 0;
assertEqual(sim.getLogs().length, 0);
assertEqual(sim.getSnapshot().mainStates.A1, 'Check');

sim.setWeatherPreset('cloudy');
sim.spawnVehicle('A2');
sim.spawnVehicle('B4');
flushLogs(sim);
printZoneOutputs('Double-lane A2 & B4 (each lane lights behind & ahead)', sim);
assertEqual(sim.getSnapshot().mainStates.A1, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.A2, 'Object-Detected');
assertEqual(sim.getSnapshot().mainStates.A5, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.B5, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.B4, 'Object-Detected');
assertEqual(sim.getSnapshot().mainStates.B1, 'Advance-Illumination');

// lipat s intersection -> check forward at backward advance illumination s junction
sim.setRoadConfig({ type: 'intersection' });
logCursor = 0;
sim.setWeatherPreset('foggy');
const intCar = sim.spawnVehicle('N_IN');
flushLogs(sim);
printZoneOutputs('Intersection N_IN', sim);
assertEqual(sim.getSnapshot().mainStates.N_IN, 'Object-Detected');
assertEqual(sim.getSnapshot().mainStates.CENTER, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.E_OUT, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.S_IN, 'Dim-Mode');

// pasok s center -> dapat lahat ng 4 exits (ahead) tsaka 4 approaches (behind) nasa q5
sim.stepVehicle(intCar.id);
flushLogs(sim);
printZoneOutputs('Intersection CENTER (all 8 arms in q5)', sim);
assertEqual(sim.getSnapshot().mainStates.CENTER, 'Object-Detected');
assertEqual(sim.getSnapshot().mainStates.N_IN, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.S_IN, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.N_OUT, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.E_OUT, 'Advance-Illumination');

// liko s e_out -> center at approaches lng mananatiling q5 behind, ibang exits balik dim-mode
sim.stepVehicle(intCar.id, 'E_OUT');
flushLogs(sim);
printZoneOutputs('Intersection diverted to E_OUT', sim);
assertEqual(sim.getSnapshot().mainStates.E_OUT, 'Object-Detected');
assertEqual(sim.getSnapshot().mainStates.CENTER, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.N_IN, 'Advance-Illumination');
assertEqual(sim.getSnapshot().mainStates.N_OUT, 'Dim-Mode');
assertEqual(sim.getSnapshot().mainStates.W_OUT, 'Dim-Mode');

// labas ng intersection -> balik lahat s dim-mode
sim.stepVehicle(intCar.id);
flushLogs(sim);
assertOk(
  Object.values(sim.getSnapshot().mainStates).every((s) => s === 'Dim-Mode'),
);

// test 6: verify n serializable ung 2n+1 graphs, definitions, at 2d transition tables
console.log('\n=== 6. Graph Data Export & Live 2D Transition Tables (2N+1) ===');
const graphs = sim.getGraphs();
const parsed = JSON.parse(JSON.stringify(graphs));
assertEqual(parsed.lux.activeState, 'Moderate');
assertEqual(Object.keys(parsed.ir).length, 9);
assertEqual(Object.keys(parsed.main).length, 9);
assertEqual(parsed.main.E_OUT.activeState, 'Dim-Mode');
assertEqual(parsed.main.E_OUT.activeOutput, { zoneLight: 'dim', advanceRequest: 0 });

const defs = getMachineDefinitions();
assertEqual(defs.main.states.length, 6);
assertEqual(defs.main.inputAlphabet.length, 7);

const tables = sim.getTransitionTables();
assertEqual(Object.keys(tables.main).length, 9);
const q4Row = tables.main.CENTER.rows.find((r) => r.state === 'Object-Detected')!;
const q5Row = tables.main.CENTER.rows.find((r) => r.state === 'Advance-Illumination')!;
assertEqual(q4Row.cells.find((c) => c.input === 'ADVANCE_CLEAR')!.isUndefined, true);
assertEqual(q5Row.cells.find((c) => c.input === 'SIG_CLEAR')!.isUndefined, true);
assertEqual(
  getTransitionTables(sim.getGraphs()).main.CENTER.activeState,
  'Dim-Mode',
);
console.log(
  `  2N+1 graphs & tables verified (1 Lux + ${Object.keys(parsed.ir).length} IR + ${Object.keys(parsed.main).length} Main).`,
);

// test 7: standalone jflap-style fast run tsaka pure coupled 2n+1 trace
console.log('\n=== 7. Standalone 6-State Fast Run & Coupled 2N+1 Trace ===');
const emptyRun = evaluateMainSequence([]);
assertEqual(emptyRun.states, ['Check']);
assertEqual(emptyRun.outputs, [{ zoneLight: 'off', advanceRequest: 0 }]);

const luxRun = evaluateLuxSequence(['HIGH LUX', 'MED LUX', 'LOW LUX']);
assertEqual(luxRun.outputs, ['WAIT', 'HIGH', 'MED', 'LOW']);

const irRun = evaluateIRSequence(['DETECT', 'CLEAR']);
assertEqual(irRun.outputs, ['SIG_CLEAR', 'SIG_DETECT', 'SIG_CLEAR']);

const mainRun = evaluateMainSequence([
  'MED',
  'ADVANCE_IN',
  'SIG_CLEAR',
  'SIG_DETECT',
  'ADVANCE_CLEAR',
  'SIG_CLEAR',
  'HIGH',
]);
assertEqual(mainRun.states, [
  'Check',
  'Dim-Mode',
  'Advance-Illumination',
  'Advance-Illumination',
  'Object-Detected',
  'Object-Detected',
  'Baseline-Mode',
  'Daytime',
]);

const coupled = evaluateCoupledSequence(
  { type: 'single-lane', lightCount: 7 },
  [
    { type: 'preset', preset: 'moonlit' },
    { type: 'ir', zoneId: 'Z4', input: 'DETECT' },
    { type: 'ir', zoneId: 'Z4', input: 'CLEAR' },
    { type: 'lux', value: 250 },
  ],
);
assertEqual(coupled.steps[1].mainStates, {
  Z1: 'Advance-Illumination',
  Z2: 'Advance-Illumination',
  Z3: 'Advance-Illumination',
  Z4: 'Object-Detected',
  Z5: 'Advance-Illumination',
  Z6: 'Advance-Illumination',
  Z7: 'Advance-Illumination',
});
assertEqual(coupled.steps[2].mainStates.Z1, 'Baseline-Mode');
assertEqual(coupled.steps[2].mainStates.Z7, 'Baseline-Mode');
assertEqual(coupled.finalMainStates.Z4, 'Daytime');
console.log('  Standalone 6-state Fast Run & bidirectional coupled trace passed.');

// test 8: patakbuhin lahat ng 5 defense scenarios tsaka step-by-step runner
console.log('\n=== 8. Predefined Defense Scenarios ===');
const allScenarioResults = runAllScenarios();
assertEqual(allScenarioResults.length, DEFENSE_SCENARIOS.length);
for (const res of allScenarioResults) {
  assertOk(
    res.passed,
    `Scenario "${res.title}" failed: ${JSON.stringify(res.steps)}`,
  );
  console.log(`  [PASS] ${res.title} (${res.steps.length} steps)`);
}

const stepper = createScenarioRunner(DEFENSE_SCENARIOS[0]);
assertOk(stepper.nextStep()?.passed === true);
assertOk(stepper.runRemaining().passed);
assertEqual(stepper.isDone(), true);

// test 9: verify csv tsaka json export ng transition logs
console.log('\n=== 9. Log Exporter (CSV & JSON) ===');
const sampleLogs = sim.getLogs();
const csv = exportLogsToCsv(sampleLogs);
const csvLines = csv.split('\n');
assertEqual(
  csvLines[0],
  'id,timestamp,isoTime,machine,zoneId,fromState,input,toState,output',
);
assertEqual(csvLines.length, sampleLogs.length + 1);
assertOk(csv.includes('"(full, 1)"'), 'CSV should format MainOutput cleanly');

const jsonText = exportLogsToJson(sampleLogs);
assertEqual(JSON.parse(jsonText).length, sampleLogs.length);
console.log(
  `  Exported ${sampleLogs.length} logs (${csv.length} bytes CSV, ${jsonText.length} bytes JSON).`,
);

console.log('\nAll bidirectional 2N+1 backend checks passed!');
