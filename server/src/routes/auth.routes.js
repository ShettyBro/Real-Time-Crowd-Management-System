/**
 * src/routes/auth.routes.js
 */

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const { register, volunteerRegister, login, me, getUsersByRole } = require('../controllers/auth.controller');


// POST /api/auth/register
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone').notEmpty().withMessage('Phone is required'),
  ],
  register
);

// POST /api/auth/volunteer-register
router.post(
  '/volunteer-register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone').notEmpty().withMessage('Phone is required'),
    body('domain')
      .notEmpty()
      .isIn(['SECURITY', 'FOOD', 'REGISTRATION_DESK', 'STAGE', 'TECHNICAL', 'PHOTOGRAPHY', 'HELP_DESK'])
      .withMessage('Valid volunteer domain is required'),
    body('festSlug').trim().notEmpty().withMessage('festSlug is required'),
  ],
  volunteerRegister
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  login
);

// GET /api/auth/me
router.get('/me', authMiddleware, me);

// GET /api/auth/users?role=EVENT_MANAGER  (admin only)
router.get('/users', authMiddleware, allowRoles('ADMIN'), getUsersByRole);

module.exports = router;

