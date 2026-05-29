const express = require('express');
const pool = require('../db/pool');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');

const router = express.Router();
const foodOnly = [auth, roleGuard('food_manager')];

// GET /api/food/stalls — food manager's stalls
router.get('/stalls', ...foodOnly, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT fs.*, z.name as zone_name,
        (SELECT COUNT(*) FROM food_redemptions fr WHERE fr.stall_id = fs.id) as served_count
      FROM food_stalls fs
      LEFT JOIN zones z ON fs.zone_id = z.id
      WHERE fs.manager_id = $1 AND fs.is_active = true
      ORDER BY fs.created_at ASC
    `, [req.user.id]);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/food/stalls/all — all stalls (for admin view)
router.get('/stalls/all', ...foodOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT fs.*, z.name as zone_name,
      (SELECT COUNT(*) FROM food_redemptions fr WHERE fr.stall_id=fs.id) as served_count
    FROM food_stalls fs LEFT JOIN zones z ON fs.zone_id=z.id WHERE fs.is_active=true
  `);
  res.json(result.rows);
});

// POST /api/food/stalls — create stall
router.post('/stalls', ...foodOnly, async (req, res) => {
  try {
    const { name, items, capacity, zone_id } = req.body;
    const result = await pool.query(`
      INSERT INTO food_stalls (name, items, capacity, manager_id, zone_id)
      VALUES ($1,$2,$3,$4,$5) RETURNING *
    `, [name, items, capacity||200, req.user.id, zone_id]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/food/stalls/:id — update stall
router.put('/stalls/:id', ...foodOnly, async (req, res) => {
  const { name, items, capacity, zone_id, is_active } = req.body;
  const result = await pool.query(
    'UPDATE food_stalls SET name=$1,items=$2,capacity=$3,zone_id=$4,is_active=$5 WHERE id=$6 AND manager_id=$7 RETURNING *',
    [name,items,capacity,zone_id,is_active,req.params.id,req.user.id]
  );
  res.json(result.rows[0]);
});

// DELETE /api/food/stalls/:id
router.delete('/stalls/:id', ...foodOnly, async (req, res) => {
  await pool.query('UPDATE food_stalls SET is_active=false WHERE id=$1 AND manager_id=$2', [req.params.id, req.user.id]);
  res.json({ message: 'Stall deactivated' });
});

// POST /api/food/redeem — scan QR and mark meal redeemed
router.post('/redeem', ...foodOnly, async (req, res) => {
  const client = await pool.connect();
  try {
    const { qr_code, stall_id } = req.body;
    await client.query('BEGIN');

    // Validate QR
    const qrRes = await client.query('SELECT * FROM qr_pool WHERE code=$1', [qr_code]);
    if (!qrRes.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Invalid QR code', result: 'invalid' });
    }
    const qr = qrRes.rows[0];
    if (qr.assigned_role !== 'user') {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Not a participant QR', result: 'invalid' });
    }

    // Get user info
    const userRes = await client.query('SELECT * FROM users WHERE id=$1', [qr.assigned_to]);
    const user = userRes.rows[0];
    if (!user) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'User not found' }); }
    if (!user.food_opted) { await client.query('ROLLBACK'); return res.status(400).json({ error: 'User did not opt for food', result: 'invalid' }); }
    if (user.payment_status !== 'verified') { await client.query('ROLLBACK'); return res.status(400).json({ error: 'Payment not verified', result: 'invalid' }); }

    // Check already redeemed
    const already = await client.query('SELECT id FROM food_redemptions WHERE user_id=$1 AND stall_id=$2', [user.id, stall_id]);
    if (already.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Meal already redeemed at this stall', result: 'already_redeemed' });
    }

    // Record redemption
    await client.query(`
      INSERT INTO food_redemptions (user_id, qr_code, stall_id, redeemed_by, redeemed_by_role)
      VALUES ($1,$2,$3,$4,'food_manager')
    `, [user.id, qr_code, stall_id, req.user.id]);

    await client.query('COMMIT');
    const { password_hash, ...safeUser } = user;
    res.json({ success: true, user: safeUser, message: 'Meal redeemed successfully' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// GET /api/food/redemptions/:stall_id — redemption list for a stall
router.get('/redemptions/:stall_id', ...foodOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT fr.*, u.name as user_name, u.college FROM food_redemptions fr
    JOIN users u ON fr.user_id = u.id
    WHERE fr.stall_id = $1
    ORDER BY fr.redeemed_at DESC
  `, [req.params.stall_id]);
  res.json(result.rows);
});

// GET /api/food/volunteers — volunteers assigned to food manager's stalls
router.get('/volunteers', ...foodOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT v.id, v.name, v.email, v.domain, v.category, va.role_detail, fs.name as stall_name
    FROM volunteers v
    JOIN volunteer_assignments va ON va.volunteer_id = v.id
    LEFT JOIN food_stalls fs ON va.stall_id = fs.id
    WHERE v.domain = 'food' AND v.status = 'approved'
    ORDER BY v.name
  `);
  res.json(result.rows);
});

// GET /api/food/zones — list zones
router.get('/zones', ...foodOnly, async (req, res) => {
  const result = await pool.query('SELECT * FROM zones WHERE is_active=true');
  res.json(result.rows);
});

module.exports = router;
