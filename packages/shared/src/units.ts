import type { TempUnit, WeightUnit } from './enums';

/** Display helpers. The database always stores grams, seconds and °C. */

const GRAMS_PER_OZ = 28.349523125;

export function formatWeight(grams: number, unit: WeightUnit): string {
  return unit === 'OZ' ? `${(grams / GRAMS_PER_OZ).toFixed(2)} oz` : `${round(grams, 1)} g`;
}

export function formatTemp(celsius: number, unit: TempUnit): string {
  return unit === 'F' ? `${Math.round((celsius * 9) / 5 + 32)}°F` : `${round(celsius, 1)}°C`;
}

export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Brew ratio as "1:15" (yield / dose). Computed, never stored. */
export function formatRatio(doseG: number, yieldG: number): string {
  return `1:${round(yieldG / doseG, 1)}`;
}

/** Whole days between roast date and the brew. Computed, never stored. */
export function daysOffRoast(roastDate: Date | string, brewedAt: Date | string): number {
  const ms = new Date(brewedAt).getTime() - new Date(roastDate).getTime();
  return Math.floor(ms / 86_400_000);
}

function round(n: number, places: number): number {
  const f = 10 ** places;
  return Math.round(n * f) / f;
}
