-- Migration number: 014 	 2025-12-04T01:57:00.000Z
-- Create ip_blocks table
CREATE TABLE IF NOT EXISTS ip_blocks (
    ip TEXT PRIMARY KEY,
    blocked_until INTEGER NOT NULL, -- Unix timestamp in milliseconds
    reason TEXT,
    created_at INTEGER DEFAULT (strftime('%s', 'now') * 1000)
);

-- Index for cleaning up expired blocks or querying active blocks
CREATE INDEX IF NOT EXISTS idx_ip_blocks_blocked_until ON ip_blocks(blocked_until);
