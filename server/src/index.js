/**
 * src/index.js
 * Express application entry point for the Crowd Management System backend.
 * Port: 5000 (local) | Deployed on Vercel
 * Frontend: http://localhost:3000 (local) | https://real-time-crowd-management-system-three.vercel.app (prod)
 */

require('dotenv').config();

// ─── Validate required environment variables on startup ────────────────────────
const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET'];
const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key]);

if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:');
  missingEnvVars.forEach((key) => console.error(`   - ${key}`));
  console.error('\nPlease fill in your .env file and restart the server.');
  process.exit(1);
}

const express = require('express');
const cors = require('cors');

// ─── Import route modules ─────────────────────────────────────────────────────
const authRoutes          = require('./routes/auth.routes');
const festRoutes          = require('./routes/fest.routes');
const subEventRoutes      = require('./routes/subEvent.routes');
const zoneRoutes          = require('./routes/zone.routes');
const registrationRoutes  = require('./routes/registration.routes');
const volunteerRoutes     = require('./routes/volunteer.routes');
const foodRoutes          = require('./routes/food.routes');
const scanRoutes          = require('./routes/scan.routes');
const certificateRoutes   = require('./routes/certificate.routes');
const dashboardRoutes     = require('./routes/dashboard.routes');

// ─── Import middleware ────────────────────────────────────────────────────────
const authMiddleware = require('./middleware/auth');
const { allowRoles } = require('./middleware/role');
const { updateSubEvent, deleteSubEvent } = require('./controllers/subEvent.controller');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = [
  // Local development
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
  'http://127.0.0.1:5173',
  // Production — Vercel deployments
  'https://real-time-crowd-management-system-three.vercel.app',
  'https://real-time-crowd-management-system-m.vercel.app',
];

// Manual CORS middleware — more reliable than the 'cors' package on Vercel serverless
// because Vercel may short-circuit before the cors library can set headers.
app.use((req, res, next) => {
  const origin = req.headers.origin;

  // Determine if origin is allowed
  const isAllowed =
    !origin ||                          // no origin = server-to-server / Postman
    allowedOrigins.includes(origin) ||
    (origin && origin.endsWith('.vercel.app'));

  if (isAllowed && origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }

  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  res.setHeader('Access-Control-Max-Age', '86400'); // Cache preflight for 24h

  // Respond immediately to preflight OPTIONS — don't pass to next()
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  next();
});

// Keep cors() as a backup layer
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));


// ─── Body Parser ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Fix Prisma Decimal + BigInt serialization ────────────────────────────────
// Prisma returns Decimal objects (not plain numbers) and BigInt from COUNT().
// JSON.stringify cannot handle BigInt and serializes Decimal as strings.
app.use((req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = (data) => {
    const sanitized = JSON.parse(
      JSON.stringify(data, (key, value) => {
        if (typeof value === 'bigint') {
          return Number(value);
        }
        if (
          value !== null &&
          typeof value === 'object' &&
          value.constructor?.name === 'Decimal'
        ) {
          return parseFloat(value.toString());
        }
        return value;
      })
    );
    return originalJson(sanitized);
  };
  next();
});


// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Crowd Management System API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// ─── Mount Routes ─────────────────────────────────────────────────────────────
app.use('/api/auth',           authRoutes);
app.use('/api/fests',          festRoutes);
app.use('/api/fests/:festId/sub-events', subEventRoutes);  // Nested sub-event routes
app.use('/api/zones',          zoneRoutes);
app.use('/api/registrations',  registrationRoutes);
app.use('/api/volunteers',     volunteerRoutes);
app.use('/api/food',           foodRoutes);
app.use('/api/scan',           scanRoutes);
app.use('/api/certificates',   certificateRoutes);
app.use('/api/dashboard',      dashboardRoutes);

// ─── Standalone Sub-event routes (PUT/DELETE /api/sub-events/:id) ─────────────
app.put(
  '/api/sub-events/:id',
  authMiddleware,
  allowRoles('EVENT_MANAGER'),
  updateSubEvent
);
app.delete(
  '/api/sub-events/:id',
  authMiddleware,
  allowRoles('EVENT_MANAGER'),
  deleteSubEvent
);

// ─── Root Route ───────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    name: 'Crowd Management System — Backend API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    docs: '/api/health',
  });
});

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err);

  const statusCode = err.statusCode || err.status || 500;

  // Handle Prisma unique constraint violations
  if (err.code === 'P2002') {
    return res.status(409).json({
      error: 'Conflict',
      message: `Duplicate entry — a record with this value already exists`,
      field: err.meta?.target,
    });
  }

  // Handle Prisma record not found
  if (err.code === 'P2025') {
    return res.status(404).json({
      error: 'Not Found',
      message: err.meta?.cause || 'Record not found',
    });
  }

  // Handle Prisma foreign key constraint failures
  if (err.code === 'P2003') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Foreign key constraint failed — referenced record does not exist',
    });
  }

  res.status(statusCode).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('╔═══════════════════════════════════════════════════════════╗');
  console.log('║       🎪  Crowd Management System — Backend API         ║');
  console.log('╠═══════════════════════════════════════════════════════════╣');
  console.log(`║  Server running on port ${PORT}                              ║`);
  console.log(`║  Environment: ${(process.env.NODE_ENV || 'development').padEnd(44)}║`);
  console.log('║  Database: Connected via Prisma + Neon PostgreSQL        ║');
  console.log('║  CORS: localhost:3000, 3001, 5173                        ║');

  console.log('╚═══════════════════════════════════════════════════════════╝');
  console.log('');
  console.log('📡 API Endpoints mounted:');
  console.log('   POST   /api/auth/register');
  console.log('   POST   /api/auth/login');
  console.log('   GET    /api/fests');
  console.log('   GET    /api/dashboard/crowd/:festId');
  console.log('   POST   /api/scan');
  console.log('   ... and more');
  console.log('');
});

module.exports = app;
