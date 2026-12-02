import type { TransitionLogEntry } from './types';

function escapeCsvCell(value: string | number | undefined): string {
  if (value === undefined) return '';
  const text = String(value);
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

export function exportLogsToCsv(logs: readonly TransitionLogEntry[]): string {
  const header =
    'id,timestamp,isoTime,machine,zoneId,fromState,input,toState,output';

  const lines = logs.map((entry) =>
    [
      entry.id,
      entry.timestamp,
      new Date(entry.timestamp).toISOString(),
      entry.machine,
      entry.zoneId ?? '',
      entry.fromState,
      entry.input,
      entry.toState,
      entry.output,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [header, ...lines].join('\n');
}

export function exportLogsToJson(
  logs: readonly TransitionLogEntry[],
  pretty = true,
): string {
  return JSON.stringify(logs, null, pretty ? 2 : 0);
}
