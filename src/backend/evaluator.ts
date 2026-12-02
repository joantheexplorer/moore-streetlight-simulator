import {
  createIRMachine,
  IR_INITIAL_STATE,
  IR_OUTPUTS,
  IR_TRANSITIONS,
  type IRMachine,
} from './irMachine';
import { classifyLux, getPresetLux } from './luxClassifier';
import {
  createLuxMachine,
  LUX_INITIAL_STATE,
  LUX_OUTPUTS,
  LUX_TRANSITIONS,
} from './luxMachine';
import {
  createMainMachine,
  MAIN_INITIAL_STATE,
  MAIN_OUTPUTS,
  resolveMainTransition,
} from './mainMachine';
import { buildRoad } from './roadBuilder';
import type {
  CoupledEvent,
  CoupledTraceResult,
  CoupledTraceStep,
  EvaluationResult,
  EvaluationStep,
  IRInput,
  IROutput,
  IRState,
  LuxInput,
  LuxOutput,
  LuxState,
  MainInput,
  MainOutput,
  MainState,
  RoadConfig,
  TransitionResult,
} from './types';

// sa moore machine (pati jflap 7.1), n inputs = n + 1 states at outputs simula q0 / λ(q0)
function evaluateSequence<S extends string, I extends string, O extends string>(
  initialState: S,
  outputsMap: Record<S, O>,
  transition: (state: S, input: I) => S,
  inputs: readonly I[],
): EvaluationResult<S, I, O> {
  const initialOutput = outputsMap[initialState];
  const states: S[] = [initialState];
  const outputs: O[] = [initialOutput];
  const steps: EvaluationStep<S, I, O>[] = [];

  let currentState = initialState;

  for (let i = 0; i < inputs.length; i++) {
    const input = inputs[i];
    const toState = transition(currentState, input);
    const output = outputsMap[toState];

    steps.push({
      step: i + 1,
      fromState: currentState,
      input,
      toState,
      output,
    });

    states.push(toState);
    outputs.push(output);
    currentState = toState;
  }

  return {
    initialState,
    initialOutput,
    inputs: [...inputs],
    states,
    outputs,
    steps,
    finalState: currentState,
    finalOutput: outputsMap[currentState],
  };
}

export function evaluateLuxSequence(
  inputs: readonly LuxInput[],
): EvaluationResult<LuxState, LuxInput, LuxOutput> {
  return evaluateSequence(
    LUX_INITIAL_STATE,
    LUX_OUTPUTS,
    (state, input) => LUX_TRANSITIONS[state][input],
    inputs,
  );
}

export function evaluateIRSequence(
  inputs: readonly IRInput[],
): EvaluationResult<IRState, IRInput, IROutput> {
  return evaluateSequence(
    IR_INITIAL_STATE,
    IR_OUTPUTS,
    (state, input) => IR_TRANSITIONS[state][input],
    inputs,
  );
}

export function evaluateMainSequence(
  inputs: readonly MainInput[],
): EvaluationResult<MainState, MainInput, MainOutput> {
  return evaluateSequence(
    MAIN_INITIAL_STATE,
    MAIN_OUTPUTS,
    resolveMainTransition,
    inputs,
  );
}

// hiwalay sa live simulator para pwedeng i-feed diretso ung mainInputs sa jflap
export function evaluateCoupledSequence(
  roadConfig: RoadConfig,
  events: readonly CoupledEvent[],
): CoupledTraceResult {
  const zones = buildRoad(roadConfig);
  const luxMachine = createLuxMachine();
  const mainMachine = createMainMachine();
  const irMachines: Record<string, IRMachine> = {};

  for (const zone of zones) {
    irMachines[zone.id] = createIRMachine(zone.id);
  }

  const getAggregatedIR = (): IROutput => {
    for (const zone of zones) {
      if (irMachines[zone.id].getOutput() === 'SIG_DETECT') {
        return 'SIG_DETECT';
      }
    }
    return 'SIG_CLEAR';
  };

  const initialMainState = mainMachine.getState();
  const initialMainOutput = mainMachine.getOutput();
  const mainInputs: MainInput[] = [];
  const mainStates: MainState[] = [initialMainState];
  const mainOutputs: MainOutput[] = [initialMainOutput];
  const steps: CoupledTraceStep[] = [];

  const pushMain = (
    input: MainInput,
    bucket: TransitionResult<MainState, MainInput, MainOutput>[],
  ) => {
    const res = mainMachine.step(input);
    bucket.push(res);
    mainInputs.push(input);
    mainStates.push(res.toState);
    mainOutputs.push(res.output);
    return res;
  };

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    const mainTransitions: TransitionResult<MainState, MainInput, MainOutput>[] = [];

    if (event.type === 'lux' || event.type === 'preset') {
      const luxValue = event.type === 'preset' ? getPresetLux(event.preset) : event.value;
      const luxCategory = classifyLux(luxValue);
      const luxTransition = luxMachine.step(luxCategory);

      if (luxTransition.output !== 'WAIT') {
        const mainRes = pushMain(luxTransition.output, mainTransitions);

        // pag lumipat pa-dim/baseline habang may occupied zone pa, i-apply agad ung active ir
        if (
          getAggregatedIR() === 'SIG_DETECT' &&
          (mainRes.toState === 'Dim-Mode' || mainRes.toState === 'Baseline-Mode')
        ) {
          pushMain('SIG_DETECT', mainTransitions);
        }
      }

      steps.push({
        step: i + 1,
        event,
        luxCategory,
        luxTransition,
        aggregatedIR: getAggregatedIR(),
        mainTransitions,
        mainState: mainMachine.getState(),
        mainOutput: mainMachine.getOutput(),
      });
    } else {
      const ir = irMachines[event.zoneId];
      if (!ir) {
        throw new Error(`Invalid zoneId in coupled sequence: ${event.zoneId}`);
      }

      const irRes = ir.step(event.input);
      const aggregatedIR = getAggregatedIR();
      pushMain(aggregatedIR, mainTransitions);

      steps.push({
        step: i + 1,
        event,
        irTransition: { ...irRes, zoneId: event.zoneId },
        aggregatedIR,
        mainTransitions,
        mainState: mainMachine.getState(),
        mainOutput: mainMachine.getOutput(),
      });
    }
  }

  return {
    roadConfig: { ...roadConfig },
    initialMainState,
    initialMainOutput,
    mainInputs,
    mainStates,
    mainOutputs,
    steps,
    finalMainState: mainMachine.getState(),
    finalMainOutput: mainMachine.getOutput(),
  };
}
