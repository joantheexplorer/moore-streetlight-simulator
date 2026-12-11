import type {
  LastTransition,
  LuxInput,
  LuxOutput,
  LuxState,
  TransitionResult,
} from './types';

// formal states (q) tsaka inputs (sigma) ng 1 global lux sensor machine
export const LUX_STATES: readonly LuxState[] = [
  'Start',
  'Bright',
  'Moderate',
  'Dark',
];

export const LUX_INPUTS: readonly LuxInput[] = [
  'HIGH LUX',
  'MED LUX',
  'LOW LUX',
];

export const LUX_INITIAL_STATE: LuxState = 'Start';

// state-only moore outputs (lambda) ng lux machine
export const LUX_OUTPUTS: Record<LuxState, LuxOutput> = {
  Start: 'WAIT',
  Bright: 'HIGH',
  Moderate: 'MED',
  Dark: 'LOW',
};

// pareho lng target state ng bawat lux category kahit saang state galing
const LUX_INPUT_TARGET: Record<LuxInput, LuxState> = {
  'HIGH LUX': 'Bright',
  'MED LUX': 'Moderate',
  'LOW LUX': 'Dark',
};

// buong transition table (delta) ng lux machine
export const LUX_TRANSITIONS: Record<LuxState, Record<LuxInput, LuxState>> = {
  Start: { ...LUX_INPUT_TARGET },
  Bright: { ...LUX_INPUT_TARGET },
  Moderate: { ...LUX_INPUT_TARGET },
  Dark: { ...LUX_INPUT_TARGET },
};

// public interface ng lux machine instance
export interface LuxMachine {
  getState: () => LuxState;
  getOutput: () => LuxOutput;
  getLastTransition: () => LastTransition<LuxState, LuxInput> | null;
  step: (input: LuxInput) => TransitionResult<LuxState, LuxInput, LuxOutput>;
  reset: () => void;
}

// factory pra s 1 global lux sensor moore machine
export function createLuxMachine(): LuxMachine {
  let state: LuxState = LUX_INITIAL_STATE;
  let lastTransition: LastTransition<LuxState, LuxInput> | null = null;

  return {
    getState: () => state,
    getOutput: () => LUX_OUTPUTS[state],
    getLastTransition: () => lastTransition,
    // apply delta(state, input) tapos ibalik ung state-only output ng bagong state
    step(input: LuxInput) {
      const fromState = state; //state ur leaving from
      const toState = LUX_TRANSITIONS[fromState][input]; //where am i going? table
      state = toState; //here
      lastTransition = { from: fromState, to: toState, input }; //logs this for frontend

      return {
        fromState,
        input,
        toState,
        output: LUX_OUTPUTS[toState],
      };
    },
    // balik s q0 (start) pag ni-reset ung simulation
    reset() {
      state = LUX_INITIAL_STATE;
      lastTransition = null;
    },
  };
}
