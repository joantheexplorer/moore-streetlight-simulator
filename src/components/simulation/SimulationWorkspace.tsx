import { useState } from 'react';
import { FiGitBranch, FiMap, FiRotateCcw, FiSliders } from 'react-icons/fi';

import type {
  RoadConfig,
  ScenarioDefinition,
  ScenarioRunResult,
  SimulationGraphs,
  SimulationSnapshot,
  SimulationTransitionTables,
  WeatherPreset,
} from '../../backend/types';
import type { ScenarioRunner } from '../../backend/scenarios';

import DashboardPanel from '../ui/DashboardPanel';
import Button from '../ui/Button';
import FsmViewToggle, { type FsmViewMode } from './FsmViewToggle';
import MachineDiagrams from './MachineDiagrams';
import RoadConfigurationSelector from './RoadConfigurationSelector';
import RoadVisualization from './RoadVisualization';
import SensorControls from './SensorControls';

interface SimulationWorkspaceProps {
  snapshot: SimulationSnapshot;
  graphs: SimulationGraphs;
  transitionTables: SimulationTransitionTables;

  setRoadConfig: (config: RoadConfig) => void;
  reset: () => void;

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

function SimulationWorkspace({
  snapshot,
  graphs,
  transitionTables,
  setRoadConfig,
  reset,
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
}: SimulationWorkspaceProps) {
  const [fsmView, setFsmView] = useState<FsmViewMode>('diagram');

  const panelHeightStyle = {
    height: 'var(--workspace-panel-height)',
  };

  return (
    <div className="grid items-stretch gap-3.5 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.06fr)_minmax(0,1.06fr)_minmax(295px,0.74fr)]">
      {/* 1. LEFT: ROAD SIMULATION */}
      <div className="min-w-0">
        <DashboardPanel
          id="road"
          title="Road Simulation"
          description="Live road zones, vehicles, and streetlights."
          icon={<FiMap size={15} />}
          className="overflow-hidden"
          style={panelHeightStyle}
        >
          <div className="flex min-h-0 flex-1 flex-col gap-2.5">
            <RoadVisualization snapshot={snapshot} />

            <div className="shrink-0">
              <RoadConfigurationSelector
                currentConfig={snapshot.roadConfig}
                setRoadConfig={setRoadConfig}
              />
            </div>
          </div>
        </DashboardPanel>
      </div>

      {/* 2. CENTER (BESIDE ROAD): FINITE STATE MACHINES */}
      <div className="min-w-0">
        <DashboardPanel
          id="fsm-inspector"
          title="Finite State Machines"
          description="Live states, outputs, and transitions."
          icon={<FiGitBranch size={15} />}
          className="overflow-hidden"
          style={panelHeightStyle}
          headerAction={
            <FsmViewToggle activeView={fsmView} onChange={setFsmView} />
          }
        >
          <MachineDiagrams
            graphs={graphs}
            transitionTables={transitionTables}
            view={fsmView}
            onViewChange={setFsmView}
          />
        </DashboardPanel>
      </div>

      {/* 3. RIGHT: CONTROL CENTER */}
      <div className="min-w-0 lg:col-span-2 xl:col-span-1">
        <DashboardPanel
          id="control-center"
          title="Control Center"
          description="Lighting, IR vehicles, and scenarios."
          icon={<FiSliders size={15} />}
          className="overflow-hidden"
          style={panelHeightStyle}
          headerAction={
            <Button
              variant="secondary"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border-strong)',
                color: 'var(--color-text)',
              }}
            >
              <FiRotateCcw
                size={12}
                aria-hidden="true"
                className="shrink-0"
                style={{ color: 'var(--color-text-secondary)' }}
              />
              <span>Reset</span>
            </Button>
          }
        >
          <SensorControls
            snapshot={snapshot}
            setLux={setLux}
            setWeatherPreset={setWeatherPreset}
            spawnVehicle={spawnVehicle}
            stepVehicle={stepVehicle}
            stepAllVehicles={stepAllVehicles}
            removeVehicle={removeVehicle}
            defenseScenarios={defenseScenarios}
            scenarioProgress={scenarioProgress}
            scenarioResult={scenarioResult}
            startScenario={startScenario}
            nextScenarioStep={nextScenarioStep}
            runRemainingScenarioSteps={runRemainingScenarioSteps}
            resetScenario={resetScenario}
          />
        </DashboardPanel>
      </div>
    </div>
  );
}

export default SimulationWorkspace;
