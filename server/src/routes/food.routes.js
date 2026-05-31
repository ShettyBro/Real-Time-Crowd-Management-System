/**
 * src/routes/food.routes.js
 */

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const {
  createFoodPackage,
  getFoodPackages,
  deleteFoodPackage,
  createFoodStall,
  getFoodStalls,
  createMealSession,
  getMealSessions,
  getFoodRedemptions,
} = require('../controllers/food.controller');


// POST /api/food/packages — FOOD_MANAGER only
router.post(
  '/packages',
  authMiddleware,
  allowRoles('FOOD_MANAGER'),
  [
    body('name').trim().notEmpty().withMessage('Package name is required'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
    body('festId').isInt({ min: 1 }).withMessage('Valid festId is required'),
  ],
  createFoodPackage
);

// GET /api/food/packages/fest/:festId — No auth (used by public registration page)
router.get('/packages/fest/:festId', getFoodPackages);

// DELETE /api/food/packages/:id — FOOD_MANAGER only
router.delete('/packages/:id', authMiddleware, allowRoles('FOOD_MANAGER'), deleteFoodPackage);


// POST /api/food/stalls — FOOD_MANAGER only
router.post(
  '/stalls',
  authMiddleware,
  allowRoles('FOOD_MANAGER'),
  [
    body('name').trim().notEmpty().withMessage('Stall name is required'),
    body('festId').isInt({ min: 1 }).withMessage('Valid festId is required'),
    body('zoneId').isInt({ min: 1 }).withMessage('Valid zoneId is required'),
  ],
  createFoodStall
);

// GET /api/food/stalls/fest/:festId — FOOD_MANAGER only
router.get('/stalls/fest/:festId', authMiddleware, allowRoles('FOOD_MANAGER'), getFoodStalls);

// POST /api/food/sessions — FOOD_MANAGER only
router.post(
  '/sessions',
  authMiddleware,
  allowRoles('FOOD_MANAGER'),
  [
    body('name').trim().notEmpty().withMessage('Session name is required'),
    body('festId').isInt({ min: 1 }).withMessage('Valid festId is required'),
    body('foodStallId').isInt({ min: 1 }).withMessage('Valid foodStallId is required'),
    body('date').isISO8601().withMessage('Valid date is required'),
    body('startTime').matches(/^\d{2}:\d{2}$/).withMessage('startTime must be HH:MM'),
    body('endTime').matches(/^\d{2}:\d{2}$/).withMessage('endTime must be HH:MM'),
  ],
  createMealSession
);

// GET /api/food/sessions/fest/:festId — FOOD_MANAGER only
router.get('/sessions/fest/:festId', authMiddleware, allowRoles('FOOD_MANAGER'), getMealSessions);

// GET /api/food/redemptions/fest/:festId — FOOD_MANAGER only
router.get('/redemptions/fest/:festId', authMiddleware, allowRoles('FOOD_MANAGER'), getFoodRedemptions);

module.exports = router;
