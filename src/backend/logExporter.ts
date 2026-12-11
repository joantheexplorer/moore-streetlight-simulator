import { formatOutput, type TransitionLogEntry } from './types';

// lagyan ng quotes pag may comma, quote, o newline pra di masira ung csv columns
function escapeCsvCell(value: string | number | undefined): string {
  if (value === undefined) return '';
  const text = String(value);
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

// convert ung transition logs papuntang csv string pra madaling i-copy s documentation
export function exportLogsToCsv(logs: readonly TransitionLogEntry[]): string {
  const header =
    'id,timestamp,isoTime,machine,zoneId,fromState,input,toState,output';

  // gawing isang csv row bawat transition log entry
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
      formatOutput(entry.output),
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [header, ...lines].join('\n');
}

// convert ung transition logs papuntang json string (pretty-printed by default)
export function exportLogsToJson(
  logs: readonly TransitionLogEntry[],
  pretty = true,
): string {
  return JSON.stringify(logs, null, pretty ? 2 : 0);
}
