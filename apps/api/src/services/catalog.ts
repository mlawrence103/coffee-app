import type { BeanInput, GearModelInput, RoasterInput } from '@coffee/shared';
import { prisma } from '../lib/prisma';

/**
 * Catalog rows a user can see: shared VERIFIED rows plus their own PRIVATE/PENDING rows.
 * In the MVP everything is PRIVATE, so this is effectively "mine". When the shared
 * database launches, verified rows appear in search with no query changes.
 */
export const visibleTo = (userId: string) => ({
  mergedIntoId: null,
  OR: [{ status: 'VERIFIED' as const }, { createdById: userId }],
});

export const listRoasters = (userId: string, q?: string) =>
  prisma.roaster.findMany({
    where: {
      ...visibleTo(userId),
      ...(q && { name: { contains: q, mode: 'insensitive' as const } }),
    },
    orderBy: { name: 'asc' },
    take: 50,
  });

export const createRoaster = (userId: string, input: RoasterInput) =>
  prisma.roaster.create({ data: { ...input, createdById: userId } });

export const listBeans = (userId: string, q?: string) =>
  prisma.bean.findMany({
    where: {
      ...visibleTo(userId),
      ...(q && {
        OR: [
          { name: { contains: q, mode: 'insensitive' as const } },
          { roaster: { name: { contains: q, mode: 'insensitive' as const } } },
        ],
      }),
    },
    include: { roaster: { select: { id: true, name: true } } },
    orderBy: { updatedAt: 'desc' },
    take: 50,
  });

/** Hook for bag scanning: barcode → bean. */
export const findBeanByBarcode = (userId: string, barcode: string) =>
  prisma.bean.findFirst({
    where: { ...visibleTo(userId), barcode },
    include: { roaster: { select: { id: true, name: true } } },
  });

export const createBean = (userId: string, input: BeanInput) =>
  prisma.bean.create({ data: { ...input, createdById: userId } });

export const listGearModels = (userId: string, q?: string) =>
  prisma.gearModel.findMany({
    where: {
      ...visibleTo(userId),
      ...(q && {
        OR: [
          { brand: { contains: q, mode: 'insensitive' as const } },
          { model: { contains: q, mode: 'insensitive' as const } },
        ],
      }),
    },
    orderBy: [{ brand: 'asc' }, { model: 'asc' }],
    take: 50,
  });

export const createGearModel = (userId: string, input: GearModelInput) =>
  prisma.gearModel.create({ data: { ...input, createdById: userId } });
