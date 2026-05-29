const express = require('express');
const pool = require('../db/pool');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/zones/live — live crowd per zone (requires auth)
router.get('/live', auth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT z.id, z.name, z.max_capacity, z.description,
        GREATEST(0, COALESCE(
          SUM(CASE WHEN sl.scan_type='entry' AND sl.scan_result='success' THEN 1 ELSE 0 END) -
          SUM(CASE WHEN sl.scan_type='exit'  AND sl.scan_result='success' THEN 1 ELSE 0 END)
        , 0)) AS current_count
      FROM zones z
      LEFT JOIN scan_logs sl ON sl.zone_id = z.id
      WHERE z.is_active = true
      GROUP BY z.id, z.name, z.max_capacity, z.description
      ORDER BY z.name
    `);
    const zones = result.rows.map(z => ({
      ...z,
      current_count: parseInt(z.current_count),
      percentage: z.max_capacity > 0
        ? Math.min(100, Math.round((parseInt(z.current_count) / z.max_capacity) * 100))
        : 0,
    }));
    res.json(zones);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/zones — all active zones (requires auth)
router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, max_capacity, description, is_active FROM zones WHERE is_active=true ORDER BY name'
    );
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
