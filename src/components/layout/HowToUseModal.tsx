import type { ReactNode } from 'react';
import {
  FiActivity,
  FiBookOpen,
  FiFileText,
  FiGitBranch,
  FiInfo,
  FiMap,
  FiPlayCircle,
  FiRadio,
  FiSun,
  FiTerminal,
} from 'react-icons/fi';

import Modal from '../ui/Modal';

interface HowToUseModalProps {
  open: boolean;
  onClose: () => void;
}

interface GuideCard {
  title: string;
  icon: ReactNode;
  points: string[];
}

const WORKSPACE_GUIDES: GuideCard[] = [
  {
    title: 'Road Simulation',
    icon: <FiMap size={14} />,
    points: [
      'Choose 1-Way Single Lane, 2-Way Double Lane, or 4-Way Intersection from the Layout bar and click Apply.',
      'Scroll with the mouse wheel to zoom, drag to pan, and press Fit to recenter the road.',
      'Hover over any lamp, zone sensor, or vehicle to inspect its ID and live status. The scene backdrop dims or brightens smoothly based on lux.',
    ],
  },
  {
    title: 'Ambient Light Controls',
    icon: <FiSun size={14} />,
    points: [
      'Drag the 0–500 lux slider or pick a Weather Preset (Sunny, Cloudy, Foggy, Rainy, Moonlit).',
      'Lux values are classified into LOW (0–16), MED (17–65), and HIGH (>65) by the global Lux Moore machine.',
      'Daytime (HIGH) turns all streetlights off; lowering lux activates dim or baseline illumination.',
    ],
  },
  {
    title: 'Vehicles (IR) & Scenarios',
    icon: <FiRadio size={14} />,
    points: [
      'Select an entry zone (or leave default) and click Spawn to trigger a zone IR sensor.',
      'Advance vehicles individually with Move (choose N, E, S, or W at the intersection CENTER) or move all at once with Step All.',
      'Use the Scenarios tab to step through Defense Scenarios, run remaining steps, or click Verify All for batch checks.',
    ],
  },
  {
    title: 'Finite State Machines',
    icon: <FiGitBranch size={14} />,
    points: [
      'Inspect the Ambient (Lux), IR Sensor, and 6-state Main FSM live right beside the road.',
      'For IR and Main machines, pick any monitored zone pill to follow its dedicated controller.',
      'Toggle Diagram vs. Table in the panel header to switch between the interactive graph and the live transition matrix.',
    ],
  },
];

const LOWER_TOOLS: { title: string; detail: string; icon: ReactNode }[] = [
  {
    title: 'Transition Logs & Export',
    detail:
      'Filter transitions by machine (All, Lux, IR, Main), browse pages, and download filtered records using Export CSV or JSON.',
    icon: <FiFileText size={14} />,
  },
  {
    title: 'Formal Definitions',
    detail:
      'Inspect the formal 6-tuple (Q, Σ, Δ, δ, q₀, λ) for the Lux, IR, and Main Moore machines.',
    icon: <FiBookOpen size={14} />,
  },
  {
    title: 'Sequence Evaluator',
    detail:
      'Build custom input sequences for standalone machines or 2n + 1 coupled events to trace JFLAP-compatible state outputs.',
    icon: <FiTerminal size={14} />,
  },
];

const LIGHT_RULES = [
  {
    band: 'HIGH (>65 lux)',
    level: 'Off',
    note: 'Daytime — lamps stay off',
    dotColor: 'var(--color-text-muted)',
  },
  {
    band: 'MED (17–65 lux)',
    level: 'Dim',
    note: 'Dim-Mode — low standby glow',
    dotColor: 'var(--color-warning)',
  },
  {
    band: 'LOW (0–16 lux)',
    level: 'Normal',
    note: 'Baseline-Mode — road lit',
    dotColor: 'var(--color-primary)',
  },
  {
    band: 'IR / Advance',
    level: 'Full',
    note: 'Occupied zone + 3 ahead & behind',
    dotColor: 'var(--color-primary-hover)',
  },
];

const QUICK_STEPS = [
  'Pick a road layout & zone count',
  'Lower ambient lux (e.g. Moonlit)',
  'Spawn & step vehicles across zones',
  'Watch FSMs & logs update live',
];

function HowToUseModal({ open, onClose }: HowToUseModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="How to Use the Simulator"
      description="Guide to operating the 2n + 1 coordinated Moore machine streetlight simulator."
      icon={<FiInfo size={16} />}
      maxWidthClassName="max-w-3xl"
    >
      <div className="space-y-5">
        {/* QUICK START STRIP */}
        <div
          className="rounded-xl border p-3.5"
          style={{
            backgroundColor: 'var(--color-primary-subtle)',
            borderColor: 'var(--color-primary-muted)',
          }}
        >
          <div className="flex items-center gap-2">
            <FiPlayCircle
              size={14}
              aria-hidden="true"
              style={{ color: 'var(--color-primary-text)' }}
            />
            <h3
              className="text-[11px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--color-primary-text)' }}
            >
              Quick Start
            </h3>
          </div>

          <ol className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {QUICK_STEPS.map((step, index) => (
              <li
                key={step}
                className="flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderColor: 'var(--color-border-subtle)',
                  color: 'var(--color-text)',
                }}
              >
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold tabular-nums"
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-text-inverse)',
                  }}
                >
                  {index + 1}
                </span>
                <span className="font-medium">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* CORE WORKSPACE SECTIONS */}
        <div className="space-y-2">
          <h3
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Main Workspace
          </h3>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {WORKSPACE_GUIDES.map((section) => (
              <div
                key={section.title}
                className="rounded-xl border p-3.5"
                style={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <h4
                    className="text-xs font-bold"
                    style={{ color: 'var(--color-text)' }}
                  >
                    {section.title}
                  </h4>
                  <span
                    aria-hidden="true"
                    style={{ color: 'var(--color-primary-text)' }}
                  >
                    {section.icon}
                  </span>
                </div>

                <ul
                  className="mt-2 space-y-1.5 text-xs leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {section.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: 'var(--color-primary-muted)' }}
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* LIGHTING BEHAVIOR REFERENCE */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Adaptive Streetlight Behavior
            </h3>
            <span
              className="inline-flex items-center gap-1 text-[11px]"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              <FiActivity
                size={11}
                aria-hidden="true"
                style={{ color: 'var(--color-primary-text)' }}
              />
              <span>Use Expand in Overview for per-zone status</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {LIGHT_RULES.map((rule) => (
              <div
                key={rule.band}
                className="rounded-lg border px-2.5 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  borderColor: 'var(--color-border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className="inline-flex items-center gap-1.5 font-bold"
                    style={{ color: 'var(--color-text)' }}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: rule.dotColor }}
                    />
                    {rule.level}
                  </span>
                  <span
                    className="font-mono text-[10px]"
                    style={{ color: 'var(--color-primary-text)' }}
                  >
                    {rule.band}
                  </span>
                </div>
                <p
                  className="mt-1 text-[11px] leading-snug"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {rule.note}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* LOWER INSPECTION TOOLS */}
        <div className="space-y-2">
          <h3
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Inspection &amp; Analysis Tools
          </h3>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {LOWER_TOOLS.map((tool) => (
              <div
                key={tool.title}
                className="rounded-lg border p-3"
                style={{
                  backgroundColor: 'var(--color-surface-elevated)',
                  borderColor: 'var(--color-border-subtle)',
                }}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    style={{ color: 'var(--color-primary-text)' }}
                  >
                    {tool.icon}
                  </span>
                  <h4
                    className="text-xs font-bold"
                    style={{ color: 'var(--color-text)' }}
                  >
                    {tool.title}
                  </h4>
                </div>
                <p
                  className="mt-1 text-[11px] leading-relaxed"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {tool.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default HowToUseModal;
