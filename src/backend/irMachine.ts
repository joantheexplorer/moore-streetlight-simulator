import type {
  IRInput,
  IROutput,
  IRState,
  LastTransition,
  TransitionResult,
} from './types';

// formal states (q) tsaka inputs (sigma) ng per-zone ir sensor machine
export const IR_STATES: readonly IRState[] = ['Zone Clear', 'Zone Occupied'];
export const IR_INPUTS: readonly IRInput[] = ['CLEAR', 'DETECT'];
export const IR_INITIAL_STATE: IRState = 'Zone Clear';

// state-only moore outputs (lambda): sig_clear pag walang kotse, sig_detect pag meron
export const IR_OUTPUTS: Record<IRState, IROutput> = {
  'Zone Clear': 'SIG_CLEAR',
  'Zone Occupied': 'SIG_DETECT',
};

// buong transition table (delta) ng ir machine
export const IR_TRANSITIONS: Record<IRState, Record<IRInput, IRState>> = {
  'Zone Clear': {
    CLEAR: 'Zone Clear',
    DETECT: 'Zone Occupied',
  },
  'Zone Occupied': {
    CLEAR: 'Zone Clear',
    DETECT: 'Zone Occupied',
  },
};

// public interface ng isang per-zone ir machine what it returns for other files
export interface IRMachine {
  readonly zoneId: string;
  getState: () => IRState;
  getOutput: () => IROutput;
  getLastTransition: () => LastTransition<IRState, IRInput> | null;
  step: (input: IRInput) => TransitionResult<IRState, IRInput, IROutput>;
  reset: () => void;
}

// factory pra s isang independent ir sensor moore machine per streetlight/zone
export function createIRMachine(zoneId: string): IRMachine {
  let state: IRState = IR_INITIAL_STATE;
  let lastTransition: LastTransition<IRState, IRInput> | null = null;

  return {
    zoneId,
    getState: () => state,
    getOutput: () => IR_OUTPUTS[state],
    getLastTransition: () => lastTransition,
    // lipat ng state base s local clear/detect input at ibalik ung bagong ir signal
    step(input: IRInput) {
      const fromState = state; //current 
      const toState = IR_TRANSITIONS[fromState][input]; //looks up 
      state = toState; //next
      lastTransition = { from: fromState, to: toState, input }; //logs

      return {
        fromState,
        input,
        toState,
        output: IR_OUTPUTS[toState],
      };
    },
    // balik s zone clear pag nag-reset
    reset() {
      state = IR_INITIAL_STATE;
      lastTransition = null;
    },
  };
}
