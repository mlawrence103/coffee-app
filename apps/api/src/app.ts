import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { v1 } from './routes/v1';
import { errorHandler } from './middleware/error';

export function createApp() {
  const app = express();

  const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim());

  app.use(helmet());
  app.use(cors({ origin: origins }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/api/v1', v1);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
  app.use(errorHandler);

  return app;
}
