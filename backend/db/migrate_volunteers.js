const pool = require('./pool');

async function migrate() {
  try {
    await pool.query(`
      ALTER TABLE volunteers
        ADD COLUMN IF NOT EXISTS scan_type VARCHAR(20) DEFAULT NULL,
        ADD COLUMN IF NOT EXISTS assigned_zone_id UUID DEFAULT NULL,
        ADD COLUMN IF NOT EXISTS assigned_zone_name VARCHAR(255) DEFAULT NULL
    `);
    console.log('Migration OK: scan_type, assigned_zone_id, assigned_zone_name added to volunteers');
    process.exit(0);
  } catch (e) {
    console.error('Migration failed:', e.message);
    process.exit(1);
  }
}

migrate();
