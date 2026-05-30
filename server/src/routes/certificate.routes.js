/**
 * src/routes/certificate.routes.js
 */

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const { getMyCertificates, downloadCertificate } = require('../controllers/certificate.controller');

// GET /api/certificates/my — PARTICIPANT only
router.get('/my', authMiddleware, allowRoles('PARTICIPANT'), getMyCertificates);

// GET /api/certificates/:id/download — PARTICIPANT only
router.get('/:id/download', authMiddleware, allowRoles('PARTICIPANT'), downloadCertificate);

module.exports = router;
