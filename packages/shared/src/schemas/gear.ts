import { z } from 'zod';
import { GEAR_TYPE, GRIND_SCALE_TYPE } from '../enums';
import { id, isoDate, optionalText } from './common';

export const gearModelInput = z
  .object({
    id: id.optional(),
    type: z.enum(GEAR_TYPE),
    brand: z.string().trim().min(1).max(120),
    model: z.string().trim().min(1).max(120),
    grindScaleType: z.enum(GRIND_SCALE_TYPE).optional(),
    grindScaleMin: z.number().optional(),
    grindScaleMax: z.number().optional(),
  })
  .refine((g) => g.type === 'GRINDER' || g.grindScaleType === undefined, {
    message: 'Only grinders have a grind scale',
    path: ['grindScaleType'],
  })
  .refine(
    (g) =>
      g.grindScaleMin === undefined ||
      g.grindScaleMax === undefined ||
      g.grindScaleMin < g.grindScaleMax,
    { message: 'grindScaleMin must be below grindScaleMax', path: ['grindScaleMax'] },
  );
export type GearModelInput = z.infer<typeof gearModelInput>;

export const userGearInput = z.object({
  id: id.optional(),
  gearModelId: id,
  nickname: optionalText(80),
  purchaseDate: isoDate.optional(),
  lastMaintenanceAt: isoDate.optional(),
  isActive: z.boolean().default(true),
  notes: optionalText(),
});
export type UserGearInput = z.infer<typeof userGearInput>;

export const userGearUpdate = userGearInput.omit({ gearModelId: true }).partial();
export type UserGearUpdate = z.infer<typeof userGearUpdate>;
