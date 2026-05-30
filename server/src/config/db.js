/**
 * src/config/db.js
 * Exports a singleton PrismaClient instance to be used across the entire app.
 * Using a singleton prevents multiple connections being opened during hot reloads in development.
 */

const { PrismaClient } = require('@prisma/client');

// In development with nodemon, hot reloads can create many Prisma instances.
// Caching on globalThis prevents exhausting the connection pool.
const globalForPrisma = globalThis;

const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

module.exports = prisma;
