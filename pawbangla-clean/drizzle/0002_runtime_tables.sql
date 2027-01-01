-- Forward-only baseline for tables formerly created by request handlers.
-- Existing tables are retained; preflight must reject incompatible shapes and duplicate likes.
CREATE TABLE IF NOT EXISTS post_likes (
  target_type TEXT NOT NULL CHECK (target_type IN ('adoption', 'community')),
  target_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (target_type, target_id, user_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS post_likes_unique_idx ON post_likes(target_type, target_id, user_id);
CREATE INDEX IF NOT EXISTS post_likes_target_idx ON post_likes(target_type, target_id, created_at);

CREATE TABLE IF NOT EXISTS pawbangla_accounts (
  user_id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL,
  division TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS pawbangla_accounts_created_idx ON pawbangla_accounts(created_at);

CREATE TABLE IF NOT EXISTS cat_alerts (
  id TEXT PRIMARY KEY NOT NULL,
  owner_id TEXT NOT NULL,
  report_type TEXT NOT NULL CHECK (report_type IN ('lost', 'found', 'injured')),
  species TEXT NOT NULL DEFAULT 'Cat',
  cat_description TEXT NOT NULL,
  event_time TEXT NOT NULL,
  location TEXT NOT NULL,
  landmark TEXT NOT NULL DEFAULT '',
  latitude REAL,
  longitude REAL,
  details TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  photo_key TEXT,
  photo_type TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL,
  approved_at INTEGER,
  reviewed_by TEXT,
  resolved_at INTEGER
);
CREATE INDEX IF NOT EXISTS cat_alerts_status_created_idx ON cat_alerts(status, created_at);

CREATE TABLE IF NOT EXISTS cat_alert_subscribers (
  owner_id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL,
  subscribed_at INTEGER NOT NULL,
  unsubscribe_token TEXT
);
CREATE TABLE IF NOT EXISTS cat_alert_email_queue (
  alert_id TEXT NOT NULL,
  recipient TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  sent_at INTEGER,
  last_error TEXT,
  PRIMARY KEY (alert_id, recipient)
);

CREATE TABLE IF NOT EXISTS user_reports (
  id TEXT PRIMARY KEY NOT NULL,
  reporter_id TEXT NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('adoption', 'community', 'cat-sos', 'directory')),
  target_id TEXT NOT NULL,
  target_label TEXT NOT NULL,
  reason TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'escalated', 'resolved', 'dismissed')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  reviewer_id TEXT,
  resolution_note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS user_reports_status_created_idx ON user_reports(status, created_at);
CREATE INDEX IF NOT EXISTS user_reports_target_idx ON user_reports(target_type, target_id, status);
CREATE INDEX IF NOT EXISTS user_reports_reporter_created_idx ON user_reports(reporter_id, created_at);

CREATE TABLE IF NOT EXISTS directory_listing_overrides (
  listing_id TEXT PRIMARY KEY NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  phone_display TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL,
  division TEXT NOT NULL,
  coverage TEXT NOT NULL,
  service_type TEXT NOT NULL,
  source_url TEXT NOT NULL,
  source_label TEXT NOT NULL,
  maps_url TEXT NOT NULL,
  last_checked_date TEXT NOT NULL,
  verification_status TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL,
  updated_by TEXT NOT NULL,
  change_note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS directory_listing_overrides_active_idx ON directory_listing_overrides(active);

CREATE TABLE IF NOT EXISTS identity_checks (
  user_id TEXT PRIMARY KEY NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  requested_at INTEGER NOT NULL,
  reviewed_at INTEGER,
  reviewer_id TEXT,
  review_note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS identity_checks_status_requested_idx ON identity_checks(status, requested_at);

CREATE TABLE IF NOT EXISTS reviewer_notification_queue (
  id TEXT PRIMARY KEY NOT NULL,
  event_type TEXT NOT NULL,
  item_id TEXT NOT NULL,
  recipient TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  sent_at INTEGER,
  last_error TEXT,
  UNIQUE(event_type, item_id, recipient)
);
CREATE INDEX IF NOT EXISTS reviewer_notification_queue_status_idx ON reviewer_notification_queue(status, created_at);
