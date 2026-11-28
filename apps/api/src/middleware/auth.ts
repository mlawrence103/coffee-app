import type { RequestHandler } from 'express';
import { prisma } from '../lib/prisma';
import { HttpError } from '../lib/http-error';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId: string;
    }
  }
}

/**
 * TEMPORARY dev auth: every request acts as DEV_USER_EMAIL, creating that user on first use.
 *
 * Replace with the chosen provider (Auth.js, Clerk or Supabase Auth — still an open decision):
 * verify the provider's token, look up User by authProviderId, set req.userId.
 */
export const requireUser: RequestHandler = async (req, _res, next) => {
  if (process.env.NODE_ENV === 'production') {
    return next(new HttpError(501, 'Auth provider not configured'));
  }
  try {
    const email = process.env.DEV_USER_EMAIL ?? 'dev@example.com';
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        authProviderId: `dev:${email}`,
        username: 'dev',
        displayName: 'Dev User',
        settings: { create: {} },
      },
    });
    req.userId = user.id;
    next();
  } catch (err) {
    next(err);
  }
};
