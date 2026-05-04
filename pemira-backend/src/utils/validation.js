import { z } from 'zod';
import { parseNPM } from './npm.js';

/**
 * Validasi password dengan aturan ketat
 */
export const passwordSchema = z
	.string()
	.min(8, 'Password minimal 8 karakter')
	.regex(/[A-Z]/, 'Password harus mengandung minimal 1 huruf kapital')
	.regex(/[0-9]/, 'Password harus mengandung minimal 1 angka')
	.regex(/[!@#$%^&*]/, 'Password harus mengandung minimal 1 simbol (!@#$%^&*)');

/**
 * Custom NPM validator untuk Zod
 */
export const npmSchema = z
	.string()
	.length(13, 'NPM harus 13 karakter')
	.regex(/^\d+$/, 'NPM hanya boleh berisi angka, tidak boleh ada huruf atau karakter lain')
	.refine(
		(npm) => {
			const result = parseNPM(npm);
			return result.isValid;
		},
		(npm) => {
			const result = parseNPM(npm);
			return { message: result.errors.join('. ') };
		}
	);

/**
 * Schema validasi untuk registrasi/create user
 */
export const createUserSchema = z.object({
	npm: npmSchema,
	full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter').trim(),
	password: passwordSchema,
	role: z.enum(['superadmin', 'kpum', 'panwas'], {
		errorMap: () => ({ message: 'Role harus salah satu dari: kpum, panwas' }),
	}),
});

/**
 * Schema validasi untuk update user
 */
export const updateUserSchema = z.object({
	npm: npmSchema.optional(), // Hanya superadmin yang bisa update NPM
	full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter').trim().optional(),
	password: passwordSchema.optional(),
	role: z.enum(['superadmin', 'kpum', 'panwas']).optional(),
});

/**
 * Schema validasi untuk login
 * Login menggunakan EMAIL bukan NPM
 */
export const loginSchema = z.object({
	email: z.string().email('Email tidak valid').min(1, 'Email wajib diisi'),
	password: z.string().min(1, 'Password wajib diisi'),
});

/**
 * Schema validasi untuk refresh token
 * Mendukung baik refresh_token maupun refreshToken
 */
export const refreshTokenSchema = z.object({
	refresh_token: z.string().min(1, 'Refresh token wajib diisi').optional(),
	refreshToken: z.string().min(1, 'Refresh token wajib diisi').optional(),
}).refine(
	(data) => data.refresh_token || data.refreshToken,
	{
		message: 'Refresh token wajib diisi (gunakan refresh_token atau refreshToken)',
		path: ['refresh_token'],
	}
);

/**
 * Schema validasi untuk create schedule
 */
export const createScheduleSchema = z.object({
	title: z.string().min(3, 'Judul minimal 3 karakter').trim(),
	type: z.string().min(1, 'Tipe wajib diisi').trim(),
	startTime: z.union([
		z.string().datetime('Format tanggal tidak valid'),
		z.number().int('Timestamp harus berupa integer'),
		z.date()
	]).transform((val) => {
		try {
			if (typeof val === 'string') {
				const date = new Date(val);
				if (isNaN(date.getTime())) {
					throw new Error('Invalid date string');
				}
				return date;
			}
			if (typeof val === 'number') {
				const date = new Date(val * 1000); // Convert Unix timestamp to Date
				if (isNaN(date.getTime())) {
					throw new Error('Invalid timestamp');
				}
				return date;
			}
			return val;
		} catch (error) {
			throw new Error('Format startTime tidak valid');
		}
	}),
	endTime: z.union([
		z.string().datetime('Format tanggal tidak valid'),
		z.number().int('Timestamp harus berupa integer'),
		z.date()
	]).transform((val) => {
		try {
			if (typeof val === 'string') {
				const date = new Date(val);
				if (isNaN(date.getTime())) {
					throw new Error('Invalid date string');
				}
				return date;
			}
			if (typeof val === 'number') {
				const date = new Date(val * 1000); // Convert Unix timestamp to Date
				if (isNaN(date.getTime())) {
					throw new Error('Invalid timestamp');
				}
				return date;
			}
			return val;
		} catch (error) {
			throw new Error('Format endTime tidak valid');
		}
	}),
	notes: z.string().trim().optional(),
}).refine(
	(data) => {
		try {
			return data.endTime.getTime() > data.startTime.getTime();
		} catch (error) {
			return false;
		}
	},
	{
		message: 'Waktu selesai (endTime) harus lebih besar dari waktu mulai (startTime)',
		path: ['endTime'],
	}
);

/**
 * Schema validasi untuk update schedule
 */
export const updateScheduleSchema = z.object({
	title: z.string().min(3, 'Judul minimal 3 karakter').trim().optional(),
	type: z.string().min(1, 'Tipe wajib diisi').trim().optional(),
	startTime: z.union([
		z.string().datetime('Format tanggal tidak valid'),
		z.number().int('Timestamp harus berupa integer'),
		z.date()
	]).transform((val) => {
		try {
			if (typeof val === 'string') {
				const date = new Date(val);
				if (isNaN(date.getTime())) {
					throw new Error('Invalid date string');
				}
				return date;
			}
			if (typeof val === 'number') {
				const date = new Date(val * 1000);
				if (isNaN(date.getTime())) {
					throw new Error('Invalid timestamp');
				}
				return date;
			}
			return val;
		} catch (error) {
			throw new Error('Format startTime tidak valid');
		}
	}).optional(),
	endTime: z.union([
		z.string().datetime('Format tanggal tidak valid'),
		z.number().int('Timestamp harus berupa integer'),
		z.date()
	]).transform((val) => {
		try {
			if (typeof val === 'string') {
				const date = new Date(val);
				if (isNaN(date.getTime())) {
					throw new Error('Invalid date string');
				}
				return date;
			}
			if (typeof val === 'number') {
				const date = new Date(val * 1000);
				if (isNaN(date.getTime())) {
					throw new Error('Invalid timestamp');
				}
				return date;
			}
			return val;
		} catch (error) {
			throw new Error('Format endTime tidak valid');
		}
	}).optional(),
	status: z.enum(['pending', 'active', 'finished'], {
		errorMap: () => ({ message: 'Status harus salah satu dari: pending, active, finished' }),
	}).optional(),
	notes: z.string().trim().optional(),
}).refine(
	(data) => {
		try {
			if (data.startTime && data.endTime) {
				return data.endTime.getTime() > data.startTime.getTime();
			}
			return true;
		} catch (error) {
			return false;
		}
	},
	{
		message: 'Waktu selesai (endTime) harus lebih besar dari waktu mulai (startTime)',
		path: ['endTime'],
	}
);

/**
 * Schema validasi untuk create report (laporan pelanggaran)
 */
export const createReportSchema = z.object({
	whatsapp_number: z
		.string()
		.min(10, 'Nomor WhatsApp minimal 10 karakter')
		.max(15, 'Nomor WhatsApp maksimal 15 karakter')
		.regex(/^[0-9]+$/, 'Nomor WhatsApp harus berupa angka saja (tanpa spasi atau karakter khusus)'),
	incident_datetime: z.union([
		z.string().datetime('Format tanggal tidak valid'),
		z.number().int('Timestamp harus berupa integer'),
		z.date()
	]).transform((val) => {
		try {
			if (typeof val === 'string') {
				const date = new Date(val);
				if (isNaN(date.getTime())) {
					throw new Error('Format incident_datetime tidak valid');
				}
				return date;
			}
			if (typeof val === 'number') {
				const date = new Date(val * 1000);
				if (isNaN(date.getTime())) {
					throw new Error('Format incident_datetime tidak valid');
				}
				return date;
			}
			return val;
		} catch (error) {
			throw new Error('Format incident_datetime tidak valid');
		}
	}),
	incident_location: z.string().min(3, 'Tempat kejadian minimal 3 karakter').trim(),
	violator_name: z.string().trim().optional().nullable(),
	witnesses: z.array(z.string().trim()).optional().nullable(),
	chronology: z.string().min(20, 'Kronologi kejadian minimal 20 karakter').trim(),
	evidence_urls: z.array(z.string().url('URL bukti tidak valid')).min(1, 'Minimal 1 bukti harus disertakan'),
	declaration_confirmed: z.boolean({
		required_error: 'Pernyataan persetujuan wajib diisi',
		invalid_type_error: 'Pernyataan persetujuan harus berupa boolean (true/false)'
	}).refine((val) => val === true, {
		message: 'Anda harus menyetujui pernyataan untuk melanjutkan'
	})
});

/**
 * Schema validasi untuk update report status (admin only)
 */
export const updateReportStatusSchema = z.object({
	status: z.enum(['pending', 'in_review', 'resolved', 'rejected'], {
		errorMap: () => ({ message: 'Status harus salah satu dari: pending, in_review, resolved, rejected' }),
	}),
	admin_notes: z.string().trim().optional().nullable(),
});

/**
 * Helper function untuk validasi data dengan Zod
 * @param {z.ZodSchema} schema - Zod schema
 * @param {any} data - Data yang akan divalidasi
 * @returns {Object} - { success, data, errors }
 */
export function validateData(schema, data) {
	try {
		const validatedData = schema.parse(data);
		return { success: true, data: validatedData, errors: null };
	} catch (error) {
		if (error instanceof z.ZodError) {
			const formattedErrors = error.errors?.map((err) => ({
				field: err.path?.join('.') || 'unknown',
				message: err.message,
			})) || [{ field: 'unknown', message: 'Validation failed' }];
			return { success: false, data: null, errors: formattedErrors };
		}
		return { success: false, data: null, errors: [{ field: 'unknown', message: error.message || 'Validation error' }] };
	}
}
