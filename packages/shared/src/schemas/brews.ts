import { z } from 'zod';
import { BREW_GEAR_ROLE, BREW_METHOD, SESSION_KIND } from '../enums';
import { celsius, grams, id, isoDateTime, optionalText, seconds, visibility } from './common';

export const recipeStep = z.object({
  label: z.string().trim().min(1).max(60),
  waterG: grams.optional(),
  atSeconds: seconds,
});

export const recipeInput = z.object({
  id: id.optional(),
  name: z.string().trim().min(1).max(120),
  method: z.enum(BREW_METHOD),
  doseG: grams.optional(),
  yieldG: grams.optional(),
  waterTempC: celsius.optional(),
  targetTimeS: seconds.optional(),
  steps: z.array(recipeStep).max(20).optional(),
  visibility: visibility.default('PRIVATE'),
});
export type RecipeInput = z.infer<typeof recipeInput>;

export const brewGearInput = z.object({
  userGearId: id,
  role: z.enum(BREW_GEAR_ROLE),
});

export const brewInput = z
  .object({
    recipeId: id.optional(),
    basedOnBrewId: id.optional(),
    method: z.enum(BREW_METHOD),
    doseG: grams,
    yieldG: grams,
    waterTempC: celsius.optional(),
    grindSetting: z.number().optional(),
    brewTimeS: seconds.optional(),
    notes: optionalText(),
    gear: z.array(brewGearInput).max(10).default([]),
  })
  .refine((b) => b.gear.filter((g) => g.role === 'GRINDER').length <= 1, {
    message: 'A brew uses at most one grinder',
    path: ['gear'],
  })
  .refine((b) => b.grindSetting === undefined || b.gear.some((g) => g.role === 'GRINDER'), {
    message: 'A grind setting needs the grinder it was set on',
    path: ['grindSetting'],
  });
export type BrewInput = z.infer<typeof brewInput>;

/** Rating is a 5-star scale; the optional attributes are 1–5 sliders. */
const oneToFive = z.number().int().min(1).max(5);

export const tastingInput = z.object({
  rating: oneToFive,
  acidity: oneToFive.optional(),
  sweetness: oneToFive.optional(),
  body: oneToFive.optional(),
  bitterness: oneToFive.optional(),
  aftertaste: oneToFive.optional(),
  notes: optionalText(),
  wouldBrewAgain: z.boolean().optional(),
});
export type TastingInput = z.infer<typeof tastingInput>;

/**
 * A Session is one drink. HOME sessions carry a brew (and usually a bag);
 * CAFE sessions carry a bean or drink name now, and a cafeId later.
 */
export const sessionInput = z
  .object({
    id: id.optional(),
    kind: z.enum(SESSION_KIND),
    occurredAt: isoDateTime,
    bagId: id.optional(),
    beanId: id.optional(),
    drinkName: optionalText(120),
    photoUrl: z.url().optional(),
    visibility: visibility.optional(),
    brew: brewInput.optional(),
    tasting: tastingInput.optional(),
  })
  .refine((s) => s.kind === 'HOME' || s.brew === undefined, {
    message: 'Only home sessions have brew metrics',
    path: ['brew'],
  })
  .refine((s) => s.kind === 'CAFE' || s.brew !== undefined, {
    message: 'Home sessions need brew metrics',
    path: ['brew'],
  });
export type SessionInput = z.infer<typeof sessionInput>;
