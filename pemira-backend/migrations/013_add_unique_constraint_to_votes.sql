-- Migration: Add unique constraints to vote tables to prevent double voting (VULN-02)
-- Date: 2025-11-29

-- Create unique index on votes_bem.mahasiswa_id
CREATE UNIQUE INDEX IF NOT EXISTS idx_votes_bem_mahasiswa_id ON votes_bem(mahasiswa_id);

-- Create unique index on votes_blm.mahasiswa_id
CREATE UNIQUE INDEX IF NOT EXISTS idx_votes_blm_mahasiswa_id ON votes_blm(mahasiswa_id);
