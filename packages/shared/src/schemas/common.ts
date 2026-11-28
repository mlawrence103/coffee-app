import { z } from 'zod';
import { VISIBILITY } from '../enums';

/** Client-generated UUIDs make offline logging and later sync possible. */
export const id = z.uuid();

/** All weights are stored in grams, times in seconds, temperatures in °C. */
export const grams = z.number().positive().max(5000);
export const seconds = z
  .number()
  .int()
  .nonnegative()
  .max(60 * 60 * 48);
export const celsius = z.number().min(0).max(100);

export const isoDate = z.iso.date();
export const isoDateTime = z.iso.datetime();

export const visibility = z.enum(VISIBILITY);

export const optionalText = (max = 2000) => z.string().trim().max(max).optional();
