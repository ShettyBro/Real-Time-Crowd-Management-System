const pool = require('../db/pool');

/**
 * Assign the next unassigned QR code from pool to a user/volunteer/manager.
 * Returns the qr_pool row or null if pool is empty.
 */
async function assignQR(assignedTo, assignedRole, client) {
  const db = client || pool;

  const res = await db.query(`
    UPDATE qr_pool
    SET status = 'assigned', assigned_to = $1, assigned_role = $2, assigned_at = NOW()
    WHERE id = (
      SELECT id FROM qr_pool
      WHERE status = 'unassigned'
      ORDER BY created_at ASC
      LIMIT 1
      FOR UPDATE SKIP LOCKED
    )
    RETURNING *
  `, [assignedTo, assignedRole]);

  return res.rows[0] || null;
}

/**
 * Release (un-assign) a QR code — set back to unassigned.
 */
async function releaseQR(qrCode) {
  await pool.query(`
    UPDATE qr_pool
    SET status = 'unassigned', assigned_to = NULL, assigned_role = NULL, assigned_at = NULL
    WHERE code = $1
  `, [qrCode]);
}

/**
 * Mark a QR code as 'used' (e.g., after a scan event).
 */
async function markUsed(qrCode) {
  await pool.query(`
    UPDATE qr_pool SET status = 'used' WHERE code = $1
  `, [qrCode]);
}

/**
 * Get QR pool statistics.
 */
async function getPoolStats() {
  const res = await pool.query(`
    SELECT
      COUNT(*) FILTER (WHERE status = 'unassigned') AS unassigned,
      COUNT(*) FILTER (WHERE status = 'assigned')   AS assigned,
      COUNT(*) FILTER (WHERE status = 'used')       AS used,
      COUNT(*) AS total
    FROM qr_pool
  `);
  return res.rows[0];
}

module.exports = { assignQR, releaseQR, markUsed, getPoolStats };
