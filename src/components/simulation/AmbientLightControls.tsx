import type { ReactNode } from 'react';
import {
  FiCloud,
  FiCloudDrizzle,
  FiCloudRain,
  FiMoon,
  FiSun,
} from 'react-icons/fi';

import { WEATHER_PRESETS } from '../../backend/luxClassifier';
import type { SimulationSnapshot, WeatherPreset } from '../../backend/types';
import Button from '../ui/Button';

interface Props {
  snapshot: SimulationSnapshot;
  setLux: (lux: number) => void;
  setWeatherPreset: (preset: WeatherPreset) => void;
}

const weatherPresets: {
  value: WeatherPreset;
  label: string;
  lux: number;
  description: string;
  icon: ReactNode;
}[] = [
  {
    value: 'sunny',
    label: 'Sunny',
    lux: WEATHER_PRESETS.sunny,
    description: 'Bright daylight',
    icon: <FiSun size={14} />,
  },
  {
    value: 'cloudy',
    label: 'Cloudy',
    lux: WEATHER_PRESETS.cloudy,
    description: 'Moderate ambient light',
    icon: <FiCloud size={14} />,
  },
  {
    value: 'foggy',
    label: 'Foggy',
    lux: WEATHER_PRESETS.foggy,
    description: 'Reduced visibility',
    icon: <FiCloudDrizzle size={14} />,
  },
  {
    value: 'rainy',
    label: 'Rainy',
    lux: WEATHER_PRESETS.rainy,
    description: 'Moderate ambient light (rainy)',
    icon: <FiCloudRain size={14} />,
  },
  {
    value: 'moonlit',
    label: 'Moonlit',
    lux: WEATHER_PRESETS.moonlit,
    description: 'Very dark surroundings',
    icon: <FiMoon size={14} />,
  },
];

const LUX_BANDS = [
  { category: 'LOW', range: '0–16' },
  { category: 'MED', range: '17–65' },
  { category: 'HIGH', range: '>65' },
] as const;

function AmbientLightControls({ snapshot, setLux, setWeatherPreset }: Props) {
  const currentLux = snapshot.luxValue ?? 0;
  const currentCategory =
    snapshot.luxCategory?.replace(' LUX', '') ?? 'UNSET';

  return (
    <div className="@container flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pr-0.5">
      {/* COMPACT LUX READING & SLIDER CARD */}
      <div
        className="space-y-2.5 rounded-lg border p-3"
        style={{
          backgroundColor: 'var(--color-surface-elevated)',
          borderColor: 'var(--color-border)',
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Ambient Lux Reading
            </p>

            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span
                className="text-2xl font-bold tabular-nums"
                style={{ color: 'var(--color-text)' }}
              >
                {snapshot.luxValue !== null ? snapshot.luxValue : '--'}
              </span>
              {snapshot.luxValue !== null && (
                <span
                  className="text-xs font-medium"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  lux
                </span>
              )}
            </div>
          </div>

          <span
            className="rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide"
            style={
              currentCategory === 'UNSET'
                ? {
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text-muted)',
                  }
                : {
                    backgroundColor: 'var(--color-primary-subtle)',
                    borderColor: 'var(--color-primary-muted)',
                    color: 'var(--color-primary-text)',
                  }
            }
          >
            {currentCategory}
          </span>
        </div>

        {/* SLIDER */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <label
              htmlFor="lux-slider"
              className="font-medium"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              Adjust Lux Level
            </label>
            <span
              className="tabular-nums"
              style={{ color: 'var(--color-text-muted)' }}
            >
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
            className="w-full cursor-pointer"
            style={{ accentColor: 'var(--color-primary)' }}
          />
        </div>

        {/* COMPACT CLASSIFICATION BANDS */}
        <div className="grid grid-cols-3 gap-1.5">
          {LUX_BANDS.map((band) => {
            const isBandActive = currentCategory === band.category;
            return (
              <div
                key={band.category}
                className="flex items-center justify-between rounded-md border px-2.5 py-1.5 text-[11px] transition-colors"
                style={{
                  backgroundColor: isBandActive
                    ? 'var(--color-primary-subtle)'
                    : 'var(--color-surface)',
                  borderColor: isBandActive
                    ? 'var(--color-primary-muted)'
                    : 'var(--color-border-subtle)',
                }}
              >
                <span
                  className="font-bold"
                  style={{
                    color: isBandActive
                      ? 'var(--color-primary-text)'
                      : 'var(--color-text-secondary)',
                  }}
                >
                  {band.category}
                </span>
                <span
                  className="tabular-nums text-[10px]"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {band.range}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* COMPACT WEATHER PRESETS */}
      <div className="space-y-1.5">
        <p
          className="text-[11px] font-semibold uppercase tracking-wider"
          style={{ color: 'var(--color-text-muted)' }}
        >
          Weather Presets
        </p>

        <div className="flex flex-wrap gap-1.5">
          {weatherPresets.map((preset) => {
            const isActive = snapshot.weatherPreset === preset.value;

            return (
              <Button
                key={preset.value}
                variant="chip"
                active={isActive}
                onClick={() => setWeatherPreset(preset.value)}
                title={preset.description}
                aria-pressed={isActive}
                className="flex min-w-[82px] flex-1 basis-[calc(33.333%-6px)] flex-col items-center justify-center gap-0.5 rounded-lg border px-2 py-1.5 text-center @[430px]:basis-[calc(20%-6px)]"
                style={{
                  backgroundColor: isActive
                    ? 'var(--color-primary-subtle)'
                    : 'var(--color-surface-elevated)',
                  borderColor: isActive
                    ? 'var(--color-primary)'
                    : 'var(--color-border)',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    color: isActive
                      ? 'var(--color-primary-text)'
                      : 'var(--color-text-secondary)',
                  }}
                >
                  {preset.icon}
                </span>

                <span
                  className="text-xs font-semibold leading-tight"
                  style={{
                    color: isActive
                      ? 'var(--color-primary-text)'
                      : 'var(--color-text)',
                  }}
                >
                  {preset.label}
                </span>

                <span
                  className="text-[10px] tabular-nums"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {preset.lux} lux
                </span>
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default AmbientLightControls;
