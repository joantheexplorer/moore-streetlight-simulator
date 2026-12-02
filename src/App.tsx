
import './App.css';

import { useState } from 'react';

import SystemOverview from './components/layout/SystemOverview';
import DashboardHeader from './components/layout/DashboardHeader';
import DashboardPanel from './components/ui/DashboardPanel';

import RoadVisualization from './components/simulation/RoadVisualization';
import RoadConfigurationSelector from './components/simulation/RoadConfigurationSelector';
import SensorControls from './components/simulation/SensorControls';
import MachineDiagrams from './components/simulation/MachineDiagrams';
import TransitionLogs from './components/simulation/TransitionLogs';

import { useStreetlightSimulation } from './hooks/useStreetlightSimulation';

function App() {
  type DashboardTab = 'machines' | 'logs';
  const [activeTab, setActiveTab] = useState<DashboardTab>('machines');

  const {
    snapshot,
    graphs,
    setLux,
    setWeatherPreset,
    spawnVehicle,
    stepVehicle,
    stepAllVehicles,
    removeVehicle,
    reset,
    setRoadConfig,
  } = useStreetlightSimulation();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Header */}
      <DashboardHeader onReset={reset} />

      {/* Dashboard Content */}
      <div className="mx-auto max-w-[1600px] space-y-5 p-4 sm:p-6">

        {/* System Overview */}
        <SystemOverview snapshot={snapshot} />

        {/* Main Simulation Workspace */}
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">

          {/* Left Column: Road Simulation */}
          <div className="min-w-0 lg:sticky lg:top-4">
            <DashboardPanel
              id="road"
              title="Road Simulation"
              description="Visual representation of road zones, vehicles, and streetlight conditions."
            >
              <div className="space-y-5">
                <RoadVisualization snapshot={snapshot} />

                <RoadConfigurationSelector
                  currentConfig={snapshot.roadConfig}
                  setRoadConfig={setRoadConfig}
                />
              </div>
            </DashboardPanel>
          </div>

          {/* Right Column: Sensor Controls */}
          <div className="min-w-0">
            <DashboardPanel
              id="sensor-controls"
              title="Sensor Controls"
              description="Adjust ambient light conditions and simulate vehicle detection."
            >
              <SensorControls
                snapshot={snapshot}
                setLux={setLux}
                setWeatherPreset={setWeatherPreset}
                spawnVehicle={spawnVehicle}
                stepVehicle={stepVehicle}
                stepAllVehicles={stepAllVehicles}
                removeVehicle={removeVehicle}
              />
            </DashboardPanel>
          </div>

        </div>

        {/* Additional Information Tabs */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          {/* Tab Navigation */}
          <div className="flex overflow-x-auto border-b border-slate-200 px-3 sm:px-5">

            <button
              type="button"
              onClick={() => setActiveTab('machines')}
              className={`shrink-0 border-b-2 px-4 py-4 text-sm font-semibold transition ${
                activeTab === 'machines'
                  ? 'border-amber-500 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              FSM Diagrams
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('logs')}
              className={`shrink-0 border-b-2 px-4 py-4 text-sm font-semibold transition ${
                activeTab === 'logs'
                  ? 'border-amber-500 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Transition Logs
            </button>

          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6">

            {/* FSM Diagrams */}
            <section hidden={activeTab !== 'machines'}>
              <div className="mb-5">
                <h3 className="text-base font-bold text-slate-900">
                  Finite State Machines
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Monitor the states and transitions of the three coordinated machines.
                </p>
              </div>

              <MachineDiagrams graphs={graphs} />
            </section>

            {/* Transition Logs */}
            <section hidden={activeTab !== 'logs'}>
              <div className="mb-5">
                <h3 className="text-base font-bold text-slate-900">
                  Transition Logs
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  A chronological record of machine transitions and simulation events.
                </p>
              </div>

              <TransitionLogs logs={snapshot.logs} />
            </section>

          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
          Moore Light · Adaptive Streetlight Control Simulator
        </footer>

      </div>
    </div>
  );
}

export default App;