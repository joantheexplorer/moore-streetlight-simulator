import { useState } from 'react';
import {
  FiActivity,
  FiCpu,
  FiLayers,
  FiMap,
  FiMaximize2,
  FiSun,
} from 'react-icons/fi';
import { FaCarSide } from 'react-icons/fa';

import type { SimulationSnapshot, ZoneLightLevel } from '../../backend/types';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

interface SystemOverviewProps {
  snapshot: SimulationSnapshot;
}

const LIGHT_DOT_COLORS: Record<ZoneLightLevel, string> = {
  off: 'var(--color-text-muted)',
  dim: 'var(--color-warning)',
  normal: 'var(--color-primary)',
  full: 'var(--color-primary-hover)',
};

function SystemOverview({ snapshot }: SystemOverviewProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const roadLabel =
    snapshot.roadConfig.type === 'single-lane'
      ? 'Single Lane'
      : snapshot.roadConfig.type === 'double-lane'
        ? 'Double Lane'
        : 'Intersection';

  const roadDescription =
    snapshot.roadConfig.type === 'single-lane'
      ? `${snapshot.roadConfig.lightCount} zones`
      : snapshot.roadConfig.type === 'double-lane'
        ? `${snapshot.roadConfig.lightsPerLane} per lane`
        : '4-way junction';

  const detectedCount = Object.values(snapshot.mainStates).filter(
    (state) => state === 'Object-Detected',
  ).length;

  const advanceLitCount = snapshot.zoneLights.filter(
    (zone) => zone.isAdvanceIlluminated,
  ).length;

  const requestingCount = Object.values(snapshot.mainOutputs).filter(
    (output) => output.advanceRequest === 1,
  ).length;

  const totalMachines = snapshot.zones.length * 2 + 1;

  const luxDisplay =
    snapshot.luxValue !== null ? `${snapshot.luxValue} lux` : '--';
  const luxShortCategory =
    snapshot.luxCategory?.replace(' LUX', '') ?? 'Unset';

  const overviewItems = [
    {
      label: 'Ambient Light',
      value: luxDisplay,
      detail: `${snapshot.luxCategory ?? 'No classification'} · State: ${snapshot.luxState}`,
      valueColor: 'var(--color-primary-text)',
      highlight: true,
      icon: <FiSun size={14} />,
    },
    {
      label: 'Main Controllers',
      value: `${requestingCount} requesting`,
      detail: `${detectedCount} detected · ${advanceLitCount} advance-lit · ${totalMachines} machines`,
      valueColor: 'var(--color-text)',
      highlight: false,
      icon: <FiCpu size={14} />,
    },
    {
      label: 'Road Configuration',
      value: roadLabel,
      detail: roadDescription,
      valueColor: 'var(--color-text)',
      highlight: false,
      icon: <FiMap size={14} />,
    },
    {
      label: 'Active Vehicles',
      value: String(snapshot.vehicles.length),
      detail:
        snapshot.vehicles.length === 0
          ? 'Road is currently clear'
          : `${snapshot.vehicles.map((v) => `${v.id}@${v.zoneId}`).join(', ')}`,
      valueColor: 'var(--color-info)',
      highlight: false,
      icon: <FaCarSide size={14} />,
    },
    {
      label: 'Monitored Zones',
      value: String(snapshot.zones.length),
      detail: `${snapshot.zoneLights.filter((z) => z.level === 'full').length} full · ${snapshot.zoneLights.filter((z) => z.level === 'off').length} off`,
      valueColor: 'var(--color-text)',
      highlight: false,
      icon: <FiLayers size={14} />,
    },
  ];

  return (
    <>
      {/* COMPACT TELEMETRY BAR */}
      <aside
        id="overview"
        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border px-3.5 py-2.5 transition-colors duration-200"
        style={{
          backgroundColor: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 pr-1">
            <FiActivity
              size={14}
              aria-hidden="true"
              style={{ color: 'var(--color-primary-text)' }}
            />
            <span
              className="font-bold"
              style={{ color: 'var(--color-text)' }}
            >
              Overview
            </span>
          </div>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px sm:inline-block"
            style={{ backgroundColor: 'var(--color-border)' }}
          />

          <div className="flex items-center gap-1.5">
            <span style={{ color: 'var(--color-text-muted)' }}>Lux</span>
            <span
              className="font-semibold tabular-nums"
              style={{ color: 'var(--color-primary-text)' }}
            >
              {luxDisplay}
            </span>
            <span
              className="rounded border px-1.5 py-px text-[10px] font-semibold"
              style={{
                backgroundColor: 'var(--color-primary-subtle)',
                borderColor: 'var(--color-primary-muted)',
                color: 'var(--color-primary-text)',
              }}
            >
              {luxShortCategory}
            </span>
          </div>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px md:inline-block"
            style={{ backgroundColor: 'var(--color-border)' }}
          />

          <div className="flex items-center gap-1.5">
            <span style={{ color: 'var(--color-text-muted)' }}>Vehicles</span>
            <span
              className="font-bold tabular-nums"
              style={{ color: 'var(--color-info)' }}
            >
              {snapshot.vehicles.length}
            </span>
          </div>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px md:inline-block"
            style={{ backgroundColor: 'var(--color-border)' }}
          />

          <div className="hidden items-center gap-1.5 sm:flex">
            <span style={{ color: 'var(--color-text-muted)' }}>Controllers</span>
            <span
              className="font-semibold tabular-nums"
              style={{ color: 'var(--color-text)' }}
            >
              {requestingCount} req · {detectedCount} det
            </span>
          </div>

          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px lg:inline-block"
            style={{ backgroundColor: 'var(--color-border)' }}
          />

          <div className="hidden items-center gap-1.5 lg:flex">
            <span style={{ color: 'var(--color-text-muted)' }}>Road</span>
            <span
              className="font-semibold"
              style={{ color: 'var(--color-text)' }}
            >
              {roadLabel} ({snapshot.zones.length} zones)
            </span>
          </div>
        </div>

        <Button
          variant="secondary"
          onClick={() => setIsExpanded(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border-strong)',
            color: 'var(--color-text)',
          }}
        >
          <FiMaximize2
            size={12}
            aria-hidden="true"
            style={{ color: 'var(--color-primary-text)' }}
          />
          <span>Expand</span>
        </Button>
      </aside>

      {/* EXPANDED SYSTEM OVERVIEW MODAL */}
      <Modal
        open={isExpanded}
        onClose={() => setIsExpanded(false)}
        title="System Overview"
        description={`Live telemetry across ${totalMachines} coordinated Moore machines.`}
        icon={<FiActivity size={16} />}
        maxWidthClassName="max-w-3xl"
      >
        <div className="space-y-5">
          {/* SUMMARY METRIC CARDS */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {overviewItems.map((item) => (
              <div
                key={item.label}
                className="min-w-0 rounded-xl border p-3.5"
                style={{
                  backgroundColor: item.highlight
                    ? 'var(--color-primary-subtle)'
                    : 'var(--color-surface-elevated)',
                  borderColor: item.highlight
                    ? 'var(--color-primary-muted)'
                    : 'var(--color-border)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <p
                    className="text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--color-text-muted)' }}
                  >
                    {item.label}
                  </p>
                  <span
                    aria-hidden="true"
                    style={{
                      color: item.highlight
                        ? 'var(--color-primary-text)'
                        : 'var(--color-text-muted)',
                    }}
                  >
                    {item.icon}
                  </span>
                </div>

                <p
                  className="mt-1.5 truncate text-base font-bold tabular-nums"
                  style={{ color: item.valueColor }}
                >
                  {item.value}
                </p>

                <p
                  className="mt-1 truncate text-xs"
                  style={{ color: 'var(--color-text-secondary)' }}
                  title={item.detail}
                >
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* PER-ZONE LIVE STATUS BREAKDOWN */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)' }}
              >
                Zone Light Status
              </h3>
              <span
                className="text-xs tabular-nums"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {snapshot.zoneLights.length} monitored zones
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {snapshot.zoneLights.map((zone) => (
                <div
                  key={zone.zoneId}
                  className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    borderColor: zone.occupied
                      ? 'var(--color-primary-muted)'
                      : 'var(--color-border-subtle)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{
                          backgroundColor: LIGHT_DOT_COLORS[zone.level],
                          boxShadow:
                            zone.level === 'full'
                              ? '0 0 6px var(--shadow-gold)'
                              : undefined,
                        }}
                      />
                      <span
                        className="font-mono font-bold"
                        style={{ color: 'var(--color-text)' }}
                      >
                        {zone.zoneId}
                      </span>
                    </div>
                    <p
                      className="mt-0.5 truncate text-[10px]"
                      style={{ color: 'var(--color-text-muted)' }}
                    >
                      {zone.mainState}
                    </p>
                  </div>

                  <span
                    className="shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase"
                    style={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border-subtle)',
                      color:
                        zone.level === 'off'
                          ? 'var(--color-text-muted)'
                          : 'var(--color-primary-text)',
                    }}
                  >
                    {zone.level}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default SystemOverview;
