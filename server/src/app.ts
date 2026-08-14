import express, { type Request, type Response, type NextFunction } from 'express';
import helmet from 'helmet';
import cors, { type CorsOptions } from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import compression from 'compression';
import { sanitizeInput } from './middleware/sanitize.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import habitRoutes from './routes/habitRoutes.js';
import moodRoutes from './routes/moodRoutes.js';
import gardenRoutes from './routes/gardenRoutes.js';

const app = express();

// In development, Vite bumps to a different port (5174, 5175...) whenever
// something else is already using 5173 — which happens constantly if you
// have more than one project open. CORS shouldn't be the thing that breaks
// over that, so any localhost port is allowed below production. In
// production, only the exact configured CLIENT_URL is allowed — no leniency.
const corsOrigin: CorsOptions['origin'] = (origin, callback) => {
  if (!origin) {
    callback(null, true); // non-browser requests (curl, health checks) send no Origin header
    return;
  }
  if (process.env.NODE_ENV === 'production') {
    callback(null, origin === process.env.CLIENT_URL);
    return;
  }
  const isLocalDev = /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
  callback(null, isLocalDev);
};

app.use(helmet());
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use(compression());
app.use(sanitizeInput);
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Phase 1: a health check only. Auth, tasks, habits, mood, garden, and
// statistics routes mount here starting Phase 2 — see docs/04-api-design.md
// for the full planned surface and the response envelope every route follows.
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ success: true, data: { status: 'ok' } });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/garden', gardenRoutes);

// Statistics and settings routes mount here next — see docs/04-api-design.md.

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: { message: 'Not found', code: 'NOT_FOUND' } });
});

// Centralized error handler — the only place that writes the error branch of
// the response envelope, so no stack trace or driver error ever reaches a client.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[error]', err);
  res.status(500).json({
    success: false,
    error: { message: 'Something went wrong', code: 'INTERNAL_ERROR' },
  });
});

export default app;
