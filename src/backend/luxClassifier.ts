import type { LuxInput, WeatherPreset } from './types';

export const WEATHER_PRESETS: Record<WeatherPreset, number> = {
  sunny: 500,
  cloudy: 55,
  foggy: 35,
  rainy: 25,
  moonlit: 5,
};

// base sa ansi c136.10: 0-16 madilim, 17-65 moderate, lagpas 65 maliwanag na
export function classifyLux(lux: number): LuxInput {
  if (!Number.isFinite(lux) || lux < 0) {
    throw new RangeError(`Lux value must be a finite number >= 0, received: ${lux}`);
  }

  if (lux <= 16) return 'LOW LUX';
  if (lux <= 65) return 'MED LUX';
  return 'HIGH LUX';
}

export function getPresetLux(preset: WeatherPreset): number {
  return WEATHER_PRESETS[preset];
}
