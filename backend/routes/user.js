const express = require('express');
const pool = require('../db/pool');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { assignQR } = require('../utils/qr');
const { generateQRImage } = require('../utils/qrimage');

const router = express.Router();
const userOnly = [auth, roleGuard('user')];

// GET /api/user/profile
router.get('/profile', ...userOnly, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.name, u.email, u.phone, u.college, u.food_opted, u.food_charge,
             u.total_amount, u.payment_status, u.created_at, q.code as qr_code
      FROM users u
      LEFT JOIN qr_pool q ON u.qr_code_id = q.id
      WHERE u.id = $1
    `, [req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/user/qr-image — returns base64 QR image for user
router.get('/qr-image', ...userOnly, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT q.code FROM users u JOIN qr_pool q ON u.qr_code_id = q.id WHERE u.id = $1
    `, [req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'QR not assigned yet' });
    const image = await generateQRImage(result.rows[0].code);
    res.json({ code: result.rows[0].code, image });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/user/events — list all active events
router.get('/events', ...userOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT e.*, z.name as zone_name FROM events e
    LEFT JOIN zones z ON e.zone_id = z.id
    WHERE e.is_active = true ORDER BY e.event_date ASC
  `);
  res.json(result.rows);
});

// GET /api/user/registrations — user's registered events
router.get('/registrations', ...userOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT er.*, e.name as event_name, e.fee, e.event_date, e.start_time, e.end_time, z.name as zone_name
    FROM event_registrations er
    JOIN events e ON er.event_id = e.id
    LEFT JOIN zones z ON e.zone_id = z.id
    WHERE er.user_id = $1
    ORDER BY e.event_date ASC
  `, [req.user.id]);
  res.json(result.rows);
});

// POST /api/user/register-events — register for events + food opt-in
router.post('/register-events', ...userOnly, async (req, res) => {
  const client = await pool.connect();
  try {
    const { event_ids, food_opted } = req.body;
    if (!event_ids || !Array.isArray(event_ids)) return res.status(400).json({ error: 'event_ids array required' });

    await client.query('BEGIN');

    // Calculate total
    const eventsRes = await client.query('SELECT id, fee FROM events WHERE id = ANY($1) AND is_active=true', [event_ids]);
    const totalFee = eventsRes.rows.reduce((sum, e) => sum + parseFloat(e.fee), 0);
    const foodCharge = food_opted ? 100 : 0;
    const totalAmount = totalFee + foodCharge;

    // Delete existing registrations & re-register
    await client.query('DELETE FROM event_registrations WHERE user_id=$1', [req.user.id]);
    for (const eid of event_ids) {
      await client.query(
        'INSERT INTO event_registrations (user_id, event_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
        [req.user.id, eid]
      );
    }

    // Update user food opted and totals
    await client.query(`
      UPDATE users SET food_opted=$1, food_charge=$2, total_amount=$3, payment_status='pending' WHERE id=$4
    `, [food_opted, foodCharge, totalAmount, req.user.id]);

    await client.query('COMMIT');
    res.json({ total_amount: totalAmount, food_charge: foodCharge, event_count: event_ids.length });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// POST /api/user/payment — submit UTR
router.post('/payment', ...userOnly, async (req, res) => {
  try {
    const { utr_number } = req.body;
    if (!utr_number) return res.status(400).json({ error: 'UTR number required' });

    const user = await pool.query('SELECT total_amount FROM users WHERE id=$1', [req.user.id]);
    const amount = user.rows[0]?.total_amount || 0;

    await pool.query('DELETE FROM payments WHERE user_id=$1 AND status=$2', [req.user.id, 'pending']);
    const result = await pool.query(`
      INSERT INTO payments (user_id, utr_number, amount, status)
      VALUES ($1,$2,$3,'pending') RETURNING *
    `, [req.user.id, utr_number, amount]);

    await pool.query("UPDATE users SET payment_status='pending' WHERE id=$1", [req.user.id]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/user/payment — get latest payment
router.get('/payment', ...userOnly, async (req, res) => {
  const result = await pool.query(
    'SELECT * FROM payments WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1',
    [req.user.id]
  );
  res.json(result.rows[0] || null);
});

// GET /api/user/scan-history
router.get('/scan-history', ...userOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT sl.scan_type, sl.scan_result, sl.scanned_at, z.name as zone_name, e.name as event_name
    FROM scan_logs sl
    LEFT JOIN zones z ON sl.zone_id = z.id
    LEFT JOIN events e ON sl.event_id = e.id
    WHERE sl.user_id = $1
    ORDER BY sl.scanned_at DESC
    LIMIT 50
  `, [req.user.id]);
  res.json(result.rows);
});

module.exports = router;
