import { useState, type ReactNode } from 'react';
import { FiCpu, FiRadio, FiSun } from 'react-icons/fi';

import type {
  SimulationGraphs,
  SimulationTransitionTables,
} from '../../backend/types';

import Button from '../ui/Button';
import FsmViewToggle, { type FsmViewMode } from './FsmViewToggle';
import MachineDiagram from './MachineDiagram';
import TransitionTableView from './TransitionTableView';

type MachineTab = 'lux' | 'ir' | 'main';

interface MachineDiagramsProps {
  graphs: SimulationGraphs;
  transitionTables: SimulationTransitionTables;
  view?: FsmViewMode;
  onViewChange?: (view: FsmViewMode) => void;
}

function MachineDiagrams({
  graphs,
  transitionTables,
  view,
  onViewChange,
}: MachineDiagramsProps) {
  const [activeMachine, setActiveMachine] = useState<MachineTab>('lux');
  const [selectedZone, setSelectedZone] = useState('');
  const [internalView, setInternalView] = useState<FsmViewMode>('diagram');

  const isViewControlled = view !== undefined;
  const activeView = view ?? internalView;
  const handleViewChange = onViewChange ?? setInternalView;

  const irGraphs = Object.entries(graphs.ir);
  const mainGraphs = Object.entries(graphs.main);

  // Keep the selected zone valid if the road configuration changes.
  const activeZone =
    irGraphs.find(([zoneId]) => zoneId === selectedZone) ?? irGraphs[0];

  const activeMainZone =
    mainGraphs.find(([zoneId]) => zoneId === selectedZone) ?? mainGraphs[0];

  const occupiedCount = irGraphs.filter(
    ([, graph]) => graph.activeState === 'Zone Occupied',
  ).length;

  const detectedCount = mainGraphs.filter(
    ([, graph]) => graph.activeState === 'Object-Detected',
  ).length;

  const advanceLitCount = mainGraphs.filter(
    ([, graph]) => graph.activeState === 'Advance-Illumination',
  ).length;

  const requestingCount = mainGraphs.filter(
    ([, graph]) => graph.activeOutput.advanceRequest === 1,
  ).length;

  const machineTabs: {
    id: MachineTab;
    label: string;
    badge: string;
    icon: ReactNode;
  }[] = [
    {
      id: 'lux',
      label: 'Ambient',
      badge: graphs.lux.activeState,
      icon: <FiSun size={13} />,
    },
    {
      id: 'ir',
      label: 'IR Sensor',
      badge: `${occupiedCount}/${irGraphs.length}`,
      icon: <FiRadio size={13} />,
    },
    {
      id: 'main',
      label: 'Main FSM',
      badge: `${requestingCount} req`,
      icon: <FiCpu size={13} />,
    },
  ];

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
    <div className="@container flex min-h-0 flex-1 flex-col gap-2.5">
      {/* MACHINE SEGMENTED TAB BAR (MATCHES CONTROL CENTER TABS) */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Finite state machines"
          className="grid min-w-0 flex-1 grid-cols-3 gap-1 rounded-lg border p-1"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          {machineTabs.map((tab) => {
            const isActive = activeMachine === tab.id;

            return (
              <Button
                key={tab.id}
                variant="tab"
                active={isActive}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveMachine(tab.id)}
                className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-semibold"
                style={isActive ? activePillStyle : inactivePillStyle}
              >
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0"
                  style={{
                    color: isActive
                      ? 'var(--color-text-inverse)'
                      : 'var(--color-text-muted)',
                  }}
                >
                  {tab.icon}
                </span>
                <span className="truncate">{tab.label}</span>
                <span
                  className="hidden shrink-0 rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums @[420px]:inline-flex"
                  style={{
                    backgroundColor: isActive
                      ? 'rgba(0, 0, 0, 0.16)'
                      : 'var(--color-surface)',
                    color: isActive
                      ? 'var(--color-text-inverse)'
                      : 'var(--color-text-muted)',
                  }}
                >
                  {tab.badge}
                </span>
              </Button>
            );
          })}
        </div>

        {!isViewControlled && (
          <FsmViewToggle
            activeView={activeView}
            onChange={handleViewChange}
          />
        )}
      </div>

      {/* COMPACT ZONE BAR FOR IR & MAIN MACHINES */}
      {activeMachine === 'ir' && irGraphs.length > 0 && (
        <div
          className="flex shrink-0 items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
            <span
              className="shrink-0 text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Zone
            </span>

            <div className="flex items-center gap-1">
              {irGraphs.map(([zoneId, graph]) => {
                const isSelected = activeZone?.[0] === zoneId;
                const isOccupied = graph.activeState === 'Zone Occupied';

                return (
                  <Button
                    key={zoneId}
                    variant="chip"
                    active={isSelected}
                    onClick={() => setSelectedZone(zoneId)}
                    aria-pressed={isSelected}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold"
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--color-primary)'
                        : 'var(--color-surface)',
                      borderColor: isSelected
                        ? 'var(--color-primary)'
                        : 'var(--color-border-subtle)',
                      color: isSelected
                        ? 'var(--color-text-inverse)'
                        : 'var(--color-text)',
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: isSelected
                          ? 'var(--color-text-inverse)'
                          : isOccupied
                            ? 'var(--color-primary)'
                            : 'var(--color-text-muted)',
                      }}
                    />
                    {zoneId}
                  </Button>
                );
              })}
            </div>
          </div>

          <span
            className="hidden shrink-0 text-[11px] tabular-nums @[380px]:inline"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {occupiedCount}/{irGraphs.length} occ
          </span>
        </div>
      )}

      {activeMachine === 'main' && mainGraphs.length > 0 && (
        <div
          className="flex shrink-0 items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
            <span
              className="shrink-0 text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Zone
            </span>

            <div className="flex items-center gap-1">
              {mainGraphs.map(([zoneId, graph]) => {
                const isSelected = activeMainZone?.[0] === zoneId;
                const isFull = graph.activeOutput.zoneLight === 'full';

                return (
                  <Button
                    key={zoneId}
                    variant="chip"
                    active={isSelected}
                    onClick={() => setSelectedZone(zoneId)}
                    aria-pressed={isSelected}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold"
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--color-primary)'
                        : 'var(--color-surface)',
                      borderColor: isSelected
                        ? 'var(--color-primary)'
                        : 'var(--color-border-subtle)',
                      color: isSelected
                        ? 'var(--color-text-inverse)'
                        : 'var(--color-text)',
                    }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: isSelected
                          ? 'var(--color-text-inverse)'
                          : graph.activeState === 'Object-Detected'
                            ? 'var(--color-primary)'
                            : isFull
                              ? 'var(--color-success)'
                              : 'var(--color-text-muted)',
                      }}
                    />
                    {zoneId}
                  </Button>
                );
              })}
            </div>
          </div>

          <span
            className="hidden shrink-0 text-[11px] tabular-nums @[420px]:inline"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {detectedCount} det &middot; {advanceLitCount} adv &middot; {requestingCount} req
          </span>
        </div>
      )}

      {/* ACTIVE VISUALIZATION (FLEX-FILLS REMAINING PANEL HEIGHT) */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {activeMachine === 'lux' &&
          (activeView === 'diagram' ? (
            <MachineDiagram graph={graphs.lux} />
          ) : (
            <TransitionTableView table={transitionTables.lux} />
          ))}

        {activeMachine === 'ir' &&
          (activeZone ? (
            activeView === 'diagram' ? (
              <MachineDiagram graph={activeZone[1]} />
            ) : (
              <TransitionTableView table={transitionTables.ir[activeZone[0]]} />
            )
          ) : (
            <p
              className="flex flex-1 items-center justify-center rounded-lg border border-dashed p-5 text-center text-xs"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
            >
              No IR sensor machines are currently available.
            </p>
          ))}

        {activeMachine === 'main' &&
          (activeMainZone ? (
            activeView === 'diagram' ? (
              <MachineDiagram graph={activeMainZone[1]} />
            ) : (
              <TransitionTableView
                table={transitionTables.main[activeMainZone[0]]}
              />
            )
          ) : (
            <p
              className="flex flex-1 items-center justify-center rounded-lg border border-dashed p-5 text-center text-xs"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
              }}
            >
              No Main controller machines are currently available.
            </p>
          ))}
      </div>
    </div>
  );
}

export default MachineDiagrams;
