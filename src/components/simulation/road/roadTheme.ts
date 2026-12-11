import { useEffect, useState } from 'react';
import type { LuxOutput, ZoneLightLevel } from '../../../backend/types';

export interface RoadThemePalette {
  isLight: boolean;
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceInset: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryHover: string;
  primarySubtle: string;
  warning: string;
  danger: string;
  info: string;
  success: string;
  ambientWait: string;
  ambientLow: string;
  ambientMed: string;
  ambientHigh: string;
  vergeWait: string;
  vergeLow: string;
  vergeMed: string;
  vergeHigh: string;
  asphalt: string;
  asphaltInner: string;
  curb: string;
  shoulder: string;
  marking: string;
  markingCenter: string;
  crosswalk: string;
  pole: string;
  lampHousing: string;
}

export const VEHICLE_COLORS = [
  '#38bdf8',
  '#fb923c',
  '#a78bfa',
  '#34d399',
  '#f472b6',
  '#facc15',
];

export function getVehicleColor(vehicleId: string): string {
  const numeric = Number(vehicleId.replace(/\D/g, ''));
  const index = Number.isFinite(numeric) && numeric > 0 ? numeric - 1 : 0;
  return VEHICLE_COLORS[index % VEHICLE_COLORS.length];
}

const DARK_FALLBACK: RoadThemePalette = {
  isLight: false,
  bg: '#101010',
  surface: '#1c1a16',
  surfaceElevated: '#252119',
  surfaceInset: '#0c0b09',
  border: '#403818',
  borderStrong: '#66521C',
  text: '#F5F0DC',
  textSecondary: '#B8B19A',
  textMuted: '#827C69',
  primary: '#F8D048',
  primaryHover: '#FFE078',
  primarySubtle: '#433513',
  warning: '#F8D048',
  danger: '#D97868',
  info: '#8BAFC8',
  success: '#A8C78A',
  ambientWait: '#171613',
  ambientLow: '#090b10',
  ambientMed: '#1b2029',
  ambientHigh: '#323a44',
  vergeWait: '#201e19',
  vergeLow: '#101319',
  vergeMed: '#242930',
  vergeHigh: '#3f484f',
  asphalt: '#26272b',
  asphaltInner: '#2c2d32',
  curb: '#4e493d',
  shoulder: '#353229',
  marking: '#dfd8c0',
  markingCenter: '#f0c446',
  crosswalk: '#dcd5be',
  pole: '#8e8979',
  lampHousing: '#302d24',
};

const LIGHT_FALLBACK: RoadThemePalette = {
  isLight: true,
  bg: '#F8F8F0',
  surface: '#FFFFFF',
  surfaceElevated: '#F2F1E9',
  surfaceInset: '#F0EFE7',
  border: '#E0DED0',
  borderStrong: '#D4CBAA',
  text: '#242018',
  textSecondary: '#686354',
  textMuted: '#8C8778',
  primary: '#F8D048',
  primaryHover: '#EAC13A',
  primarySubtle: '#FFF5C9',
  warning: '#A77A12',
  danger: '#B94F43',
  info: '#3D6F8E',
  success: '#466B2F',
  ambientWait: '#eae7dc',
  ambientLow: '#1e2330',
  ambientMed: '#9aa4b0',
  ambientHigh: '#dde6d8',
  vergeWait: '#dfdcd0',
  vergeLow: '#272d3c',
  vergeMed: '#aeb7c0',
  vergeHigh: '#cfe0c8',
  asphalt: '#45474e',
  asphaltInner: '#4d5058',
  curb: '#c7c1af',
  shoulder: '#b6b19f',
  marking: '#f6f4ec',
  markingCenter: '#f5c842',
  crosswalk: '#f2efe5',
  pole: '#6e695c',
  lampHousing: '#3e3a31',
};

function readVar(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  const value = styles.getPropertyValue(name).trim();
  return value || fallback;
}

export function readRoadThemePalette(): RoadThemePalette {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return DARK_FALLBACK;
  }

  const root = document.documentElement;
  const isLight = root.getAttribute('data-theme') === 'light';
  const fallback = isLight ? LIGHT_FALLBACK : DARK_FALLBACK;
  const styles = getComputedStyle(root);

  return {
    isLight,
    bg: readVar(styles, '--color-bg', fallback.bg),
    surface: readVar(styles, '--color-surface', fallback.surface),
    surfaceElevated: readVar(styles, '--color-surface-elevated', fallback.surfaceElevated),
    surfaceInset: readVar(styles, '--color-surface-inset', fallback.surfaceInset),
    border: readVar(styles, '--color-border', fallback.border),
    borderStrong: readVar(styles, '--color-border-strong', fallback.borderStrong),
    text: readVar(styles, '--color-text', fallback.text),
    textSecondary: readVar(styles, '--color-text-secondary', fallback.textSecondary),
    textMuted: readVar(styles, '--color-text-muted', fallback.textMuted),
    primary: readVar(styles, '--color-primary', fallback.primary),
    primaryHover: readVar(styles, '--color-primary-hover', fallback.primaryHover),
    primarySubtle: readVar(styles, '--color-primary-subtle', fallback.primarySubtle),
    warning: readVar(styles, '--color-warning', fallback.warning),
    danger: readVar(styles, '--color-danger', fallback.danger),
    info: readVar(styles, '--color-info', fallback.info),
    success: readVar(styles, '--color-success', fallback.success),
    ambientWait: readVar(styles, '--road-ambient-wait', fallback.ambientWait),
    ambientLow: readVar(styles, '--road-ambient-low', fallback.ambientLow),
    ambientMed: readVar(styles, '--road-ambient-med', fallback.ambientMed),
    ambientHigh: readVar(styles, '--road-ambient-high', fallback.ambientHigh),
    vergeWait: readVar(styles, '--road-verge-wait', fallback.vergeWait),
    vergeLow: readVar(styles, '--road-verge-low', fallback.vergeLow),
    vergeMed: readVar(styles, '--road-verge-med', fallback.vergeMed),
    vergeHigh: readVar(styles, '--road-verge-high', fallback.vergeHigh),
    asphalt: readVar(styles, '--road-asphalt', fallback.asphalt),
    asphaltInner: readVar(styles, '--road-asphalt-inner', fallback.asphaltInner),
    curb: readVar(styles, '--road-curb', fallback.curb),
    shoulder: readVar(styles, '--road-shoulder', fallback.shoulder),
    marking: readVar(styles, '--road-marking', fallback.marking),
    markingCenter: readVar(styles, '--road-marking-center', fallback.markingCenter),
    crosswalk: readVar(styles, '--road-crosswalk', fallback.crosswalk),
    pole: readVar(styles, '--road-pole', fallback.pole),
    lampHousing: readVar(styles, '--road-lamp-housing', fallback.lampHousing),
  };
}

export function useRoadThemePalette(): RoadThemePalette {
  const [palette, setPalette] = useState<RoadThemePalette>(() => readRoadThemePalette());

  useEffect(() => {
    const sync = () => setPalette(readRoadThemePalette());
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class', 'style'],
    });

    return () => observer.disconnect();
  }, []);

  return palette;
}

function hexToRgb(hex: string): [number, number, number] | null {
  const cleaned = hex.trim().replace('#', '');
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    return [r, g, b];
  }
  if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return [r, g, b];
  }
  return null;
}

function mixHex(a: string, b: string, t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const rgbA = hexToRgb(a);
  const rgbB = hexToRgb(b);
  if (!rgbA || !rgbB) return clamped < 0.5 ? a : b;

  const r = Math.round(rgbA[0] + (rgbB[0] - rgbA[0]) * clamped);
  const g = Math.round(rgbA[1] + (rgbB[1] - rgbA[1]) * clamped);
  const bl = Math.round(rgbA[2] + (rgbB[2] - rgbA[2]) * clamped);
  return `rgb(${r}, ${g}, ${bl})`;
}

export interface LuxEnvironment {
  background: string;
  verge: string;
  nightShadeOpacity: number;
  headlightOpacity: number;
  glowBoost: number;
  label: string;
}

export function getLuxEnvironment(
  luxValue: number | null,
  luxOutput: LuxOutput,
  palette: RoadThemePalette,
): LuxEnvironment {
  if (luxValue === null || luxOutput === 'WAIT') {
    return {
      background: palette.ambientWait,
      verge: palette.vergeWait,
      nightShadeOpacity: 0,
      headlightOpacity: 0,
      glowBoost: 1,
      label: 'Standby',
    };
  }

  const clamped = Math.max(0, Math.min(500, luxValue));

  if (clamped <= 16) {
    const t = clamped / 16;
    return {
      background: mixHex(palette.ambientLow, palette.ambientMed, t * 0.22),
      verge: mixHex(palette.vergeLow, palette.vergeMed, t * 0.22),
      nightShadeOpacity: palette.isLight ? 0.34 - t * 0.08 : 0.32 - t * 0.06,
      headlightOpacity: 0.72,
      glowBoost: 1.22,
      label: 'Night',
    };
  }

  if (clamped <= 65) {
    const t = (clamped - 16) / (65 - 16);
    return {
      background: mixHex(palette.ambientLow, palette.ambientMed, 0.25 + t * 0.75),
      verge: mixHex(palette.vergeLow, palette.vergeMed, 0.25 + t * 0.75),
      nightShadeOpacity: (palette.isLight ? 0.2 : 0.18) * (1 - t * 0.65),
      headlightOpacity: 0.42 * (1 - t * 0.5),
      glowBoost: 1.05,
      label: 'Dusk / Overcast',
    };
  }

  // Smooth transition from 66 lux to bright daylight up to 260+ lux
  const t = Math.min(1, (clamped - 65) / 180);
  return {
    background: mixHex(palette.ambientMed, palette.ambientHigh, t),
    verge: mixHex(palette.vergeMed, palette.vergeHigh, t),
    nightShadeOpacity: 0,
    headlightOpacity: 0,
    glowBoost: 0.85,
    label: 'Daylight',
  };
}

export interface LightGlowStyle {
  glow: string;
  core: string;
  intensity: number;
  radius: number;
  spillX: number;
  spillY: number;
}

export function getStreetlightStyles(
  palette: RoadThemePalette,
  glowBoost = 1,
): Record<ZoneLightLevel, LightGlowStyle> {
  return {
    off: {
      glow: palette.textMuted,
      core: palette.textMuted,
      intensity: 0,
      radius: 0,
      spillX: 0,
      spillY: 0,
    },
    dim: {
      glow: '#f5b83d',
      core: '#fde68a',
      intensity: Math.min(0.95, 0.22 * glowBoost),
      radius: 78,
      spillX: 1.38,
      spillY: 0.9,
    },
    normal: {
      glow: '#f8d048',
      core: '#fef3c7',
      intensity: Math.min(0.95, 0.38 * glowBoost),
      radius: 105,
      spillX: 1.45,
      spillY: 0.94,
    },
    full: {
      glow: '#ffe078',
      core: '#fffbeb',
      intensity: Math.min(1, 0.66 * glowBoost),
      radius: 132,
      spillX: 1.55,
      spillY: 0.98,
    },
  };
}
