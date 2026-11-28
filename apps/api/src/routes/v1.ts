import { Router } from 'express';
import {
  bagInput,
  bagUpdate,
  BAG_STATUS,
  beanInput,
  gearModelInput,
  profileUpdate,
  recipeInput,
  roasterInput,
  sessionInput,
  settingsUpdate,
  userGearInput,
  userGearUpdate,
  type BagStatus,
} from '@coffee/shared';
import { requireUser } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { notFound } from '../lib/http-error';
import * as catalog from '../services/catalog';
import * as bags from '../services/bags';
import * as gear from '../services/gear';
import * as sessions from '../services/sessions';
import * as users from '../services/users';

// Express 5 forwards rejected promises to the error handler, so handlers can be async.
export const v1 = Router();

const q = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

v1.use(requireUser);

// ─── Profile & settings ──────────────────────────────────────────────────────
v1.get('/me', async (req, res) => {
  res.json(await users.getProfile(req.userId));
});
v1.patch('/me', validateBody(profileUpdate), async (req, res) => {
  res.json(await users.updateProfile(req.userId, req.body));
});
v1.get('/settings', async (req, res) => {
  res.json(await users.getSettings(req.userId));
});
v1.patch('/settings', validateBody(settingsUpdate), async (req, res) => {
  res.json(await users.updateSettings(req.userId, req.body));
});

// ─── Catalog (private per user in the MVP; shared later) ─────────────────────
v1.get('/roasters', async (req, res) => {
  res.json(await catalog.listRoasters(req.userId, q(req.query.q)));
});
v1.post('/roasters', validateBody(roasterInput), async (req, res) => {
  res.status(201).json(await catalog.createRoaster(req.userId, req.body));
});
v1.get('/beans', async (req, res) => {
  res.json(await catalog.listBeans(req.userId, q(req.query.q)));
});
v1.get('/beans/barcode/:code', async (req, res) => {
  const bean = await catalog.findBeanByBarcode(req.userId, String(req.params.code));
  if (!bean) throw notFound('Bean');
  res.json(bean);
});
v1.post('/beans', validateBody(beanInput), async (req, res) => {
  res.status(201).json(await catalog.createBean(req.userId, req.body));
});
v1.get('/gear-models', async (req, res) => {
  res.json(await catalog.listGearModels(req.userId, q(req.query.q)));
});
v1.post('/gear-models', validateBody(gearModelInput), async (req, res) => {
  res.status(201).json(await catalog.createGearModel(req.userId, req.body));
});

// ─── Bean list (bags) ────────────────────────────────────────────────────────
v1.get('/bags', async (req, res) => {
  const status = q(req.query.status);
  const valid = (BAG_STATUS as readonly string[]).includes(status ?? '');
  res.json(await bags.listBags(req.userId, valid ? (status as BagStatus) : undefined));
});
v1.get('/bags/:id', async (req, res) => {
  res.json(await bags.getBag(req.userId, String(req.params.id)));
});
v1.post('/bags', validateBody(bagInput), async (req, res) => {
  res.status(201).json(await bags.createBag(req.userId, req.body));
});
v1.patch('/bags/:id', validateBody(bagUpdate), async (req, res) => {
  res.json(await bags.updateBag(req.userId, String(req.params.id), req.body));
});
v1.delete('/bags/:id', async (req, res) => {
  await bags.deleteBag(req.userId, String(req.params.id));
  res.status(204).end();
});

// ─── Gear ────────────────────────────────────────────────────────────────────
v1.get('/gear', async (req, res) => {
  res.json(await gear.listGear(req.userId));
});
v1.post('/gear', validateBody(userGearInput), async (req, res) => {
  res.status(201).json(await gear.createGear(req.userId, req.body));
});
v1.patch('/gear/:id', validateBody(userGearUpdate), async (req, res) => {
  res.json(await gear.updateGear(req.userId, String(req.params.id), req.body));
});

// ─── Recipes ─────────────────────────────────────────────────────────────────
v1.get('/recipes', async (req, res) => {
  res.json(await sessions.listRecipes(req.userId));
});
v1.post('/recipes', validateBody(recipeInput), async (req, res) => {
  res.status(201).json(await sessions.createRecipe(req.userId, req.body));
});

// ─── Sessions (brew + tasting) ───────────────────────────────────────────────
v1.get('/sessions', async (req, res) => {
  res.json(await sessions.listSessions(req.userId, { bagId: q(req.query.bagId) }));
});
v1.get('/sessions/:id', async (req, res) => {
  res.json(await sessions.getSession(req.userId, String(req.params.id)));
});
v1.post('/sessions', validateBody(sessionInput), async (req, res) => {
  res.status(201).json(await sessions.createSession(req.userId, req.body));
});
v1.delete('/sessions/:id', async (req, res) => {
  await sessions.deleteSession(req.userId, String(req.params.id));
  res.status(204).end();
});
