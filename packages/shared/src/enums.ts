/**
 * Enum values shared by the API (Zod validation) and the web app (form options).
 * Keep these in sync with the enums in apps/api/prisma/schema.prisma.
 */

export const VISIBILITY = ['PRIVATE', 'FOLLOWERS', 'PUBLIC'] as const;
export type Visibility = (typeof VISIBILITY)[number];

export const CATALOG_STATUS = ['PRIVATE', 'PENDING', 'VERIFIED', 'MERGED'] as const;
export type CatalogStatus = (typeof CATALOG_STATUS)[number];

export const WEIGHT_UNIT = ['G', 'OZ'] as const;
export type WeightUnit = (typeof WEIGHT_UNIT)[number];

export const TEMP_UNIT = ['C', 'F'] as const;
export type TempUnit = (typeof TEMP_UNIT)[number];

export const VOLUME_UNIT = ['ML', 'FL_OZ'] as const;
export type VolumeUnit = (typeof VOLUME_UNIT)[number];

export const PROCESS = ['WASHED', 'NATURAL', 'HONEY', 'ANAEROBIC', 'OTHER'] as const;
export type Process = (typeof PROCESS)[number];

export const ROAST_LEVEL = ['LIGHT', 'MEDIUM_LIGHT', 'MEDIUM', 'MEDIUM_DARK', 'DARK'] as const;
export type RoastLevel = (typeof ROAST_LEVEL)[number];

export const BAG_STATUS = ['ACTIVE', 'FINISHED', 'WISHLIST'] as const;
export type BagStatus = (typeof BAG_STATUS)[number];

export const GEAR_TYPE = [
  'GRINDER',
  'BREWER',
  'ESPRESSO_MACHINE',
  'KETTLE',
  'SCALE',
  'FILTER',
  'OTHER',
] as const;
export type GearType = (typeof GEAR_TYPE)[number];

export const GRIND_SCALE_TYPE = ['CLICKS', 'NUMERIC', 'STEPLESS'] as const;
export type GrindScaleType = (typeof GRIND_SCALE_TYPE)[number];

export const BREW_METHOD = [
  'POUR_OVER',
  'ESPRESSO',
  'FRENCH_PRESS',
  'AEROPRESS',
  'MOKA',
  'COLD_BREW',
  'OTHER',
] as const;
export type BrewMethod = (typeof BREW_METHOD)[number];

export const SESSION_KIND = ['HOME', 'CAFE'] as const;
export type SessionKind = (typeof SESSION_KIND)[number];

export const BREW_GEAR_ROLE = ['GRINDER', 'BREWER', 'MACHINE', 'KETTLE', 'SCALE', 'OTHER'] as const;
export type BrewGearRole = (typeof BREW_GEAR_ROLE)[number];
