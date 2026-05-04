-- Migration: Create mahasiswa table
-- Date: 2025-10-07
-- Description: Tabel untuk menyimpan data mahasiswa (DPS - Daftar Pemilih Sementara)

-- Create mahasiswa table
CREATE TABLE IF NOT EXISTS mahasiswa (
    id TEXT PRIMARY KEY NOT NULL,
    npm TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    prodi TEXT NOT NULL,
    angkatan TEXT NOT NULL,
    password TEXT,
    status TEXT NOT NULL CHECK(status IN ('dps', 'rejected', 'dpt', 'voted')) DEFAULT 'dps',
    proof_document_url TEXT,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_mahasiswa_npm ON mahasiswa(npm);
CREATE INDEX IF NOT EXISTS idx_mahasiswa_email ON mahasiswa(email);
CREATE INDEX IF NOT EXISTS idx_mahasiswa_status ON mahasiswa(status);
CREATE INDEX IF NOT EXISTS idx_mahasiswa_prodi ON mahasiswa(prodi);
CREATE INDEX IF NOT EXISTS idx_mahasiswa_angkatan ON mahasiswa(angkatan);
CREATE INDEX IF NOT EXISTS idx_mahasiswa_full_name ON mahasiswa(full_name);

-- Comments (SQLite doesn't support COMMENT but we document here):
-- id: UUID v4 - Primary key
-- npm: 13 digit NPM (unique across users and mahasiswa tables)
-- full_name: Nama lengkap mahasiswa
-- email: Email auto-generated dari NPM format: {npm}@student.unsika.ac.id
-- prodi: Program studi (Informatika/Sistem Informasi) - auto-generated dari NPM
-- angkatan: Tahun angkatan (2019-2025) - auto-generated dari NPM
-- password: Password mahasiswa (NULL saat pertama kali ditambahkan, di-set saat login pertama)
-- status: Status mahasiswa
--   - 'dps': Daftar Pemilih Sementara (default)
--   - 'rejected': Ditolak verifikasi
--   - 'dpt': Daftar Pemilih Tetap (sudah terverifikasi)
--   - 'voted': Sudah melakukan voting
-- proof_document_url: URL dokumen bukti (untuk verifikasi DPS -> DPT)
-- created_at: Unix timestamp saat record dibuat
-- updated_at: Unix timestamp saat record terakhir diupdate

-- Validation Rules (enforced in application layer):
-- 1. NPM must be 13 characters
-- 2. NPM format: [AA][BBBBBBBB][CCC]
--    - AA: Angkatan (19, 20, 21, 22, 23, 24, 25)
--    - BBBBBBBB: Kode Prodi (10631170=Informatika, 10631250=Sistem Informasi)
--    - CCC: Nomor urut
-- 3. NPM must be unique across 'users' and 'mahasiswa' tables (cross-table validation)
-- 4. Email must be unique across 'users' and 'mahasiswa' tables (cross-table validation)
-- 5. Email format: {npm}@student.unsika.ac.id
-- 6. full_name minimum 3 characters
