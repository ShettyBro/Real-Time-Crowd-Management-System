/**
 * src/routes/fest.routes.js
 */

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const {
  getAllFests,
  getPublishedFests,
  getFestBySlug,
  createFest,
  updateFest,
  deleteFest,
  assignZoneToFest,
  removeZoneFromFest,
  assignManager,
  removeManager,
  createAndAssignManager,
  getFestZones,
} = require('../controllers/fest.controller');



// GET /api/fests/public — No auth (published/ongoing fests for landing page)
router.get('/public', getPublishedFests);

// GET /api/fests — Admin only
router.get('/', authMiddleware, allowRoles('ADMIN'), getAllFests);

// GET /api/fests/:slug/public — No auth
router.get('/:slug/public', getFestBySlug);

// POST /api/fests — Admin only
router.post(
  '/',
  authMiddleware,
  allowRoles('ADMIN'),
  [
    body('name').trim().notEmpty().withMessage('Fest name is required'),
    body('startDate').isISO8601().withMessage('Valid startDate is required'),
    body('endDate').isISO8601().withMessage('Valid endDate is required'),
  ],
  createFest
);

// PUT /api/fests/:id — Admin only
router.put('/:id', authMiddleware, allowRoles('ADMIN'), updateFest);

// DELETE /api/fests/:id — Admin only
router.delete('/:id', authMiddleware, allowRoles('ADMIN'), deleteFest);

// POST /api/fests/:id/assign-zone — Admin only
router.post('/:id/assign-zone', authMiddleware, allowRoles('ADMIN'), assignZoneToFest);

// DELETE /api/fests/:festId/zones/:zoneId — Admin only
router.delete('/:festId/zones/:zoneId', authMiddleware, allowRoles('ADMIN'), removeZoneFromFest);

// POST /api/fests/:id/assign-manager — Admin only (assign existing user)
router.post('/:id/assign-manager', authMiddleware, allowRoles('ADMIN'), assignManager);

// POST /api/fests/:id/create-assign-manager — Admin only (create new user + assign)
router.post('/:id/create-assign-manager', authMiddleware, allowRoles('ADMIN'), createAndAssignManager);

// DELETE /api/fests/:id/managers/:role — Admin only (unassign manager by role)
router.delete('/:id/managers/:role', authMiddleware, allowRoles('ADMIN'), removeManager);


// GET /api/fests/:id/zones — Auth required (any role)
router.get('/:id/zones', authMiddleware, getFestZones);


module.exports = router;
