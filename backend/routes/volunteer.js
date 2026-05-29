const express = require('express');
const pool = require('../db/pool');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { generateQRImage } = require('../utils/qrimage');

const router = express.Router();
const volOnly = [auth, roleGuard('volunteer')];

// GET /api/volunteer/profile
router.get('/profile', ...volOnly, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT v.id, v.name, v.email, v.phone, v.domain, v.category,
             v.scan_type, v.assigned_zone_name, v.status,
             v.approved_at, v.created_at, q.code as qr_code
      FROM volunteers v LEFT JOIN qr_pool q ON v.qr_code_id = q.id
      WHERE v.id = $1
    `, [req.user.id]);
    res.json(result.rows[0] || null);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/volunteer/qr-image
router.get('/qr-image', ...volOnly, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT q.code FROM volunteers v JOIN qr_pool q ON v.qr_code_id = q.id WHERE v.id = $1
    `, [req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'QR not assigned' });
    const image = await generateQRImage(result.rows[0].code);
    res.json({ code: result.rows[0].code, image });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/volunteer/assignments
router.get('/assignments', ...volOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT va.*, z.name as zone_name, fs.name as stall_name
    FROM volunteer_assignments va
    LEFT JOIN zones z ON va.zone_id = z.id
    LEFT JOIN food_stalls fs ON va.stall_id = fs.id
    WHERE va.volunteer_id = $1
  `, [req.user.id]);
  res.json(result.rows);
});

// GET /api/volunteer/events — events they can check-in
router.get('/events', ...volOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT e.*, z.name as zone_name FROM events e
    LEFT JOIN zones z ON e.zone_id = z.id
    WHERE e.is_active = true ORDER BY e.event_date ASC
  `);
  res.json(result.rows);
});

// GET /api/volunteer/scan-history — scans performed by this volunteer
router.get('/scan-history', ...volOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT sl.*, u.name as user_name, z.name as zone_name FROM scan_logs sl
    LEFT JOIN users u ON sl.user_id = u.id
    LEFT JOIN zones z ON sl.zone_id = z.id
    WHERE sl.scanned_by = $1
    ORDER BY sl.scanned_at DESC LIMIT 50
  `, [req.user.id]);
  res.json(result.rows);
});

// GET /api/volunteer/stalls — food stalls (for food volunteers)
router.get('/stalls', ...volOnly, async (req, res) => {
  const result = await pool.query('SELECT fs.*, z.name as zone_name FROM food_stalls fs LEFT JOIN zones z ON fs.zone_id=z.id WHERE fs.is_active=true');
  res.json(result.rows);
});

module.exports = router;
