# CLAUDE.md

Coffee Log: a coffee rating and brew-tracking app. Think Untappd for coffee (rate what you drink, at home or at a cafe) with a Strava-style data layer (gear, brew metrics, stats over time). Solo side project by Mabel; MVP is single-user, social comes later.

Planning doc (data model, decisions, future entities): https://claude.ai/artifact/3Bxv1y9d1eceF8sYeyQwsK
README.md covers setup, scripts and the API route list. This file covers the why and the rules.

## Stack and why

- **pnpm monorepo**: `apps/api`, `apps/web`, `packages/shared`.
- **Vite + React + TS, not Next.js.** The app ships to phones with **Capacitor**, which bundles a static build, so Next's server features would not run on device. Keep the web app a pure client SPA.
- **Separate Express 5 API** (`/api/v1`) so web and native clients share one backend. Express 5 forwards async errors, so route handlers can be plain `async` and `throw`.
- **Prisma 7 + Postgres** via `@prisma/adapter-pg`. Datasource URL lives in `prisma.config.ts`, not the schema. Client is generated to `apps/api/src/generated/prisma` (gitignored; `pnpm install` regenerates it).
- **Zod in `packages/shared`** is the single source of input validation, used by the API (`validateBody`) and the web forms. `packages/shared` ships TS source; tsup bundles it into the API build.
- **TanStack Query** for all server data in the web app (Mabel is new to it). `useState` is for local UI state only. Do not fetch in `useEffect`. Query keys live in `apps/web/src/hooks/queries.ts`; mutations invalidate what they change.
- **Tailwind v4** (`@tailwindcss/vite`, theme in `src/index.css`). Mobile-first; touch targets at least 44px (`min-h-11`); use the `safe-top` / `safe-bottom` classes for notch areas.
- **Vitest** everywhere, Supertest for API routes, Testing Library for UI. API route tests mock Prisma and auth, so they run without a database.
- **TypeScript 5.9** on purpose (not 7.x) for tool compatibility.

## Data model rules

Schema: `apps/api/prisma/schema.prisma`. 12 MVP tables plus an empty `Cafe` stub.

- **Catalog vs. ownership.** `Roaster`, `Bean`, `GearModel`, `Cafe` are catalog rows with `createdById`, `status` (`PRIVATE | PENDING | VERIFIED | MERGED`) and `mergedIntoId`. `Bag`, `UserGear`, `Recipe`, `Session` are user-owned (`userId`). New catalog rows are `PRIVATE` in the MVP. Always filter catalog queries with `visibleTo(userId)` from `services/catalog.ts`, which returns verified rows plus the user's own.
- **Session is the hub.** One drink = one `Session` (`kind: HOME | CAFE`). Home sessions have a 1:1 `Brew`; any session can have a 1:1 `Tasting`. Create them together in `createSession` (one transaction; it also takes the dose off `Bag.remainingG`).
- **Grind settings are grinder-relative.** A brew has at most one grinder (`BrewGear.role = GRINDER`), and `grindSetting` requires that grinder. The Zod schema enforces both.
- **Canonical units**: grams, seconds, °C in the database. `UserSettings` units affect display only (`packages/shared/src/units.ts`).
- **Computed, never stored**: brew ratio, days off roast, gear brew counts.
- **Ratings are 1–5 stars** (int), one fixed scale. Optional 1–5 sliders for acidity, sweetness, body, bitterness, aftertaste.
- **IDs are UUIDs** the client may generate (offline logging later). **Soft delete** user content with `deletedAt`, and exclude `deletedAt` rows in queries.
- **Prisma `Decimal` columns arrive in JSON as strings.** Convert with `num()` in `apps/web/src/lib/api.ts` before doing math.
- Enums exist twice: in `schema.prisma` and in `packages/shared/src/enums.ts`. Change both together.

## Decided against for the MVP (don't add without asking)

- Flavor tags (`FlavorTag` / `TastingFlavor`). Cut until brew volume is large. Free-text tasting notes cover it for now.
- Avatar and bio on `User`.
- A rating-scale setting.
- Social features, cafe check-ins, shared catalog search, bag scanning. The schema has hooks for these (`visibility`, `Session.cafeId`, `Bean.barcode`, catalog `status`), but no UI yet.

## Open decisions

- **Auth provider**: Auth.js, Clerk or Supabase Auth. Until chosen, `apps/api/src/middleware/auth.ts` is a dev stub that acts as `DEV_USER_EMAIL` and refuses to run with `NODE_ENV=production`.
- **Hosting** for the API and the database.

## Commands

```bash
pnpm dev            # API :4000 + web :5173 (Vite proxies /api)
pnpm test           # Vitest in all packages
pnpm typecheck
pnpm build
pnpm db:up          # Postgres in Docker
pnpm db:migrate     # prisma migrate dev
pnpm db:seed        # verified gear models
pnpm db:studio
```

Run `pnpm typecheck && pnpm test` before calling a change done. After any schema change, run `pnpm db:migrate`, update the shared Zod schemas and enums to match, and update `apps/web/src/lib/types.ts`.

## Next up

1. Run the first migration (`init`) against real Postgres. It hasn't been run yet.
2. Choose auth and replace the dev stub.
3. Bag detail page with a dial-in chart of grind setting vs. rating (`GET /bags/:id` already returns the brew history).
4. "Brew again": prefill the log form from a past brew and set `basedOnBrewId`.
5. Recipes UI and a step-by-step brew timer driven by `Recipe.steps`.
