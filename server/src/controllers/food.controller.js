/**
 * src/controllers/food.controller.js
 * Manages food packages, stalls, meal sessions, and redemption records.
 */

const { validationResult } = require('express-validator');
const prisma = require('../config/db');

// ─── Helper: verify food manager is assigned to fest ─────────────────────────

const verifyFoodManagerForFest = async (userId, festId) => {
  const assignment = await prisma.festManager.findFirst({
    where: { userId, festId: parseInt(festId), role: 'FOOD_MANAGER' },
  });
  return !!assignment;
};

// ─── createFoodPackage ────────────────────────────────────────────────────────

const createFoodPackage = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ error: 'Validation failed', details: errors.array() });
  }

  const { name, price, description, festId } = req.body;

  try {
    const isAssigned = await verifyFoodManagerForFest(req.user.id, festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Food Manager for this fest' });
    }

    const fest = await prisma.fest.findUnique({ where: { id: parseInt(festId) } });
    if (!fest) {
      return res.status(404).json({ error: 'Not Found', message: 'Fest not found' });
    }

    const foodPackage = await prisma.foodPackage.create({
      data: {
        festId: parseInt(festId),
        name,
        price: parseFloat(price),
        description: description || null,
        createdById: req.user.id,
      },
    });

    return res.status(201).json({ message: 'Food package created', foodPackage });
  } catch (err) {
    throw err;
  }
};

// ─── getFoodPackages ──────────────────────────────────────────────────────────

const getFoodPackages = async (req, res) => {
  const { festId } = req.params;

  try {
    const foodPackages = await prisma.foodPackage.findMany({
      where: { festId: parseInt(festId) },
      orderBy: { price: 'asc' },
      include: {
        _count: { select: { registrations: true } },
      },
    });

    return res.status(200).json({ foodPackages, packages: foodPackages });
  } catch (err) {
    throw err;
  }
};

// ─── deleteFoodPackage ────────────────────────────────────────────────────────

const deleteFoodPackage = async (req, res) => {
  const { id } = req.params;

  try {
    const pkg = await prisma.foodPackage.findUnique({ where: { id: parseInt(id) } });
    if (!pkg) {
      return res.status(404).json({ error: 'Not Found', message: 'Food package not found' });
    }

    const isAssigned = await verifyFoodManagerForFest(req.user.id, pkg.festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Food Manager for this fest' });
    }

    // Check if any registrations use this package
    const inUse = await prisma.registration.count({ where: { foodPackageId: parseInt(id) } });
    if (inUse > 0) {
      return res.status(409).json({
        error: 'Conflict',
        message: `Cannot delete — ${inUse} registration(s) have selected this package`,
      });
    }

    await prisma.foodPackage.delete({ where: { id: parseInt(id) } });
    return res.status(200).json({ message: 'Food package deleted' });
  } catch (err) {
    throw err;
  }
};


// ─── createFoodStall ──────────────────────────────────────────────────────────

const createFoodStall = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ error: 'Validation failed', details: errors.array() });
  }

  const { name, festId, zoneId } = req.body;

  try {
    const isAssigned = await verifyFoodManagerForFest(req.user.id, festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Food Manager for this fest' });
    }

    // Validate that the zone is assigned to this fest
    const festZone = await prisma.festZone.findFirst({
      where: { festId: parseInt(festId), zoneId: parseInt(zoneId) },
      include: { zone: true },
    });
    if (!festZone) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'The specified zone is not assigned to this fest',
      });
    }

    const foodStall = await prisma.foodStall.create({
      data: {
        name,
        festId: parseInt(festId),
        zoneId: parseInt(zoneId),
        createdById: req.user.id,
      },
      include: { zone: true },
    });

    return res.status(201).json({ message: 'Food stall created', foodStall });
  } catch (err) {
    throw err;
  }
};

// ─── getFoodStalls ────────────────────────────────────────────────────────────

const getFoodStalls = async (req, res) => {
  const { festId } = req.params;

  try {
    const isAssigned = await verifyFoodManagerForFest(req.user.id, festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Food Manager for this fest' });
    }

    const foodStalls = await prisma.foodStall.findMany({
      where: { festId: parseInt(festId) },
      include: {
        zone: { select: { id: true, name: true } },
        _count: { select: { mealSessions: true, foodRedemptions: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    return res.status(200).json({ foodStalls });
  } catch (err) {
    throw err;
  }
};

// ─── createMealSession ────────────────────────────────────────────────────────

const createMealSession = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ error: 'Validation failed', details: errors.array() });
  }

  const { name, festId, foodStallId, date, startTime, endTime } = req.body;

  try {
    const isAssigned = await verifyFoodManagerForFest(req.user.id, festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Food Manager for this fest' });
    }

    // Validate foodStall belongs to this fest
    const foodStall = await prisma.foodStall.findFirst({
      where: { id: parseInt(foodStallId), festId: parseInt(festId) },
    });
    if (!foodStall) {
      return res.status(404).json({ error: 'Not Found', message: 'Food stall not found for this fest' });
    }

    const mealSession = await prisma.mealSession.create({
      data: {
        festId: parseInt(festId),
        foodStallId: parseInt(foodStallId),
        name,
        date: new Date(date),
        startTime,
        endTime,
        createdById: req.user.id,
      },
      include: { foodStall: { select: { id: true, name: true } } },
    });

    return res.status(201).json({ message: 'Meal session created', mealSession });
  } catch (err) {
    throw err;
  }
};

// ─── getMealSessions ──────────────────────────────────────────────────────────

const getMealSessions = async (req, res) => {
  const { festId } = req.params;

  try {
    const isAssigned = await verifyFoodManagerForFest(req.user.id, festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Food Manager for this fest' });
    }

    const mealSessions = await prisma.mealSession.findMany({
      where: { festId: parseInt(festId) },
      include: {
        foodStall: { select: { id: true, name: true } },
        _count: { select: { foodRedemptions: true } },
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });

    return res.status(200).json({ mealSessions });
  } catch (err) {
    throw err;
  }
};

// ─── getFoodRedemptions ───────────────────────────────────────────────────────

const getFoodRedemptions = async (req, res) => {
  const { festId } = req.params;

  try {
    const isAssigned = await verifyFoodManagerForFest(req.user.id, festId);
    if (!isAssigned) {
      return res.status(403).json({ error: 'Forbidden', message: 'You are not the Food Manager for this fest' });
    }

    const redemptions = await prisma.foodRedemption.findMany({
      where: { registration: { festId: parseInt(festId) } },
      orderBy: { redeemedAt: 'desc' },
      include: {
        registration: {
          include: {
            participant: { select: { id: true, name: true, email: true } },
          },
        },
        mealSession: { select: { id: true, name: true, date: true, startTime: true, endTime: true } },
        foodStall: { select: { id: true, name: true } },
        redeemedBy: { select: { id: true, name: true } },
      },
    });

    return res.status(200).json({ redemptions });
  } catch (err) {
    throw err;
  }
};

module.exports = {
  createFoodPackage,
  getFoodPackages,
  deleteFoodPackage,
  createFoodStall,
  getFoodStalls,
  createMealSession,
  getMealSessions,
  getFoodRedemptions,
};

