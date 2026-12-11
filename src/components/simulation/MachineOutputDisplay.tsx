import type { CSSProperties } from 'react';
import type { AnyOutput, ZoneLightLevel } from '../../backend/types';

interface MachineOutputDisplayProps {
  output: AnyOutput;
  compact?: boolean;
  inline?: boolean;
}

const LIGHT_PILL_STYLES: Record<ZoneLightLevel, CSSProperties> = {
  off: {
    backgroundColor: 'var(--color-surface-elevated)',
    borderColor: 'var(--color-border)',
    color: 'var(--color-text-muted)',
  },
  dim: {
    backgroundColor: 'var(--color-warning-subtle)',
    borderColor: 'var(--color-primary-muted)',
    color: 'var(--color-warning)',
  },
  normal: {
    backgroundColor: 'var(--color-primary-subtle)',
    borderColor: 'var(--color-primary-muted)',
    color: 'var(--color-primary-text)',
  },
  full: {
    backgroundColor: 'var(--color-success-subtle)',
    borderColor: 'var(--color-success)',
    color: 'var(--color-success)',
  },
};

function MachineOutputDisplay({
  output,
  compact = false,
  inline = false,
}: MachineOutputDisplayProps) {
  // Lux and IR outputs are simple strings.
  if (typeof output === 'string') {
    return (
      <span
        className={`inline-flex items-center font-mono font-bold ${
          compact || inline ? 'text-[11px]' : 'text-xs'
        }`}
        style={{ color: 'inherit' }}
      >
        {output}
      </span>
    );
  }

  const lightLabel =
    output.zoneLight.charAt(0).toUpperCase() + output.zoneLight.slice(1);
  const isRequesting = output.advanceRequest === 1;

  const requestPillStyle: CSSProperties = isRequesting
    ? {
        backgroundColor: 'var(--color-primary-subtle)',
        borderColor: 'var(--color-primary)',
        color: 'var(--color-primary-text)',
      }
    : {
        backgroundColor: 'var(--color-surface-elevated)',
        borderColor: 'var(--color-border-subtle)',
        color: 'var(--color-text-muted)',
      };

  if (inline) {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5">
        <span
          className="inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide"
          style={LIGHT_PILL_STYLES[output.zoneLight]}
        >
          {lightLabel}
        </span>
        <span
          className="inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold"
          style={requestPillStyle}
          title={isRequesting ? 'Advance Request Active (1)' : 'Advance Request Inactive (0)'}
        >
          req:{output.advanceRequest}
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex flex-col ${compact ? 'gap-1' : 'gap-1.5'} w-full`}>
      <span className="flex items-center justify-between gap-2">
        <span
          className={compact ? 'text-[9px]' : 'text-xs'}
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Light
        </span>

        <span
          className={`rounded-full border font-bold uppercase ${
            compact ? 'px-1.5 py-0.5 text-[8px]' : 'px-2 py-0.5 text-[10px]'
          }`}
          style={LIGHT_PILL_STYLES[output.zoneLight]}
        >
          {lightLabel}
        </span>
      </span>

      <span className="flex items-center justify-between gap-2">
        <span
          className={compact ? 'text-[9px]' : 'text-xs'}
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Advance
        </span>

        <span
          className={`rounded-full border font-bold ${
            compact ? 'px-1.5 py-0.5 text-[8px]' : 'px-2 py-0.5 text-[10px]'
          }`}
          style={requestPillStyle}
        >
          {isRequesting ? 'ACTIVE' : 'IDLE'}
        </span>
      </span>
    </span>
  );
}

export default MachineOutputDisplay;
