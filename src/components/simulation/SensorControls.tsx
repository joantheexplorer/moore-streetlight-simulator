import { useState, type ReactNode } from 'react';
import { FiPlayCircle, FiRadio, FiSun } from 'react-icons/fi';

import type {
  SimulationSnapshot,
  WeatherPreset,
  ScenarioDefinition,
  ScenarioRunResult,
} from '../../backend/types';

import type { ScenarioRunner } from '../../backend/scenarios';

import Button from '../ui/Button';
import AmbientLightControls from './AmbientLightControls';
import InfraredVehicleControls from './InfraredVehicleControls';
import DefenseScenarioControls from './DefenseScenarioControls';

interface SensorControlsProps {
  snapshot: SimulationSnapshot;

  setLux: (lux: number) => void;
  setWeatherPreset: (preset: WeatherPreset) => void;

  spawnVehicle: (zoneId?: string) => void;
  stepVehicle: (vehicleId: string, nextZoneId?: string) => void;
  stepAllVehicles: () => void;
  removeVehicle: (vehicleId: string) => void;

  defenseScenarios: readonly ScenarioDefinition[];
  scenarioProgress: ReturnType<ScenarioRunner['getProgress']> | null;
  scenarioResult: ScenarioRunResult | null;

  startScenario: (scenario: ScenarioDefinition) => void;
  nextScenarioStep: () => void;
  runRemainingScenarioSteps: () => void;
  resetScenario: () => void;
}

type ControlTab = 'ambient' | 'infrared' | 'scenarios';

function SensorControls({
  snapshot,
  setLux,
  setWeatherPreset,
  spawnVehicle,
  stepVehicle,
  stepAllVehicles,
  removeVehicle,

  defenseScenarios,
  scenarioProgress,
  scenarioResult,
  startScenario,
  nextScenarioStep,
  runRemainingScenarioSteps,
  resetScenario,
}: SensorControlsProps) {
  const [activeTab, setActiveTab] = useState<ControlTab>('ambient');

  const luxBadge =
    snapshot.luxValue !== null ? `${snapshot.luxValue}` : '--';

  const scenarioBadge = scenarioProgress
    ? `${scenarioProgress.current}/${scenarioProgress.total}`
    : null;

  const tabs: {
    id: ControlTab;
    label: string;
    badge?: string | null;
    icon: ReactNode;
  }[] = [
    {
      id: 'ambient',
      label: 'Ambient',
      badge: luxBadge,
      icon: <FiSun size={13} />,
    },
    {
      id: 'infrared',
      label: 'Vehicles',
      badge: String(snapshot.vehicles.length),
      icon: <FiRadio size={13} />,
    },
    {
      id: 'scenarios',
      label: 'Scenarios',
      badge: scenarioBadge,
      icon: <FiPlayCircle size={13} />,
    },
  ];

  return (
    <div className="@container flex min-h-0 flex-1 flex-col gap-2.5">
      {/* UNIFIED SEGMENTED TAB BAR */}
      <div
        role="tablist"
        aria-label="Control center tabs"
        className="grid shrink-0 grid-cols-3 gap-1 rounded-lg border p-1"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
          borderColor: 'var(--color-border)',
        }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <Button
              key={tab.id}
              variant="tab"
              active={isActive}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-semibold"
              style={{
                backgroundColor: isActive
                  ? 'var(--color-primary)'
                  : 'transparent',
                borderColor: isActive
                  ? 'var(--color-primary)'
                  : 'transparent',
                color: isActive
                  ? 'var(--color-text-inverse)'
                  : 'var(--color-text-secondary)',
              }}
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
              {tab.badge && (
                <span
                  className="hidden shrink-0 rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums @[340px]:inline-flex"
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
              )}
            </Button>
          );
        })}
      </div>

      {/* TAB CONTENT */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {activeTab === 'ambient' && (
          <AmbientLightControls
            snapshot={snapshot}
            setLux={setLux}
            setWeatherPreset={setWeatherPreset}
          />
        )}

        {activeTab === 'infrared' && (
          <InfraredVehicleControls
            snapshot={snapshot}
            spawnVehicle={spawnVehicle}
            stepVehicle={stepVehicle}
            stepAllVehicles={stepAllVehicles}
            removeVehicle={removeVehicle}
          />
        )}

        {activeTab === 'scenarios' && (
          <DefenseScenarioControls
            scenarios={defenseScenarios}
            progress={scenarioProgress}
            result={scenarioResult}
            startScenario={startScenario}
            nextScenarioStep={nextScenarioStep}
            runRemainingScenarioSteps={runRemainingScenarioSteps}
            resetScenario={resetScenario}
          />
        )}
      </div>
    </div>
  );
}

export default SensorControls;
