export type LuxInput = 'HIGH LUX' | 'MED LUX' | 'LOW LUX';
export type LuxState = 'Start' | 'Bright' | 'Moderate' | 'Dark';
export type LuxOutput = 'WAIT' | 'HIGH' | 'MED' | 'LOW';

export type WeatherPreset = 'sunny' | 'cloudy' | 'foggy' | 'rainy' | 'moonlit';

export type IRInput = 'CLEAR' | 'DETECT';
export type IRState = 'Zone Clear' | 'Zone Occupied';
export type IROutput = 'SIG_CLEAR' | 'SIG_DETECT';

export type MainInput = 'HIGH' | 'MED' | 'LOW' | 'SIG_DETECT' | 'SIG_CLEAR';
export type MainState =
  | 'Check'
  | 'Daytime'
  | 'Dim-Mode'
  | 'Baseline-Mode'
  | 'Object-Detected';
export type MainOutput =
  | 'check_sensor'
  | 'lights_off'
  | 'lights_dim'
  | 'lights_normal'
  | 'advance_illumination';

export type MachineKind = 'lux' | 'ir' | 'main';

export type AnyState = LuxState | IRState | MainState;
export type AnyInput = LuxInput | IRInput | MainInput;
export type AnyOutput = LuxOutput | IROutput | MainOutput;

export interface TransitionResult<S extends string, I extends string, O extends string> {
  fromState: S;
  input: I;
  toState: S;
  output: O;
}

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

export type RoadType = 'single-lane' | 'double-lane' | 'intersection';

export type RoadConfig =
  | { type: 'single-lane'; lightCount: number }
  | { type: 'double-lane'; lightsPerLane: number }
  | { type: 'intersection' };

export type ZoneRole = 'segment' | 'approach' | 'center' | 'exit';

export interface ZoneConfig {
  id: string;
  label: string;
  nextZones: string[];
  lane?: 'A' | 'B';
  role?: ZoneRole;
}

export interface Vehicle {
  id: string;
  zoneId: string;
}

export type ZoneLightLevel = 'off' | 'dim' | 'normal' | 'bright';

export interface ZoneLightStatus {
  zoneId: string;
  label: string;
  occupied: boolean;
  isAdvanceIlluminated: boolean;
  level: ZoneLightLevel;
  irState: IRState;
  irOutput: IROutput;
}

export interface LastTransition<S extends string, I extends string> {
  from: S;
  to: S;
  input: I;
}

export interface GraphNode<S extends string, O extends string> {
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

export interface MachineGraph<S extends string, I extends string, O extends string> {
  id: string;
  title: string;
  initialState: S;
  activeState: S;
  activeOutput: O;
  lastTransition: LastTransition<S, I> | null;
  nodes: GraphNode<S, O>[];
  edges: GraphEdge<S, I>[];
}

export interface RoadGraphNode {
  id: string;
  label: string;
  lane?: 'A' | 'B';
  role?: ZoneRole;
  occupied: boolean;
  isAdvanceIlluminated: boolean;
  level: ZoneLightLevel;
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

export interface SimulationGraphs {
  lux: MachineGraph<LuxState, LuxInput, LuxOutput>;
  ir: Record<string, MachineGraph<IRState, IRInput, IROutput>>;
  main: MachineGraph<MainState, MainInput, MainOutput>;
  road: RoadGraph;
}

export interface SimulationSnapshot {
  roadConfig: RoadConfig;
  zones: ZoneConfig[];
  luxValue: number | null;
  luxCategory: LuxInput | null;
  weatherPreset: WeatherPreset | null;
  luxState: LuxState;
  luxOutput: LuxOutput;
  mainState: MainState;
  mainOutput: MainOutput;
  aggregatedIR: IROutput;
  vehicles: Vehicle[];
  zoneLights: ZoneLightStatus[];
  logs: TransitionLogEntry[];
}

export interface EvaluationStep<S extends string, I extends string, O extends string> {
  step: number;
  fromState: S;
  input: I;
  toState: S;
  output: O;
}

export interface EvaluationResult<S extends string, I extends string, O extends string> {
  initialState: S;
  initialOutput: O;
  inputs: I[];
  states: S[];
  outputs: O[];
  steps: EvaluationStep<S, I, O>[];
  finalState: S;
  finalOutput: O;
}

export type CoupledEvent =
  | { type: 'lux'; value: number }
  | { type: 'preset'; preset: WeatherPreset }
  | { type: 'ir'; zoneId: string; input: IRInput };

export interface CoupledTraceStep {
  step: number;
  event: CoupledEvent;
  luxCategory?: LuxInput;
  luxTransition?: TransitionResult<LuxState, LuxInput, LuxOutput>;
  irTransition?: TransitionResult<IRState, IRInput, IROutput> & { zoneId: string };
  aggregatedIR: IROutput;
  mainTransitions: TransitionResult<MainState, MainInput, MainOutput>[];
  mainState: MainState;
  mainOutput: MainOutput;
}

export interface CoupledTraceResult {
  roadConfig: RoadConfig;
  initialMainState: MainState;
  initialMainOutput: MainOutput;
  mainInputs: MainInput[];
  mainStates: MainState[];
  mainOutputs: MainOutput[];
  steps: CoupledTraceStep[];
  finalMainState: MainState;
  finalMainOutput: MainOutput;
}

export interface MachineDefinition<
  S extends string,
  I extends string,
  O extends string,
> {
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

export interface TransitionTableCell<S extends string, I extends string> {
  input: I;
  nextState: S;
  isSelfLoop: boolean;
  isUndefined: boolean;
  isActive: boolean;
}

export interface TransitionTableRow<
  S extends string,
  I extends string,
  O extends string,
> {
  state: S;
  output: O;
  isInitial: boolean;
  isActive: boolean;
  cells: TransitionTableCell<S, I>[];
}

export interface TransitionTable<
  S extends string,
  I extends string,
  O extends string,
> {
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
  main: TransitionTable<MainState, MainInput, MainOutput>;
}

export type ScenarioAction =
  | { type: 'setLux'; value: number }
  | { type: 'setWeatherPreset'; preset: WeatherPreset }
  | { type: 'spawnVehicle'; zoneId?: string; alias?: string }
  | { type: 'stepVehicle'; alias: string; nextZoneId?: string }
  | { type: 'stepAllVehicles' }
  | { type: 'removeVehicle'; alias: string };

export interface ScenarioExpectation {
  mainState: MainState;
  mainOutput: MainOutput;
  brightZones: string[];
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
  actual: ScenarioExpectation;
  mismatches: string[];
}

export interface ScenarioRunResult {
  scenarioId: string;
  title: string;
  passed: boolean;
  steps: ScenarioStepResult[];
}
