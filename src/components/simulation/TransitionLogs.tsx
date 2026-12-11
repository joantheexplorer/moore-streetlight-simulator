import { useState } from 'react';
import type { CSSProperties } from 'react';
import {
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiDownload,
} from 'react-icons/fi';

import {
  formatOutput,
  type MachineKind,
  type TransitionLogEntry,
} from '../../backend/types';
import { exportLogsToCsv, exportLogsToJson } from '../../backend';
import Button from '../ui/Button';

interface TransitionLogsProps {
  logs: TransitionLogEntry[];
}

type MachineFilter = 'all' | MachineKind;

const PAGE_SIZE = 10;

const machineLabels: Record<MachineKind, string> = {
  lux: 'Lux',
  ir: 'IR Sensor',
  main: 'Main',
};

const machineBadgeStyles: Record<MachineKind, CSSProperties> = {
  lux: {
    backgroundColor: 'var(--color-primary-subtle)',
    borderColor: 'var(--color-primary-muted)',
    color: 'var(--color-primary-text)',
  },
  ir: {
    backgroundColor: 'var(--color-info-subtle)',
    borderColor: 'var(--color-info)',
    color: 'var(--color-info)',
  },
  main: {
    backgroundColor: 'var(--color-success-subtle)',
    borderColor: 'var(--color-success)',
    color: 'var(--color-success)',
  },
};

function getPageItems(
  currentPage: number,
  totalPages: number,
): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, 'ellipsis', totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      'ellipsis',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    'ellipsis',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    'ellipsis',
    totalPages,
  ];
}

function TransitionLogs({ logs }: TransitionLogsProps) {
  const [machineFilter, setMachineFilter] = useState<MachineFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Detect simulation resets (cleared or newly started log stream) to reset back to page 1.
  const logSessionKey =
    logs.length === 0 ? 'empty' : `${logs[0].id}-${logs[0].timestamp}`;
  const [prevSessionKey, setPrevSessionKey] = useState(logSessionKey);
  if (prevSessionKey !== logSessionKey) {
    setPrevSessionKey(logSessionKey);
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }

  const filteredLogs =
    machineFilter === 'all'
      ? logs
      : logs.filter((log) => log.machine === machineFilter);

  const displayedLogs = [...filteredLogs].reverse();
  const totalPages = Math.max(1, Math.ceil(displayedLogs.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, displayedLogs.length);
  const paginatedLogs = displayedLogs.slice(startIndex, endIndex);
  const pageItems = getPageItems(safePage, totalPages);

  const filterOptions: { value: MachineFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'lux', label: 'Lux' },
    { value: 'ir', label: 'IR' },
    { value: 'main', label: 'Main' },
  ];

  const handleFilterChange = (nextFilter: MachineFilter) => {
    setMachineFilter(nextFilter);
    setCurrentPage(1);
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleExport = (format: 'csv' | 'json') => {
    if (filteredLogs.length === 0) return;
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    if (format === 'csv') {
      downloadFile(
        exportLogsToCsv(filteredLogs),
        `streetlight-logs-${stamp}.csv`,
        'text/csv;charset=utf-8',
      );
    } else {
      downloadFile(
        exportLogsToJson(filteredLogs, true),
        `streetlight-logs-${stamp}.json`,
        'application/json;charset=utf-8',
      );
    }
  };

  return (
    <div className="space-y-3">
      {/* COMPACT FILTER & EXPORT TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          className="text-xs"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Newest transitions first &middot;{' '}
          <span
            className="font-semibold tabular-nums"
            style={{ color: 'var(--color-text)' }}
          >
            {displayedLogs.length}
          </span>{' '}
          {displayedLogs.length === 1 ? 'entry' : 'entries'}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-1 rounded-lg border p-1"
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border)',
            }}
          >
            {filterOptions.map((option) => {
              const isSelected = machineFilter === option.value;

              return (
                <Button
                  key={option.value}
                  variant="tab"
                  active={isSelected}
                  onClick={() => handleFilterChange(option.value)}
                  aria-pressed={isSelected}
                  className="rounded-md border px-2.5 py-1 text-xs font-semibold"
                  style={
                    isSelected
                      ? {
                          backgroundColor: 'var(--color-primary)',
                          borderColor: 'var(--color-primary)',
                          color: 'var(--color-text-inverse)',
                        }
                      : {
                          backgroundColor: 'transparent',
                          borderColor: 'transparent',
                          color: 'var(--color-text-secondary)',
                        }
                  }
                >
                  {option.label}
                </Button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-1">
            <Button
              variant="secondary"
              onClick={() => handleExport('csv')}
              disabled={filteredLogs.length === 0}
              title="Export filtered logs as CSV"
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              <FiDownload size={12} aria-hidden="true" style={{ color: 'var(--color-primary-text)' }} />
              <span>Export CSV</span>
            </Button>

            <Button
              variant="secondary"
              onClick={() => handleExport('json')}
              disabled={filteredLogs.length === 0}
              title="Export filtered logs as JSON"
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              <FiDownload size={12} aria-hidden="true" style={{ color: 'var(--color-primary-text)' }} />
              <span>JSON</span>
            </Button>
          </div>
        </div>
      </div>

      {/* LOG TABLE */}
      {displayedLogs.length === 0 ? (
        <div
          className="rounded-lg border border-dashed px-4 py-8 text-center transition-colors duration-200"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <p
            className="text-xs font-semibold"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {logs.length === 0
              ? 'No transitions recorded yet.'
              : 'No transitions found for this machine.'}
          </p>

          <p
            className="mt-1 text-[11px]"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {logs.length === 0
              ? 'Adjust ambient light or spawn a vehicle to generate transitions.'
              : 'Try selecting another machine filter.'}
          </p>
        </div>
      ) : (
        <div
          className="overflow-x-auto rounded-lg border transition-colors duration-200"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr
                className="border-b text-[11px] uppercase tracking-wider"
                style={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-muted)',
                }}
              >
                <th className="px-3 py-2 font-semibold">Time</th>
                <th className="px-3 py-2 font-semibold">Machine</th>
                <th className="px-3 py-2 font-semibold">Zone</th>
                <th className="px-3 py-2 font-semibold">Transition</th>
                <th className="px-3 py-2 font-semibold">Input</th>
                <th className="px-3 py-2 font-semibold">Output</th>
              </tr>
            </thead>

            <tbody>
              {paginatedLogs.map((log, rowIndex) => {
                const isLastRow = rowIndex === paginatedLogs.length - 1;
                const rowBg =
                  rowIndex % 2 === 1
                    ? 'var(--color-surface-panel)'
                    : 'var(--color-surface)';

                return (
                  <tr
                    key={log.id}
                    className="transition-colors duration-150"
                    style={{
                      backgroundColor: rowBg,
                      borderBottom: isLastRow
                        ? 'none'
                        : '1px solid var(--color-border-subtle)',
                    }}
                  >
                    {/* TIMESTAMP */}
                    <td
                      className="whitespace-nowrap px-3 py-2 tabular-nums"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>

                    {/* MACHINE */}
                    <td className="px-3 py-2">
                      <span
                        className="inline-flex whitespace-nowrap rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                        style={machineBadgeStyles[log.machine]}
                      >
                        {machineLabels[log.machine]}
                      </span>
                    </td>

                    {/* ZONE */}
                    <td
                      className="px-3 py-2 font-mono text-[11px]"
                      style={{ color: 'var(--color-text-secondary)' }}
                    >
                      {log.zoneId ?? '—'}
                    </td>

                    {/* STATE TRANSITION */}
                    <td className="whitespace-nowrap px-3 py-2">
                      <span className="inline-flex items-center gap-1.5">
                        <span style={{ color: 'var(--color-text-secondary)' }}>
                          {log.fromState}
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
                          {log.toState}
                        </span>
                      </span>
                    </td>

                    {/* INPUT */}
                    <td className="px-3 py-2">
                      <span
                        className="inline-flex whitespace-nowrap rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
                        style={{
                          backgroundColor: 'var(--color-surface-elevated)',
                          borderColor: 'var(--color-border-subtle)',
                          color: 'var(--color-text)',
                        }}
                      >
                        {log.input}
                      </span>
                    </td>

                    {/* OUTPUT */}
                    <td className="px-3 py-2">
                      <span
                        className="inline-flex whitespace-nowrap rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
                        style={{
                          backgroundColor: 'var(--color-primary-subtle)',
                          borderColor: 'var(--color-primary-muted)',
                          color: 'var(--color-primary-text)',
                        }}
                      >
                        {formatOutput(log.output)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* COMPACT PAGINATION FOOTER */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]"
        style={{ color: 'var(--color-text-muted)' }}
      >
        <p className="tabular-nums">
          {displayedLogs.length === 0
            ? 'Showing 0 transitions'
            : `Showing ${startIndex + 1}–${endIndex} of ${displayedLogs.length}`}
        </p>

        {displayedLogs.length > 0 && (
          <nav
            aria-label="Transition log pagination"
            className="flex flex-wrap items-center gap-1"
          >
            <Button
              variant="secondary"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={safePage <= 1}
              className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold disabled:opacity-40"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              <FiChevronLeft size={13} aria-hidden="true" />
              <span>Prev</span>
            </Button>

            <div className="flex items-center gap-1">
              {pageItems.map((item, index) => {
                if (item === 'ellipsis') {
                  return (
                    <span
                      key={`ellipsis-${index}`}
                      aria-hidden="true"
                      className="px-1.5 text-[11px] select-none"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      …
                    </span>
                  );
                }

                const isCurrent = item === safePage;

                return (
                  <Button
                    key={item}
                    variant={isCurrent ? 'primary' : 'secondary'}
                    onClick={() => setCurrentPage(item)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className="min-w-7 rounded-md border px-2 py-1 text-[11px] font-semibold tabular-nums"
                    style={
                      isCurrent
                        ? {
                            backgroundColor: 'var(--color-primary)',
                            borderColor: 'var(--color-primary)',
                            color: 'var(--color-text-inverse)',
                          }
                        : {
                            backgroundColor: 'var(--color-surface-elevated)',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-text-secondary)',
                          }
                    }
                  >
                    {item}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="secondary"
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              disabled={safePage >= totalPages}
              className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold disabled:opacity-40"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              <span>Next</span>
              <FiChevronRight size={13} aria-hidden="true" />
            </Button>
          </nav>
        )}
      </div>
    </div>
  );
}

export default TransitionLogs;
