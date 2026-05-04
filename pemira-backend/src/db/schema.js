import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const users = sqliteTable('users', {
	id: text('id').primaryKey(),
	npm: text('npm', { length: 13 }).notNull().unique(),
	full_name: text('full_name').notNull(),
	email: text('email').notNull().unique(),
	prodi: text('prodi').notNull(),
	angkatan: text('angkatan', { length: 4 }).notNull(),
	password: text('password').notNull(),
	role: text('role', { enum: ['superadmin', 'kpum', 'panwas'] }).notNull(),
	created_at: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updated_at: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
});

export const mahasiswa = sqliteTable('mahasiswa', {
	id: text('id').primaryKey(),
	npm: text('npm', { length: 13 }).notNull().unique(),
	full_name: text('full_name').notNull(),
	email: text('email').notNull().unique(),
	prodi: text('prodi').notNull(),
	angkatan: text('angkatan', { length: 4 }).notNull(),
	password: text('password'),
	// status: text('status', { enum: ['dps', 'rejected', 'dpt', 'voted'] }).notNull(),
	status: text('status', { enum: ['dps', 'tidak_mendaftar', 'dpt', 'tidak_memilih', 'voted', 'suara_tidak_sah'] }).notNull(),
	proof_document_url: text('proof_document_url'),
	bukti_foto: text('bukti_foto'),
	created_at: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updated_at: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
});

export const refreshTokens = sqliteTable('refresh_tokens', {
	id: text('id').primaryKey(),
	user_id: text('user_id').references(() => users.id, { onDelete: 'cascade' }),
	mahasiswa_id: text('mahasiswa_id').references(() => mahasiswa.id, { onDelete: 'cascade' }),
	token: text('token').notNull().unique(),
	expires_at: integer('expires_at', { mode: 'timestamp' }).notNull(),
	created_at: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
});

export const candidates_bem = sqliteTable('candidates_bem', {
	id: text('id').primaryKey(),
	nomorUrut: integer('nomor_urut').notNull(),
	full_name1: text('full_name1').notNull(), // Calon Ketua
	full_name2: text('full_name2'), // Calon Wakil Ketua
	npm1: text('npm1', { length: 13 }).notNull().unique(),
	npm2: text('npm2', { length: 13 }).unique(),
	prodi1: text('prodi1', { enum: ['Informatika', 'Sistem Informasi'] }).notNull(),
	prodi2: text('prodi2', { enum: ['Informatika', 'Sistem Informasi'] }),
	angkatan1: text('angkatan1').notNull(),
	angkatan2: text('angkatan2'),
	photoUrl: text('photo_url'),
	visi: text('visi'),
	misi: text('misi'),
	programUnggulan: text('program_unggulan'),
	isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
});

export const candidates_blm = sqliteTable('candidates_blm', {
	id: text('id').primaryKey(),
	nomorUrut: integer('nomor_urut').notNull(),
	full_name: text('full_name').notNull(), // Calon anggota Legislatif
	npm: text('npm', { length: 13 }).notNull().unique(),
	prodi: text('prodi', { enum: ['Informatika', 'Sistem Informasi'] }).notNull(),
	angkatan: text('angkatan').notNull(),
	photoUrl: text('photo_url'),
	visi: text('visi'),
	misi: text('misi'),
	isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
});

export const schedules = sqliteTable('schedules', {
	id: text('id').primaryKey(),
	title: text('title').notNull(),
	type: text('type').notNull().unique(),
	startTime: integer('start_time', { mode: 'timestamp' }).notNull(),
	endTime: integer('end_time', { mode: 'timestamp' }).notNull(),
	status: text('status', { enum: ['pending', 'active', 'finished'] })
		.notNull()
		.default('pending'),
	notes: text('notes'),
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
});

export const votes_bem = sqliteTable('votes_bem', {
	id: text('id').primaryKey(),
	candidateBemId: text('candidate_bem_id')
	.notNull()
	.references(() => candidates_bem.id, { onDelete: 'restrict' }),
	mahasiswaId: text('mahasiswa_id')
		.notNull()
		.references(() => mahasiswa.id, { onDelete: 'restrict' }),
	eReceipt: text('e_receipt').notNull().unique(), // Hash/encrypted string
	status: text('status', { enum: ['pending', 'confirmed', 'revoked'] })
		.notNull()
		.default('pending'),
	voted_at: integer('voted_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
});

export const votes_blm = sqliteTable('votes_blm', {
	id: text('id').primaryKey(),
	candidateBlmId: text('candidate_blm_id')
		.notNull()
		.references(() => candidates_blm.id, { onDelete: 'restrict' }),
	mahasiswaId: text('mahasiswa_id')
		.notNull()
		.references(() => mahasiswa.id, { onDelete: 'restrict' }),
	eReceipt: text('e_receipt').notNull().unique(), // Hash/encrypted string
	status: text('status', { enum: ['pending', 'confirmed', 'revoked'] })
		.notNull()
		.default('pending'),
	voted_at: integer('voted_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
});

// export const otpHistory = sqliteTable('otp_history', {
// 	id: text('id').primaryKey(),
// 	email: text('email').notNull(),
// 	mahasiswaId: integer('mahasiswa_id').notNull().references(() => mahasiswa.id),
// 	otpCode: text('otp_code').notNull(),
// 	isUsed: integer('is_used', { mode: 'boolean' }).notNull().default(false),
// 	expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
// 	createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
// });

export const otpVerifications = sqliteTable('otp_verifications', {
	id: text('id').primaryKey(),
	email: text('email').notNull(),
	otp_code: text('otp_code').notNull(),
	expires_at: integer('expires_at', { mode: 'timestamp' }).notNull(),
	is_verified: integer('is_verified', { mode: 'boolean' }).notNull().default(false),
	attempts: integer('attempts').notNull().default(0),
	created_at: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updated_at: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
});

export const reports = sqliteTable('reports', {
	id: text('id').primaryKey(),
	mahasiswa_id: text('mahasiswa_id')
		.notNull()
		.references(() => mahasiswa.id, { onDelete: 'restrict' }),
	whatsapp_number: text('whatsapp_number').notNull(), // No WA Pelapor
	incident_datetime: integer('incident_datetime', { mode: 'timestamp' }).notNull(), // Tanggal dan waktu kejadian
	incident_location: text('incident_location').notNull(), // Tempat kejadian
	violator_name: text('violator_name'), // Nama pelanggar (nullable)
	witnesses: text('witnesses'), // Saksi (nullable, stored as JSON array)
	chronology: text('chronology').notNull(), // Kronologi kejadian
	evidence_urls: text('evidence_urls').notNull(), // Bukti (stored as JSON array, minimal 1)
	declaration_confirmed: integer('declaration_confirmed', { mode: 'boolean' }).notNull(), // Pernyataan persetujuan
	status: text('status', { enum: ['pending', 'in_review', 'resolved', 'rejected'] })
		.notNull()
		.default('pending'),
	admin_notes: text('admin_notes'), // Catatan dari admin/panwas
	created_at: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updated_at: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
});

// Audit Logs Table - untuk tracking aktivitas panwas dan mahasiswa
export const auditLogs = sqliteTable('audit_logs', {
	id: text('id').primaryKey(),
	actor_type: text('actor_type', { enum: ['admin', 'mahasiswa'] }).notNull(), // Tipe actor
	actor_id: text('actor_id').notNull(), // ID dari users atau mahasiswa
	actor_npm: text('actor_npm').notNull(), // NPM untuk identifikasi
	actor_name: text('actor_name').notNull(), // Nama lengkap
	actor_role: text('actor_role'), // Role (untuk admin: superadmin, kpum, panwas)
	action: text('action').notNull(), // Aksi yang dilakukan (login, logout, create, update, delete, etc)
	resource_type: text('resource_type'), // Tipe resource (users, mahasiswa, candidates, votes, reports, etc)
	resource_id: text('resource_id'), // ID resource yang diakses
	description: text('description').notNull(), // Deskripsi detail aktivitas
	ip_address: text('ip_address'), // IP address
	user_agent: text('user_agent'), // Browser/device info
	metadata: text('metadata'), // JSON string untuk data tambahan
	status: text('status', { enum: ['success', 'failed'] }).notNull().default('success'),
	error_message: text('error_message'), // Pesan error jika gagal
	created_at: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
});
