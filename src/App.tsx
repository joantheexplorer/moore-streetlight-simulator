import './App.css';
import './theme.css';

import { useEffect, useState } from 'react';
import { FiBookOpen, FiFileText, FiTerminal } from 'react-icons/fi';

import SystemOverview from './components/layout/SystemOverview';
import DashboardHeader from './components/layout/DashboardHeader';
import LandingPage from './components/layout/LandingPage';
import AmbientSpotlightBackground from './components/ui/AmbientSpotlightBackground';
import Button from './components/ui/Button';
import DashboardPanel from './components/ui/DashboardPanel';

import FormalMachineDefinitions from './components/simulation/FormalMachineDefinitions';
import SequenceEvaluator from './components/simulation/SequenceEvaluator';
import SimulationWorkspace from './components/simulation/SimulationWorkspace';
import TransitionLogs from './components/simulation/TransitionLogs';

import { useAnimatedFavicon } from './hooks/useAnimatedFavicon';
import { useStreetlightSimulation } from './hooks/useStreetlightSimulation';

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'moore-light-theme';

type LowerTab = 'logs' | 'definitions' | 'evaluator';

function App() {
  useAnimatedFavicon();

  const [showLanding, setShowLanding] = useState(true);
  const [lowerTab, setLowerTab] = useState<LowerTab>('logs');

  // Dark mode is the default in your CSS variables; light mode uses [data-theme="light"].
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage access errors in restricted environments.
    }
    if (typeof document === 'undefined') return 'dark';
    return document.documentElement.getAttribute('data-theme') === 'light'
      ? 'light'
      : 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors.
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const {
    snapshot,
    graphs,
    transitionTables,
    setLux,
    setWeatherPreset,
    spawnVehicle,
    stepVehicle,
    stepAllVehicles,
    removeVehicle,
    reset,
    setRoadConfig,

    defenseScenarios,
    scenarioProgress,
    scenarioResult,
    startScenario,
    nextScenarioStep,
    runRemainingScenarioSteps,
    resetScenario,
  } = useStreetlightSimulation();

  if (showLanding) {
    return (
      <LandingPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onLaunch={() => setShowLanding(false)}
      />
    );
  }

  return (
    <div
      className="sim-reveal relative min-h-screen transition-colors duration-200"
      style={{
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text)',
      }}
    >
      {/* Subtle Ambient Flashlight Background */}
      <AmbientSpotlightBackground />

      {/* Header */}
      <div className="relative z-10">
        <DashboardHeader
          onReturnHome={() => setShowLanding(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      </div>

      {/* Dashboard Content */}
      <div
        className="relative z-10 mx-auto space-y-3.5 p-3.5 sm:p-4"
        style={{ maxWidth: 'var(--dashboard-max-width)' }}
      >
        {/* Compact System Overview + Expandable Modal */}
        <SystemOverview snapshot={snapshot} />

        {/* Upper Live Workspace: Road Simulation + FSM Diagrams + Control Center */}
        <SimulationWorkspace
          snapshot={snapshot}
          graphs={graphs}
          transitionTables={transitionTables}
          setRoadConfig={setRoadConfig}
          reset={reset}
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

        {/* Lower Section: Transition Logs, Formal Machine Definitions & Sequence Evaluator */}
        <DashboardPanel
          id="transition-logs"
          title={
            lowerTab === 'logs'
              ? 'Transition Logs'
              : lowerTab === 'definitions'
                ? 'Formal Machine Definitions'
                : 'Sequence Evaluator'
          }
          description={
            lowerTab === 'logs'
              ? 'Chronological record of simulation transitions across all machines.'
              : lowerTab === 'definitions'
                ? 'Formal 6-tuple specifications (Q, Σ, Δ, δ, q₀, λ) for the three Moore machines.'
                : 'JFLAP-compatible fast-run evaluator for standalone and coupled input sequences.'
          }
          icon={
            lowerTab === 'logs' ? (
              <FiFileText size={15} />
            ) : lowerTab === 'definitions' ? (
              <FiBookOpen size={15} />
            ) : (
              <FiTerminal size={15} />
            )
          }
          headerAction={
            <div
              role="tablist"
              aria-label="Lower inspection tabs"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg border p-0.5"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border)',
              }}
            >
              {(
                [
                  {
                    id: 'logs',
                    label: 'Transition Logs',
                    badge: String(snapshot.logs.length),
                  },
                  {
                    id: 'definitions',
                    label: 'Formal Machine Definitions',
                  },
                  {
                    id: 'evaluator',
                    label: 'Sequence Evaluator',
                  },
                ] as { id: LowerTab; label: string; badge?: string }[]
              ).map((tab) => {
                const isActive = lowerTab === tab.id;
                return (
                  <Button
                    key={tab.id}
                    variant="tab"
                    active={isActive}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setLowerTab(tab.id)}
                    className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold"
                    style={
                      isActive
                        ? {
                            backgroundColor: 'var(--color-primary)',
                            borderColor: 'var(--color-primary)',
                            color: 'var(--color-text-inverse)',
                          }
                        : {
                            backgroundColor: 'transparent',
                            borderColor: 'transparent',
                            color: 'var(--color-text-secondary)',
                          }
                    }
                  >
                    <span>{tab.label}</span>
                    {tab.badge && (
                      <span
                        className="rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums"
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
          }
        >
          {lowerTab === 'logs' && <TransitionLogs logs={snapshot.logs} />}
          {lowerTab === 'definitions' && <FormalMachineDefinitions />}
          {lowerTab === 'evaluator' && (
            <SequenceEvaluator
              roadConfig={snapshot.roadConfig}
              zones={snapshot.zones}
            />
          )}
        </DashboardPanel>

        {/* Footer */}
        <footer
          className="border-t pt-3.5 text-center text-xs"
          style={{
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-muted)',
          }}
        >
          Let there be Moore Light &middot; All rights reserved 2026
        </footer>
      </div>
    </div>
  );
}

export default App;
