const express = require('express');
const pool = require('../db/pool');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { assignQR } = require('../utils/qr');

const router = express.Router();
const regOnly = [auth, roleGuard('reg_manager')];

// GET /api/reg/registrations — all participants
router.get('/registrations', ...regOnly, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.name, u.email, u.phone, u.college, u.food_opted,
             u.total_amount, u.payment_status, u.created_at,
             p.utr_number, p.status as payment_db_status, p.id as payment_id,
             q.code as qr_code,
             (SELECT json_agg(e.name) FROM event_registrations er JOIN events e ON er.event_id=e.id WHERE er.user_id=u.id) as events
      FROM users u
      LEFT JOIN payments p ON p.user_id = u.id AND p.status != 'rejected'
      LEFT JOIN qr_pool q ON u.qr_code_id = q.id
      ORDER BY u.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/reg/stats — today's counts
router.get('/stats', ...regOnly, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const [verified, pending, rejected] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM payments WHERE status='verified' AND DATE(verified_at)=$1", [today]),
      pool.query("SELECT COUNT(*) FROM payments WHERE status='pending'"),
      pool.query("SELECT COUNT(*) FROM payments WHERE status='rejected'"),
    ]);
    res.json({
      verifiedToday: parseInt(verified.rows[0].count),
      pending: parseInt(pending.rows[0].count),
      rejected: parseInt(rejected.rows[0].count),
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/reg/payments/:id/verify — verify payment + assign QR
router.put('/payments/:id/verify', ...regOnly, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const payRes = await client.query('SELECT * FROM payments WHERE id=$1', [req.params.id]);
    const payment = payRes.rows[0];
    if (!payment) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Payment not found' }); }

    await client.query(`
      UPDATE payments SET status='verified', verified_by=$1, verified_at=NOW() WHERE id=$2
    `, [req.user.id, payment.id]);

    await client.query("UPDATE users SET payment_status='verified' WHERE id=$1", [payment.user_id]);

    // Assign QR from pool if not already assigned
    const userRes = await client.query('SELECT qr_code_id FROM users WHERE id=$1', [payment.user_id]);
    if (!userRes.rows[0].qr_code_id) {
      const qr = await assignQR(payment.user_id, 'user', client);
      if (!qr) { await client.query('ROLLBACK'); return res.status(400).json({ error: 'No QR codes available in pool' }); }
      await client.query('UPDATE users SET qr_code_id=$1 WHERE id=$2', [qr.id, payment.user_id]);
      await client.query('INSERT INTO user_qr (user_id, qr_pool_id) VALUES ($1,$2)', [payment.user_id, qr.id]);
    }

    await client.query('COMMIT');
    res.json({ message: 'Payment verified and QR assigned' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// PUT /api/reg/payments/:id/reject
router.put('/payments/:id/reject', ...regOnly, async (req, res) => {
  try {
    const { notes } = req.body;
    await pool.query(`
      UPDATE payments SET status='rejected', verified_by=$1, verified_at=NOW(), notes=$2 WHERE id=$3
    `, [req.user.id, notes, req.params.id]);
    const payRes = await pool.query('SELECT user_id FROM payments WHERE id=$1', [req.params.id]);
    if (payRes.rows[0]) {
      await pool.query("UPDATE users SET payment_status='rejected' WHERE id=$1", [payRes.rows[0].user_id]);
    }
    res.json({ message: 'Payment rejected' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/reg/scan — scan QR at gate (returns participant info)
router.post('/scan', ...regOnly, async (req, res) => {
  try {
    const { code } = req.body;
    const qrRes = await pool.query('SELECT * FROM qr_pool WHERE code=$1', [code]);
    if (!qrRes.rows[0]) return res.status(404).json({ error: 'Invalid QR code', result: 'invalid' });

    const qr = qrRes.rows[0];
    if (qr.assigned_role !== 'user') return res.status(400).json({ error: 'Not a participant QR', result: 'invalid' });

    const userRes = await pool.query(`
      SELECT u.*, q.code as qr_code,
        (SELECT json_agg(e.name) FROM event_registrations er JOIN events e ON er.event_id=e.id WHERE er.user_id=u.id) as events
      FROM users u JOIN qr_pool q ON u.qr_code_id=q.id WHERE u.id=$1
    `, [qr.assigned_to]);

    res.json({ valid: true, user: userRes.rows[0] });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
