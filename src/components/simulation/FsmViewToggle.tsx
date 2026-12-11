import { FiGitBranch, FiGrid } from 'react-icons/fi';
import Button from '../ui/Button';

export type FsmViewMode = 'diagram' | 'table';

interface FsmViewToggleProps {
  activeView: FsmViewMode;
  onChange: (view: FsmViewMode) => void;
}

function FsmViewToggle({ activeView, onChange }: FsmViewToggleProps) {
  const activeStyle = {
    backgroundColor: 'var(--color-primary)',
    borderColor: 'var(--color-primary)',
    color: 'var(--color-text-inverse)',
  };

  const inactiveStyle = {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    color: 'var(--color-text-secondary)',
  };

  return (
    <div
      role="group"
      aria-label="FSM visualization mode"
      className="inline-flex items-center gap-0.5 rounded-lg border p-0.5"
      style={{
        backgroundColor: 'var(--color-surface-elevated)',
        borderColor: 'var(--color-border)',
      }}
    >
      <Button
        variant="tab"
        active={activeView === 'diagram'}
        onClick={() => onChange('diagram')}
        aria-pressed={activeView === 'diagram'}
        className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold"
        style={activeView === 'diagram' ? activeStyle : inactiveStyle}
      >
        <FiGitBranch size={11} aria-hidden="true" />
        <span>Diagram</span>
      </Button>

      <Button
        variant="tab"
        active={activeView === 'table'}
        onClick={() => onChange('table')}
        aria-pressed={activeView === 'table'}
        className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold"
        style={activeView === 'table' ? activeStyle : inactiveStyle}
      >
        <FiGrid size={11} aria-hidden="true" />
        <span>Table</span>
      </Button>
    </div>
  );
}

export default FsmViewToggle;
