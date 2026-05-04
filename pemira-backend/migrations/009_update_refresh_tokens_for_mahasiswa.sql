-- Migration: Update refresh_tokens table to support mahasiswa
-- Date: 2025-10-13
-- Description: Add mahasiswa_id column and make user_id nullable

-- Step 1: Create new table with updated schema
CREATE TABLE refresh_tokens_new (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    mahasiswa_id TEXT REFERENCES mahasiswa(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Step 2: Copy existing data
INSERT INTO refresh_tokens_new (id, user_id, mahasiswa_id, token, expires_at, created_at)
SELECT id, user_id, NULL, token, expires_at, created_at
FROM refresh_tokens;

-- Step 3: Drop old table
DROP TABLE refresh_tokens;

-- Step 4: Rename new table
ALTER TABLE refresh_tokens_new RENAME TO refresh_tokens;

-- Step 5: Add constraint check (either user_id or mahasiswa_id must be set, not both)
-- Note: SQLite doesn't support CHECK constraints in ALTER TABLE, so we recreate the table with constraint

CREATE TABLE refresh_tokens_final (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    mahasiswa_id TEXT REFERENCES mahasiswa(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    CHECK (
        (user_id IS NOT NULL AND mahasiswa_id IS NULL) OR
        (user_id IS NULL AND mahasiswa_id IS NOT NULL)
    )
);

INSERT INTO refresh_tokens_final (id, user_id, mahasiswa_id, token, expires_at, created_at)
SELECT id, user_id, mahasiswa_id, token, expires_at, created_at
FROM refresh_tokens;

DROP TABLE refresh_tokens;
ALTER TABLE refresh_tokens_final RENAME TO refresh_tokens;
