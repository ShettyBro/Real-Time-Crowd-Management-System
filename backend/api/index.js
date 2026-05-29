require('dotenv').config();
const express = require('express');
const http    = require('http');
const cors    = require('cors');
const { Server } = require('socket.io');

const authRoutes      = require('../routes/auth');
const adminRoutes     = require('../routes/admin');
const userRoutes      = require('../routes/user');
const regRoutes       = require('../routes/reg');
const foodRoutes      = require('../routes/food');
const volunteerRoutes = require('../routes/volunteer');
const zonesRoutes     = require('../routes/zones');
const scanRoutes      = require('../routes/scan');
const initCrowdSocket = require('../sockets/crowdSocket');

const app    = express();
const server = http.createServer(app);

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3001';

const CORS_ORIGINS = [
  FRONTEND_URL,
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'http://localhost:5173', // vite default fallback
]

const io = new Server(server, {
  cors: {
    origin: CORS_ORIGINS,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// ── Middleware ──────────────────────────────────────────────
app.use(cors({ origin: CORS_ORIGINS, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health check ────────────────────────────────────────────
app.get('/health', (req, res) =>
  res.json({ status: 'ok', timestamp: new Date(), port: process.env.PORT || 3000 })
);

// ── Routes ──────────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/admin',     adminRoutes);
app.use('/api/user',      userRoutes);
app.use('/api/reg',       regRoutes);
app.use('/api/food',      foodRoutes);
app.use('/api/volunteer', volunteerRoutes);
app.use('/api/zones',     zonesRoutes);
app.use('/api/scan',      scanRoutes);

// ── Inject io into scan route ────────────────────────────────
scanRoutes.setIO(io);

// ── Socket.io ───────────────────────────────────────────────
initCrowdSocket(io);

// ── Global error handler ─────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// ── 404 handler ──────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// ── Start server ─────────────────────────────────────────────
const PORT = parseInt(process.env.PORT) || 3000;

server.listen(PORT, () => {
  console.log(`\n🚀 CrowdSync API running at http://localhost:${PORT}`);
  console.log(`🔌 Socket.io ready (CORS → ${FRONTEND_URL})`);
  console.log(`📋 Routes: /api/auth | /api/admin | /api/user | /api/reg | /api/food | /api/volunteer | /api/zones | /api/scan\n`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${PORT} is already in use.`);
    console.error(`   Run: netstat -ano | findstr :${PORT}  → then kill that PID\n`);
    process.exit(1);
  } else {
    throw err;
  }
});

module.exports = { app, io };
