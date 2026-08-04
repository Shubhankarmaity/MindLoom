import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import { errorHandler } from './middleware';
import { sendSuccess } from './shared';
import { authRoutes } from './modules/auth';
import { patientRoutes } from './modules/patient';
import { assessmentRoutes } from './modules/assessment';
import { aiRoutes } from './modules/ai';
import { neuroMindRoutes } from './routes/neuroMind.routes';

const app = express();

// ──── Security ────
app.use(helmet());
app.use(
  cors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  }),
);

// ──── Rate Limiting ────
const limiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many requests. Please try again later.',
    },
  },
});
app.use(limiter);

// ──── Body Parsing ────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ──── Request Logging ────
if (config.isDev) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ──── Root Health Check ────
app.get('/', (_req, res) => {
  res.status(200).json({ status: 'ok', app: 'MindLoom API' });
});

app.get('/health', (_req, res) => {
  sendSuccess(res, { status: 'healthy', timestamp: new Date().toISOString() }, 'OK');
});

// ──── API Routes ────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/patient', patientRoutes);
app.use('/api/v1/assessment', assessmentRoutes);
app.use('/api/v1/ai', aiRoutes);

// ──── MindLoom App Specific Routes ────
app.use('/api', neuroMindRoutes);
app.use('/api/v1', neuroMindRoutes);

// ──── 404 Handler ────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'The requested endpoint does not exist',
    },
  });
});

// ──── Global Error Handler (must be last) ────
app.use(errorHandler);

export default app;
