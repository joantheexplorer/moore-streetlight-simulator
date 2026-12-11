
import { useCallback, useState } from 'react';

import {
  createScenarioRunner,
  DEFENSE_SCENARIOS,
  type ScenarioRunner,
} from '../backend/scenarios';

import type {
  ScenarioStepResult,
  ScenarioDefinition,
  ScenarioRunResult,
} from '../backend/types';

import {
  createSimulator,
  type StreetlightSimulator,
} from '../backend';

import type {
  RoadConfig,
  SimulationSnapshot,
  SimulationGraphs,
  SimulationTransitionTables,
  WeatherPreset,
} from '../backend/types';

const INITIAL_ROAD_CONFIG: RoadConfig = {
  type: 'single-lane',
  lightCount: 5,
};

export function useStreetlightSimulation() {
  // Create the simulator only once.
  const [simulator] = useState<StreetlightSimulator>(
    () => createSimulator(INITIAL_ROAD_CONFIG)
  );

  // Store the latest simulation data in React state.
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(
    () => simulator.getSnapshot()
  );

  const [graphs, setGraphs] = useState<SimulationGraphs>(
    () => simulator.getGraphs()
  );

  // Transiton Table state
  const [transitionTables, setTransitionTables] =
  useState<SimulationTransitionTables>(
    () => simulator.getTransitionTables()
  );

  // Synchronize React with the simulator.
  const refresh = useCallback(() => {
    setSnapshot(simulator.getSnapshot());
    setGraphs(simulator.getGraphs());
    setTransitionTables(simulator.getTransitionTables());
  }, [simulator]);

  // Sensor controls
  const setLux = useCallback(
    (lux: number) => {
      simulator.setLux(lux);
      refresh();
    },
    [simulator, refresh]
  );

  const setWeatherPreset = useCallback(
    (preset: WeatherPreset) => {
      simulator.setWeatherPreset(preset);
      refresh();
    },
    [simulator, refresh]
  );

  // Vehicle controls
  const spawnVehicle = useCallback(
    (zoneId?: string) => {
      const vehicle = simulator.spawnVehicle(zoneId);
      refresh();
      return vehicle;
    },
    [simulator, refresh]
  );

  const stepVehicle = useCallback(
    (vehicleId: string, nextZoneId?: string) => {
      const vehicle = simulator.stepVehicle(vehicleId, nextZoneId);
      refresh();
      return vehicle;
    },
    [simulator, refresh]
  );

  const stepAllVehicles = useCallback(() => {
    simulator.stepAllVehicles();
    refresh();
  }, [simulator, refresh]);

  const removeVehicle = useCallback(
    (vehicleId: string) => {
      simulator.removeVehicle(vehicleId);
      refresh();
    },
    [simulator, refresh]
  );

  // General simulation controls
  const step = useCallback(() => {
    simulator.step();
    refresh();
  }, [simulator, refresh]);

  const reset = useCallback(() => {
    simulator.reset();
    refresh();
  }, [simulator, refresh]);

  const setRoadConfig = useCallback(
    (config: RoadConfig) => {
      simulator.setRoadConfig(config);
      refresh();
    },
    [simulator, refresh]
  );

  // Defense Scenario Runner
  const [scenarioRunner, setScenarioRunner] =
    useState<ScenarioRunner | null>(null);

  const [scenarioProgress, setScenarioProgress] = useState<{
    current: number;
    total: number;
    results: ScenarioStepResult[];
  } | null>(null);

  const [scenarioResult, setScenarioResult] =
    useState<ScenarioRunResult | null>(null);
  
  // Defense Scenario Controls
  const startScenario = useCallback(
    (scenario: ScenarioDefinition) => {
      const runner = createScenarioRunner(scenario, simulator);

      setScenarioRunner(runner);
      setScenarioProgress(runner.getProgress());
      setScenarioResult(null);

      refresh();
    },
    [simulator, refresh]
  );

  const nextScenarioStep = useCallback(() => {
    if (!scenarioRunner || scenarioRunner.isDone()) return;

    scenarioRunner.nextStep();

    const updatedProgress = scenarioRunner.getProgress();
    setScenarioProgress(updatedProgress);

    // Generate the final result when the last step is completed manually.
    if (scenarioRunner.isDone()) {
      setScenarioResult(scenarioRunner.runRemaining());
    }

    refresh();
  }, [scenarioRunner, refresh]);

  const runRemainingScenarioSteps = useCallback(() => {
    if (!scenarioRunner || scenarioRunner.isDone()) return;

    const result = scenarioRunner.runRemaining();

    setScenarioProgress(scenarioRunner.getProgress());
    setScenarioResult(result);

    refresh();
  }, [scenarioRunner, refresh]);

  const resetScenario = useCallback(() => {
    if (!scenarioRunner) return;

    scenarioRunner.reset();

    setScenarioProgress(scenarioRunner.getProgress());
    setScenarioResult(null);

    refresh();
  }, [scenarioRunner, refresh]);


  return {
    snapshot,
    graphs,
    transitionTables,

    setLux,
    setWeatherPreset,

    spawnVehicle,
    stepVehicle,
    stepAllVehicles,
    removeVehicle,

    step,
    reset,
    setRoadConfig,

    defenseScenarios: DEFENSE_SCENARIOS,
    scenarioProgress,
    scenarioResult,

    startScenario,
    nextScenarioStep,
    runRemainingScenarioSteps,
    resetScenario,
  };
}
