import { useState } from 'react';
import {
  FiCheckCircle,
  FiFastForward,
  FiPlay,
  FiRotateCcw,
  FiShield,
  FiSkipForward,
  FiXCircle,
} from 'react-icons/fi';

import { runAllScenarios } from '../../backend';
import type {
  ScenarioDefinition,
  ScenarioRunResult,
} from '../../backend/types';

import type { ScenarioRunner } from '../../backend/scenarios';
import Button from '../ui/Button';

interface Props {
  scenarios: readonly ScenarioDefinition[];

  progress: ReturnType<ScenarioRunner['getProgress']> | null;
  result: ScenarioRunResult | null;

  startScenario: (scenario: ScenarioDefinition) => void;
  nextScenarioStep: () => void;
  runRemainingScenarioSteps: () => void;
  resetScenario: () => void;
}

function DefenseScenarioControls({
  scenarios,
  progress,
  result,
  startScenario,
  nextScenarioStep,
  runRemainingScenarioSteps,
  resetScenario,
}: Props) {
  const [selectedScenarioId, setSelectedScenarioId] = useState(
    scenarios[0]?.id ?? '',
  );
  const [batchResults, setBatchResults] = useState<ScenarioRunResult[] | null>(
    null,
  );

  const selectedScenario = scenarios.find(
    (scenario) => scenario.id === selectedScenarioId,
  );

  const isStarted = progress !== null;
  const isDone = progress !== null && progress.current >= progress.total;

  const handleStart = () => {
    if (!selectedScenario) return;
    startScenario(selectedScenario);
  };

  const handleVerifyAll = () => {
    setBatchResults(runAllScenarios());
  };

  const neutralButtonStyle = {
    backgroundColor: 'var(--color-surface-elevated)',
    borderColor: 'var(--color-border)',
    color: 'var(--color-text)',
  };

  const primaryButtonStyle = {
    backgroundColor: 'var(--color-primary)',
    borderColor: 'var(--color-primary)',
    color: 'var(--color-text-inverse)',
  };

  return (
    <div className="@container flex min-h-0 flex-1 flex-col gap-2.5">
      {/* SCENARIO SELECTOR */}
      <div
        className="shrink-0 space-y-1.5 rounded-lg border p-2.5"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="scenario-select"
            className="block text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Defense Scenario
          </label>

          <Button
            variant="secondary"
            onClick={handleVerifyAll}
            title="Run all defense scenarios in batch"
            className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-primary-text)',
            }}
          >
            <FiShield size={10} aria-hidden="true" />
            <span>Verify All</span>
          </Button>
        </div>

        {batchResults && (
          <div
            className="flex flex-wrap items-center justify-between gap-1.5 rounded-md border px-2 py-1 text-[11px]"
            style={{
              backgroundColor: batchResults.every((r) => r.passed)
                ? 'var(--color-success-subtle)'
                : 'var(--color-danger-subtle)',
              borderColor: batchResults.every((r) => r.passed)
                ? 'var(--color-success)'
                : 'var(--color-danger)',
              color: batchResults.every((r) => r.passed)
                ? 'var(--color-success)'
                : 'var(--color-danger)',
            }}
          >
            <span className="font-bold">
              {batchResults.filter((r) => r.passed).length} /{' '}
              {batchResults.length} scenarios passed
            </span>
            <Button
              variant="ghost"
              onClick={() => setBatchResults(null)}
              className="rounded px-1.5 py-0.5 text-[10px] underline opacity-85 hover:opacity-100"
            >
              Dismiss
            </Button>
          </div>
        )}

        <select
          id="scenario-select"
          value={selectedScenarioId}
          onChange={(event) => {
            resetScenario();
            setSelectedScenarioId(event.target.value);
          }}
          className="w-full rounded-lg border px-2.5 py-1.5 text-xs font-medium outline-none transition focus:ring-2"
          style={{
            backgroundColor: 'var(--color-surface-inset)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text)',
          }}
        >
          {scenarios.map((scenario) => (
            <option key={scenario.id} value={scenario.id}>
              {scenario.title}
            </option>
          ))}
        </select>

        {selectedScenario && (
          <p
            className="text-[11px] leading-relaxed"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {selectedScenario.description}
          </p>
        )}
      </div>

      {/* COMPACT EXECUTION TOOLBAR */}
      <div className="grid shrink-0 grid-cols-2 gap-1.5 @[330px]:grid-cols-4">
        <Button
          variant="primary"
          onClick={handleStart}
          disabled={!selectedScenario}
          className="inline-flex items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40"
          style={primaryButtonStyle}
        >
          <FiPlay size={12} aria-hidden="true" />
          <span>Start</span>
        </Button>

        <Button
          variant="secondary"
          onClick={nextScenarioStep}
          disabled={!isStarted || isDone}
          className="inline-flex items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40"
          style={neutralButtonStyle}
        >
          <FiSkipForward size={12} aria-hidden="true" />
          <span>Step</span>
        </Button>

        <Button
          variant="secondary"
          onClick={runRemainingScenarioSteps}
          disabled={!isStarted || isDone}
          className="inline-flex items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40"
          style={neutralButtonStyle}
        >
          <FiFastForward size={12} aria-hidden="true" />
          <span>Run All</span>
        </Button>

        <Button
          variant="danger"
          onClick={resetScenario}
          disabled={!isStarted}
          className="inline-flex items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-danger)',
          }}
        >
          <FiRotateCcw size={12} aria-hidden="true" />
          <span>Reset</span>
        </Button>
      </div>

      {/* EMPTY STATE */}
      {!isStarted && (
        <div
          className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <p
            className="text-xs font-medium"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            No scenario running
          </p>
          <p
            className="mt-0.5 text-[11px]"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Press Start to run step-by-step verification.
          </p>
        </div>
      )}

      {/* PROGRESS & COMPACT STEPS */}
      {isStarted && progress && (
        <div className="flex min-h-0 flex-1 flex-col gap-2">
          {/* PROGRESS BAR + FINAL RESULT INLINE */}
          <div className="shrink-0 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span
                className="font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)' }}
              >
                Progress
              </span>

              <div className="flex items-center gap-2">
                {result && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold"
                    style={{
                      backgroundColor: result.passed
                        ? 'var(--color-success-subtle)'
                        : 'var(--color-danger-subtle)',
                      borderColor: result.passed
                        ? 'var(--color-success)'
                        : 'var(--color-danger)',
                      color: result.passed
                        ? 'var(--color-success)'
                        : 'var(--color-danger)',
                    }}
                  >
                    {result.passed ? (
                      <FiCheckCircle size={11} aria-hidden="true" />
                    ) : (
                      <FiXCircle size={11} aria-hidden="true" />
                    )}
                    {result.passed ? 'Passed' : 'Failed'}
                  </span>
                )}

                <span
                  className="font-semibold tabular-nums"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {progress.current} / {progress.total}
                </span>
              </div>
            </div>

            <div
              className="h-1.5 overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--color-surface-elevated)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${
                    progress.total > 0
                      ? (progress.current / progress.total) * 100
                      : 0
                  }%`,
                  backgroundColor: result
                    ? result.passed
                      ? 'var(--color-success)'
                      : 'var(--color-danger)'
                    : 'var(--color-primary)',
                }}
              />
            </div>
          </div>

          {/* SCROLLABLE STEP LIST */}
          <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
            {selectedScenario?.steps.map((step, index) => {
              const stepNumber = index + 1;
              const stepResult = progress.results.find(
                (item) => item.step === stepNumber,
              );

              return (
                <div
                  key={stepNumber}
                  className="rounded-lg border px-2.5 py-2"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    borderColor: stepResult
                      ? stepResult.passed
                        ? 'var(--color-border)'
                        : 'var(--color-danger)'
                      : 'var(--color-border-subtle)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2">
                      <span
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold tabular-nums"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          color: 'var(--color-text-secondary)',
                        }}
                      >
                        {stepNumber}
                      </span>

                      <p
                        className="text-xs font-medium leading-snug"
                        style={{ color: 'var(--color-text)' }}
                      >
                        {step.label}
                      </p>
                    </div>

                    {stepResult ? (
                      <span
                        className="shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-bold"
                        style={{
                          backgroundColor: stepResult.passed
                            ? 'var(--color-success-subtle)'
                            : 'var(--color-danger-subtle)',
                          borderColor: stepResult.passed
                            ? 'var(--color-success)'
                            : 'var(--color-danger)',
                          color: stepResult.passed
                            ? 'var(--color-success)'
                            : 'var(--color-danger)',
                        }}
                      >
                        {stepResult.passed ? 'PASS' : 'FAIL'}
                      </span>
                    ) : (
                      <span
                        className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium"
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          color: 'var(--color-text-muted)',
                        }}
                      >
                        Pending
                      </span>
                    )}
                  </div>

                  {/* COMPACT COLLAPSIBLE VERIFICATION DETAILS */}
                  {stepResult && (
                    <details
                      className="mt-1.5 pl-7"
                      open={!stepResult.passed}
                    >
                      <summary
                        className="cursor-pointer text-[11px] font-medium select-none"
                        style={{ color: 'var(--color-text-muted)' }}
                      >
                        Verification details
                      </summary>

                      <div
                        className="mt-1.5 grid gap-2 rounded-md border p-2 text-[11px] sm:grid-cols-2"
                        style={{
                          backgroundColor: 'var(--color-surface-inset)',
                          borderColor: 'var(--color-border-subtle)',
                        }}
                      >
                        <div>
                          <p
                            className="text-[10px] font-bold uppercase"
                            style={{ color: 'var(--color-text-muted)' }}
                          >
                            Expected
                          </p>
                          <p style={{ color: 'var(--color-text-secondary)' }}>
                            Full:{' '}
                            {stepResult.expected.fullZones.join(', ') || 'None'}
                          </p>
                          {stepResult.expected.requestingZones && (
                            <p style={{ color: 'var(--color-text-secondary)' }}>
                              Req:{' '}
                              {stepResult.expected.requestingZones.join(', ') ||
                                'None'}
                            </p>
                          )}
                          {stepResult.expected.zoneStates && (
                            <p style={{ color: 'var(--color-text-secondary)' }}>
                              States:{' '}
                              {Object.entries(stepResult.expected.zoneStates)
                                .map(([zone, state]) => `${zone}=${state}`)
                                .join(', ')}
                            </p>
                          )}
                        </div>

                        <div>
                          <p
                            className="text-[10px] font-bold uppercase"
                            style={{ color: 'var(--color-text-muted)' }}
                          >
                            Actual
                          </p>
                          <p style={{ color: 'var(--color-text-secondary)' }}>
                            Full:{' '}
                            {stepResult.actual.fullZones.join(', ') || 'None'}
                          </p>
                          <p style={{ color: 'var(--color-text-secondary)' }}>
                            Req:{' '}
                            {stepResult.actual.requestingZones.join(', ') ||
                              'None'}
                          </p>
                          {stepResult.expected.zoneStates && (
                            <p style={{ color: 'var(--color-text-secondary)' }}>
                              States:{' '}
                              {Object.keys(stepResult.expected.zoneStates)
                                .map(
                                  (zone) =>
                                    `${zone}=${stepResult.actual.zoneStates[zone]}`,
                                )
                                .join(', ')}
                            </p>
                          )}
                        </div>

                        {stepResult.mismatches.length > 0 && (
                          <div className="sm:col-span-2">
                            <ul
                              className="list-inside list-disc text-[11px]"
                              style={{ color: 'var(--color-danger)' }}
                            >
                              {stepResult.mismatches.map((mismatch, i) => (
                                <li key={i}>{mismatch}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </details>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default DefenseScenarioControls;
