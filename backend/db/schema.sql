-- ============================================================
-- Real-Time Crowd Management System — Full Database Schema
-- Run: node backend/db/migrate.js
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. ADMINS
-- ============================================================
CREATE TABLE IF NOT EXISTS admins (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username      VARCHAR(100) UNIQUE NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name     VARCHAR(255),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. REGISTRATION MANAGERS
-- ============================================================
CREATE TABLE IF NOT EXISTS reg_managers (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username      VARCHAR(100) UNIQUE NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name     VARCHAR(255),
  created_by    UUID REFERENCES admins(id),
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 3. FOOD MANAGERS
-- ============================================================
CREATE TABLE IF NOT EXISTS food_managers (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username      VARCHAR(100) UNIQUE NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name     VARCHAR(255),
  created_by    UUID REFERENCES admins(id),
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. ZONES
-- ============================================================
CREATE TABLE IF NOT EXISTS zones (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(255) NOT NULL,
  max_capacity  INTEGER NOT NULL DEFAULT 500,
  description   TEXT,
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 5. EVENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS events (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(255) NOT NULL,
  description   TEXT,
  fee           NUMERIC(10,2) DEFAULT 0,
  max_capacity  INTEGER DEFAULT 500,
  zone_id       UUID REFERENCES zones(id),
  event_date    DATE,
  start_time    TIME,
  end_time      TIME,
  is_active     BOOLEAN DEFAULT TRUE,
  created_by    UUID REFERENCES admins(id),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 6. QR POOL
-- ============================================================
CREATE TABLE IF NOT EXISTS qr_pool (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code          VARCHAR(8) UNIQUE NOT NULL,
  status        VARCHAR(20) DEFAULT 'unassigned' CHECK (status IN ('unassigned', 'assigned', 'used')),
  assigned_to   UUID,           -- polymorphic: user/volunteer/manager id
  assigned_role VARCHAR(50),    -- 'user','volunteer','reg_manager','food_manager'
  assigned_at   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 7. USERS (PARTICIPANTS)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(255) NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  phone         VARCHAR(20),
  college       VARCHAR(255),
  password_hash TEXT NOT NULL,
  food_opted    BOOLEAN DEFAULT FALSE,
  food_charge   NUMERIC(10,2) DEFAULT 0,
  total_amount  NUMERIC(10,2) DEFAULT 0,
  payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending','verified','rejected')),
  qr_code_id    UUID REFERENCES qr_pool(id),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 8. USER QR MAPPING
-- ============================================================
CREATE TABLE IF NOT EXISTS user_qr (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
  qr_pool_id    UUID REFERENCES qr_pool(id),
  assigned_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 9. EVENT REGISTRATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS event_registrations (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
  event_id      UUID REFERENCES events(id) ON DELETE CASCADE,
  registered_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, event_id)
);

-- ============================================================
-- 10. PAYMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
  utr_number    VARCHAR(100),
  amount        NUMERIC(10,2),
  status        VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending','verified','rejected')),
  verified_by   UUID,           -- reg_manager id
  verified_at   TIMESTAMPTZ,
  notes         TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 11. VOLUNTEERS
-- ============================================================
CREATE TABLE IF NOT EXISTS volunteers (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(255) NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  phone         VARCHAR(20),
  college       VARCHAR(255),
  password_hash TEXT NOT NULL,
  domain        VARCHAR(50) CHECK (domain IN ('registration','food')),
  category      VARCHAR(100),
  status        VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  qr_code_id    UUID REFERENCES qr_pool(id),
  approved_by   UUID REFERENCES admins(id),
  approved_at   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 12. VOLUNTEER ASSIGNMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS volunteer_assignments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  volunteer_id    UUID REFERENCES volunteers(id) ON DELETE CASCADE,
  zone_id         UUID REFERENCES zones(id),
  stall_id        UUID,           -- food_stalls id (nullable)
  role_detail     VARCHAR(100),
  assigned_by     UUID REFERENCES admins(id),
  assigned_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 13. SCAN LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS scan_logs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  qr_code         VARCHAR(8) NOT NULL,
  user_id         UUID,
  volunteer_id    UUID,
  zone_id         UUID REFERENCES zones(id),
  event_id        UUID REFERENCES events(id),
  scan_type       VARCHAR(20) CHECK (scan_type IN ('entry','exit','event','food')),
  scan_result     VARCHAR(20) CHECK (scan_result IN ('success','already_inside','zone_full','invalid','already_redeemed')),
  scanned_by      UUID,           -- volunteer or manager id
  scanned_by_role VARCHAR(50),
  notes           TEXT,
  scanned_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 14. CROWD SNAPSHOTS
-- ============================================================
CREATE TABLE IF NOT EXISTS crowd_snapshots (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  zone_id         UUID REFERENCES zones(id),
  headcount       INTEGER DEFAULT 0,
  snapshot_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 15. ALERTS
-- ============================================================
CREATE TABLE IF NOT EXISTS alerts (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  zone_id         UUID REFERENCES zones(id),
  alert_type      VARCHAR(50),    -- 'capacity_80', 'capacity_100'
  message         TEXT,
  is_read         BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 16. FOOD STALLS
-- ============================================================
CREATE TABLE IF NOT EXISTS food_stalls (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            VARCHAR(255) NOT NULL,
  items           TEXT,
  capacity        INTEGER DEFAULT 200,
  manager_id      UUID REFERENCES food_managers(id),
  zone_id         UUID REFERENCES zones(id),
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 17. FOOD REDEMPTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS food_redemptions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID REFERENCES users(id),
  qr_code         VARCHAR(8) NOT NULL,
  stall_id        UUID REFERENCES food_stalls(id),
  redeemed_by     UUID,           -- volunteer or food_manager id
  redeemed_by_role VARCHAR(50),
  redeemed_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 18. FOOD QUEUE LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS food_queue_logs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  stall_id        UUID REFERENCES food_stalls(id),
  queue_count     INTEGER DEFAULT 0,
  served_count    INTEGER DEFAULT 0,
  logged_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_qr_pool_status ON qr_pool(status);
CREATE INDEX IF NOT EXISTS idx_qr_pool_code ON qr_pool(code);
CREATE INDEX IF NOT EXISTS idx_scan_logs_zone ON scan_logs(zone_id);
CREATE INDEX IF NOT EXISTS idx_scan_logs_user ON scan_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_scan_logs_type ON scan_logs(scan_type);
CREATE INDEX IF NOT EXISTS idx_scan_logs_time ON scan_logs(scanned_at);
CREATE INDEX IF NOT EXISTS idx_crowd_snapshots_zone ON crowd_snapshots(zone_id);
CREATE INDEX IF NOT EXISTS idx_event_registrations_user ON event_registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_event_registrations_event ON event_registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_food_redemptions_user ON food_redemptions(user_id);
