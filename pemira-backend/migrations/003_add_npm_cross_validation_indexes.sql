-- Migration: Add cross-table NPM uniqueness validation
-- Date: 2025-10-07
-- Description: Memastikan NPM unik di seluruh sistem (users dan mahasiswa)
--              dan menambahkan index untuk performa query

-- Add index untuk NPM di tabel users (jika belum ada)
CREATE INDEX IF NOT EXISTS idx_users_npm ON users(npm);

-- Add index untuk email di tabel users (jika belum ada)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Add index untuk NPM di tabel mahasiswa (jika belum ada)
CREATE INDEX IF NOT EXISTS idx_mahasiswa_npm ON mahasiswa(npm);

-- Add index untuk email di tabel mahasiswa (jika belum ada)
CREATE INDEX IF NOT EXISTS idx_mahasiswa_email ON mahasiswa(email);

-- Add index untuk status di tabel mahasiswa untuk filtering
CREATE INDEX IF NOT EXISTS idx_mahasiswa_status ON mahasiswa(status);

-- Add index untuk prodi di tabel mahasiswa untuk filtering
CREATE INDEX IF NOT EXISTS idx_mahasiswa_prodi ON mahasiswa(prodi);

-- Add index untuk angkatan di tabel mahasiswa untuk filtering
CREATE INDEX IF NOT EXISTS idx_mahasiswa_angkatan ON mahasiswa(angkatan);

-- Add index untuk full_name di tabel mahasiswa untuk searching
CREATE INDEX IF NOT EXISTS idx_mahasiswa_full_name ON mahasiswa(full_name);

-- Note: SQLite tidak mendukung UNIQUE constraint across tables
-- Validasi cross-table harus dilakukan di application level (controller)
-- Index di atas akan membantu performa query saat checking duplicates

-- Validasi yang dilakukan di application level:
-- 1. NPM di tabel users harus unik (sudah ada UNIQUE constraint di schema)
-- 2. NPM di tabel mahasiswa harus unik (sudah ada UNIQUE constraint di schema)
-- 3. NPM tidak boleh sama antara tabel users dan mahasiswa (di-check di controller)
-- 4. Email tidak boleh sama antara tabel users dan mahasiswa (di-check di controller)
