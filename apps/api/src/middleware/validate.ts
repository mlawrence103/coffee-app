import type { RequestHandler } from 'express';
import { z } from 'zod';
import { badRequest } from '../lib/http-error';

/** Validates req.body against a shared Zod schema and replaces it with the parsed value. */
export const validateBody =
  <T extends z.ZodType>(schema: T): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(badRequest('Invalid request body', z.flattenError(result.error)));
    }
    req.body = result.data;
    next();
  };
