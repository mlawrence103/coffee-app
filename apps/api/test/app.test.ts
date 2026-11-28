import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';

// Route tests run without a database: Prisma is mocked and auth is bypassed.
vi.mock('../src/lib/prisma', () => ({ prisma: {} }));
vi.mock('../src/middleware/auth', () => ({
  requireUser: (req: { userId: string }, _res: unknown, next: () => void) => {
    req.userId = '00000000-0000-4000-8000-000000000000';
    next();
  },
}));

const createSession = vi.fn();
vi.mock('../src/services/sessions', async (orig) => ({
  ...(await orig<typeof import('../src/services/sessions')>()),
  createSession: (...args: unknown[]) => createSession(...args),
}));

const { createApp } = await import('../src/app');
const app = createApp();

describe('API', () => {
  it('GET /health', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/nope');
    expect(res.status).toBe(404);
  });

  it('rejects an invalid session with 400 before touching the database', async () => {
    const res = await request(app)
      .post('/api/v1/sessions')
      .send({ kind: 'HOME', occurredAt: 'not-a-date' });
    expect(res.status).toBe(400);
    expect(createSession).not.toHaveBeenCalled();
  });

  it('passes a valid home brew to the service', async () => {
    createSession.mockResolvedValueOnce({ id: 'abc' });
    const res = await request(app)
      .post('/api/v1/sessions')
      .send({
        kind: 'HOME',
        occurredAt: new Date().toISOString(),
        brew: { method: 'POUR_OVER', doseG: 15, yieldG: 250 },
        tasting: { rating: 5 },
      });
    expect(res.status).toBe(201);
    expect(createSession).toHaveBeenCalledOnce();
  });
});
