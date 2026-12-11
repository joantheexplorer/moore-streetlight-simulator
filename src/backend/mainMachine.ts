import type {
  LastTransition,
  MainInput,
  MainOutput,
  MainState,
  TransitionResult,
} from './types';

// setup ng 6-state pure moore machine pra s bawat streetlight (q0 hanggang q5)
export const MAIN_STATES: readonly MainState[] = [
  'Check',
  'Daytime',
  'Dim-Mode',
  'Baseline-Mode',
  'Object-Detected',
  'Advance-Illumination',
];

// 7 inputs ng bawat per-zone main controller
export const MAIN_INPUTS: readonly MainInput[] = [
  'HIGH',
  'MED',
  'LOW',
  'SIG_DETECT',
  'SIG_CLEAR',
  'ADVANCE_IN',
  'ADVANCE_CLEAR',
];

export const MAIN_INITIAL_STATE: MainState = 'Check';

// state-only outputs (lambda): q4 lng naglalabas ng advanceRequest=1 pra di mag-cascade ung q5
export const MAIN_OUTPUTS: Record<MainState, MainOutput> = {
  Check: { zoneLight: 'off', advanceRequest: 0 },
  Daytime: { zoneLight: 'off', advanceRequest: 0 },
  'Dim-Mode': { zoneLight: 'dim', advanceRequest: 0 },
  'Baseline-Mode': { zoneLight: 'normal', advanceRequest: 0 },
  'Object-Detected': { zoneLight: 'full', advanceRequest: 1 },
  'Advance-Illumination': { zoneLight: 'full', advanceRequest: 0 },
};


//transition table
export const MAIN_DEFINED_TRANSITIONS: Record<
  MainState,
  Partial<Record<MainInput, MainState>>
> = {
  // q0 (check): naghihintay muna ng unang lux reading bago pumasok s kahit anong mode
  Check: {
    HIGH: 'Daytime',
    MED: 'Dim-Mode',
    LOW: 'Baseline-Mode',
  },
  // q1 (daytime): pinapansin lng ung lux, deadma s sasakyan at advance requests
  Daytime: {
    HIGH: 'Daytime',
    MED: 'Dim-Mode',
    LOW: 'Baseline-Mode',
  },
  // q2 (dim-mode): pwedeng tumaas s q4 pag may lokal n kotse o q5 pag may advance_in
  'Dim-Mode': {
    HIGH: 'Daytime',
    MED: 'Dim-Mode',
    LOW: 'Baseline-Mode',
    SIG_DETECT: 'Object-Detected',
    ADVANCE_IN: 'Advance-Illumination',
  },
  // q3 (baseline-mode): same vehicle/advance transitions tulad ng q2
  'Baseline-Mode': {
    HIGH: 'Daytime',
    MED: 'Dim-Mode',
    LOW: 'Baseline-Mode',
    SIG_DETECT: 'Object-Detected',
    ADVANCE_IN: 'Advance-Illumination',
  },
  // q4 (object-detected): mas priority ung local detection kaysa advance_in / advance_clear
  'Object-Detected': {
    HIGH: 'Daytime',
    SIG_DETECT: 'Object-Detected',
    SIG_CLEAR: 'Baseline-Mode',
  },
  // q5 (advance-illumination): walang kotse dito kaya advance_clear lng nagbabalik s q3
  'Advance-Illumination': {
    HIGH: 'Daytime',
    SIG_DETECT: 'Object-Detected',
    ADVANCE_IN: 'Advance-Illumination',
    ADVANCE_CLEAR: 'Baseline-Mode',
  },
};

// total transition function: pag undefined (Ø) stay lng s current state
export function resolveMainTransition(state: MainState, input: MainInput): MainState {
  return MAIN_DEFINED_TRANSITIONS[state][input] ?? state; //stay current state
}

// public interface ng isang dedicated main moore machine per streetlight
export interface MainMooreMachine {
  readonly zoneId?: string;
  getState: () => MainState;
  getOutput: () => MainOutput;
  getLastTransition: () => LastTransition<MainState, MainInput> | null;
  step: (input: MainInput) => TransitionResult<MainState, MainInput, MainOutput>;
  reset: () => void;
}

// moore contr for main (what it returns for other files)oller
export function createMainMachine(zoneId?: string): MainMooreMachine {
  let state: MainState = MAIN_INITIAL_STATE;
  let lastTransition: LastTransition<MainState, MainInput> | null = null;

  return {
    ...(zoneId !== undefined ? { zoneId } : {}),
    getState: () => state,
    // bagong copy ng output object pra di ma-edit ung MAIN_OUTPUTS constant
    getOutput: () => ({ ...MAIN_OUTPUTS[state] }),
    getLastTransition: () => lastTransition,
    // step ng isang input at ibalik ung bagong state-only output
    step(input: MainInput) {
      const fromState = state;
      const toState = resolveMainTransition(fromState, input);
      state = toState;
      lastTransition = { from: fromState, to: toState, input };

      return {
        fromState,
        input,
        toState,
        output: { ...MAIN_OUTPUTS[toState] },
      };
    },
    // balik s q0 (check) pag ni-reset ung simulator
    reset() {
      state = MAIN_INITIAL_STATE;
      lastTransition = null;
    },
  };
}
