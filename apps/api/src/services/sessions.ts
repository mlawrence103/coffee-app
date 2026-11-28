import type { RecipeInput, SessionInput } from '@coffee/shared';
import { prisma } from '../lib/prisma';
import { badRequest, notFound } from '../lib/http-error';

const sessionInclude = {
  bag: { include: { bean: { include: { roaster: { select: { id: true, name: true } } } } } },
  bean: { include: { roaster: { select: { id: true, name: true } } } },
  brew: { include: { gear: { include: { userGear: { include: { gearModel: true } } } } } },
  tasting: true,
} as const;

export const listSessions = (userId: string, opts: { bagId?: string; take?: number } = {}) =>
  prisma.session.findMany({
    where: { userId, deletedAt: null, ...(opts.bagId && { bagId: opts.bagId }) },
    include: sessionInclude,
    orderBy: { occurredAt: 'desc' },
    take: opts.take ?? 50,
  });

export async function getSession(userId: string, id: string) {
  const session = await prisma.session.findFirst({
    where: { id, userId, deletedAt: null },
    include: sessionInclude,
  });
  if (!session) throw notFound('Session');
  return session;
}

/**
 * Logs one drink: the session, its brew (home) and tasting, in one transaction.
 * A home brew also takes its dose off the bag's remaining grams.
 */
export async function createSession(userId: string, input: SessionInput) {
  const { brew, tasting, ...session } = input;

  return prisma.$transaction(async (tx) => {
    let beanId = session.beanId;

    if (session.bagId) {
      const bag = await tx.bag.findFirst({
        where: { id: session.bagId, userId, deletedAt: null },
      });
      if (!bag) throw notFound('Bag');
      beanId = bag.beanId;
    }

    if (brew?.gear.length) {
      const ids = brew.gear.map((g) => g.userGearId);
      const owned = await tx.userGear.count({
        where: { id: { in: ids }, userId, deletedAt: null },
      });
      if (owned !== ids.length) throw badRequest('Brew references gear you do not own');
    }

    const settings = await tx.userSettings.findUnique({ where: { userId } });

    const created = await tx.session.create({
      data: {
        ...session,
        beanId,
        userId,
        occurredAt: new Date(session.occurredAt),
        visibility: session.visibility ?? settings?.defaultVisibility ?? 'PRIVATE',
        brew: brew && {
          create: {
            recipeId: brew.recipeId,
            basedOnBrewId: brew.basedOnBrewId,
            method: brew.method,
            doseG: brew.doseG,
            yieldG: brew.yieldG,
            waterTempC: brew.waterTempC,
            grindSetting: brew.grindSetting,
            brewTimeS: brew.brewTimeS,
            notes: brew.notes,
            gear: { create: brew.gear },
          },
        },
        tasting: tasting && { create: tasting },
      },
      include: sessionInclude,
    });

    if (brew && session.bagId) {
      await tx.bag.update({
        where: { id: session.bagId },
        data: { remainingG: { decrement: brew.doseG } },
      });
    }

    return created;
  });
}

export async function deleteSession(userId: string, id: string) {
  const { count } = await prisma.session.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  if (count === 0) throw notFound('Session');
}

export const listRecipes = (userId: string) =>
  prisma.recipe.findMany({ where: { userId, deletedAt: null }, orderBy: { name: 'asc' } });

export const createRecipe = (userId: string, input: RecipeInput) =>
  prisma.recipe.create({ data: { ...input, userId } });
