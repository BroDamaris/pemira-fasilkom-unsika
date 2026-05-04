-- ==========================================
-- Migration: Create Votes Tables (BEM & BLM)
-- ==========================================
-- Created: 2025-10-20
-- Description: Create votes_bem and votes_blm tables for voting system

-- Create votes_bem table
CREATE TABLE IF NOT EXISTS votes_bem (
    id TEXT PRIMARY KEY,
    candidate_bem_id TEXT NOT NULL,
    mahasiswa_id TEXT NOT NULL UNIQUE, -- Constraint keunikan pemilih
    e_receipt TEXT NOT NULL UNIQUE, -- Constraint keunikan resi
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'revoked')),
    voted_at INTEGER NOT NULL DEFAULT (unixepoch()),
    FOREIGN KEY (candidate_bem_id) REFERENCES candidates_bem(id) ON DELETE RESTRICT,
    FOREIGN KEY (mahasiswa_id) REFERENCES mahasiswa(id) ON DELETE RESTRICT
);

-- Create votes_blm table
CREATE TABLE IF NOT EXISTS votes_blm (
    id TEXT PRIMARY KEY,
    candidate_blm_id TEXT NOT NULL,
    mahasiswa_id TEXT NOT NULL UNIQUE, -- Constraint keunikan pemilih
    e_receipt TEXT NOT NULL UNIQUE, -- Constraint keunikan resi
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'revoked')),
    voted_at INTEGER NOT NULL DEFAULT (unixepoch()),
    FOREIGN KEY (candidate_blm_id) REFERENCES candidates_blm(id) ON DELETE RESTRICT,
    FOREIGN KEY (mahasiswa_id) REFERENCES mahasiswa(id) ON DELETE RESTRICT
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_votes_bem_mahasiswa_id ON votes_bem(mahasiswa_id);
CREATE INDEX IF NOT EXISTS idx_votes_bem_candidate_id ON votes_bem(candidate_bem_id);
CREATE INDEX IF NOT EXISTS idx_votes_bem_status ON votes_bem(status);
CREATE INDEX IF NOT EXISTS idx_votes_bem_e_receipt ON votes_bem(e_receipt);

CREATE INDEX IF NOT EXISTS idx_votes_blm_mahasiswa_id ON votes_blm(mahasiswa_id);
CREATE INDEX IF NOT EXISTS idx_votes_blm_candidate_id ON votes_blm(candidate_blm_id);
CREATE INDEX IF NOT EXISTS idx_votes_blm_status ON votes_blm(status);
CREATE INDEX IF NOT EXISTS idx_votes_blm_e_receipt ON votes_blm(e_receipt);
