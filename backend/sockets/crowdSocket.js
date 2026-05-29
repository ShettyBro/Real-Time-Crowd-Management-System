const pool = require('../db/pool');

function initCrowdSocket(io) {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join rooms by role
    socket.on('join_admin', () => { socket.join('admin_room'); console.log(`Admin joined: ${socket.id}`); });
    socket.on('join_volunteer', (data) => { socket.join(`volunteer_${data.id}`); });

    // Request live crowd data
    socket.on('get_crowd_live', async () => {
      try {
        const result = await pool.query(`
          SELECT z.id, z.name, z.max_capacity,
            GREATEST(0, COALESCE(
              SUM(CASE WHEN sl.scan_type='entry' AND sl.scan_result='success' THEN 1 ELSE 0 END) -
              SUM(CASE WHEN sl.scan_type='exit'  AND sl.scan_result='success' THEN 1 ELSE 0 END)
            , 0)) AS current_count
          FROM zones z
          LEFT JOIN scan_logs sl ON sl.zone_id = z.id
          WHERE z.is_active = true
          GROUP BY z.id, z.name, z.max_capacity
          ORDER BY z.name
        `);
        const zones = result.rows.map(z => ({
          ...z,
          current_count: parseInt(z.current_count),
          percentage: z.max_capacity > 0 ? Math.round((parseInt(z.current_count) / z.max_capacity) * 100) : 0,
        }));
        socket.emit('crowd_live_data', zones);
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('get_recent_scans', async () => {
      try {
        const result = await pool.query(`
          SELECT sl.*, u.name as user_name, z.name as zone_name FROM scan_logs sl
          LEFT JOIN users u ON sl.user_id = u.id
          LEFT JOIN zones z ON sl.zone_id = z.id
          ORDER BY sl.scanned_at DESC LIMIT 20
        `);
        socket.emit('recent_scans', result.rows);
      } catch (err) {}
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  // Crowd snapshot every 5 minutes
  setInterval(async () => {
    try {
      const result = await pool.query(`
        SELECT z.id,
          GREATEST(0, COALESCE(
            SUM(CASE WHEN sl.scan_type='entry' AND sl.scan_result='success' THEN 1 ELSE 0 END) -
            SUM(CASE WHEN sl.scan_type='exit'  AND sl.scan_result='success' THEN 1 ELSE 0 END)
          , 0)) AS current_count
        FROM zones z LEFT JOIN scan_logs sl ON sl.zone_id=z.id
        WHERE z.is_active=true GROUP BY z.id
      `);
      for (const row of result.rows) {
        await pool.query(
          'INSERT INTO crowd_snapshots (zone_id, headcount) VALUES ($1, $2)',
          [row.id, parseInt(row.current_count)]
        );
      }
    } catch (err) {
      console.error('Snapshot error:', err.message);
    }
  }, 5 * 60 * 1000);
}

module.exports = initCrowdSocket;
