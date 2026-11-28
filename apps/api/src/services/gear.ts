import type { UserGearInput, UserGearUpdate } from '@coffee/shared';
import { prisma } from '../lib/prisma';
import { notFound } from '../lib/http-error';
import { visibleTo } from './catalog';

const toDate = (d?: string) => (d ? new Date(d) : undefined);

/** The user's gear with a brew count per item (computed from BrewGear, never stored). */
export async function listGear(userId: string) {
  const gear = await prisma.userGear.findMany({
    where: { userId, deletedAt: null },
    include: { gearModel: true, _count: { select: { usedInBrews: true } } },
    orderBy: [{ isActive: 'desc' }, { createdAt: 'asc' }],
  });
  return gear.map(({ _count, ...g }) => ({ ...g, brewCount: _count.usedInBrews }));
}

export async function createGear(userId: string, input: UserGearInput) {
  const model = await prisma.gearModel.findFirst({
    where: { id: input.gearModelId, ...visibleTo(userId) },
  });
  if (!model) throw notFound('Gear model');
  return prisma.userGear.create({
    data: {
      ...input,
      userId,
      purchaseDate: toDate(input.purchaseDate),
      lastMaintenanceAt: toDate(input.lastMaintenanceAt),
    },
    include: { gearModel: true },
  });
}

export async function updateGear(userId: string, id: string, input: UserGearUpdate) {
  const { count } = await prisma.userGear.updateMany({
    where: { id, userId, deletedAt: null },
    data: {
      ...input,
      purchaseDate: toDate(input.purchaseDate),
      lastMaintenanceAt: toDate(input.lastMaintenanceAt),
    },
  });
  if (count === 0) throw notFound('Gear');
  return prisma.userGear.findUniqueOrThrow({ where: { id }, include: { gearModel: true } });
}
