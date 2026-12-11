import { useMemo, useState } from 'react';
import { FiArrowRight, FiPlay, FiTrash2 } from 'react-icons/fi';

import {
  evaluateCoupledSequence,
  evaluateIRSequence,
  evaluateLuxSequence,
  evaluateMainSequence,
  getMachineDefinitions,
} from '../../backend';
import {
  formatOutput,
  type AnyInput,
  type CoupledEvent,
  type IRInput,
  type LuxInput,
  type MainInput,
  type RoadConfig,
  type ZoneConfig,
} from '../../backend/types';
import Button from '../ui/Button';

type EvaluatorMode = 'lux' | 'ir' | 'main' | 'coupled';

interface SequenceEvaluatorProps {
  roadConfig: RoadConfig;
  zones: ZoneConfig[];
}

function SequenceEvaluator({ roadConfig, zones }: SequenceEvaluatorProps) {
  const definitions = useMemo(() => getMachineDefinitions(), []);
  const [mode, setMode] = useState<EvaluatorMode>('lux');

  const [luxInputs, setLuxInputs] = useState<LuxInput[]>([
    'LOW LUX',
    'MED LUX',
    'HIGH LUX',
  ]);
  const [irInputs, setIrInputs] = useState<IRInput[]>([
    'DETECT',
    'DETECT',
    'CLEAR',
  ]);
  const [mainInputs, setMainInputs] = useState<MainInput[]>([
    'LOW',
    'SIG_DETECT',
    'SIG_CLEAR',
  ]);

  const defaultZoneId = zones[0]?.id ?? 'Z1';
  const [coupledZoneId, setCoupledZoneId] = useState(defaultZoneId);
  const activeCoupledZone = zones.some((z) => z.id === coupledZoneId)
    ? coupledZoneId
    : defaultZoneId;

  const [coupledLuxInput, setCoupledLuxInput] = useState<number>(8);
  const [coupledEvents, setCoupledEvents] = useState<CoupledEvent[]>([
    { type: 'lux', value: 8 },
  ]);

  const singleResult = useMemo(() => {
    if (mode === 'lux') return evaluateLuxSequence(luxInputs);
    if (mode === 'ir') return evaluateIRSequence(irInputs);
    if (mode === 'main') return evaluateMainSequence(mainInputs);
    return null;
  }, [mode, luxInputs, irInputs, mainInputs]);

  const coupledResult = useMemo(() => {
    if (mode !== 'coupled') return null;
    try {
      return evaluateCoupledSequence(roadConfig, coupledEvents);
    } catch {
      return null;
    }
  }, [mode, roadConfig, coupledEvents]);

  const activePillStyle = {
    backgroundColor: 'var(--color-primary)',
    borderColor: 'var(--color-primary)',
    color: 'var(--color-text-inverse)',
  };

  const inactivePillStyle = {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    color: 'var(--color-text-secondary)',
  };

  const handleAppendInput = (input: AnyInput) => {
    if (mode === 'lux') {
      setLuxInputs((prev) => [...prev, input as LuxInput]);
    } else if (mode === 'ir') {
      setIrInputs((prev) => [...prev, input as IRInput]);
    } else if (mode === 'main') {
      setMainInputs((prev) => [...prev, input as MainInput]);
    }
  };

  const handleClear = () => {
    if (mode === 'lux') setLuxInputs([]);
    else if (mode === 'ir') setIrInputs([]);
    else if (mode === 'main') setMainInputs([]);
    else setCoupledEvents([]);
  };

  const currentAlphabet: AnyInput[] =
    mode === 'lux'
      ? definitions.lux.inputAlphabet
      : mode === 'ir'
        ? definitions.ir.inputAlphabet
        : mode === 'main'
          ? definitions.main.inputAlphabet
          : [];

  const currentInputs: AnyInput[] =
    mode === 'lux'
      ? luxInputs
      : mode === 'ir'
        ? irInputs
        : mode === 'main'
          ? mainInputs
          : [];

  return (
    <div className="space-y-3">
      {/* MODE SWITCHER */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Sequence evaluator mode"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border p-1"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          {(
            [
              { id: 'lux', label: 'Lux Sequence' },
              { id: 'ir', label: 'IR Sequence' },
              { id: 'main', label: 'Main Sequence' },
              { id: 'coupled', label: 'Coupled 2n+1' },
            ] as const
          ).map((item) => {
            const isActive = mode === item.id;
            return (
              <Button
                key={item.id}
                variant="tab"
                active={isActive}
                role="tab"
                aria-selected={isActive}
                onClick={() => setMode(item.id)}
                className="rounded-md border px-2.5 py-1 text-xs font-semibold"
                style={isActive ? activePillStyle : inactivePillStyle}
              >
                {item.label}
              </Button>
            );
          })}
        </div>

        <Button
          variant="danger"
          onClick={handleClear}
          className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-danger)',
          }}
        >
          <FiTrash2 size={12} aria-hidden="true" />
          <span>Clear Sequence</span>
        </Button>
      </div>

      {/* INPUT BUILDER */}
      <div
        className="space-y-2.5 rounded-lg border p-3"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
          borderColor: 'var(--color-border)',
        }}
      >
        {mode !== 'coupled' ? (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="mr-1 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)' }}
              >
                Append Input:
              </span>
              {currentAlphabet.map((input) => (
                <Button
                  key={input}
                  variant="secondary"
                  onClick={() => handleAppendInput(input)}
                  className="rounded-md border px-2 py-1 font-mono text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                >
                  + {input}
                </Button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)' }}
              >
                Sequence ({currentInputs.length}):
              </span>
              {currentInputs.length === 0 ? (
                <span style={{ color: 'var(--color-text-muted)' }}>
                  Empty (initial state only)
                </span>
              ) : (
                currentInputs.map((inp, idx) => (
                  <span
                    key={`${inp}-${idx}`}
                    className="rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--color-primary-subtle)',
                      borderColor: 'var(--color-primary-muted)',
                      color: 'var(--color-primary-text)',
                    }}
                  >
                    {inp}
                  </span>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="coupled-lux-input"
                  className="text-[11px] font-semibold"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  Lux
                </label>
                <input
                  id="coupled-lux-input"
                  type="number"
                  min={0}
                  max={500}
                  value={coupledLuxInput}
                  onChange={(e) => setCoupledLuxInput(Number(e.target.value))}
                  className="w-16 rounded-md border px-2 py-1 text-xs font-semibold tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--color-surface-inset)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                />
                <Button
                  variant="primary"
                  onClick={() =>
                    setCoupledEvents((prev) => [
                      ...prev,
                      { type: 'lux', value: coupledLuxInput },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold"
                  style={activePillStyle}
                >
                  <FiPlay size={10} aria-hidden="true" />
                  <span>+ Lux Event</span>
                </Button>
              </div>

              <span
                aria-hidden="true"
                className="h-4 w-px"
                style={{ backgroundColor: 'var(--color-border)' }}
              />

              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  aria-label="Zone for IR event"
                  value={activeCoupledZone}
                  onChange={(e) => setCoupledZoneId(e.target.value)}
                  className="rounded-md border px-2 py-1 font-mono text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--color-surface-inset)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.id}
                    </option>
                  ))}
                </select>

                <Button
                  variant="secondary"
                  onClick={() =>
                    setCoupledEvents((prev) => [
                      ...prev,
                      { type: 'ir', zoneId: activeCoupledZone, input: 'DETECT' },
                    ])
                  }
                  className="rounded-md border px-2 py-1 font-mono text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                >
                  + DETECT
                </Button>

                <Button
                  variant="secondary"
                  onClick={() =>
                    setCoupledEvents((prev) => [
                      ...prev,
                      { type: 'ir', zoneId: activeCoupledZone, input: 'CLEAR' },
                    ])
                  }
                  className="rounded-md border px-2 py-1 font-mono text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                >
                  + CLEAR
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)' }}
              >
                Events ({coupledEvents.length}):
              </span>
              {coupledEvents.map((ev, idx) => (
                <span
                  key={idx}
                  className="rounded border px-1.5 py-0.5 font-mono text-[11px]"
                  style={{
                    backgroundColor: 'var(--color-primary-subtle)',
                    borderColor: 'var(--color-primary-muted)',
                    color: 'var(--color-primary-text)',
                  }}
                >
                  {ev.type === 'lux'
                    ? `lux(${ev.value})`
                    : ev.type === 'preset'
                      ? `preset(${ev.preset})`
                      : `${ev.zoneId}:${ev.input}`}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {/* EVALUATION RESULT */}
      {mode !== 'coupled' && singleResult && (
        <div
          className="space-y-2 rounded-lg border p-3"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span style={{ color: 'var(--color-text-muted)' }}>
                Final State:
              </span>
              <span
                className="font-bold"
                style={{ color: 'var(--color-text)' }}
              >
                {singleResult.finalState}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span style={{ color: 'var(--color-text-muted)' }}>
                Final Output:
              </span>
              <span
                className="rounded border px-2 py-0.5 font-mono text-[11px] font-semibold"
                style={{
                  backgroundColor: 'var(--color-primary-subtle)',
                  borderColor: 'var(--color-primary-muted)',
                  color: 'var(--color-primary-text)',
                }}
              >
                {formatOutput(singleResult.finalOutput)}
              </span>
            </div>
          </div>

          {singleResult.steps.length > 0 && (
            <div className="overflow-x-auto rounded border" style={{ borderColor: 'var(--color-border-subtle)' }}>
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr
                    className="border-b text-[10px] uppercase tracking-wider"
                    style={{
                      backgroundColor: 'var(--color-surface-elevated)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    <th className="px-2.5 py-1.5">#</th>
                    <th className="px-2.5 py-1.5">Transition</th>
                    <th className="px-2.5 py-1.5">Input</th>
                    <th className="px-2.5 py-1.5">Moore Output</th>
                  </tr>
                </thead>
                <tbody>
                  {singleResult.steps.map((step) => (
                    <tr
                      key={step.step}
                      className="border-b last:border-b-0"
                      style={{ borderColor: 'var(--color-border-subtle)' }}
                    >
                      <td
                        className="px-2.5 py-1.5 font-mono tabular-nums"
                        style={{ color: 'var(--color-text-muted)' }}
                      >
                        {step.step}
                      </td>
                      <td className="px-2.5 py-1.5">
                        <span className="inline-flex items-center gap-1.5">
                          <span style={{ color: 'var(--color-text-secondary)' }}>
                            {step.fromState}
                          </span>
                          <FiArrowRight size={11} aria-hidden="true" style={{ color: 'var(--color-text-muted)' }} />
                          <span className="font-semibold" style={{ color: 'var(--color-text)' }}>
                            {step.toState}
                          </span>
                        </span>
                      </td>
                      <td className="px-2.5 py-1.5 font-mono text-[11px]" style={{ color: 'var(--color-text)' }}>
                        {step.input}
                      </td>
                      <td className="px-2.5 py-1.5 font-mono text-[11px]" style={{ color: 'var(--color-primary-text)' }}>
                        {formatOutput(step.output)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {mode === 'coupled' && coupledResult && (
        <div
          className="space-y-2 rounded-lg border p-3"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <p
            className="text-xs font-semibold"
            style={{ color: 'var(--color-text)' }}
          >
            2n + 1 Coupled Trace ({coupledResult.steps.length} events,{' '}
            {coupledResult.zones.length} zones)
          </p>

          <div className="flex flex-wrap gap-1.5">
            {coupledResult.zones.map((zone) => {
              const state = coupledResult.finalMainStates[zone.id];
              const output = coupledResult.finalMainOutputs[zone.id];
              return (
                <div
                  key={zone.id}
                  className="rounded-md border px-2 py-1 text-[11px]"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    borderColor: 'var(--color-border-subtle)',
                  }}
                >
                  <span className="font-mono font-bold" style={{ color: 'var(--color-text)' }}>
                    {zone.id}
                  </span>{' '}
                  <span style={{ color: 'var(--color-text-secondary)' }}>
                    {state}
                  </span>{' '}
                  <span className="font-mono" style={{ color: 'var(--color-primary-text)' }}>
                    {formatOutput(output)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default SequenceEvaluator;
