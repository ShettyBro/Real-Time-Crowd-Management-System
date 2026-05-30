/**
 * src/routes/zone.routes.js
 */

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const { getAllZones, createZone, updateZone, deleteZone } = require('../controllers/zone.controller');

// GET /api/zones — Admin only
router.get('/', authMiddleware, allowRoles('ADMIN'), getAllZones);

// POST /api/zones — Admin only
router.post(
  '/',
  authMiddleware,
  allowRoles('ADMIN'),
  [
    body('name').trim().notEmpty().withMessage('Zone name is required'),
    body('capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  ],
  createZone
);

// PUT /api/zones/:id — Admin only
router.put('/:id', authMiddleware, allowRoles('ADMIN'), updateZone);

// DELETE /api/zones/:id — Admin only
router.delete('/:id', authMiddleware, allowRoles('ADMIN'), deleteZone);

module.exports = router;
