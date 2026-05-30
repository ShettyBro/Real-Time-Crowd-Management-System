/**
 * src/routes/subEvent.routes.js
 */

const express = require('express');
const { body } = require('express-validator');
const router = express.Router({ mergeParams: true });
const authMiddleware = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const {
  getSubEvents,
  createSubEvent,
  updateSubEvent,
  deleteSubEvent,
} = require('../controllers/subEvent.controller');

// GET /api/fests/:festId/sub-events — Auth required
router.get('/', authMiddleware, getSubEvents);

// POST /api/fests/:festId/sub-events — EVENT_MANAGER only
router.post(
  '/',
  authMiddleware,
  allowRoles('EVENT_MANAGER'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('date').isISO8601().withMessage('Valid date is required'),
    body('startTime').matches(/^\d{2}:\d{2}$/).withMessage('startTime must be HH:MM'),
    body('endTime').matches(/^\d{2}:\d{2}$/).withMessage('endTime must be HH:MM'),
    body('fee').optional().isFloat({ min: 0 }).withMessage('Fee must be a positive number'),
    body('maxParticipants').optional().isInt({ min: 1 }).withMessage('maxParticipants must be a positive integer'),
  ],
  createSubEvent
);

module.exports = router;
