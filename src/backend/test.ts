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

function assertEqual<T>(actual: T, expected: T, label?: string): void {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) {
    throw new Error(
      `Assertion failed${label ? ` (${label})` : ''}: expected ${b}, got ${a}`,
    );
  }
}

function assertOk(condition: boolean, label?: string): void {
  if (!condition) {
    throw new Error(`Assertion failed${label ? ` (${label})` : ''}`);
  }
}

function printZoneOutputs(label: string, sim: StreetlightSimulator): void {
  const snap = sim.getSnapshot();
  const zones = snap.zoneLights
    .map((z) => {
      const marker = z.occupied ? '*' : z.isAdvanceIlluminated ? '+' : ' ';
      return `${z.zoneId}[${marker}${z.level}]`;
    })
    .join('  ');

  console.log(
    `  ${label} | Main: ${snap.mainState} (${snap.mainOutput}) | IR: ${snap.aggregatedIR}`,
  );
  console.log(`    Zones (*=car, +=ahead): ${zones}`);
}

let logCursor = 0;

function flushLogs(sim: StreetlightSimulator): void {
  const logs = sim.getLogs();
  for (let i = logCursor; i < logs.length; i++) {
    const l = logs[i];
    const tag = l.zoneId ? `${l.machine}:${l.zoneId}` : l.machine;
    console.log(
      `    [#${l.id} ${tag}] ${l.fromState} --(${l.input})--> ${l.toState} => ${l.output}`,
    );
  }
  logCursor = logs.length;
}

console.log('=== 1. ANSI C136.10 Lux Classification ===');
assertEqual(classifyLux(0), 'LOW LUX');
assertEqual(classifyLux(16), 'LOW LUX');
assertEqual(classifyLux(17), 'MED LUX');
assertEqual(classifyLux(65), 'MED LUX');
assertEqual(classifyLux(66), 'HIGH LUX');
console.log('  Thresholds 0, 16, 17, 65, 66 passed.');

console.log('\n=== 2. Ambient Light Changes & Daytime Override (Single-Lane) ===');
const sim = createSimulator({ type: 'single-lane', lightCount: 4 });

assertEqual(sim.getSnapshot().luxState, 'Start');
assertEqual(sim.getSnapshot().mainState, 'Check');
assertEqual(sim.getSnapshot().mainOutput, 'check_sensor');

sim.setWeatherPreset('sunny');
flushLogs(sim);
assertEqual(sim.getSnapshot().mainState, 'Daytime');
assertEqual(sim.getSnapshot().mainOutput, 'lights_off');

// sasakyan pumasok habang daytime -> dapat manatiling off ung ilaw
const dayCar = sim.spawnVehicle('Z1');
flushLogs(sim);
printZoneOutputs('Car at Z1 (sunny)', sim);
assertEqual(sim.getSnapshot().mainState, 'Daytime');
assertOk(sim.getSnapshot().zoneLights.every((z) => z.level === 'off'));

// lumimlim habang may sasakyan -> mag-on ung advance illumination
sim.setWeatherPreset('rainy');
flushLogs(sim);
printZoneOutputs('Switched to rainy (car still at Z1)', sim);
assertEqual(sim.getSnapshot().mainState, 'Object-Detected');
assertEqual(sim.getSnapshot().zoneLights[0].level, 'bright');
assertEqual(sim.getSnapshot().zoneLights[1].level, 'bright');
assertEqual(sim.getSnapshot().zoneLights[2].level, 'dim');

// biglang umaraw -> daytime override kahit nasa object-detected
sim.setLux(200);
flushLogs(sim);
printZoneOutputs('Daytime override (200 lux)', sim);
assertEqual(sim.getSnapshot().mainState, 'Daytime');
assertOk(sim.getSnapshot().zoneLights.every((z) => z.level === 'off'));

sim.removeVehicle(dayCar.id);
flushLogs(sim);

console.log('\n=== 3. Single-Lane Vehicle Traversal (Moonlit) ===');
sim.setWeatherPreset('moonlit');
flushLogs(sim);
assertEqual(sim.getSnapshot().mainState, 'Baseline-Mode');

const car1 = sim.spawnVehicle('Z1');
flushLogs(sim);
printZoneOutputs('Spawn Z1', sim);
assertEqual(
  sim.getSnapshot().zoneLights.map((z) => z.level),
  ['bright', 'bright', 'normal', 'normal'],
);

sim.stepVehicle(car1.id);
flushLogs(sim);
printZoneOutputs('Step Z2', sim);
assertEqual(
  sim.getSnapshot().zoneLights.map((z) => z.level),
  ['normal', 'bright', 'bright', 'normal'],
);

sim.stepVehicle(car1.id);
sim.stepVehicle(car1.id);
flushLogs(sim);
printZoneOutputs('Step Z4', sim);
assertEqual(
  sim.getSnapshot().zoneLights.map((z) => z.level),
  ['normal', 'normal', 'normal', 'bright'],
);

const exited = sim.stepVehicle(car1.id);
assertEqual(exited, null);
flushLogs(sim);
printZoneOutputs('Exited road', sim);
assertEqual(sim.getSnapshot().mainState, 'Baseline-Mode');
assertOk(sim.getSnapshot().zoneLights.every((z) => z.level === 'normal'));

console.log('\n=== 4. Double-Lane Opposite Directions & Config Reset ===');
sim.setRoadConfig({ type: 'double-lane', lightsPerLane: 3 });
logCursor = 0;
assertEqual(sim.getLogs().length, 0);
assertEqual(sim.getSnapshot().mainState, 'Check');

sim.setWeatherPreset('cloudy');
const laneACar = sim.spawnVehicle('A1');
const laneBCar = sim.spawnVehicle('B3');
flushLogs(sim);
printZoneOutputs('A1 (eastbound) & B3 (westbound)', sim);

const lightsById = (s: StreetlightSimulator) =>
  Object.fromEntries(s.getSnapshot().zoneLights.map((z) => [z.zoneId, z.level]));

assertEqual(lightsById(sim), {
  A1: 'bright',
  A2: 'bright',
  A3: 'dim',
  B1: 'dim',
  B2: 'bright',
  B3: 'bright',
});

sim.stepAllVehicles();
flushLogs(sim);
printZoneOutputs('After stepAll (A2 & B2)', sim);
assertEqual(lightsById(sim), {
  A1: 'dim',
  A2: 'bright',
  A3: 'bright',
  B1: 'bright',
  B2: 'bright',
  B3: 'dim',
});

sim.removeVehicle(laneACar.id);
sim.removeVehicle(laneBCar.id);
assertEqual(sim.getSnapshot().mainState, 'Baseline-Mode');

console.log('\n=== 5. 4-Way Intersection Diverting Paths ===');
sim.setRoadConfig({ type: 'intersection' });
logCursor = 0;
sim.setWeatherPreset('foggy');

const intCar = sim.spawnVehicle('N_IN');
flushLogs(sim);
printZoneOutputs('Approach N_IN', sim);
assertEqual(lightsById(sim).N_IN, 'bright');
assertEqual(lightsById(sim).CENTER, 'bright');
assertEqual(lightsById(sim).E_OUT, 'dim');

sim.stepVehicle(intCar.id);
flushLogs(sim);
printZoneOutputs('Inside CENTER (all 4 exits lit)', sim);
const centerLights = lightsById(sim);
assertEqual(centerLights.CENTER, 'bright');
assertEqual(centerLights.N_OUT, 'bright');
assertEqual(centerLights.S_OUT, 'bright');
assertEqual(centerLights.E_OUT, 'bright');
assertEqual(centerLights.W_OUT, 'bright');
assertEqual(centerLights.N_IN, 'dim');

sim.stepVehicle(intCar.id, 'E_OUT');
flushLogs(sim);
printZoneOutputs('Diverted to E_OUT', sim);
assertEqual(lightsById(sim).E_OUT, 'bright');
assertEqual(lightsById(sim).N_OUT, 'dim');
assertEqual(lightsById(sim).CENTER, 'dim');

sim.stepVehicle(intCar.id);
flushLogs(sim);
printZoneOutputs('Exited intersection', sim);
assertEqual(sim.getSnapshot().mainState, 'Baseline-Mode');

console.log('\n=== 6. Graph Data Export Serialization ===');
const graphs = sim.getGraphs();
const serialized = JSON.stringify(graphs);
const parsed = JSON.parse(serialized);
assertEqual(parsed.lux.activeState, 'Moderate');
assertEqual(parsed.main.activeState, 'Baseline-Mode');
assertEqual(Object.keys(parsed.ir).length, 9);
assertEqual(parsed.road.nodes.length, 9);
assertEqual(parsed.road.edges.length, 8);
console.log(
  `  Graphs serialized cleanly (${serialized.length} bytes): lux=${parsed.lux.activeState}, main=${parsed.main.activeState}, irZones=${Object.keys(parsed.ir).length}`,
);

console.log('\n=== 7. JFLAP Fast Run Evaluator & Coupled Sensor Trace ===');
const emptyRun = evaluateMainSequence([]);
assertEqual(emptyRun.states, ['Check']);
assertEqual(emptyRun.outputs, ['check_sensor']);

const luxRun = evaluateLuxSequence(['HIGH LUX', 'MED LUX', 'LOW LUX']);
assertEqual(luxRun.states, ['Start', 'Bright', 'Moderate', 'Dark']);
assertEqual(luxRun.outputs, ['WAIT', 'HIGH', 'MED', 'LOW']);

const irRun = evaluateIRSequence(['DETECT', 'DETECT', 'CLEAR']);
assertEqual(irRun.states, ['Zone Clear', 'Zone Occupied', 'Zone Occupied', 'Zone Clear']);
assertEqual(irRun.outputs, ['SIG_CLEAR', 'SIG_DETECT', 'SIG_DETECT', 'SIG_CLEAR']);

const mainRun = evaluateMainSequence([
  'HIGH',
  'MED',
  'SIG_DETECT',
  'LOW',
  'SIG_CLEAR',
]);
assertEqual(mainRun.states, [
  'Check',
  'Daytime',
  'Dim-Mode',
  'Object-Detected',
  'Object-Detected',
  'Baseline-Mode',
]);
assertEqual(mainRun.outputs, [
  'check_sensor',
  'lights_off',
  'lights_dim',
  'advance_illumination',
  'advance_illumination',
  'lights_normal',
]);
console.log(`  Standalone Main Fast Run (n=${mainRun.inputs.length} -> ${mainRun.outputs.length} outputs): ${mainRun.outputs.join(' -> ')}`);

const coupled = evaluateCoupledSequence(
  { type: 'single-lane', lightCount: 3 },
  [
    { type: 'preset', preset: 'sunny' },
    { type: 'ir', zoneId: 'Z1', input: 'DETECT' },
    { type: 'lux', value: 30 },
    { type: 'ir', zoneId: 'Z1', input: 'CLEAR' },
    { type: 'lux', value: 120 },
  ],
);
assertEqual(coupled.mainInputs, ['HIGH', 'SIG_DETECT', 'MED', 'SIG_DETECT', 'SIG_CLEAR', 'HIGH']);
assertEqual(coupled.mainOutputs, [
  'check_sensor',
  'lights_off',
  'lights_off',
  'lights_dim',
  'advance_illumination',
  'lights_normal',
  'lights_off',
]);
// dapat 100% tugma ung coupled trace sa standalone main fast run
assertEqual(evaluateMainSequence(coupled.mainInputs).outputs, coupled.mainOutputs);
console.log(`  Coupled Trace mainInputs: [${coupled.mainInputs.join(', ')}]`);
console.log(`  Coupled Trace mainOutputs: ${coupled.mainOutputs.join(' -> ')}`);

console.log('\n=== 8. Formal Definitions & Live 2D Transition Tables ===');
const defs = getMachineDefinitions();
assertEqual(defs.lux.states, ['Start', 'Bright', 'Moderate', 'Dark']);
assertEqual(defs.lux.initialState, 'Start');
assertEqual(defs.ir.inputAlphabet, ['CLEAR', 'DETECT']);
assertEqual(defs.main.outputAlphabet, [
  'check_sensor',
  'lights_off',
  'lights_dim',
  'lights_normal',
  'advance_illumination',
]);

const tables = sim.getTransitionTables();
const mainRowObj = tables.main.rows.find((r) => r.state === 'Object-Detected')!;
const medCell = mainRowObj.cells.find((c) => c.input === 'MED')!;
const sigClearCell = mainRowObj.cells.find((c) => c.input === 'SIG_CLEAR')!;
assertEqual(medCell.isUndefined, true);
assertEqual(medCell.isSelfLoop, true);
assertEqual(sigClearCell.isUndefined, false);
assertEqual(sigClearCell.nextState, 'Baseline-Mode');
assertEqual(sigClearCell.isActive, true); // huling transition sa section 5 ay object-detected --(sig_clear)--> baseline-mode
assertEqual(getTransitionTables(sim.getGraphs()).main.activeState, 'Baseline-Mode');
console.log(
  `  Definitions + live 2D tables verified (active Main cell: ${tables.main.lastTransition?.from} + ${tables.main.lastTransition?.input} -> ${tables.main.lastTransition?.to}).`,
);

console.log('\n=== 9. Predefined Defense Scenarios (Step-by-Step & Run-All) ===');
const allScenarioResults = runAllScenarios();
assertEqual(allScenarioResults.length, DEFENSE_SCENARIOS.length);
for (const res of allScenarioResults) {
  assertOk(res.passed, `Scenario "${res.title}" failed: ${JSON.stringify(res.steps)}`);
  console.log(`  [PASS] ${res.title} (${res.steps.length} steps)`);
}

const stepper = createScenarioRunner(DEFENSE_SCENARIOS[0]);
const firstStep = stepper.nextStep();
assertOk(firstStep !== null && firstStep.passed);
assertEqual(stepper.getProgress().current, 1);
assertEqual(stepper.isDone(), false);
const completed = stepper.runRemaining();
assertOk(completed.passed);
assertEqual(stepper.isDone(), true);
console.log('  Step-by-step runner passed.');

console.log('\n=== 10. Log Exporter (CSV & JSON) ===');
const sampleLogs = sim.getLogs();
const csv = exportLogsToCsv(sampleLogs);
const csvLines = csv.split('\n');
assertEqual(
  csvLines[0],
  'id,timestamp,isoTime,machine,zoneId,fromState,input,toState,output',
);
assertEqual(csvLines.length, sampleLogs.length + 1);

const jsonText = exportLogsToJson(sampleLogs);
const parsedLogs = JSON.parse(jsonText);
assertEqual(parsedLogs.length, sampleLogs.length);
assertEqual(parsedLogs[0].fromState, sampleLogs[0].fromState);
console.log(
  `  Exported ${sampleLogs.length} logs (${csv.length} bytes CSV, ${jsonText.length} bytes JSON).`,
);

console.log('\nAll backend checks passed!');
