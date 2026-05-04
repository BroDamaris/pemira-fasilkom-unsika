-- Audit Trail Migration Script
-- Date: 2025-01-15
-- Description: Create audit_logs table and indexes for monitoring system

-- Create audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    actor_type TEXT NOT NULL CHECK(actor_type IN ('admin', 'mahasiswa')),
    actor_id TEXT NOT NULL,
    actor_npm TEXT NOT NULL,
    actor_name TEXT NOT NULL,
    actor_role TEXT, -- superadmin, kpum, panwas (NULL for mahasiswa)
    action TEXT NOT NULL,
    resource_type TEXT,
    resource_id TEXT,
    description TEXT NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    metadata TEXT, -- JSON string
    status TEXT NOT NULL DEFAULT 'success' CHECK(status IN ('success', 'failed')),
    error_message TEXT,
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Create indexes for performance optimization
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_type ON audit_logs(actor_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_npm ON audit_logs(actor_npm);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_role ON audit_logs(actor_role);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource_type ON audit_logs(resource_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_status ON audit_logs(status);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_npm_created ON audit_logs(actor_npm, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action_created ON audit_logs(action, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_status_created ON audit_logs(status, created_at DESC);

-- Verify table creation
SELECT 
    name,
    type,
    sql
FROM sqlite_master 
WHERE type IN ('table', 'index') 
  AND name LIKE '%audit_logs%'
ORDER BY type, name;

-- Check table structure
PRAGMA table_info(audit_logs);

-- Success message
SELECT 'Audit logs table and indexes created successfully!' as message;
