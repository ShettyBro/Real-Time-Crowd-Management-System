const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const { signToken } = require('../utils/jwt');

const router = express.Router();

// Helper: login for a given table
async function loginUser(table, usernameOrEmail, password, role) {
  const res = await pool.query(
    `SELECT * FROM ${table} WHERE username = $1 OR email = $1 LIMIT 1`,
    [usernameOrEmail]
  );
  const user = res.rows[0];
  if (!user) return { error: 'User not found', status: 404 };

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) return { error: 'Invalid password', status: 401 };

  if (table === 'volunteers' && user.status !== 'approved') {
    return { error: `Volunteer status: ${user.status}. Await admin approval.`, status: 403 };
  }
  if ((table === 'reg_managers' || table === 'food_managers') && user.is_active === false) {
    return { error: 'Account is inactive', status: 403 };
  }

  const token = signToken({ id: user.id, role, username: user.username || user.email });
  const { password_hash, ...safeUser } = user;
  return { token, user: safeUser };
}

// POST /api/auth/admin/login
router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await loginUser('admins', username, password, 'admin');
    if (result.error) return res.status(result.status).json({ error: result.error });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/reg/login
router.post('/reg/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await loginUser('reg_managers', username, password, 'reg_manager');
    if (result.error) return res.status(result.status).json({ error: result.error });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/food/login
router.post('/food/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await loginUser('food_managers', username, password, 'food_manager');
    if (result.error) return res.status(result.status).json({ error: result.error });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/volunteer/login
router.post('/volunteer/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await loginUser('volunteers', username, password, 'volunteer');
    if (result.error) return res.status(result.status).json({ error: result.error });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/user/login
router.post('/user/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const res2 = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = res2.rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid password' });
    const token = signToken({ id: user.id, role: 'user', email: user.email });
    const { password_hash, ...safeUser } = user;
    res.json({ token, user: safeUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/user/register
router.post('/user/register', async (req, res) => {
  try {
    const { name, email, phone, college, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email, password required' });

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) return res.status(409).json({ error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(`
      INSERT INTO users (name, email, phone, college, password_hash)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, name, email, phone, college, payment_status, food_opted, total_amount, created_at
    `, [name, email, phone, college, hash]);

    const user = result.rows[0];
    const token = signToken({ id: user.id, role: 'user', email: user.email });
    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/volunteer/register
router.post('/volunteer/register', async (req, res) => {
  try {
    const { name, email, phone, college, password, domain, category } = req.body;
    if (!name || !email || !password || !domain) {
      return res.status(400).json({ error: 'Name, email, password, domain required' });
    }
    const existing = await pool.query('SELECT id FROM volunteers WHERE email = $1', [email]);
    if (existing.rows.length > 0) return res.status(409).json({ error: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(`
      INSERT INTO volunteers (name, email, phone, college, password_hash, domain, category)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, name, email, domain, category, status, created_at
    `, [name, email, phone, college, hash, domain, category]);

    res.status(201).json({ message: 'Registration submitted. Await admin approval.', volunteer: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
