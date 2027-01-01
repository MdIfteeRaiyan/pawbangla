CREATE TABLE IF NOT EXISTS moderation_events (
  id TEXT PRIMARY KEY NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('adoption', 'community', 'cat-sos')),
  target_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  from_status TEXT NOT NULL,
  to_status TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS moderation_events_target_idx ON moderation_events(target_type, target_id, created_at);

CREATE TABLE IF NOT EXISTS account_deletions (
  user_id TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('processing', 'completed')),
  requested_at INTEGER NOT NULL,
  completed_at INTEGER
);
