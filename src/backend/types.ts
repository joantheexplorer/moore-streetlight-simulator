// mga type pra s lux sensor machine at weather presets
export type LuxInput = 'HIGH LUX' | 'MED LUX' | 'LOW LUX';
export type LuxState = 'Start' | 'Bright' | 'Moderate' | 'Dark';
export type LuxOutput = 'WAIT' | 'HIGH' | 'MED' | 'LOW';
export type WeatherPreset = 'sunny' | 'cloudy' | 'foggy' | 'rainy' | 'moonlit';

// mga type pra s per-zone ir sensor machine
export type IRInput = 'CLEAR' | 'DETECT';
export type IRState = 'Zone Clear' | 'Zone Occupied';
export type IROutput = 'SIG_CLEAR' | 'SIG_DETECT';

// 7 inputs ng 6-state pure moore main controller
export type MainInput =
  | 'HIGH'
  | 'MED'
  | 'LOW'
  | 'SIG_DETECT'
  | 'SIG_CLEAR'
  | 'ADVANCE_IN'
  | 'ADVANCE_CLEAR';

// 6 states (q0 hanggang q5) ng bawat per-zone main controller
export type MainState =
  | 'Check'
  | 'Daytime'
  | 'Dim-Mode'
  | 'Baseline-Mode'
  | 'Object-Detected'
  | 'Advance-Illumination';

// state-only output pair ng main machine: brightness ng ilaw tsaka advance request flag
export type ZoneLightLevel = 'off' | 'dim' | 'normal' | 'full';
export type AdvanceRequest = 0 | 1;

export interface MainOutput {
  zoneLight: ZoneLightLevel;
  advanceRequest: AdvanceRequest;
}

// union types pra s shared logs, graphs, at tables ng tatlong machine
export type MachineKind = 'lux' | 'ir' | 'main';
export type AnyState = LuxState | IRState | MainState;
export type AnyInput = LuxInput | IRInput | MainInput;
export type AnyOutput = LuxOutput | IROutput | MainOutput;

// format ng main output object pra malinis tingnan s ui at csv
export function formatMainOutput(output: MainOutput): string {
  return `(${output.zoneLight}, ${output.advanceRequest})`;
}

// shared formatter pra kahit string o main output object ok ipakita
export function formatOutput(output: AnyOutput): string {
  return typeof output === 'string' ? output : formatMainOutput(output);
}

// shallow copy pag object ung output pra di ma-mutate ung shared table constants
export function cloneOutput<O>(output: O): O {
  return typeof output === 'object' && output !== null ? { ...output } : output;
}

// result ng isang step transition s kahit anong moore machine
export interface TransitionResult<S extends string, I extends string, O> {
  fromState: S;
  input: I;
  toState: S;
  output: O;
}

// isang record s transition history log ng simulator
export interface TransitionLogEntry {
  id: number;
  timestamp: number;
  machine: MachineKind;
  zoneId?: string;
  fromState: AnyState;
  input: AnyInput;
  toState: AnyState;
  output: AnyOutput;
}

// road layout options n pwedeng piliin ng user
export type RoadType = 'single-lane' | 'double-lane' | 'intersection';

export type RoadConfig =
  | { type: 'single-lane'; lightCount: number }
  | { type: 'double-lane'; lightsPerLane: number }
  | { type: 'intersection' };

export type ZoneRole = 'segment' | 'approach' | 'center' | 'exit';

// config ng bawat streetlight/zone kasama ung nextZones at 3-ahead/3-behind advanceTargets
export interface ZoneConfig {
  id: string;
  label: string;
  nextZones: string[];
  advanceTargets: string[];
  lane?: 'A' | 'B';
  role?: ZoneRole;
}

// vehicle n gumagalaw s kalsada (input generator lng pra s ir sensors)
export interface Vehicle {
  id: string;
  zoneId: string;
}

// live status ng isang streetlight galing diretso s sarili nyang ir at main machine
export interface ZoneLightStatus {
  zoneId: string;
  label: string;
  occupied: boolean;
  isAdvanceIlluminated: boolean;
  level: ZoneLightLevel;
  advanceRequest: AdvanceRequest;
  irState: IRState;
  irOutput: IROutput;
  mainState: MainState;
  mainOutput: MainOutput;
}

// pinakahuling transition ng isang machine pra s diagram at table highlight
export interface LastTransition<S extends string, I extends string> {
  from: S;
  to: S;
  input: I;
}

// serializable graph structures pra s frontend reactflow diagrams
export interface GraphNode<S extends string, O> {
  id: S;
  label: S;
  output: O;
  isInitial: boolean;
  isActive: boolean;
}

export interface GraphEdge<S extends string, I extends string> {
  id: string;
  from: S;
  to: S;
  inputs: I[];
  label: string;
  isSelfLoop: boolean;
  isActive: boolean;
}

export interface MachineGraph<S extends string, I extends string, O> {
  id: string;
  title: string;
  initialState: S;
  activeState: S;
  activeOutput: O;
  lastTransition: LastTransition<S, I> | null;
  nodes: GraphNode<S, O>[];
  edges: GraphEdge<S, I>[];
}

// road topology graph export pra s visualization
export interface RoadGraphNode {
  id: string;
  label: string;
  lane?: 'A' | 'B';
  role?: ZoneRole;
  occupied: boolean;
  isAdvanceIlluminated: boolean;
  level: ZoneLightLevel;
  advanceRequest: AdvanceRequest;
  mainState: MainState;
}

export interface RoadGraphEdge {
  id: string;
  from: string;
  to: string;
}

export interface RoadGraph {
  roadType: RoadType;
  nodes: RoadGraphNode[];
  edges: RoadGraphEdge[];
}

// kumpletong 2n+1 graph export (1 lux + n ir + n main + road)
export interface SimulationGraphs {
  lux: MachineGraph<LuxState, LuxInput, LuxOutput>;
  ir: Record<string, MachineGraph<IRState, IRInput, IROutput>>;
  main: Record<string, MachineGraph<MainState, MainInput, MainOutput>>;
  road: RoadGraph;
}

// buong live state snapshot n kinukuha ng react frontend
export interface SimulationSnapshot {
  roadConfig: RoadConfig;
  zones: ZoneConfig[];
  luxValue: number | null;
  luxCategory: LuxInput | null;
  weatherPreset: WeatherPreset | null;
  luxState: LuxState;
  luxOutput: LuxOutput;
  mainStates: Record<string, MainState>;
  mainOutputs: Record<string, MainOutput>;
  vehicles: Vehicle[];
  zoneLights: ZoneLightStatus[];
  logs: TransitionLogEntry[];
}

// types pra s jflap-compatible fast run sequence evaluator
export interface EvaluationStep<S extends string, I extends string, O> {
  step: number;
  fromState: S;
  input: I;
  toState: S;
  output: O;
}

export interface EvaluationResult<S extends string, I extends string, O> {
  initialState: S;
  initialOutput: O;
  inputs: I[];
  states: S[];
  outputs: O[];
  steps: EvaluationStep<S, I, O>[];
  finalState: S;
  finalOutput: O;
}

// input events tsaka trace output pra s pure 2n+1 coupled evaluation
export type CoupledEvent =
  | { type: 'lux'; value: number }
  | { type: 'preset'; preset: WeatherPreset }
  | { type: 'ir'; zoneId: string; input: IRInput };

export interface CoupledTraceStep {
  step: number;
  event: CoupledEvent;
  luxCategory?: LuxInput;
  luxTransition?: TransitionResult<LuxState, LuxInput, LuxOutput>;
  irTransitions: Array<TransitionResult<IRState, IRInput, IROutput> & { zoneId: string }>;
  mainTransitions: Array<
    TransitionResult<MainState, MainInput, MainOutput> & { zoneId: string }
  >;
  mainStates: Record<string, MainState>;
  mainOutputs: Record<string, MainOutput>;
}

export interface CoupledTraceResult {
  roadConfig: RoadConfig;
  zones: ZoneConfig[];
  steps: CoupledTraceStep[];
  finalMainStates: Record<string, MainState>;
  finalMainOutputs: Record<string, MainOutput>;
}

// formal 6-tuple metadata export ng tatlong machine
export interface MachineDefinition<S extends string, I extends string, O> {
  id: MachineKind;
  title: string;
  states: S[];
  inputAlphabet: I[];
  outputAlphabet: O[];
  initialState: S;
  outputs: Record<S, O>;
}

export interface MachineDefinitions {
  lux: MachineDefinition<LuxState, LuxInput, LuxOutput>;
  ir: MachineDefinition<IRState, IRInput, IROutput>;
  main: MachineDefinition<MainState, MainInput, MainOutput>;
}

// 2d transition table structures pra s live cell highlighting
export interface TransitionTableCell<S extends string, I extends string> {
  input: I;
  nextState: S;
  isSelfLoop: boolean;
  isUndefined: boolean;
  isActive: boolean;
}

export interface TransitionTableRow<S extends string, I extends string, O> {
  state: S;
  output: O;
  isInitial: boolean;
  isActive: boolean;
  cells: TransitionTableCell<S, I>[];
}

export interface TransitionTable<S extends string, I extends string, O> {
  id: string;
  title: string;
  columns: I[];
  activeState: S;
  activeOutput: O;
  lastTransition: LastTransition<S, I> | null;
  rows: TransitionTableRow<S, I, O>[];
}

export interface SimulationTransitionTables {
  lux: TransitionTable<LuxState, LuxInput, LuxOutput>;
  ir: Record<string, TransitionTable<IRState, IRInput, IROutput>>;
  main: Record<string, TransitionTable<MainState, MainInput, MainOutput>>;
}

// types pra s scripted defense scenarios at step-by-step runner
export type ScenarioAction =
  | { type: 'setLux'; value: number }
  | { type: 'setWeatherPreset'; preset: WeatherPreset }
  | { type: 'spawnVehicle'; zoneId?: string; alias?: string }
  | { type: 'stepVehicle'; alias: string; nextZoneId?: string }
  | { type: 'stepAllVehicles' }
  | { type: 'removeVehicle'; alias: string };

export interface ScenarioExpectation {
  zoneStates?: Partial<Record<string, MainState>>;
  fullZones: string[];
  requestingZones?: string[];
}

export interface ScenarioStep {
  label: string;
  action: ScenarioAction;
  expected: ScenarioExpectation;
}

export interface ScenarioDefinition {
  id: string;
  title: string;
  description: string;
  roadConfig: RoadConfig;
  steps: ScenarioStep[];
}

export interface ScenarioStepResult {
  step: number;
  label: string;
  passed: boolean;
  expected: ScenarioExpectation;
  actual: {
    zoneStates: Record<string, MainState>;
    fullZones: string[];
    requestingZones: string[];
  };
  mismatches: string[];
}

export interface ScenarioRunResult {
  scenarioId: string;
  title: string;
  passed: boolean;
  steps: ScenarioStepResult[];
}
