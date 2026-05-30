/**
 * src/routes/scan.routes.js
 */

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const { scan, getAssignment } = require('../controllers/scan.controller');

// GET /api/scan/assignment — VOLUNTEER only
router.get('/assignment', authMiddleware, allowRoles('VOLUNTEER'), getAssignment);

// POST /api/scan — VOLUNTEER only
router.post('/', authMiddleware, allowRoles('VOLUNTEER'), scan);

module.exports = router;
