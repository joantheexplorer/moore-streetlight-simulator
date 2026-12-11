import { useMemo, useState, type ReactNode } from 'react';
import { FiCpu, FiRadio, FiSun } from 'react-icons/fi';

import { getMachineDefinitions } from '../../backend';
import type { AnyOutput, MachineKind } from '../../backend/types';
import Button from '../ui/Button';
import MachineOutputDisplay from './MachineOutputDisplay';

const MACHINE_META: {
  id: MachineKind;
  subtitle: string;
  icon: ReactNode;
}[] = [
  {
    id: 'lux',
    subtitle: 'Global ambient light classifier (1 machine)',
    icon: <FiSun size={14} />,
  },
  {
    id: 'ir',
    subtitle: 'Per-zone infrared vehicle detector (n machines)',
    icon: <FiRadio size={14} />,
  },
  {
    id: 'main',
    subtitle: 'Per-zone 6-state streetlight controller (n machines)',
    icon: <FiCpu size={14} />,
  },
];

function FormalMachineDefinitions() {
  const definitions = useMemo(() => getMachineDefinitions(), []);
  const [selectedMachine, setSelectedMachine] = useState<MachineKind>('lux');

  const activeDef = definitions[selectedMachine];
  const activeMeta =
    MACHINE_META.find((item) => item.id === selectedMachine) ?? MACHINE_META[0];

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

  return (
    <div className="space-y-3">
      {/* MACHINE SELECTOR & FORMAL 6-TUPLE SUMMARY */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Formal machine definitions"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border p-1"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          {MACHINE_META.map((meta) => {
            const isSelected = selectedMachine === meta.id;
            const def = definitions[meta.id];

            return (
              <Button
                key={meta.id}
                variant="tab"
                active={isSelected}
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedMachine(meta.id)}
                className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold"
                style={isSelected ? activePillStyle : inactivePillStyle}
              >
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0"
                  style={{
                    color: isSelected
                      ? 'var(--color-text-inverse)'
                      : 'var(--color-text-muted)',
                  }}
                >
                  {meta.icon}
                </span>
                <span>{def.title}</span>
              </Button>
            );
          })}
        </div>

        <span
          className="font-mono text-[11px]"
          style={{ color: 'var(--color-text-muted)' }}
        >
          M = (Q, &Sigma;, &Delta;, &delta;, q&#8320;, &lambda;)
        </span>
      </div>

      {/* FORMAL DEFINITION CARD */}
      <div
        className="space-y-3 rounded-lg border p-3.5"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5" style={{ borderColor: 'var(--color-border-subtle)' }}>
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-flex shrink-0"
              style={{ color: 'var(--color-primary-text)' }}
            >
              {activeMeta.icon}
            </span>
            <div>
              <h4
                className="text-xs font-bold"
                style={{ color: 'var(--color-text)' }}
              >
                {activeDef.title}
              </h4>
              <p
                className="text-[11px]"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {activeMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px]">
            <span style={{ color: 'var(--color-text-muted)' }}>
              Initial State (q&#8320;):
            </span>
            <span
              className="rounded border px-2 py-0.5 font-mono font-bold"
              style={{
                backgroundColor: 'var(--color-success-subtle)',
                borderColor: 'var(--color-success)',
                color: 'var(--color-success)',
              }}
            >
              {activeDef.initialState}
            </span>
          </div>
        </div>

        {/* ALPHABETS & STATE SET */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          <div
            className="rounded-lg border p-2.5"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border-subtle)',
            }}
          >
            <p
              className="mb-1.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--color-text-muted)' }}
            >
              States (Q) &middot; {activeDef.states.length}
            </p>
            <div className="flex flex-wrap gap-1">
              {activeDef.states.map((state) => (
                <span
                  key={state}
                  className="rounded border px-1.5 py-0.5 font-mono text-[11px]"
                  style={{
                    backgroundColor:
                      state === activeDef.initialState
                        ? 'var(--color-primary-subtle)'
                        : 'var(--color-surface-elevated)',
                    borderColor:
                      state === activeDef.initialState
                        ? 'var(--color-primary-muted)'
                        : 'var(--color-border-subtle)',
                    color:
                      state === activeDef.initialState
                        ? 'var(--color-primary-text)'
                        : 'var(--color-text)',
                  }}
                >
                  {state}
                </span>
              ))}
            </div>
          </div>

          <div
            className="rounded-lg border p-2.5"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border-subtle)',
            }}
          >
            <p
              className="mb-1.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Input Alphabet (&Sigma;) &middot; {activeDef.inputAlphabet.length}
            </p>
            <div className="flex flex-wrap gap-1">
              {activeDef.inputAlphabet.map((input) => (
                <span
                  key={input}
                  className="rounded border px-1.5 py-0.5 font-mono text-[11px]"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    borderColor: 'var(--color-border-subtle)',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  {input}
                </span>
              ))}
            </div>
          </div>

          <div
            className="rounded-lg border p-2.5"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border-subtle)',
            }}
          >
            <p
              className="mb-1.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Output Function &lambda;(q)
            </p>
            <div className="space-y-1">
              {activeDef.states.map((state) => {
                const output = (
                  activeDef.outputs as Record<string, AnyOutput>
                )[state];

                return (
                  <div
                    key={state}
                    className="flex items-center justify-between gap-2 text-[11px]"
                  >
                    <span
                      className="truncate font-mono"
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
                      {state}
                    </span>
                    <span style={{ color: 'var(--color-primary-text)' }}>
                      <MachineOutputDisplay output={output} inline />
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FormalMachineDefinitions;
