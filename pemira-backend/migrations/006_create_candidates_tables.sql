-- Migration: Create Candidates BEM and BLM Tables
-- Description: Tables for storing BEM and BLM candidates information

-- Table: candidates_bem
CREATE TABLE IF NOT EXISTS candidates_bem (
    id TEXT PRIMARY KEY,
    nomor_urut INTEGER NOT NULL UNIQUE,
    full_name1 TEXT NOT NULL, -- Calon Ketua
    full_name2 TEXT, -- Calon Wakil Ketua
    npm1 TEXT NOT NULL UNIQUE,
    npm2 TEXT UNIQUE,
    prodi1 TEXT NOT NULL CHECK(prodi1 IN ('Informatika', 'Sistem Informasi')),
    prodi2 TEXT CHECK(prodi2 IN ('Informatika', 'Sistem Informasi')),
    angkatan1 TEXT NOT NULL,
    angkatan2 TEXT,
    photo_url TEXT,
    visi TEXT,
    misi TEXT,
    program_unggulan TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Table: candidates_blm
CREATE TABLE IF NOT EXISTS candidates_blm (
    id TEXT PRIMARY KEY,
    nomor_urut INTEGER NOT NULL,
    full_name TEXT NOT NULL,
    npm TEXT NOT NULL UNIQUE,
    prodi TEXT NOT NULL CHECK(prodi IN ('Informatika', 'Sistem Informasi')),
    angkatan TEXT NOT NULL,
    photo_url TEXT,
    visi TEXT,
    misi TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_candidates_bem_nomor_urut ON candidates_bem(nomor_urut);
CREATE INDEX IF NOT EXISTS idx_candidates_bem_npm1 ON candidates_bem(npm1);
CREATE INDEX IF NOT EXISTS idx_candidates_bem_npm2 ON candidates_bem(npm2);
CREATE INDEX IF NOT EXISTS idx_candidates_bem_is_active ON candidates_bem(is_active);

CREATE INDEX IF NOT EXISTS idx_candidates_blm_nomor_urut ON candidates_blm(nomor_urut);
CREATE INDEX IF NOT EXISTS idx_candidates_blm_npm ON candidates_blm(npm);
CREATE INDEX IF NOT EXISTS idx_candidates_blm_prodi ON candidates_blm(prodi);
CREATE INDEX IF NOT EXISTS idx_candidates_blm_is_active ON candidates_blm(is_active);

-- Composite index for BLM to allow duplicate nomor_urut per prodi
CREATE INDEX IF NOT EXISTS idx_candidates_blm_nomor_prodi ON candidates_blm(nomor_urut, prodi);
