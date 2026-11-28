# Coffee Log

A coffee rating and brew-tracking app: log home brews and cafe cups, track beans and gear, and see what you dialed in. Think Untappd for coffee, with a Strava-style data layer.

## Stack

| Layer        | Choice                                                                                 |
| ------------ | -------------------------------------------------------------------------------------- |
| Repo         | pnpm workspaces monorepo                                                               |
| Frontend     | React + Vite + TypeScript, Tailwind CSS v4, TanStack Query, React Router               |
| Native shell | Capacitor (iOS / Android)                                                              |
| Backend      | Express 5 REST API at `/api/v1`                                                        |
| ORM / DB     | Prisma 7 + PostgreSQL (`@prisma/adapter-pg`)                                           |
| Validation   | Zod schemas in `packages/shared`, used by both client and API                          |
| Tests        | Vitest (+ Supertest for API routes, Testing Library for UI)                            |
| Auth         | **Not chosen yet** (Auth.js, Clerk or Supabase Auth). A dev stub stands in; see below. |

```
apps/
  api/        Express API, Prisma schema, seed
  web/        React app + Capacitor config
packages/
  shared/     Enums, Zod schemas, unit helpers shared by api and web
```

## Getting started

Requires Node 22+, pnpm 10+ and Docker (for Postgres).

```bash
pnpm install                         # also runs `prisma generate`
cp apps/api/.env.example apps/api/.env
pnpm db:up                           # Postgres on localhost:5432
pnpm db:migrate                      # creates the first migration; name it "init"
pnpm db:seed                         # a few verified gear models (grinders, brewers…)
pnpm dev                             # API on :4000, web on :5173
```

Open http://localhost:5173. Vite proxies `/api` to the Express server.

Other scripts: `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm db:studio`.

## Data model

12 MVP tables plus an empty `Cafe` table, in `apps/api/prisma/schema.prisma`:

- **Profile & settings:** `User`, `UserSettings`
- **Beans:** `Roaster`, `Bean` (catalog), `Bag` (your purchase; powers the bean list)
- **Gear:** `GearModel` (catalog), `UserGear` (your item), `BrewGear` (which gear a brew used)
- **Brewing:** `Recipe`, `Session` (one drink, home or cafe — the hub), `Brew` (1:1 metrics), `Tasting` (1:1, 5-star rating)

Conventions that keep later features cheap:

- **Catalog vs. ownership.** Catalog rows carry `createdById` + `status` (`PRIVATE` → `PENDING` → `VERIFIED`, or `MERGED` via `mergedIntoId`). In the MVP everything users add is `PRIVATE`; the shared database is a status change, not a migration. `visibleTo()` in `services/catalog.ts` already returns verified + own rows.
- **Canonical units:** grams, seconds, °C in the database. `UserSettings` only changes display (`packages/shared/src/units.ts`).
- **Computed, not stored:** brew ratio, days off roast, gear brew counts.
- **Hooks for later:** `Bean.barcode` (+ `GET /beans/barcode/:code`), `Session.cafeId`, `Cafe.externalPlaceId`, `visibility` on sessions/recipes/profile.
- **Offline-ready:** UUID primary keys the client can generate; soft deletes (`deletedAt`) on user content.
- Prisma returns `Decimal` columns as strings in JSON; the web app converts with `num()`.

## API (v1)

All routes are under `/api/v1` and act as the current user.

| Resource  | Routes                                                                                                          |
| --------- | --------------------------------------------------------------------------------------------------------------- |
| Profile   | `GET/PATCH /me`                                                                                                 |
| Settings  | `GET/PATCH /settings`                                                                                           |
| Catalog   | `GET/POST /roasters`, `GET/POST /beans`, `GET /beans/barcode/:code`, `GET/POST /gear-models` (all accept `?q=`) |
| Bean list | `GET/POST /bags`, `GET/PATCH/DELETE /bags/:id` (detail includes brew history)                                   |
| Gear      | `GET/POST /gear` (with `brewCount`), `PATCH /gear/:id`                                                          |
| Recipes   | `GET/POST /recipes`                                                                                             |
| Sessions  | `GET/POST /sessions`, `GET/DELETE /sessions/:id`                                                                |

`POST /sessions` writes the session, brew, brew gear and tasting in one transaction and takes the dose off the bag's remaining grams.

## Auth (to do)

`apps/api/src/middleware/auth.ts` is a **development stub**: every request acts as `DEV_USER_EMAIL`, created on first use. It refuses to run when `NODE_ENV=production`. Once a provider is picked, verify its token there and look up `User` by `authProviderId`.

## Running on a phone (Capacitor)

```bash
cd apps/web
echo "VITE_API_URL=http://<your-LAN-IP>:4000" > .env   # the phone can't reach localhost
pnpm build
npx cap add ios        # and/or: npx cap add android
pnpm cap:sync
pnpm cap:ios           # opens Xcode
```

Add your LAN origin to `CORS_ORIGINS` in `apps/api/.env`. Change `appId` in `capacitor.config.ts` before shipping.

## Next up

- Pick the auth provider and replace the dev stub
- Bag detail page with the grind vs. rating dial-in chart (`GET /bags/:id` already returns the data)
- "Brew again" (prefill from a past brew; `Brew.basedOnBrewId` exists)
- Recipes UI and the step-by-step brew timer (`Recipe.steps`)
- Later: shared catalog search, cafe check-ins, bag scanning, social — see the planning doc
