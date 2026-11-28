import { z } from 'zod';
import { TEMP_UNIT, VOLUME_UNIT, WEIGHT_UNIT } from '../enums';
import { id, visibility } from './common';

export const profileUpdate = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-z0-9_]+$/, 'Lowercase letters, numbers and underscores only')
    .optional(),
  displayName: z.string().trim().min(1).max(80).optional(),
  profileVisibility: visibility.optional(),
});
export type ProfileUpdate = z.infer<typeof profileUpdate>;

export const settingsUpdate = z.object({
  weightUnit: z.enum(WEIGHT_UNIT).optional(),
  tempUnit: z.enum(TEMP_UNIT).optional(),
  volumeUnit: z.enum(VOLUME_UNIT).optional(),
  defaultVisibility: visibility.optional(),
  defaultGrinderId: id.nullable().optional(),
  defaultBrewerId: id.nullable().optional(),
  defaultRecipeId: id.nullable().optional(),
});
export type SettingsUpdate = z.infer<typeof settingsUpdate>;
