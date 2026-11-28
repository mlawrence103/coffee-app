import type { BagInput, BagUpdate, BagStatus } from '@coffee/shared';
import { prisma } from '../lib/prisma';
import { notFound } from '../lib/http-error';
import { visibleTo } from './catalog';

const toDate = (d?: string) => (d ? new Date(d) : undefined);

export const listBags = (userId: string, status?: BagStatus) =>
  prisma.bag.findMany({
    where: { userId, deletedAt: null, ...(status && { status }) },
    include: { bean: { include: { roaster: { select: { id: true, name: true } } } } },
    orderBy: [{ status: 'asc' }, { roastDate: 'desc' }],
  });

/** Bag detail with its brew history, newest first — feeds the dial-in chart. */
export async function getBag(userId: string, id: string) {
  const bag = await prisma.bag.findFirst({
    where: { id, userId, deletedAt: null },
    include: {
      bean: { include: { roaster: true } },
      sessions: {
        where: { deletedAt: null },
        orderBy: { occurredAt: 'desc' },
        include: { brew: { include: { gear: true } }, tasting: true },
      },
    },
  });
  if (!bag) throw notFound('Bag');
  return bag;
}

export async function createBag(userId: string, input: BagInput) {
  const bean = await prisma.bean.findFirst({ where: { id: input.beanId, ...visibleTo(userId) } });
  if (!bean) throw notFound('Bean');
  return prisma.bag.create({
    data: {
      ...input,
      userId,
      roastDate: toDate(input.roastDate),
      purchaseDate: toDate(input.purchaseDate),
      remainingG: input.weightG,
    },
  });
}

export async function updateBag(userId: string, id: string, input: BagUpdate) {
  const { count } = await prisma.bag.updateMany({
    where: { id, userId, deletedAt: null },
    data: {
      ...input,
      roastDate: toDate(input.roastDate),
      purchaseDate: toDate(input.purchaseDate),
    },
  });
  if (count === 0) throw notFound('Bag');
  return getBag(userId, id);
}

export async function deleteBag(userId: string, id: string) {
  const { count } = await prisma.bag.updateMany({
    where: { id, userId, deletedAt: null },
    data: { deletedAt: new Date() },
  });
  if (count === 0) throw notFound('Bag');
}
