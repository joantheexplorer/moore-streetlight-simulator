import {
  IR_INITIAL_STATE,
  IR_INPUTS,
  IR_OUTPUTS,
  IR_STATES,
  IR_TRANSITIONS,
} from './irMachine';
import {
  LUX_INITIAL_STATE,
  LUX_INPUTS,
  LUX_OUTPUTS,
  LUX_STATES,
  LUX_TRANSITIONS,
} from './luxMachine';
import {
  MAIN_DEFINED_TRANSITIONS,
  MAIN_INITIAL_STATE,
  MAIN_INPUTS,
  MAIN_OUTPUTS,
  MAIN_STATES,
  resolveMainTransition,
} from './mainMachine';
import {
  cloneOutput,
  type GraphEdge,
  type GraphNode,
  type IRInput,
  type IROutput,
  type IRState,
  type LastTransition,
  type LuxInput,
  type LuxOutput,
  type LuxState,
  type MachineDefinitions,
  type MachineGraph,
  type MainInput,
  type MainOutput,
  type MainState,
  type RoadGraph,
  type RoadType,
  type SimulationGraphs,
  type SimulationTransitionTables,
  type TransitionTable,
  type ZoneConfig,
  type ZoneLightStatus,
} from './types';

// shared spec pra makagawa ng diagram graph o 2d table kahit aling moore machine
interface MachineGraphSpec<S extends string, I extends string, O> {
  id: string;
  title: string;
  states: readonly S[];
  inputs: readonly I[];
  initialState: S;
  outputs: Record<S, O>;
  transition: (state: S, input: I) => S;
  activeState: S;
  lastTransition: LastTransition<S, I> | null;
}

// buo ng serializable state diagram (nodes + grouped edges) pra s frontend
function buildMachineGraph<S extends string, I extends string, O>(
  spec: MachineGraphSpec<S, I, O>,
): MachineGraph<S, I, O> {
  const nodes: GraphNode<S, O>[] = spec.states.map((state) => ({
    id: state,
    label: state,
    output: cloneOutput(spec.outputs[state]),
    isInitial: state === spec.initialState,
    isActive: state === spec.activeState,
  }));

  // pinagsasama ung parehong (from -> to) edges pra di magpatong-patong ung arrows s diagram
  const grouped = new Map<string, { from: S; to: S; inputs: I[] }>();

  for (const from of spec.states) {
    for (const input of spec.inputs) {
      const to = spec.transition(from, input);
      const key = `${from}->${to}`;
      const existing = grouped.get(key);
      if (existing) {
        existing.inputs.push(input);
      } else {
        grouped.set(key, { from, to, inputs: [input] });
      }
    }
  }

  // gawing array ng edges at lagyan ng active flag ung huling tinamaan n transition
  const edges: GraphEdge<S, I>[] = Array.from(grouped.entries()).map(
    ([id, { from, to, inputs }]) => ({
      id,
      from,
      to,
      inputs,
      label: inputs.join(', '),
      isSelfLoop: from === to,
      isActive:
        spec.lastTransition !== null &&
        spec.lastTransition.from === from &&
        spec.lastTransition.to === to &&
        inputs.includes(spec.lastTransition.input),
    }),
  );

  return {
    id: spec.id,
    title: spec.title,
    initialState: spec.initialState,
    activeState: spec.activeState,
    activeOutput: cloneOutput(spec.outputs[spec.activeState]),
    lastTransition: spec.lastTransition ? { ...spec.lastTransition } : null,
    nodes,
    edges,
  };
}

// graph export pra s 1 global lux sensor machine
export function buildLuxGraph(
  activeState: LuxState,
  lastTransition: LastTransition<LuxState, LuxInput> | null,
): MachineGraph<LuxState, LuxInput, LuxOutput> {
  return buildMachineGraph({
    id: 'lux',
    title: 'Lux Sensor Machine',
    states: LUX_STATES,
    inputs: LUX_INPUTS,
    initialState: LUX_INITIAL_STATE,
    outputs: LUX_OUTPUTS,
    transition: (s, i) => LUX_TRANSITIONS[s][i],
    activeState,
    lastTransition,
  });
}

// graph export pra s isang per-zone ir sensor machine
export function buildIRGraph(
  zoneId: string,
  activeState: IRState,
  lastTransition: LastTransition<IRState, IRInput> | null,
): MachineGraph<IRState, IRInput, IROutput> {
  return buildMachineGraph({
    id: `ir:${zoneId}`,
    title: `IR Sensor (${zoneId})`,
    states: IR_STATES,
    inputs: IR_INPUTS,
    initialState: IR_INITIAL_STATE,
    outputs: IR_OUTPUTS,
    transition: (s, i) => IR_TRANSITIONS[s][i],
    activeState,
    lastTransition,
  });
}

// graph export pra s isang per-zone 6-state main controller
export function buildMainGraph(
  zoneId: string,
  activeState: MainState,
  lastTransition: LastTransition<MainState, MainInput> | null,
): MachineGraph<MainState, MainInput, MainOutput> {
  return buildMachineGraph({
    id: `main:${zoneId}`,
    title: `Main Controller (${zoneId})`,
    states: MAIN_STATES,
    inputs: MAIN_INPUTS,
    initialState: MAIN_INITIAL_STATE,
    outputs: MAIN_OUTPUTS,
    transition: resolveMainTransition,
    activeState,
    lastTransition,
  });
}

// road layout graph (zones + nextZones arrows) pra s visualization
export function buildRoadGraph(
  roadType: RoadType,
  zones: ZoneConfig[],
  zoneLights: ZoneLightStatus[],
): RoadGraph {
  const lightByZone = new Map(zoneLights.map((z) => [z.zoneId, z]));

  // lagyan ng live occupancy, light level, at main state ung bawat zone node
  const nodes = zones.map((zone) => {
    const status = lightByZone.get(zone.id);
    return {
      id: zone.id,
      label: zone.label,
      ...(zone.lane ? { lane: zone.lane } : {}),
      ...(zone.role ? { role: zone.role } : {}),
      occupied: status?.occupied ?? false,
      isAdvanceIlluminated: status?.isAdvanceIlluminated ?? false,
      level: status?.level ?? 'off',
      advanceRequest: status?.advanceRequest ?? 0,
      mainState: status?.mainState ?? MAIN_INITIAL_STATE,
    };
  });

  // edges base s nextZones adjacency list ng kalsada
  const edges = zones.flatMap((zone) =>
    zone.nextZones.map((nextId) => ({
      id: `${zone.id}->${nextId}`,
      from: zone.id,
      to: nextId,
    })),
  );

  return { roadType, nodes, edges };
}

// formal 6-tuple metadata (q, sigma, delta, q0, lambda) ng tatlong moore machine
export function getMachineDefinitions(): MachineDefinitions {
  const mainOutputs = Object.fromEntries(
    MAIN_STATES.map((s) => [s, cloneOutput(MAIN_OUTPUTS[s])]),
  ) as Record<MainState, MainOutput>;

  return {
    lux: {
      id: 'lux',
      title: 'Lux Sensor Machine',
      states: [...LUX_STATES],
      inputAlphabet: [...LUX_INPUTS],
      outputAlphabet: LUX_STATES.map((s) => LUX_OUTPUTS[s]),
      initialState: LUX_INITIAL_STATE,
      outputs: { ...LUX_OUTPUTS },
    },
    ir: {
      id: 'ir',
      title: 'Infrared Sensor Machine',
      states: [...IR_STATES],
      inputAlphabet: [...IR_INPUTS],
      outputAlphabet: IR_STATES.map((s) => IR_OUTPUTS[s]),
      initialState: IR_INITIAL_STATE,
      outputs: { ...IR_OUTPUTS },
    },
    main: {
      id: 'main',
      title: 'Main Streetlight Controller',
      states: [...MAIN_STATES],
      inputAlphabet: [...MAIN_INPUTS],
      outputAlphabet: MAIN_STATES.map((s) => cloneOutput(MAIN_OUTPUTS[s])),
      initialState: MAIN_INITIAL_STATE,
      outputs: mainOutputs,
    },
  };
}

interface TransitionTableSpec<S extends string, I extends string, O>
  extends MachineGraphSpec<S, I, O> {
  isUndefined?: (state: S, input: I) => boolean;
}

// buo ng 2d transition table (rows = states, cols = inputs) n may active cell highlight
function buildTransitionTable<S extends string, I extends string, O>(
  spec: TransitionTableSpec<S, I, O>,
): TransitionTable<S, I, O> {
  const rows = spec.states.map((state) => ({
    state,
    output: cloneOutput(spec.outputs[state]),
    isInitial: state === spec.initialState,
    isActive: state === spec.activeState,
    cells: spec.inputs.map((input) => {
      const nextState = spec.transition(state, input);
      return {
        input,
        nextState,
        isSelfLoop: nextState === state,
        isUndefined: spec.isUndefined ? spec.isUndefined(state, input) : false,
        // highlight lng ung eksaktong (from, input) cell n huling tinamaan
        isActive:
          spec.lastTransition !== null &&
          spec.lastTransition.from === state &&
          spec.lastTransition.input === input,
      };
    }),
  }));

  return {
    id: spec.id,
    title: spec.title,
    columns: [...spec.inputs],
    activeState: spec.activeState,
    activeOutput: cloneOutput(spec.outputs[spec.activeState]),
    lastTransition: spec.lastTransition ? { ...spec.lastTransition } : null,
    rows,
  };
}

// 2d transition table pra s lux sensor machine
export function buildLuxTable(
  activeState: LuxState,
  lastTransition: LastTransition<LuxState, LuxInput> | null,
): TransitionTable<LuxState, LuxInput, LuxOutput> {
  return buildTransitionTable({
    id: 'lux',
    title: 'Lux Sensor Machine',
    states: LUX_STATES,
    inputs: LUX_INPUTS,
    initialState: LUX_INITIAL_STATE,
    outputs: LUX_OUTPUTS,
    transition: (s, i) => LUX_TRANSITIONS[s][i],
    activeState,
    lastTransition,
  });
}

// 2d transition table pra s per-zone ir sensor machine
export function buildIRTable(
  zoneId: string,
  activeState: IRState,
  lastTransition: LastTransition<IRState, IRInput> | null,
): TransitionTable<IRState, IRInput, IROutput> {
  return buildTransitionTable({
    id: `ir:${zoneId}`,
    title: `IR Sensor (${zoneId})`,
    states: IR_STATES,
    inputs: IR_INPUTS,
    initialState: IR_INITIAL_STATE,
    outputs: IR_OUTPUTS,
    transition: (s, i) => IR_TRANSITIONS[s][i],
    activeState,
    lastTransition,
  });
}

// 2d transition table pra s per-zone 6-state main controller (markado ung mga Ø self-loop)
export function buildMainTable(
  zoneId: string,
  activeState: MainState,
  lastTransition: LastTransition<MainState, MainInput> | null,
): TransitionTable<MainState, MainInput, MainOutput> {
  return buildTransitionTable({
    id: `main:${zoneId}`,
    title: `Main Controller (${zoneId})`,
    states: MAIN_STATES,
    inputs: MAIN_INPUTS,
    initialState: MAIN_INITIAL_STATE,
    outputs: MAIN_OUTPUTS,
    transition: resolveMainTransition,
    isUndefined: (s, i) => MAIN_DEFINED_TRANSITIONS[s][i] === undefined,
    activeState,
    lastTransition,
  });
}

// pag walang pinasang live graphs, initial-state tables muna ibabalik bilang reference
export function getTransitionTables(
  graphs?: SimulationGraphs,
): SimulationTransitionTables {
  if (!graphs) {
    return {
      lux: buildLuxTable(LUX_INITIAL_STATE, null),
      ir: { default: buildIRTable('default', IR_INITIAL_STATE, null) },
      main: { default: buildMainTable('default', MAIN_INITIAL_STATE, null) },
    };
  }

  // convert bawat live ir graph papuntang 2d table
  const ir: SimulationTransitionTables['ir'] = {};
  for (const [zoneId, irGraph] of Object.entries(graphs.ir)) {
    ir[zoneId] = buildIRTable(zoneId, irGraph.activeState, irGraph.lastTransition);
  }

  // convert bawat live main graph papuntang 2d table
  const main: SimulationTransitionTables['main'] = {};
  for (const [zoneId, mainGraph] of Object.entries(graphs.main)) {
    main[zoneId] = buildMainTable(
      zoneId,
      mainGraph.activeState,
      mainGraph.lastTransition,
    );
  }

  return {
    lux: buildLuxTable(graphs.lux.activeState, graphs.lux.lastTransition),
    ir,
    main,
  };
}
