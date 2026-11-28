import type { ProfileUpdate, SettingsUpdate } from '@coffee/shared';
import { prisma } from '../lib/prisma';
import { badRequest } from '../lib/http-error';

export const getProfile = (userId: string) =>
  prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      profileVisibility: true,
      createdAt: true,
      _count: { select: { sessions: true, bags: true, gear: true } },
    },
  });

export const updateProfile = (userId: string, input: ProfileUpdate) =>
  prisma.user.update({ where: { id: userId }, data: input });

export const getSettings = (userId: string) =>
  prisma.userSettings.upsert({ where: { userId }, update: {}, create: { userId } });

export async function updateSettings(userId: string, input: SettingsUpdate) {
  const gearIds = [input.defaultGrinderId, input.defaultBrewerId].filter(
    (id): id is string => typeof id === 'string',
  );
  if (gearIds.length) {
    const owned = await prisma.userGear.count({ where: { id: { in: gearIds }, userId } });
    if (owned !== new Set(gearIds).size) throw badRequest('Default gear must be your own');
  }
  if (input.defaultRecipeId) {
    const recipe = await prisma.recipe.findFirst({ where: { id: input.defaultRecipeId, userId } });
    if (!recipe) throw badRequest('Default recipe must be your own');
  }
  return prisma.userSettings.upsert({
    where: { userId },
    update: input,
    create: { userId, ...input },
  });
}
