const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const auth = require('../middleware/auth');
const roleGuard = require('../middleware/roleGuard');
const { assignQR, getPoolStats } = require('../utils/qr');

const router = express.Router();
const adminOnly = [auth, roleGuard('admin')];

// GET /api/admin/dashboard — stats overview
router.get('/dashboard', ...adminOnly, async (req, res) => {
  try {
    const [users, volunteers, payments, events, zones, qrStats] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM users'),
      pool.query('SELECT COUNT(*) FROM volunteers'),
      pool.query("SELECT COUNT(*) FROM payments WHERE status = 'pending'"),
      pool.query("SELECT COUNT(*) FROM events WHERE is_active = true"),
      pool.query('SELECT COUNT(*) FROM zones'),
      getPoolStats(),
    ]);
    res.json({
      totalUsers: parseInt(users.rows[0].count),
      totalVolunteers: parseInt(volunteers.rows[0].count),
      pendingPayments: parseInt(payments.rows[0].count),
      activeEvents: parseInt(events.rows[0].count),
      totalZones: parseInt(zones.rows[0].count),
      qrPool: qrStats,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── EVENTS ──────────────────────────────────────────────────
router.get('/events', ...adminOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT e.*, z.name as zone_name FROM events e
    LEFT JOIN zones z ON e.zone_id = z.id
    ORDER BY e.event_date ASC
  `);
  res.json(result.rows);
});

router.post('/events', ...adminOnly, async (req, res) => {
  try {
    const { name, description, fee, max_capacity, zone_id, event_date, start_time, end_time } = req.body;
    const result = await pool.query(`
      INSERT INTO events (name, description, fee, max_capacity, zone_id, event_date, start_time, end_time, created_by)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
    `, [name, description, fee||0, max_capacity||500, zone_id, event_date, start_time, end_time, req.user.id]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/events/:id', ...adminOnly, async (req, res) => {
  try {
    const { name, description, fee, max_capacity, zone_id, event_date, start_time, end_time, is_active } = req.body;
    const result = await pool.query(`
      UPDATE events SET name=$1,description=$2,fee=$3,max_capacity=$4,zone_id=$5,
      event_date=$6,start_time=$7,end_time=$8,is_active=$9
      WHERE id=$10 RETURNING *
    `, [name,description,fee,max_capacity,zone_id,event_date,start_time,end_time,is_active,req.params.id]);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/events/:id', ...adminOnly, async (req, res) => {
  await pool.query('UPDATE events SET is_active = false WHERE id = $1', [req.params.id]);
  res.json({ message: 'Event deactivated' });
});

// ── ZONES ──────────────────────────────────────────────────
router.get('/zones', ...adminOnly, async (req, res) => {
  const result = await pool.query('SELECT * FROM zones ORDER BY created_at ASC');
  res.json(result.rows);
});

router.post('/zones', ...adminOnly, async (req, res) => {
  try {
    const { name, max_capacity, description } = req.body;
    const result = await pool.query(
      'INSERT INTO zones (name, max_capacity, description) VALUES ($1,$2,$3) RETURNING *',
      [name, max_capacity||500, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/zones/:id', ...adminOnly, async (req, res) => {
  try {
    const { name, max_capacity, description, is_active } = req.body;
    const result = await pool.query(
      'UPDATE zones SET name=$1, max_capacity=$2, description=$3, is_active=$4 WHERE id=$5 RETURNING *',
      [name, max_capacity, description, is_active, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/zones/:id', ...adminOnly, async (req, res) => {
  await pool.query('UPDATE zones SET is_active = false WHERE id = $1', [req.params.id]);
  res.json({ message: 'Zone deactivated' });
});

// ── REG MANAGERS ──────────────────────────────────────────────────
router.get('/reg-managers', ...adminOnly, async (req, res) => {
  const result = await pool.query('SELECT id,username,email,full_name,is_active,created_at FROM reg_managers ORDER BY created_at DESC');
  res.json(result.rows);
});

router.post('/reg-managers', ...adminOnly, async (req, res) => {
  try {
    const { username, email, full_name, password } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(`
      INSERT INTO reg_managers (username, email, password_hash, full_name, created_by)
      VALUES ($1,$2,$3,$4,$5) RETURNING id,username,email,full_name,is_active,created_at
    `, [username, email, hash, full_name, req.user.id]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/reg-managers/:id', ...adminOnly, async (req, res) => {
  await pool.query('UPDATE reg_managers SET is_active = false WHERE id = $1', [req.params.id]);
  res.json({ message: 'Manager deactivated' });
});

// ── FOOD MANAGERS ──────────────────────────────────────────────────
router.get('/food-managers', ...adminOnly, async (req, res) => {
  const result = await pool.query('SELECT id,username,email,full_name,is_active,created_at FROM food_managers ORDER BY created_at DESC');
  res.json(result.rows);
});

router.post('/food-managers', ...adminOnly, async (req, res) => {
  try {
    const { username, email, full_name, password } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(`
      INSERT INTO food_managers (username, email, password_hash, full_name, created_by)
      VALUES ($1,$2,$3,$4,$5) RETURNING id,username,email,full_name,is_active,created_at
    `, [username, email, hash, full_name, req.user.id]);
    res.status(201).json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/food-managers/:id', ...adminOnly, async (req, res) => {
  await pool.query('UPDATE food_managers SET is_active = false WHERE id = $1', [req.params.id]);
  res.json({ message: 'Manager deactivated' });
});

// ── VOLUNTEERS ──────────────────────────────────────────────────
router.get('/volunteers', ...adminOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT id, name, email, phone, domain, category,
           scan_type, assigned_zone_name,
           status, created_at
    FROM volunteers
    ORDER BY created_at DESC
  `);
  res.json(result.rows);
});

router.put('/volunteers/:id/approve', ...adminOnly, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const volRes = await client.query(
      "UPDATE volunteers SET status='approved', approved_by=$1, approved_at=NOW() WHERE id=$2 RETURNING *",
      [req.user.id, req.params.id]
    );
    const vol = volRes.rows[0];
    if (!vol) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Volunteer not found' }); }

    if (!vol.qr_code_id) {
      const qr = await assignQR(vol.id, 'volunteer', client);
      if (!qr) { await client.query('ROLLBACK'); return res.status(400).json({ error: 'No QR codes available in pool' }); }
      await client.query('UPDATE volunteers SET qr_code_id=$1 WHERE id=$2', [qr.id, vol.id]);
    }

    await client.query('COMMIT');
    res.json({ message: 'Volunteer approved and QR assigned' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

router.put('/volunteers/:id/reject', ...adminOnly, async (req, res) => {
  await pool.query("UPDATE volunteers SET status='rejected' WHERE id=$1", [req.params.id]);
  res.json({ message: 'Volunteer rejected' });
});

// UPDATE scan_type / zone (admin override)
router.put('/volunteers/:id', ...adminOnly, async (req, res) => {
  try {
    const { scan_type, assigned_zone_name, category, domain } = req.body;
    const result = await pool.query(`
      UPDATE volunteers
      SET scan_type=$1, assigned_zone_name=$2, category=$3, domain=$4
      WHERE id=$5 RETURNING id, name, email, domain, category, scan_type, assigned_zone_name, status
    `, [scan_type || null, assigned_zone_name || null, category, domain, req.params.id]);
    res.json(result.rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE volunteer (hard delete, releases QR)
router.delete('/volunteers/:id', ...adminOnly, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Release QR back to pool
    await client.query(`
      UPDATE qr_pool SET status='unassigned', assigned_to=NULL, assigned_role=NULL, assigned_at=NULL
      WHERE assigned_to=$1
    `, [req.params.id]);
    // Delete volunteer
    await client.query('DELETE FROM volunteers WHERE id=$1', [req.params.id]);
    await client.query('COMMIT');
    res.json({ message: 'Volunteer removed' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// ── USERS ──────────────────────────────────────────────────
router.get('/users', ...adminOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT u.id, u.name, u.email, u.phone, u.college, u.food_opted, u.total_amount,
           u.payment_status, u.created_at, q.code as qr_code
    FROM users u
    LEFT JOIN qr_pool q ON u.qr_code_id = q.id
    ORDER BY u.created_at DESC
  `);
  res.json(result.rows);
});

// ── ALL SCAN LOGS ──────────────────────────────────────────────────
router.get('/scan-logs', ...adminOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT sl.*, u.name as user_name, z.name as zone_name
    FROM scan_logs sl
    LEFT JOIN users u ON sl.user_id = u.id
    LEFT JOIN zones z ON sl.zone_id = z.id
    ORDER BY sl.scanned_at DESC
    LIMIT 200
  `);
  res.json(result.rows);
});

// ── LIVE CROWD DATA ──────────────────────────────────────────────────
router.get('/crowd/live', ...adminOnly, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT z.id, z.name, z.max_capacity,
        COALESCE(SUM(CASE WHEN sl.scan_type='entry' THEN 1 ELSE 0 END) -
                 SUM(CASE WHEN sl.scan_type='exit' THEN 1 ELSE 0 END), 0) AS current_count
      FROM zones z
      LEFT JOIN scan_logs sl ON sl.zone_id = z.id AND sl.scan_result = 'success'
      WHERE z.is_active = true
      GROUP BY z.id, z.name, z.max_capacity
      ORDER BY z.name
    `);
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── ALERTS ──────────────────────────────────────────────────
router.get('/alerts', ...adminOnly, async (req, res) => {
  const result = await pool.query('SELECT * FROM alerts ORDER BY created_at DESC LIMIT 50');
  res.json(result.rows);
});

router.put('/alerts/:id/read', ...adminOnly, async (req, res) => {
  await pool.query('UPDATE alerts SET is_read=true WHERE id=$1', [req.params.id]);
  res.json({ message: 'Alert marked as read' });
});

// ── QR POOL STATUS ──────────────────────────────────────────────────
router.get('/qr-pool', ...adminOnly, async (req, res) => {
  const stats = await getPoolStats();
  res.json(stats);
});

// ── CROWD SNAPSHOTS ──────────────────────────────────────────────────
router.get('/crowd/snapshots', ...adminOnly, async (req, res) => {
  const result = await pool.query(`
    SELECT cs.*, z.name as zone_name FROM crowd_snapshots cs
    JOIN zones z ON cs.zone_id = z.id
    ORDER BY cs.snapshot_at DESC
    LIMIT 500
  `);
  res.json(result.rows);
});

module.exports = router;
