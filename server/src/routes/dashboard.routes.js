/**
 * src/routes/dashboard.routes.js
 */

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const {
  getAdminDashboard,
  getEventManagerDashboard,
  getRegistrationManagerDashboard,
  getFoodManagerDashboard,
  getLiveCrowd,
} = require('../controllers/dashboard.controller');

// GET /api/dashboard/admin — ADMIN only
router.get('/admin', authMiddleware, allowRoles('ADMIN'), getAdminDashboard);

// GET /api/dashboard/event-manager — EVENT_MANAGER only
router.get('/event-manager', authMiddleware, allowRoles('EVENT_MANAGER'), getEventManagerDashboard);

// GET /api/dashboard/registration-manager — REGISTRATION_MANAGER only
router.get(
  '/registration-manager',
  authMiddleware,
  allowRoles('REGISTRATION_MANAGER'),
  getRegistrationManagerDashboard
);

// GET /api/dashboard/food-manager — FOOD_MANAGER only
router.get('/food-manager', authMiddleware, allowRoles('FOOD_MANAGER'), getFoodManagerDashboard);

// GET /api/dashboard/crowd/:festId — Any authenticated manager/admin
router.get(
  '/crowd/:festId',
  authMiddleware,
  allowRoles('ADMIN', 'EVENT_MANAGER', 'REGISTRATION_MANAGER', 'FOOD_MANAGER'),
  getLiveCrowd
);

module.exports = router;
