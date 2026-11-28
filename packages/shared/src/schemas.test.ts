import { describe, expect, it } from 'vitest';
import { daysOffRoast, formatRatio, gearModelInput, sessionInput } from './index';

const uuid = () => crypto.randomUUID();

describe('sessionInput', () => {
  it('accepts a home brew with a grinder and grind setting', () => {
    const grinderId = uuid();
    const result = sessionInput.safeParse({
      kind: 'HOME',
      occurredAt: new Date().toISOString(),
      bagId: uuid(),
      brew: {
        method: 'POUR_OVER',
        doseG: 15,
        yieldG: 250,
        grindSetting: 24,
        gear: [{ userGearId: grinderId, role: 'GRINDER' }],
      },
      tasting: { rating: 4 },
    });
    expect(result.success).toBe(true);
  });

  it('rejects a grind setting with no grinder', () => {
    const result = sessionInput.safeParse({
      kind: 'HOME',
      occurredAt: new Date().toISOString(),
      brew: { method: 'ESPRESSO', doseG: 18, yieldG: 36, grindSetting: 12 },
    });
    expect(result.success).toBe(false);
  });

  it('rejects brew metrics on a cafe session', () => {
    const result = sessionInput.safeParse({
      kind: 'CAFE',
      occurredAt: new Date().toISOString(),
      drinkName: 'Cortado',
      brew: { method: 'ESPRESSO', doseG: 18, yieldG: 36 },
    });
    expect(result.success).toBe(false);
  });

  it('rejects a rating outside 1–5 stars', () => {
    const result = sessionInput.safeParse({
      kind: 'CAFE',
      occurredAt: new Date().toISOString(),
      tasting: { rating: 6 },
    });
    expect(result.success).toBe(false);
  });
});

describe('gearModelInput', () => {
  it('only allows a grind scale on grinders', () => {
    const result = gearModelInput.safeParse({
      type: 'KETTLE',
      brand: 'Fellow',
      model: 'Stagg EKG',
      grindScaleType: 'NUMERIC',
    });
    expect(result.success).toBe(false);
  });
});

describe('units', () => {
  it('formats ratio and days off roast', () => {
    expect(formatRatio(15, 250)).toBe('1:16.7');
    expect(daysOffRoast('2026-11-01', '2026-11-15T08:00:00Z')).toBe(14);
  });
});
