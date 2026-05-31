/**
 * src/routes/registration.routes.js
 */

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const {
  submitRegistration,
  getMyRegistrations,
  getFestRegistrations,
  approveRegistration,
  rejectRegistration,
  getQRPass,
} = require('../controllers/registration.controller');

// POST /api/registrations — PARTICIPANT only
router.post(
  '/',
  authMiddleware,
  allowRoles('PARTICIPANT'),
  [
    body('festId').isInt({ min: 1 }).withMessage('Valid festId is required'),
    body('subEventIds').isArray({ min: 1 }).withMessage('At least one sub-event must be selected'),
    body('subEventIds.*').isInt({ min: 1 }).withMessage('subEventIds must be valid integers'),
    body('utrNumber').trim().notEmpty().withMessage('UTR number is required for payment'),
    body('foodPackageId').optional().isInt({ min: 1 }).withMessage('foodPackageId must be a positive integer'),
  ],
  submitRegistration
);

// GET /api/registrations/my — PARTICIPANT only
router.get('/my', authMiddleware, allowRoles('PARTICIPANT'), getMyRegistrations);

// GET /api/registrations/fest/:festId — REGISTRATION_MANAGER only
router.get('/fest/:festId', authMiddleware, allowRoles('REGISTRATION_MANAGER'), getFestRegistrations);

// PUT /api/registrations/:id/approve — REGISTRATION_MANAGER only
router.put('/:id/approve', authMiddleware, allowRoles('REGISTRATION_MANAGER'), approveRegistration);

// PUT /api/registrations/:id/reject — REGISTRATION_MANAGER only
router.put('/:id/reject', authMiddleware, allowRoles('REGISTRATION_MANAGER'), rejectRegistration);

// GET /api/registrations/:id/qr — PARTICIPANT (own QR) or REGISTRATION_MANAGER (any in their fest)
router.get('/:id/qr', authMiddleware, allowRoles('PARTICIPANT', 'REGISTRATION_MANAGER'), getQRPass);


module.exports = router;
