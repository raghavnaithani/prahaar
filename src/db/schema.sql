-- DATABASE SCHEMA FOR LAW ENFORCEMENT APP
-- SQLite with encryption support via sqlcipher

-- Officers Table
CREATE TABLE IF NOT EXISTS officers (
  id TEXT PRIMARY KEY,
  badgeNumber TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  rank TEXT NOT NULL,
  department TEXT NOT NULL,
  biometricTemplate BLOB,
  lastAuthenticated INTEGER,
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL
);

-- Suspects Table
CREATE TABLE IF NOT EXISTS suspects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  faceTemplate BLOB,
  threatLevel TEXT NOT NULL CHECK(threatLevel IN ('low', 'medium', 'high', 'critical')),
  isWanted BOOLEAN NOT NULL DEFAULT 0,
  lastSeenLat REAL,
  lastSeenLng REAL,
  lastSeenTime INTEGER,
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL
);

-- Suspect Locations History
CREATE TABLE IF NOT EXISTS suspect_locations (
  id TEXT PRIMARY KEY,
  suspectId TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  accuracy REAL,
  heading REAL,
  timestamp INTEGER NOT NULL,
  createdAt INTEGER NOT NULL,
  FOREIGN KEY(suspectId) REFERENCES suspects(id),
  INDEX idx_suspect_time (suspectId, timestamp)
);

-- Officer Locations (Live Tracking)
CREATE TABLE IF NOT EXISTS officer_locations (
  id TEXT PRIMARY KEY,
  officerId TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  accuracy REAL,
  heading REAL,
  timestamp INTEGER NOT NULL,
  synced BOOLEAN DEFAULT 0,
  createdAt INTEGER NOT NULL,
  FOREIGN KEY(officerId) REFERENCES officers(id),
  INDEX idx_officer_time (officerId, timestamp)
);

-- Incident Reports
CREATE TABLE IF NOT EXISTS incidents (
  id TEXT PRIMARY KEY,
  officerId TEXT NOT NULL,
  type TEXT NOT NULL,
  locationLat REAL NOT NULL,
  locationLng REAL NOT NULL,
  locationTime INTEGER NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('open', 'closed', 'archived')),
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL,
  synced BOOLEAN DEFAULT 0,
  FOREIGN KEY(officerId) REFERENCES officers(id),
  INDEX idx_status (status)
);

-- Incident Suspects
CREATE TABLE IF NOT EXISTS incident_suspects (
  id TEXT PRIMARY KEY,
  incidentId TEXT NOT NULL,
  suspectId TEXT NOT NULL,
  FOREIGN KEY(incidentId) REFERENCES incidents(id),
  FOREIGN KEY(suspectId) REFERENCES suspects(id),
  UNIQUE(incidentId, suspectId)
);

-- Evidence
CREATE TABLE IF NOT EXISTS evidence (
  id TEXT PRIMARY KEY,
  incidentId TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('photo', 'video', 'audio', 'document')),
  uri TEXT NOT NULL,
  metadata TEXT,
  encryptionKey TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  synced BOOLEAN DEFAULT 0,
  createdAt INTEGER NOT NULL,
  FOREIGN KEY(incidentId) REFERENCES incidents(id),
  INDEX idx_incident_evidence (incidentId)
);

-- Alerts
CREATE TABLE IF NOT EXISTS alerts (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK(type IN ('suspect_detected', 'location_breach', 'watchlist_match', 'officer_duress')),
  severity TEXT NOT NULL CHECK(severity IN ('info', 'warning', 'critical')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  locationLat REAL,
  locationLng REAL,
  suspectId TEXT,
  createdAt INTEGER NOT NULL,
  acknowledged BOOLEAN DEFAULT 0,
  acknowledgedAt INTEGER,
  INDEX idx_acknowledged (acknowledged),
  INDEX idx_severity (severity)
);

-- Messages
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  fromOfficerId TEXT NOT NULL,
  toOfficerId TEXT NOT NULL,
  text TEXT NOT NULL,
  encrypted BOOLEAN NOT NULL DEFAULT 1,
  encryptionKey TEXT,
  expiresAt INTEGER,
  read BOOLEAN DEFAULT 0,
  createdAt INTEGER NOT NULL,
  FOREIGN KEY(fromOfficerId) REFERENCES officers(id),
  FOREIGN KEY(toOfficerId) REFERENCES officers(id),
  INDEX idx_recipient (toOfficerId, read)
);

-- Sync Queue
CREATE TABLE IF NOT EXISTS sync_queue (
  id TEXT PRIMARY KEY,
  deviceId TEXT NOT NULL,
  type TEXT NOT NULL,
  operation TEXT NOT NULL CHECK(operation IN ('create', 'update', 'delete')),
  data TEXT NOT NULL,
  priority TEXT NOT NULL CHECK(priority IN ('low', 'normal', 'high')),
  status TEXT NOT NULL CHECK(status IN ('pending', 'syncing', 'synced', 'failed')),
  retries INTEGER DEFAULT 0,
  lastError TEXT,
  createdAt INTEGER NOT NULL,
  processedAt INTEGER,
  INDEX idx_status_priority (status, priority)
);

-- Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  officerId TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT,
  ipAddress TEXT,
  timestamp INTEGER NOT NULL,
  immutable BOOLEAN DEFAULT 1,
  FOREIGN KEY(officerId) REFERENCES officers(id),
  INDEX idx_officer_time (officerId, timestamp)
);

-- Feature Flags
CREATE TABLE IF NOT EXISTS feature_flags (
  id TEXT PRIMARY KEY,
  rank TEXT NOT NULL UNIQUE,
  flags TEXT NOT NULL,
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL
);

-- Device Trust
CREATE TABLE IF NOT EXISTS device_trust (
  id TEXT PRIMARY KEY,
  deviceId TEXT NOT NULL UNIQUE,
  officerId TEXT,
  isTrusted BOOLEAN DEFAULT 0,
  riskLevel TEXT,
  lastVerified INTEGER,
  rootDetected BOOLEAN DEFAULT 0,
  jailbroken BOOLEAN DEFAULT 0,
  createdAt INTEGER NOT NULL,
  updatedAt INTEGER NOT NULL
);

-- Session Management
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  officerId TEXT NOT NULL,
  deviceId TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  expiresAt INTEGER NOT NULL,
  createdAt INTEGER NOT NULL,
  FOREIGN KEY(officerId) REFERENCES officers(id),
  INDEX idx_token (token)
);

-- Create Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_suspects_wanted ON suspects(isWanted);
CREATE INDEX IF NOT EXISTS idx_incidents_officer ON incidents(officerId);
CREATE INDEX IF NOT EXISTS idx_evidence_synced ON evidence(synced);
CREATE INDEX IF NOT EXISTS idx_queue_pending ON sync_queue(status) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_alerts_recent ON alerts(createdAt DESC);
CREATE INDEX IF NOT EXISTS idx_audit_immutable ON audit_logs(immutable);
