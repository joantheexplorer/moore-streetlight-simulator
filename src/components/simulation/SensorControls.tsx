
import { useState } from 'react';

import { WEATHER_PRESETS } from '../../backend/luxClassifier';
import type {
  SimulationSnapshot,
  WeatherPreset,
} from '../../backend/types';

interface SensorControlsProps {
  snapshot: SimulationSnapshot;
  setLux: (lux: number) => void;
  setWeatherPreset: (preset: WeatherPreset) => void;
  spawnVehicle: (zoneId?: string) => void;
  stepVehicle: (vehicleId: string, nextZoneId?: string) => void;
  stepAllVehicles: () => void;
  removeVehicle: (vehicleId: string) => void;
}

const weatherPresets: {
  value: WeatherPreset;
  label: string;
  lux: number;
  description: string;
}[] = [
  {
    value: 'sunny',
    label: 'Sunny',
    lux: WEATHER_PRESETS.sunny,
    description: 'Bright daylight',
  },
  {
    value: 'cloudy',
    label: 'Cloudy',
    lux: WEATHER_PRESETS.cloudy,
    description: 'Moderate ambient light',
  },
  {
    value: 'foggy',
    label: 'Foggy',
    lux: WEATHER_PRESETS.foggy,
    description: 'Reduced visibility',
  },
  {
    value: 'rainy',
    label: 'Rainy',
    lux: WEATHER_PRESETS.rainy,
    description: 'Moderate ambient light (rainy)',
  },
  {
    value: 'moonlit',
    label: 'Moonlit',
    lux: WEATHER_PRESETS.moonlit,
    description: 'Very dark surroundings',
  },
];

const zoneDirectionLabels: Record<string, string> = {
  N_OUT: 'North',
  E_OUT: 'East',
  S_OUT: 'South',
  W_OUT: 'West',
};

function SensorControls({
  snapshot,
  setLux,
  setWeatherPreset,
  spawnVehicle,
  stepVehicle,
  stepAllVehicles,
  removeVehicle,
}: SensorControlsProps) {
  const [selectedZone, setSelectedZone] = useState('');
	type SensorTab = 'ambient' | 'infrared';
	const [activeSensor, setActiveSensor] = useState<SensorTab>('ambient');

  const currentLux = snapshot.luxValue ?? 0;
  const currentCategory =
    snapshot.luxCategory?.replace(' LUX', '') ?? 'UNSET';
  const validSelectedZone = snapshot.zones.some((z) => z.id === selectedZone)
    ? selectedZone
    : '';

  const handleSpawnVehicle = () => {
    spawnVehicle(validSelectedZone || undefined);
  };

  return (
		<div className="space-y-4">

			{/* SENSOR TAB NAVIGATION */}
			<div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">

				<button
					type="button"
					onClick={() => setActiveSensor('ambient')}
					className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${
						activeSensor === 'ambient'
							? 'bg-white text-amber-700 shadow-sm ring-1 ring-slate-200'
							: 'text-slate-500 hover:text-slate-800'
					}`}
				>
					<span>☀️</span>
					Ambient Light
				</button>

				<button
					type="button"
					onClick={() => setActiveSensor('infrared')}
					className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${
						activeSensor === 'infrared'
							? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200'
							: 'text-slate-500 hover:text-slate-800'
					}`}
				>
					<span>🚗</span>
					IR Detection
				</button>

			</div>

      {/* AMBIENT LIGHT SENSOR */}
      <section
				hidden={activeSensor !== 'ambient'}
				className="rounded-xl border border-slate-200 p-4"
			>

        <div className="mb-3">
          <h4 className="font-semibold text-slate-800">
            Ambient Light Sensor
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            Adjust the simulated lux reading or select a weather preset.
          </p>
        </div>

        {/* Current Reading */}
        <div className="mb-4 flex items-center justify-between rounded-lg bg-amber-50 p-3">
          <div>
            <p className="text-xs font-medium text-amber-700">
              Current Lux Reading
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-800">
              {snapshot.luxValue !== null ? (
                <>
                  {snapshot.luxValue}
                  <span className="ml-1 text-sm font-medium">lux</span>
                </>
              ) : (
                '--'
              )}
            </p>
          </div>

          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-800">
            {currentCategory}
          </span>
        </div>

        {/* Lux Slider */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="lux-slider"
              className="text-sm font-medium text-slate-700"
            >
              Adjust Lux Level
            </label>

            <span className="text-xs text-slate-500">
              0–500 lux
            </span>
          </div>

          <input
            id="lux-slider"
            type="range"
            min="0"
            max="500"
            step="1"
            value={currentLux}
            onChange={(event) => setLux(Number(event.target.value))}
            className="w-full cursor-pointer accent-amber-500"
          />

          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>0 lux</span>
            <span>500 lux</span>
          </div>

          {/* Lux Classification */}
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-slate-100 p-2">
              <p className="font-bold text-slate-700">0–16</p>
              <p className="mt-1 text-slate-500">LOW</p>
            </div>

            <div className="rounded-lg bg-slate-100 p-2">
              <p className="font-bold text-slate-700">17–65</p>
              <p className="mt-1 text-slate-500">MED</p>
            </div>

            <div className="rounded-lg bg-slate-100 p-2">
              <p className="font-bold text-slate-700">&gt;65</p>
              <p className="mt-1 text-slate-500">HIGH</p>
            </div>
          </div>
        </div>

        {/* Weather Presets */}
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium text-slate-700">
            Weather Presets
          </p>

          <div className="grid grid-cols-3 gap-2">
            {weatherPresets.map((preset) => {
              const isActive =
                snapshot.weatherPreset === preset.value;

              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setWeatherPreset(preset.value)}
                  title={preset.description}
                  className={`rounded-lg border p-2 text-center transition ${
                    isActive
                      ? 'border-amber-400 bg-amber-50 ring-1 ring-amber-300'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-800">
                    {preset.label}
                  </p>

                  <p className="mt-1 text-[10px] text-slate-500">
                    {preset.lux} lux
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* INFRARED VEHICLE DETECTION */}
      <section
				hidden={activeSensor !== 'infrared'}
				className="rounded-xl border border-slate-200 p-4"
			>

        <div className="mb-3">
          <h4 className="font-semibold text-slate-800">
            Infrared Vehicle Detection
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            Simulate vehicle detection across road zones.
          </p>
        </div>

        {/* IR Status */}
        <div className="mb-3 grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-blue-50 p-3">
            <p className="text-xs text-blue-600">
              Active Vehicles
            </p>

            <p className="mt-1 text-xl font-bold text-blue-800">
              {snapshot.vehicles.length}
            </p>
          </div>

          <div className="rounded-lg bg-slate-100 p-3">
            <p className="text-xs text-slate-500">
              Combined IR Signal
            </p>

            <p className="mt-1 break-words text-sm font-bold text-slate-800">
              {snapshot.aggregatedIR}
            </p>
          </div>
        </div>

        {/* Spawn Vehicle */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            value={validSelectedZone}
            onChange={(event) => setSelectedZone(event.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
          >
            <option value="">Default entry zone</option>

            {snapshot.zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.id} — {zone.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleSpawnVehicle}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + Spawn Vehicle
          </button>
        </div>

        {/* Move All */}
        <button
          type="button"
          onClick={stepAllVehicles}
          disabled={snapshot.vehicles.length === 0}
          className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Move All Vehicles
        </button>

        {/* Vehicle List */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">
              Vehicle List
            </p>

            <span className="text-xs text-slate-400">
              {snapshot.vehicles.length} total
            </span>
          </div>

          {snapshot.vehicles.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-slate-200 p-4 text-center">
              <p className="text-sm text-slate-500">
                No vehicles detected.
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Spawn a vehicle to activate an IR sensor.
              </p>
            </div>
          ) : (
            <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
              {snapshot.vehicles.map((vehicle) => {
                const currentZone = snapshot.zones.find(
                  (zone) => zone.id === vehicle.zoneId
                );

                const availableNextZones =
                  currentZone?.nextZones ?? [];

                const requiresRouteChoice =
                  availableNextZones.length > 1;

                return (
                  <div
                    key={vehicle.id}
                    className="rounded-lg border border-slate-200 p-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          🚗 {vehicle.id}
                        </p>

                        <p className="text-xs text-slate-500">
                          Currently in {vehicle.zoneId}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeVehicle(vehicle.id)}
                        className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {requiresRouteChoice ? (
                        availableNextZones.map((nextZoneId) => (
                          <button
                            key={nextZoneId}
                            type="button"
                            onClick={() =>
                              stepVehicle(vehicle.id, nextZoneId)
                            }
                            className="rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                          >
                            Exit {zoneDirectionLabels[nextZoneId] ?? nextZoneId}
                          </button>
                        ))
                      ) : (
                        <button
                          type="button"
                          onClick={() => stepVehicle(vehicle.id)}
                          className="rounded-md bg-slate-800 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-700"
                        >
                          Move →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default SensorControls;