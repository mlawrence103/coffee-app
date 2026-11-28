import { defineConfig } from 'prisma/config';

// The CLI reads the connection string from here (Prisma 7+).
// A placeholder keeps `prisma generate` working before .env exists.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? 'postgresql://coffee:coffee@localhost:5432/coffee',
  },
});
