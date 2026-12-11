import type { CSSProperties } from 'react';
import { FiArrowRight, FiRotateCw } from 'react-icons/fi';

import {
  type AnyOutput,
  type TransitionTable,
} from '../../backend/types';

import MachineOutputDisplay from './MachineOutputDisplay';

interface TransitionTableViewProps<
  S extends string,
  I extends string,
  O extends AnyOutput,
> {
  table: TransitionTable<S, I, O>;
}

function TransitionTableView<
  S extends string,
  I extends string,
  O extends AnyOutput,
>({ table }: TransitionTableViewProps<S, I, O>) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      {/* COMPACT LIVE STATUS BAR */}
      <div
        className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors duration-200"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: 'var(--color-primary)',
                boxShadow: '0 0 8px var(--shadow-gold)',
              }}
            />
            <span style={{ color: 'var(--color-text-muted)' }}>State</span>
            <span
              className="font-bold"
              style={{ color: 'var(--color-text)' }}
            >
              {table.activeState}
            </span>
          </div>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px sm:inline-block"
            style={{ backgroundColor: 'var(--color-border)' }}
          />

          <div className="flex items-center gap-2">
            <span style={{ color: 'var(--color-text-muted)' }}>Output</span>
            <span style={{ color: 'var(--color-primary-text)' }}>
              <MachineOutputDisplay output={table.activeOutput} inline />
            </span>
          </div>
        </div>

        {table.lastTransition && (
          <div
            className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px]"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border-subtle)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <span className="font-medium">{table.lastTransition.from}</span>
            <span
              className="font-mono text-[10px] font-semibold"
              style={{ color: 'var(--color-primary-text)' }}
            >
              [{table.lastTransition.input}]
            </span>
            <FiArrowRight
              size={11}
              aria-hidden="true"
              style={{ color: 'var(--color-text-muted)' }}
            />
            <span
              className="font-semibold"
              style={{ color: 'var(--color-text)' }}
            >
              {table.lastTransition.to}
            </span>
          </div>
        )}
      </div>

      {/* SIMPLE CLEAN TRANSITION TABLE */}
      <div
        className="min-h-0 flex-1 overflow-auto rounded-lg border transition-colors duration-200"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
        }}
      >
        <table className="w-full min-w-max border-collapse text-left text-xs">
          <thead className="sticky top-0 z-20">
            <tr
              className="border-b text-[11px] uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-muted)',
              }}
            >
              <th
                className="sticky left-0 z-10 border-r px-3.5 py-2.5 font-semibold"
                style={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  borderColor: 'var(--color-border-subtle)',
                }}
              >
                State (q)
              </th>

              <th
                className="border-r px-3 py-2.5 font-semibold"
                style={{ borderColor: 'var(--color-border-subtle)' }}
              >
                Output (λ)
              </th>

              {table.columns.map((input) => (
                <th
                  key={input}
                  className="px-3 py-2.5 text-center font-mono font-semibold"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {input}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {table.rows.map((row, rowIndex) => {
              const isLastRow = rowIndex === table.rows.length - 1;
              const rowBg = row.isActive
                ? 'var(--color-primary-subtle)'
                : rowIndex % 2 === 1
                  ? 'var(--color-surface-panel)'
                  : 'var(--color-surface)';

              const rowStyle: CSSProperties = {
                backgroundColor: rowBg,
                borderBottom: isLastRow
                  ? 'none'
                  : '1px solid var(--color-border-subtle)',
              };

              return (
                <tr
                  key={row.state}
                  className="transition-colors duration-150"
                  style={rowStyle}
                >
                  {/* STATE COLUMN */}
                  <td
                    className="sticky left-0 z-10 border-r px-3.5 py-2.5 whitespace-nowrap"
                    style={{
                      backgroundColor: rowBg,
                      borderColor: 'var(--color-border-subtle)',
                      boxShadow: row.isActive
                        ? 'inset 3px 0 0 var(--color-primary)'
                        : undefined,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: row.isActive
                            ? 'var(--color-primary)'
                            : 'transparent',
                        }}
                      />

                      <span
                        className={row.isActive ? 'font-bold' : 'font-medium'}
                        style={{ color: 'var(--color-text)' }}
                      >
                        {row.state}
                      </span>

                      {row.isInitial && (
                        <span
                          className="rounded border px-1.5 py-px text-[9px] font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: 'var(--color-success-subtle)',
                            borderColor: 'var(--color-success)',
                            color: 'var(--color-success)',
                          }}
                        >
                          Init
                        </span>
                      )}
                    </div>
                  </td>

                  {/* MOORE OUTPUT COLUMN */}
                  <td
                    className="border-r px-3 py-2.5 whitespace-nowrap"
                    style={{
                      borderColor: 'var(--color-border-subtle)',
                      color: 'var(--color-primary-text)',
                    }}
                  >
                    <MachineOutputDisplay output={row.output} inline />
                  </td>

                  {/* TRANSITION CELLS */}
                  {row.cells.map((cell) => {
                    const cellStyle: CSSProperties = cell.isActive
                      ? {
                          backgroundColor: 'var(--color-primary-subtle)',
                          boxShadow: 'inset 0 0 0 1.5px var(--color-primary)',
                          color: 'var(--color-primary-text)',
                        }
                      : cell.isUndefined
                        ? {
                            backgroundColor: 'var(--color-danger-subtle)',
                            color: 'var(--color-danger)',
                          }
                        : cell.isSelfLoop
                          ? {
                              color: 'var(--color-text-muted)',
                            }
                          : {
                              color: 'var(--color-text)',
                            };

                    const cellTitle = cell.isActive
                      ? `Last transition: ${row.state} --(${cell.input})--> ${cell.nextState}`
                      : cell.isUndefined
                        ? `Undefined transition (stays in ${cell.nextState})`
                        : cell.isSelfLoop
                          ? `Self-loop on ${cell.input}`
                          : `${row.state} --(${cell.input})--> ${cell.nextState}`;

                    return (
                      <td
                        key={cell.input}
                        title={cellTitle}
                        className="border-r px-3 py-2.5 text-center whitespace-nowrap transition-colors duration-150 last:border-r-0"
                        style={{
                          borderColor: 'var(--color-border-subtle)',
                          ...cellStyle,
                        }}
                      >
                        <span
                          className={`inline-flex items-center justify-center gap-1 ${
                            cell.isActive
                              ? 'font-bold'
                              : cell.isSelfLoop || cell.isUndefined
                                ? 'font-normal'
                                : 'font-medium'
                          }`}
                        >
                          {cell.isSelfLoop && !cell.isUndefined && (
                            <FiRotateCw
                              size={10}
                              aria-hidden="true"
                              className="shrink-0 opacity-70"
                            />
                          )}
                          <span>{cell.nextState}</span>
                          {cell.isUndefined && (
                            <span
                              className="text-[10px] opacity-80"
                              aria-label="Undefined"
                            >
                              *
                            </span>
                          )}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MINIMAL LEGEND */}
      <div
        className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 text-[11px]"
        style={{ color: 'var(--color-text-muted)' }}
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-xs border"
            style={{
              backgroundColor: 'var(--color-primary-subtle)',
              borderColor: 'var(--color-primary)',
            }}
          />
          Last transition
        </span>

        <span className="inline-flex items-center gap-1.5">
          <FiRotateCw size={10} aria-hidden="true" />
          Self-loop
        </span>

        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-xs"
            style={{ backgroundColor: 'var(--color-danger-subtle)' }}
          />
          <span>Undefined (*)</span>
        </span>
      </div>
    </div>
  );
}

export default TransitionTableView;
