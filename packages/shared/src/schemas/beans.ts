import { z } from 'zod';
import { BAG_STATUS, PROCESS, ROAST_LEVEL } from '../enums';
import { grams, id, isoDate, optionalText } from './common';

export const roasterInput = z.object({
  id: id.optional(),
  name: z.string().trim().min(1).max(200),
  website: z.url().optional(),
  city: optionalText(120),
  country: optionalText(120),
});
export type RoasterInput = z.infer<typeof roasterInput>;

export const beanInput = z.object({
  id: id.optional(),
  roasterId: id,
  name: z.string().trim().min(1).max(200),
  originCountry: optionalText(120),
  region: optionalText(120),
  farm: optionalText(200),
  variety: z.array(z.string().trim().min(1).max(80)).max(10).default([]),
  process: z.enum(PROCESS).optional(),
  roastLevel: z.enum(ROAST_LEVEL).optional(),
  isBlend: z.boolean().default(false),
  isDecaf: z.boolean().default(false),
  roasterNotes: optionalText(500),
  barcode: optionalText(64),
});
export type BeanInput = z.infer<typeof beanInput>;

export const bagInput = z.object({
  id: id.optional(),
  beanId: id,
  roastDate: isoDate.optional(),
  purchaseDate: isoDate.optional(),
  weightG: grams,
  priceCents: z.number().int().nonnegative().optional(),
  currency: z.string().length(3).optional(),
  purchasedFrom: optionalText(200),
  status: z.enum(BAG_STATUS).default('ACTIVE'),
  notes: optionalText(),
});
export type BagInput = z.infer<typeof bagInput>;

export const bagUpdate = bagInput
  .omit({ beanId: true })
  .partial()
  .extend({
    remainingG: z.number().nonnegative().max(5000).optional(),
  });
export type BagUpdate = z.infer<typeof bagUpdate>;
