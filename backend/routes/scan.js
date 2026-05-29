const express = require('express');
const pool = require('../db/pool');
const auth = require('../middleware/auth');

const router = express.Router();

let io; // will be set from app
function setIO(socketIO) { io = socketIO; }

// POST /api/scan — main scan endpoint (entry/exit/event/food)
router.post('/', auth, async (req, res) => {
  const client = await pool.connect();
  try {
    const { qr_code, scan_type, zone_id, event_id, stall_id } = req.body;
    const scannedBy = req.user.id;
    const scannedByRole = req.user.role;

    await client.query('BEGIN');

    // 1. Validate QR
    const qrRes = await client.query('SELECT * FROM qr_pool WHERE code=$1', [qr_code]);
    if (!qrRes.rows[0]) {
      await client.query('ROLLBACK');
      await logScan(qr_code, null, null, zone_id, event_id, scan_type, 'invalid', scannedBy, scannedByRole, 'QR not in pool');
      return res.status(400).json({ result: 'invalid', message: 'Unknown QR code' });
    }

    const qr = qrRes.rows[0];
    if (qr.assigned_role !== 'user' && scan_type !== 'food') {
      await client.query('ROLLBACK');
      return res.status(400).json({ result: 'invalid', message: 'Not a participant QR' });
    }

    const userId = qr.assigned_to;

    // 2. For food scan — handled by food route; here handle entry/exit/event
    if (scan_type === 'entry') {
      // Check if already inside
      const inside = await client.query(`
        SELECT COUNT(*) FROM scan_logs
        WHERE user_id=$1 AND zone_id=$2 AND scan_type='entry' AND scan_result='success'
        AND NOT EXISTS (
          SELECT 1 FROM scan_logs sl2 WHERE sl2.user_id=$1 AND sl2.zone_id=$2
          AND sl2.scan_type='exit' AND sl2.scan_result='success' AND sl2.scanned_at > scan_logs.scanned_at
        )
      `, [userId, zone_id]);

      if (parseInt(inside.rows[0].count) > 0) {
        await client.query('ROLLBACK');
        await logScan(qr_code, userId, null, zone_id, event_id, scan_type, 'already_inside', scannedBy, scannedByRole, null);
        return res.json({ result: 'already_inside', message: 'Already inside this zone' });
      }

      // Check zone capacity
      const zoneRes = await client.query(`
        SELECT z.max_capacity,
          GREATEST(0, COALESCE(
            SUM(CASE WHEN sl.scan_type='entry' AND sl.scan_result='success' THEN 1 ELSE 0 END) -
            SUM(CASE WHEN sl.scan_type='exit'  AND sl.scan_result='success' THEN 1 ELSE 0 END)
          , 0)) as current_count
        FROM zones z LEFT JOIN scan_logs sl ON sl.zone_id = z.id
        WHERE z.id = $1 GROUP BY z.id, z.max_capacity
      `, [zone_id]);

      const zoneData = zoneRes.rows[0];
      if (zoneData && parseInt(zoneData.current_count) >= zoneData.max_capacity) {
        await client.query('ROLLBACK');
        await logScan(qr_code, userId, null, zone_id, event_id, scan_type, 'zone_full', scannedBy, scannedByRole, null);
        return res.json({ result: 'zone_full', message: 'Zone is at full capacity' });
      }
    }

    // 3. Record scan
    await client.query(`
      INSERT INTO scan_logs (qr_code, user_id, zone_id, event_id, scan_type, scan_result, scanned_by, scanned_by_role)
      VALUES ($1,$2,$3,$4,$5,'success',$6,$7)
    `, [qr_code, userId, zone_id, event_id, scan_type, scannedBy, scannedByRole]);

    await client.query('COMMIT');

    // 4. Fetch user info
    const userRes = await pool.query(`
      SELECT u.name, u.college, u.food_opted, u.payment_status,
        (SELECT json_agg(e.name) FROM event_registrations er JOIN events e ON er.event_id=e.id WHERE er.user_id=u.id) as events
      FROM users u WHERE u.id=$1
    `, [userId]);

    // 5. Emit socket event
    if (io && zone_id) {
      const liveZone = await getLiveZoneData(zone_id);
      io.emit('zone_update', liveZone);
      io.emit('scan_activity', {
        qr_code, scan_type, result: 'success',
        user: userRes.rows[0]?.name,
        zone_id, scanned_at: new Date().toISOString(),
      });

      // Capacity alerts
      if (liveZone) {
        const pct = (liveZone.current_count / liveZone.max_capacity) * 100;
        if (pct >= 100) {
          await createAlert(zone_id, 'capacity_100', `Zone "${liveZone.name}" is at FULL capacity (${liveZone.current_count}/${liveZone.max_capacity})`);
          io.emit('zone_alert', { type: 'capacity_100', zone: liveZone });
        } else if (pct >= 80) {
          await createAlert(zone_id, 'capacity_80', `Zone "${liveZone.name}" is at 80%+ capacity (${liveZone.current_count}/${liveZone.max_capacity})`);
          io.emit('zone_alert', { type: 'capacity_80', zone: liveZone });
        }
      }
    }

    res.json({ result: 'success', message: 'Scan recorded', user: userRes.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

async function logScan(code, userId, volId, zoneId, eventId, type, result, scannedBy, scannedByRole, notes) {
  try {
    await pool.query(`
      INSERT INTO scan_logs (qr_code, user_id, volunteer_id, zone_id, event_id, scan_type, scan_result, scanned_by, scanned_by_role, notes)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
    `, [code, userId, volId, zoneId, eventId, type, result, scannedBy, scannedByRole, notes]);
  } catch (_) {}
}

async function getLiveZoneData(zoneId) {
  const res = await pool.query(`
    SELECT z.id, z.name, z.max_capacity,
      GREATEST(0, COALESCE(
        SUM(CASE WHEN sl.scan_type='entry' AND sl.scan_result='success' THEN 1 ELSE 0 END) -
        SUM(CASE WHEN sl.scan_type='exit'  AND sl.scan_result='success' THEN 1 ELSE 0 END)
      , 0)) as current_count
    FROM zones z LEFT JOIN scan_logs sl ON sl.zone_id=z.id
    WHERE z.id=$1 GROUP BY z.id, z.name, z.max_capacity
  `, [zoneId]);
  const z = res.rows[0];
  if (!z) return null;
  return { ...z, current_count: parseInt(z.current_count), percentage: Math.round((parseInt(z.current_count) / z.max_capacity) * 100) };
}

async function createAlert(zoneId, type, message) {
  try {
    await pool.query('INSERT INTO alerts (zone_id, alert_type, message) VALUES ($1,$2,$3)', [zoneId, type, message]);
  } catch (_) {}
}

module.exports = router;
module.exports.setIO = setIO;
