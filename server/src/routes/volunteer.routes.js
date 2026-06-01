/**
 * src/routes/volunteer.routes.js
 */

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const {
  getFestVolunteers,
  approveVolunteer,
  rejectVolunteer,
  assignVolunteer,
  getMyAssignment,
  getScanHistory,
  deleteVolunteer,
} = require('../controllers/volunteer.controller');

// GET /api/volunteers/my-assignment — VOLUNTEER only
router.get('/my-assignment', authMiddleware, allowRoles('VOLUNTEER'), getMyAssignment);

// GET /api/volunteers/scan-history — VOLUNTEER only
router.get('/scan-history', authMiddleware, allowRoles('VOLUNTEER'), getScanHistory);

// GET /api/volunteers/fest/:festId — EVENT_MANAGER only
router.get('/fest/:festId', authMiddleware, allowRoles('EVENT_MANAGER'), getFestVolunteers);

// PUT /api/volunteers/:id/approve — EVENT_MANAGER only
router.put('/:id/approve', authMiddleware, allowRoles('EVENT_MANAGER'), approveVolunteer);

// PUT /api/volunteers/:id/reject — EVENT_MANAGER only
router.put('/:id/reject', authMiddleware, allowRoles('EVENT_MANAGER'), rejectVolunteer);

// POST /api/volunteers/:id/assign — EVENT_MANAGER only
router.post('/:id/assign', authMiddleware, allowRoles('EVENT_MANAGER'), assignVolunteer);

// DELETE /api/volunteers/:id — EVENT_MANAGER only
router.delete('/:id', authMiddleware, allowRoles('EVENT_MANAGER'), deleteVolunteer);

module.exports = router;
