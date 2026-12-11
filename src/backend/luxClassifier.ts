import type { LuxInput, WeatherPreset } from './types';

// preset lux values lng to, ung classified category lng ang makikita ng automaton
export const WEATHER_PRESETS: Record<WeatherPreset, number> = {
  sunny: 500,
  cloudy: 55,
  foggy: 35,
  rainy: 25,
  moonlit: 5,
};

// base s ansi c136.10 standard: 0-16 madilim, 17-65 moderate, lagpas 65 maliwanag n
export function classifyLux(lux: number): LuxInput {
  // bantay pra di pumasok ung negative o nan n lux value
  if (!Number.isFinite(lux) || lux < 0) {
    throw new RangeError(`Lux value must be a finite number >= 0, received: ${lux}`);
  }

  // discrete threshold mapping papuntang lux machine input
  if (lux <= 16) return 'LOW LUX';
  if (lux <= 65) return 'MED LUX';
  return 'HIGH LUX';
}

// kunin ung numeric lux ng napiling weather preset
export function getPresetLux(preset: WeatherPreset): number {
  return WEATHER_PRESETS[preset];
}
