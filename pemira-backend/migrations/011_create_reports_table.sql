-- Migration: Create reports table for violation reports
-- Description: Table untuk laporan pelanggaran pemira
-- Created: 2025-10-22

CREATE TABLE IF NOT EXISTS reports (
	id TEXT PRIMARY KEY,
	mahasiswa_id TEXT NOT NULL,
	whatsapp_number TEXT NOT NULL,
	incident_datetime INTEGER NOT NULL,
	incident_location TEXT NOT NULL,
	violator_name TEXT,
	witnesses TEXT,
	chronology TEXT NOT NULL,
	evidence_urls TEXT NOT NULL,
	declaration_confirmed INTEGER NOT NULL DEFAULT 0,
	status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'in_review', 'resolved', 'rejected')),
	admin_notes TEXT,
	created_at INTEGER NOT NULL DEFAULT (unixepoch()),
	updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
	FOREIGN KEY (mahasiswa_id) REFERENCES mahasiswa(id) ON DELETE RESTRICT
);

-- Create indexes for better query performance
CREATE INDEX idx_reports_mahasiswa_id ON reports(mahasiswa_id);
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_incident_datetime ON reports(incident_datetime);
CREATE INDEX idx_reports_created_at ON reports(created_at);
