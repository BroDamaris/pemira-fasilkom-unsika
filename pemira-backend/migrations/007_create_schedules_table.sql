-- Migration: Create schedules table
-- Description: Table untuk mengelola jadwal-jadwal kegiatan pemira (sosialisasi, debat, registrasi, voting, dll)
-- Created: 2025-10-12

CREATE TABLE IF NOT EXISTS schedules (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    type TEXT NOT NULL UNIQUE, -- unique identifier untuk jenis schedule (e.g., 'sosialisasi', 'debat', 'voting')
    start_time INTEGER NOT NULL, -- Unix timestamp
    end_time INTEGER NOT NULL, -- Unix timestamp
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'active', 'finished')),
    notes TEXT, -- Catatan tambahan (opsional)
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Index untuk performance
CREATE INDEX IF NOT EXISTS idx_schedules_type ON schedules(type);
CREATE INDEX IF NOT EXISTS idx_schedules_status ON schedules(status);
CREATE INDEX IF NOT EXISTS idx_schedules_start_time ON schedules(start_time);
CREATE INDEX IF NOT EXISTS idx_schedules_end_time ON schedules(end_time);

-- Constraint untuk memastikan end_time > start_time
-- Note: SQLite tidak mendukung CHECK constraint dengan multiple columns secara langsung
-- Validasi ini dilakukan di application level (controller)
