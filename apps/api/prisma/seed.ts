/**
 * Seeds a few common gear models as VERIFIED catalog rows, so the gear picker has
 * something to show. This is the first sliver of the future shared database.
 * Run with: pnpm db:seed
 */
import { prisma } from '../src/lib/prisma';

const gearModels = [
  {
    type: 'GRINDER',
    brand: 'Comandante',
    model: 'C40',
    grindScaleType: 'CLICKS',
    grindScaleMin: 0,
    grindScaleMax: 40,
  },
  {
    type: 'GRINDER',
    brand: 'Baratza',
    model: 'Encore',
    grindScaleType: 'NUMERIC',
    grindScaleMin: 1,
    grindScaleMax: 40,
  },
  {
    type: 'GRINDER',
    brand: 'Niche',
    model: 'Zero',
    grindScaleType: 'STEPLESS',
    grindScaleMin: 0,
    grindScaleMax: 50,
  },
  { type: 'BREWER', brand: 'Hario', model: 'V60 02' },
  { type: 'BREWER', brand: 'Chemex', model: '6-Cup Classic' },
  { type: 'BREWER', brand: 'AeroPress', model: 'Original' },
  { type: 'ESPRESSO_MACHINE', brand: 'Breville', model: 'Bambino Plus' },
  { type: 'KETTLE', brand: 'Fellow', model: 'Stagg EKG' },
  { type: 'SCALE', brand: 'Acaia', model: 'Pearl' },
] as const;

async function main() {
  for (const g of gearModels) {
    const exists = await prisma.gearModel.findFirst({
      where: { brand: g.brand, model: g.model },
    });
    if (!exists) {
      await prisma.gearModel.create({ data: { ...g, status: 'VERIFIED' } });
    }
  }
  console.log(`Seeded ${gearModels.length} gear models`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
