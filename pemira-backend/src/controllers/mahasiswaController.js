import { eq, like, or, and } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import * as XLSX from 'xlsx';
import { z } from 'zod';
import { mahasiswa, users } from '../db/schema.js';
import { validateNPM, generateEmail } from '../utils/npm.js';
import { validateData, npmSchema, passwordSchema } from '../utils/validation.js';
import { successResponse, errorResponse, validationErrorResponse, safeErrorResponse } from '../utils/response.js';
import { hashPassword } from '../utils/password.js';
import { sanitizeEmail } from '../utils/sanitize.js';
import { logAdminActivity, logMahasiswaActivity, getClientIP, getUserAgent } from '../utils/auditLogger.js';

/**
 * Schema validasi untuk create mahasiswa manual
 */
const createMahasiswaSchema = z.object({
	npm: npmSchema,
	full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter').trim(),
});

/**
 * Schema validasi untuk update mahasiswa
 */
const updateMahasiswaSchema = z.object({
	npm: npmSchema.optional(),
	full_name: z.string().min(3, 'Nama lengkap minimal 3 karakter').trim().optional(),
});

/**
 * Helper: Validasi dan parse data mahasiswa
 */
function validateMahasiswaData(npm, fullName) {
	// Validasi NPM
	const npmValidation = validateNPM(npm);
	if (!npmValidation.isValid) {
		return {
			success: false,
			error: npmValidation.message,
		};
	}

	// Validasi nama
	if (!fullName || fullName.trim().length < 3) {
		return {
			success: false,
			error: 'Nama lengkap minimal 3 karakter',
		};
	}

	return {
		success: true,
		data: {
			npm,
			full_name: fullName.trim(),
			email: npmValidation.data.email,
			prodi: npmValidation.data.prodi,
			angkatan: npmValidation.data.angkatan,
		},
	};
}

/**
 * CREATE - Tambah mahasiswa manual (single)
 * POST /api/mahasiswa
 * Role: superadmin, kpum
 */
export async function createMahasiswa(c) {
	try {
		const db = c.get('db');
		const body = await c.req.json();

		// Validasi input
		const validation = validateData(createMahasiswaSchema, body);
		if (!validation.success) {
			return errorResponse(
				'Validasi gagal: ' + validation.errors.map((e) => e.message).join(', '),
				400,
				null,
				c.env
			);
		}

		const { npm, full_name } = validation.data;

		// Validasi data mahasiswa (NPM parsing, dll)
		const mahasiswaValidation = validateMahasiswaData(npm, full_name);
		if (!mahasiswaValidation.success) {
			return errorResponse(mahasiswaValidation.error, 400);
		}

		const mahasiswaData = mahasiswaValidation.data;

		// Cek duplikat NPM di tabel mahasiswa
		const existingMahasiswaList = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.npm, npm))
			.all();

		// console.log('Check NPM in mahasiswa table:', npm, 'Found:', existingMahasiswaList);

		if (existingMahasiswaList && existingMahasiswaList.length > 0) {
			return errorResponse(`Mahasiswa dengan NPM ${npm} sudah ada di tabel mahasiswa`, 409);
		}

		// Cek duplikat NPM di tabel users (admin/kpum/panwas)
		const existingUserList = await db
			.select()
			.from(users)
			.where(eq(users.npm, npm))
			.all();

		// console.log('Check NPM in users table:', npm, 'Found:', existingUserList);

		if (existingUserList && existingUserList.length > 0) {
			const existingUser = existingUserList[0];
			return errorResponse(
				`NPM ${npm} sudah digunakan oleh user dengan role ${existingUser.role}. NPM tidak boleh sama antara mahasiswa dan admin/kpum/panwas`, 
				409
			);
		}

		// Cek duplikat email di tabel mahasiswa
		const existingEmailMahasiswaList = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.email, mahasiswaData.email))
			.all();

		if (existingEmailMahasiswaList && existingEmailMahasiswaList.length > 0) {
			return errorResponse(
				`Mahasiswa dengan email ${mahasiswaData.email} sudah ada`,
				409
			);
		}

		// Cek duplikat email di tabel users
		const existingEmailUserList = await db
			.select()
			.from(users)
			.where(eq(users.email, mahasiswaData.email))
			.all();

		if (existingEmailUserList && existingEmailUserList.length > 0) {
			const existingEmailUser = existingEmailUserList[0];
			return errorResponse(
				`Email ${mahasiswaData.email} sudah digunakan oleh user dengan role ${existingEmailUser.role}`,
				409
			);
		}

		// Insert data
		const newMahasiswa = {
			id: uuidv4(),
			npm: mahasiswaData.npm,
			full_name: mahasiswaData.full_name,
			email: mahasiswaData.email,
			prodi: mahasiswaData.prodi,
			angkatan: mahasiswaData.angkatan,
			password: null, // Password akan di-set saat login pertama
			status: 'dps', // Default status
			proof_document_url: null,
			created_at: new Date(),
			updated_at: new Date(),
		};

		await db.insert(mahasiswa).values(newMahasiswa).run();

		// 📝 Log audit: create mahasiswa
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'create_mahasiswa',
				resourceType: 'mahasiswa',
				resourceId: newMahasiswa.id,
				description: `${user.role} ${user.full_name} menambahkan mahasiswa ${npm} - ${full_name}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					npm: mahasiswaData.npm,
					prodi: mahasiswaData.prodi,
					angkatan: mahasiswaData.angkatan,
					status: 'dps',
				},
				status: 'success',
			});
		}

		return successResponse({
			id: newMahasiswa.id,
			npm: newMahasiswa.npm,
			full_name: newMahasiswa.full_name,
			email: newMahasiswa.email,
			prodi: newMahasiswa.prodi,
			angkatan: newMahasiswa.angkatan,
			status: newMahasiswa.status,
		}, 'Mahasiswa berhasil ditambahkan', 201);
	} catch (error) {
		console.error('Error createMahasiswa:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * CREATE BULK - Tambah mahasiswa dari Excel
 * POST /api/mahasiswa/bulk
 * Role: superadmin, kpum
 * 
 * Expected file: Excel dengan kolom:
 * - npm (required)
 * - nama_lengkap atau full_name (required)
 */
export async function createMahasiswaBulk(c) {
	try {
		const db = c.get('db');

		// Parse form data dengan file
		const formData = await c.req.formData();
		const file = formData.get('file');

		if (!file) {
			return errorResponse('File tidak ditemukan. Mohon upload file Excel (.xlsx, .xls)', 400);
		}

		// Validasi tipe file
		const allowedTypes = [
			'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
			'application/vnd.ms-excel', // .xls
		];

		if (!allowedTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls)$/i)) {
			return errorResponse(
				'Tipe file tidak valid. File harus berformat Excel (.xlsx atau .xls)',
				400
			);
		}

		// Baca file Excel
		const arrayBuffer = await file.arrayBuffer();
		const workbook = XLSX.read(arrayBuffer, { type: 'array' });

		// Ambil sheet pertama
		const sheetName = workbook.SheetNames[0];
		const worksheet = workbook.Sheets[sheetName];

		// Convert ke JSON
		const rawData = XLSX.utils.sheet_to_json(worksheet);

		if (!rawData || rawData.length === 0) {
			return errorResponse('File Excel tidak mengandung data', 400);
		}

		// Process data
		const results = {
			success: [],
			failed: [],
			duplicate: [],
		};

		for (let i = 0; i < rawData.length; i++) {
			const row = rawData[i];
			const rowNumber = i + 2; // Excel row (header di row 1)

			// Ambil npm dan nama dari berbagai kemungkinan nama kolom
			const npm = String(row.npm || row.NPM || '').trim();
			const fullName = String(
				row.nama_lengkap || row.full_name || row.nama || row.Nama || ''
			).trim();

			// Skip jika NPM kosong
			if (!npm) {
				results.failed.push({
					row: rowNumber,
					npm: npm || '-',
					full_name: fullName || '-',
					error: 'NPM tidak boleh kosong',
				});
				continue;
			}

			// Skip jika nama kosong
			if (!fullName) {
				results.failed.push({
					row: rowNumber,
					npm,
					full_name: fullName || '-',
					error: 'Nama lengkap tidak boleh kosong',
				});
				continue;
			}

			// Validasi data mahasiswa
			const mahasiswaValidation = validateMahasiswaData(npm, fullName);
			if (!mahasiswaValidation.success) {
				results.failed.push({
					row: rowNumber,
					npm,
					full_name: fullName,
					error: mahasiswaValidation.error,
				});
				continue;
			}

			const mahasiswaData = mahasiswaValidation.data;

			// Cek duplikat NPM di tabel mahasiswa
			const existingMahasiswaList = await db
				.select()
				.from(mahasiswa)
				.where(eq(mahasiswa.npm, npm))
				.all();

			if (existingMahasiswaList && existingMahasiswaList.length > 0) {
				results.duplicate.push({
					row: rowNumber,
					npm,
					full_name: fullName,
					error: `NPM ${npm} sudah ada di tabel mahasiswa`,
				});
				continue;
			}

			// Cek duplikat NPM di tabel users
			const existingUserList = await db
				.select()
				.from(users)
				.where(eq(users.npm, npm))
				.all();

			if (existingUserList && existingUserList.length > 0) {
				const existingUser = existingUserList[0];
				results.duplicate.push({
					row: rowNumber,
					npm,
					full_name: fullName,
					error: `NPM ${npm} sudah digunakan oleh user dengan role ${existingUser.role}`,
				});
				continue;
			}

			// Cek duplikat email di tabel mahasiswa
			const existingEmailMahasiswaList = await db
				.select()
				.from(mahasiswa)
				.where(eq(mahasiswa.email, mahasiswaData.email))
				.all();

			if (existingEmailMahasiswaList && existingEmailMahasiswaList.length > 0) {
				results.duplicate.push({
					row: rowNumber,
					npm,
					full_name: fullName,
					error: `Email ${mahasiswaData.email} sudah ada di tabel mahasiswa`,
				});
				continue;
			}

			// Cek duplikat email di tabel users
			const existingEmailUserList = await db
				.select()
				.from(users)
				.where(eq(users.email, mahasiswaData.email))
				.all();

			if (existingEmailUserList && existingEmailUserList.length > 0) {
				const existingEmailUser = existingEmailUserList[0];
				results.duplicate.push({
					row: rowNumber,
					npm,
					full_name: fullName,
					error: `Email ${mahasiswaData.email} sudah digunakan oleh user dengan role ${existingEmailUser.role}`,
				});
				continue;
			}

			// Insert data
			try {
				const newMahasiswa = {
					id: uuidv4(),
					npm: mahasiswaData.npm,
					full_name: mahasiswaData.full_name,
					email: mahasiswaData.email,
					prodi: mahasiswaData.prodi,
					angkatan: mahasiswaData.angkatan,
					password: null,
					status: 'dps',
					proof_document_url: null,
					created_at: new Date(),
					updated_at: new Date(),
				};

				await db.insert(mahasiswa).values(newMahasiswa).run();

				results.success.push({
					row: rowNumber,
					npm: mahasiswaData.npm,
					full_name: mahasiswaData.full_name,
					email: mahasiswaData.email,
					prodi: mahasiswaData.prodi,
					angkatan: mahasiswaData.angkatan,
				});
			} catch (insertError) {
				results.failed.push({
					row: rowNumber,
					npm,
					full_name: fullName,
					error: `Gagal insert: ${insertError.message}`,
				});
			}
		}

		// 📝 Log audit: bulk create mahasiswa
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'bulk_create_mahasiswa',
				resourceType: 'mahasiswa',
				resourceId: null,
				description: `${user.role} ${user.full_name} melakukan bulk upload mahasiswa dari Excel`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					total_rows: rawData.length,
					success_count: results.success.length,
					failed_count: results.failed.length,
					duplicate_count: results.duplicate.length,
					file_name: file.name,
				},
				status: 'success',
			});
		}

		// Response dengan summary
		return successResponse({
			summary: {
				total_rows: rawData.length,
				success_count: results.success.length,
				failed_count: results.failed.length,
				duplicate_count: results.duplicate.length,
			},
			details: results,
		}, 'Bulk upload selesai', 201);
	} catch (error) {
		console.error('Error createMahasiswaBulk:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * READ ALL - Ambil semua mahasiswa dengan pagination & filter
 * GET /api/mahasiswa
 * Role: superadmin, kpum, panwas
 */
export async function getAllMahasiswa(c) {
	try {
		const db = c.get('db');

		// Query params untuk pagination & filter
		const page = parseInt(c.req.query('page') || '1', 10);
		const limit = parseInt(c.req.query('limit') || '50', 10);
		const search = c.req.query('search') || '';
		const status = c.req.query('status') || '';
		const prodi = c.req.query('prodi') || '';
		const angkatan = c.req.query('angkatan') || '';

		// Build conditions array
		const conditions = [];

		// Filter search (npm atau nama)
		if (search) {
			conditions.push(
				or(
					like(mahasiswa.npm, `%${search}%`),
					like(mahasiswa.full_name, `%${search}%`)
				)
			);
		}

		// Filter status
		if (status) {
			conditions.push(eq(mahasiswa.status, status));
		}

		// Filter prodi
		if (prodi) {
			conditions.push(eq(mahasiswa.prodi, prodi));
		}

		// Filter angkatan
		if (angkatan) {
			conditions.push(eq(mahasiswa.angkatan, angkatan));
		}

		// Build query dengan semua kondisi
		let query = db.select().from(mahasiswa);
		
		// Gabungkan semua kondisi dengan AND
		if (conditions.length > 0) {
			query = query.where(and(...conditions));
		}

		// Execute query
		const allData = await query.all();

		// Pagination
		const totalData = allData.length;
		const totalPages = Math.ceil(totalData / limit);
		const offset = (page - 1) * limit;
		const paginatedData = allData.slice(offset, offset + limit);

		// Remove password dan proof_document_url dari response (public endpoint)
		const sanitizedData = paginatedData.map((m) => {
			const { password, proof_document_url, ...rest } = m;
			return rest;
		});

		return successResponse({
			pagination: {
				page,
				limit,
				total_data: totalData,
				total_pages: totalPages,
			},
			filters: {
				search: search || null,
				status: status || null,
				prodi: prodi || null,
				angkatan: angkatan || null,
			},
			data: sanitizedData,
		}, 'Data mahasiswa berhasil diambil');
	} catch (error) {
		console.error('Error getAllMahasiswa:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * READ ONE - Ambil mahasiswa berdasarkan ID
 * GET /api/mahasiswa/:id
 * Role: superadmin, kpum, panwas
 */
export async function getMahasiswaById(c) {
	try {
		const db = c.get('db');
		const { id } = c.req.param();

		const mahasiswaData = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.id, id))
			.get();

		if (!mahasiswaData) {
			return errorResponse(`Mahasiswa dengan ID ${id} tidak ditemukan`, 404);
		}

		// Remove password dan proof_document_url dari response (public endpoint)
		const { password, proof_document_url, ...sanitizedData } = mahasiswaData;

		return successResponse(sanitizedData, 'Data mahasiswa berhasil diambil');
	} catch (error) {
		console.error('Error getMahasiswaById:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * UPDATE - Update mahasiswa (npm dan nama lengkap saja)
 * PUT /api/mahasiswa/:id
 * Role: superadmin, kpum
 */
export async function updateMahasiswa(c) {
	try {
		const db = c.get('db');
		const { id } = c.req.param();
		const body = await c.req.json();

		// Validasi input
		const validation = validateData(updateMahasiswaSchema, body);
		if (!validation.success) {
			return errorResponse(
				'Validasi gagal: ' + validation.errors.map((e) => e.message).join(', '),
				400,
				null,
				c.env
			);
		}

		// Cek mahasiswa exists
		const existingMahasiswa = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.id, id))
			.get();

		if (!existingMahasiswa) {
			return errorResponse(`Mahasiswa dengan ID ${id} tidak ditemukan`, 404);
		}

		const updateData = {
			updated_at: new Date(),
		};

		// Update NPM (auto-generate email, prodi, angkatan)
		if (validation.data.npm) {
			const npm = validation.data.npm;

			// Validasi NPM baru
			const mahasiswaValidation = validateMahasiswaData(
				npm,
				validation.data.full_name || existingMahasiswa.full_name
			);

			if (!mahasiswaValidation.success) {
				return errorResponse(mahasiswaValidation.error, 400);
			}

			// Cek duplikat NPM di tabel mahasiswa (selain dirinya sendiri)
			const duplicateNpmMahasiswaList = await db
				.select()
				.from(mahasiswa)
				.where(eq(mahasiswa.npm, npm))
				.all();

			const duplicateNpmMahasiswa = duplicateNpmMahasiswaList.find(m => m.id !== id);
			if (duplicateNpmMahasiswa) {
				return errorResponse(`NPM ${npm} sudah digunakan di tabel mahasiswa`, 409);
			}

			// Cek duplikat NPM di tabel users
			const duplicateNpmUserList = await db
				.select()
				.from(users)
				.where(eq(users.npm, npm))
				.all();

			if (duplicateNpmUserList && duplicateNpmUserList.length > 0) {
				const duplicateNpmUser = duplicateNpmUserList[0];
				return errorResponse(
					`NPM ${npm} sudah digunakan oleh user dengan role ${duplicateNpmUser.role}. NPM tidak boleh sama antara mahasiswa dan admin/kpum/panwas`, 
					409
				);
			}

			// Cek duplikat email di tabel mahasiswa (selain dirinya sendiri)
			const newEmail = mahasiswaValidation.data.email;
			const duplicateEmailMahasiswaList = await db
				.select()
				.from(mahasiswa)
				.where(eq(mahasiswa.email, newEmail))
				.all();

			const duplicateEmailMahasiswa = duplicateEmailMahasiswaList.find(m => m.id !== id);
			if (duplicateEmailMahasiswa) {
				return errorResponse(`Email ${newEmail} sudah digunakan di tabel mahasiswa`, 409);
			}

			// Cek duplikat email di tabel users
			const duplicateEmailUserList = await db
				.select()
				.from(users)
				.where(eq(users.email, newEmail))
				.all();

			if (duplicateEmailUserList && duplicateEmailUserList.length > 0) {
				const duplicateEmailUser = duplicateEmailUserList[0];
				return errorResponse(
					`Email ${newEmail} sudah digunakan oleh user dengan role ${duplicateEmailUser.role}`,
					409
				);
			}

			updateData.npm = mahasiswaValidation.data.npm;
			updateData.email = mahasiswaValidation.data.email;
			updateData.prodi = mahasiswaValidation.data.prodi;
			updateData.angkatan = mahasiswaValidation.data.angkatan;
		}

		// Update nama lengkap
		if (validation.data.full_name) {
			updateData.full_name = validation.data.full_name;
		}

		// Execute update
		await db.update(mahasiswa).set(updateData).where(eq(mahasiswa.id, id)).run();

		// Get updated data
		const updatedMahasiswa = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.id, id))
			.get();

		// Remove password dari response
		const { password, ...sanitizedData } = updatedMahasiswa;

		// 📝 Log audit: update mahasiswa
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'update_mahasiswa',
				resourceType: 'mahasiswa',
				resourceId: id,
				description: `${user.role} ${user.full_name} mengupdate data mahasiswa ${updatedMahasiswa.npm} - ${updatedMahasiswa.full_name}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					old_npm: existingMahasiswa.npm,
					new_npm: updatedMahasiswa.npm,
					old_name: existingMahasiswa.full_name,
					new_name: updatedMahasiswa.full_name,
				},
				status: 'success',
			});
		}

		return successResponse(sanitizedData, 'Mahasiswa berhasil diupdate');
	} catch (error) {
		console.error('Error updateMahasiswa:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * DELETE - Hapus mahasiswa
 * DELETE /api/mahasiswa/:id
 * Role: superadmin, kpum
 */
export async function deleteMahasiswa(c) {
	try {
		const db = c.get('db');
		const { id } = c.req.param();

		// Cek mahasiswa exists
		const existingMahasiswa = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.id, id))
			.get();

		if (!existingMahasiswa) {
			return errorResponse(`Mahasiswa dengan ID ${id} tidak ditemukan`, 404);
		}

		// Delete mahasiswa
		await db.delete(mahasiswa).where(eq(mahasiswa.id, id)).run();

		// 📝 Log audit: delete mahasiswa
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'delete_mahasiswa',
				resourceType: 'mahasiswa',
				resourceId: id,
				description: `${user.role} ${user.full_name} menghapus mahasiswa ${existingMahasiswa.npm} - ${existingMahasiswa.full_name}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					npm: existingMahasiswa.npm,
					prodi: existingMahasiswa.prodi,
					angkatan: existingMahasiswa.angkatan,
				},
				status: 'success',
			});
		}

		return successResponse({
			id,
			npm: existingMahasiswa.npm,
			full_name: existingMahasiswa.full_name,
		}, 'Mahasiswa berhasil dihapus');
	} catch (error) {
		console.error('Error deleteMahasiswa:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * UPDATE STATUS - Update status mahasiswa (hanya downgrade)
 * PUT /api/mahasiswa/:id/status
 * Role: superadmin, kpum
 * 
 * Aturan:
 * - Hanya bisa downgrade status, tidak bisa upgrade
 * - Allowed downgrades:
 *   - voted -> dpt, rejected, dps
 *   - dpt -> rejected, dps
 *   - rejected -> dps
 * - NOT allowed (upgrade):
 *   - dps -> dpt, voted
 *   - rejected -> dpt, voted
 *   - dpt -> voted
 */
// export async function updateMahasiswaStatus(c) {
// 	try {
// 		const db = c.get('db');
// 		const { id } = c.req.param();
// 		const body = await c.req.json();

// 		// Schema validasi
// 		const updateStatusSchema = z.object({
// 			status: z.enum(['dps', 'rejected', 'dpt', 'voted'], {
// 				errorMap: () => ({ message: 'Status harus salah satu dari: dps, rejected, dpt, voted' }),
// 			}),
// 		});

// 		const validation = validateData(updateStatusSchema, body);
// 		if (!validation.success) {
// 			return validationErrorResponse('Validasi gagal', validation.errors);
// 		}

// 		const { status: newStatus } = validation.data;

// 		// Cek apakah mahasiswa ada
// 		const [existingMahasiswa] = await db
// 			.select()
// 			.from(mahasiswa)
// 			.where(eq(mahasiswa.id, id))
// 			.limit(1);

// 		if (!existingMahasiswa) {
// 			return errorResponse(`Mahasiswa dengan ID ${id} tidak ditemukan`, 404);
// 		}

// 		const currentStatus = existingMahasiswa.status;

// 		// Jika status sama, tidak perlu update
// 		if (currentStatus === newStatus) {
// 			return errorResponse(`Status mahasiswa sudah ${newStatus}`, 400);
// 		}

// 		// Status hierarchy (dari tertinggi ke terendah):
// 		// voted (3) > dpt (2) > rejected (1) > dps (0)
// 		const statusLevel = {
// 			dps: 0,
// 			rejected: 1,
// 			dpt: 2,
// 			voted: 3,
// 		};

// 		const currentLevel = statusLevel[currentStatus];
// 		const newLevel = statusLevel[newStatus];

// 		// Cek apakah ini upgrade (tidak diizinkan)
// 		if (newLevel > currentLevel) {
// 			return errorResponse(
// 				`Tidak dapat upgrade status dari ${currentStatus} ke ${newStatus}. Hanya downgrade yang diizinkan.`,
// 				400
// 			);
// 		}

// 		// Update status
// 		await db
// 			.update(mahasiswa)
// 			.set({
// 				status: newStatus,
// 				updated_at: new Date(),
// 			})
// 			.where(eq(mahasiswa.id, id))
// 			.run();

// 		// Ambil data terbaru
// 		const [updatedMahasiswa] = await db
// 			.select()
// 			.from(mahasiswa)
// 			.where(eq(mahasiswa.id, id))
// 			.limit(1);

// 		// Remove password dari response
// 		const { password, ...sanitizedData } = updatedMahasiswa;

// 		return successResponse(
// 			sanitizedData,
// 			`Status mahasiswa berhasil diubah dari ${currentStatus} ke ${newStatus}`
// 		);
// 	} catch (error) {
// 		console.error('Error updateMahasiswaStatus:', error);
// 		return errorResponse('Gagal update status mahasiswa: ' + error.message, 500);
// 	}
// }

/**
 * RESET PASSWORD - Admin reset password mahasiswa
 * PUT /api/mahasiswa/:id/reset-password
 * Role: superadmin, kpum
 * 
 * Admin hanya me-reset password mahasiswa menjadi null.
 * Mahasiswa akan menerima notifikasi untuk set password baru.
 */
export async function adminResetPassword(c) {
	try {
		const db = c.get('db');
		const { id } = c.req.param();
		const user = c.get('user'); // Admin yang melakukan reset

		// Cek apakah mahasiswa ada
		const [existingMahasiswa] = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.id, id))
			.limit(1);

		if (!existingMahasiswa) {
			return errorResponse(`Mahasiswa dengan ID ${id} tidak ditemukan`, 404);
		}

		// Reset password menjadi null
		await db
			.update(mahasiswa)
			.set({
				password: null,
				updated_at: new Date(),
			})
			.where(eq(mahasiswa.id, id))
			.run();
		
		console.log('🔐 Reset password executed. User:', user);
		
		// Log admin reset password action
		await logAdminActivity(db, {
			actorId: user.id,
			actorRole: user.role,
			actorName: user.full_name,
			action: 'admin_reset_password',
			resourceType: 'mahasiswa',
			resourceId: existingMahasiswa.id,
			description: `Admin ${user.full_name} reset password for mahasiswa ${existingMahasiswa.full_name} (${existingMahasiswa.npm})`,
			ipAddress: getClientIP(c),
			userAgent: getUserAgent(c),
			metadata: {
				mahasiswa_npm: existingMahasiswa.npm,
				mahasiswa_name: existingMahasiswa.full_name,
				mahasiswa_email: existingMahasiswa.email,
				mahasiswa_prodi: existingMahasiswa.prodi,
				reset_by_npm: user.npm,
				reset_by_name: user.full_name,
			},
			status: 'success',
		});
		
		console.log('✅ Audit log completed for reset password');
		
		return successResponse(
			{
				id: existingMahasiswa.id,
				npm: existingMahasiswa.npm,
				full_name: existingMahasiswa.full_name,
				email: existingMahasiswa.email,
			},
			'Password mahasiswa berhasil direset. Mahasiswa dapat mengatur password baru melalui endpoint /api/mahasiswa/set-new-password'
		);
	} catch (error) {
		console.error('Error adminResetPassword:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * CHECK RESET STATUS - Cek apakah password sudah direset oleh admin
 * POST /api/mahasiswa/check-reset-status
 * Public endpoint (no auth required)
 * 
 * Mahasiswa menginputkan:
 * - email
 * - npm (untuk verifikasi)
 * 
 * Response:
 * - can_reset: true/false (apakah bisa set password baru)
 * - message: pesan untuk mahasiswa
 */
export async function checkResetStatus(c) {
	try {
		const db = c.get('db');
		const body = await c.req.json();

		const sanitizedBody = {
			email: sanitizeEmail(body.email || ''),
			npm: body.npm || '',
		};

		// Schema validasi
		const checkResetSchema = z.object({
			email: z.string().email('Email tidak valid').min(1, 'Email wajib diisi'),
			npm: npmSchema,
		});

		// Validasi input
		const validation = validateData(checkResetSchema, sanitizedBody);
		if (!validation.success) {
			return validationErrorResponse('Validasi gagal', validation.errors, c.env);
		}

		const { email, npm } = validation.data;

		// Cari mahasiswa berdasarkan email
		const [existingMahasiswa] = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.email, email))
			.limit(1);

		if (!existingMahasiswa) {
			return errorResponse('Email tidak ditemukan. Pastikan Anda sudah terdaftar di sistem.', 404);
		}


		// Verifikasi Status (Hanya DPT, Tidak Memilih, dan Suara Tidak Sah yang boleh reset)
		const allowedStatuses = ['dpt', 'tidak_memilih', 'suara_tidak_sah'];
		if (!allowedStatuses.includes(existingMahasiswa.status)) {
			return errorResponse(
				`Anda tidak dapat mereset password karena status Anda '${existingMahasiswa.status}'. Hubungi KPUM jika ada kesalahan.`,
				403
			);
		}

		// Verifikasi NPM
		if (existingMahasiswa.npm !== npm) {
			return errorResponse('NPM tidak cocok dengan email yang diberikan', 400);
		}

		// Cek apakah password sudah direset (null) atau belum
		const canReset = existingMahasiswa.password === null;

		if (canReset) {
			// Log successful check (password already reset)
			await logMahasiswaActivity(db, {
				actorId: existingMahasiswa.id,
				actorNpm: existingMahasiswa.npm,
				actorName: existingMahasiswa.full_name,
				action: 'check_reset_status',
				description: `Checked password reset status - password is ready to be reset`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					email: existingMahasiswa.email,
					prodi: existingMahasiswa.prodi,
					can_reset: true,
				},
				status: 'success',
			});
			
			// Password sudah direset, return success dengan data mahasiswa
			return successResponse(
				{
					can_reset: true,
					npm: existingMahasiswa.npm,
					full_name: existingMahasiswa.full_name,
					email: existingMahasiswa.email,
				}, 
				'Password Anda sudah direset oleh admin. Silakan buat password baru.'
			);
		} else {
			// Password belum direset, return error 403
			return errorResponse(
				'Password Anda belum direset oleh admin. Silakan hubungi admin (KPUM) untuk mereset password Anda terlebih dahulu.',
				403
			);
		}
	} catch (error) {
		console.error('Error checkResetStatus:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * SET NEW PASSWORD - Mahasiswa set password baru setelah direset admin
 * POST /api/mahasiswa/set-new-password
 * Public endpoint (no auth required)
 * 
 * Mahasiswa menginputkan:
 * - email
 * - npm (untuk verifikasi)
 * - password baru
 * - confirm password
 */
export async function setNewPassword(c) {
	try {
		const db = c.get('db');
		const body = await c.req.json();

		const sanitizedBody = {
			email: sanitizeEmail(body.email || ''),
			npm: body.npm || '',
			password: body.password || '',
			confirm_password: body.confirm_password || '',
		};

		// Schema validasi
		const setNewPasswordSchema = z.object({
			email: z.string().email('Email tidak valid').min(1, 'Email wajib diisi'),
			npm: npmSchema,
			password: passwordSchema,
			confirm_password: z.string().min(1, 'Konfirmasi password wajib diisi'),
		}).refine((data) => data.password === data.confirm_password, {
			message: 'Password dan konfirmasi password tidak cocok',
			path: ['confirm_password'],
		});

		// Validasi input
		const validation = validateData(setNewPasswordSchema, sanitizedBody);
		if (!validation.success) {
			return validationErrorResponse('Validasi gagal', validation.errors, c.env);
		}

		const { email, npm, password } = validation.data;

		// Cari mahasiswa berdasarkan email dan npm
		const [existingMahasiswa] = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.email, email))
			.limit(1);

		if (!existingMahasiswa) {
			return errorResponse('Email tidak ditemukan', 404);
		}

		// Verifikasi Status (Hanya DPT, Tidak Memilih, dan Suara Tidak Sah yang boleh reset)
		const allowedStatuses = ['dpt', 'tidak_memilih', 'suara_tidak_sah'];
		if (!allowedStatuses.includes(existingMahasiswa.status)) {
			return errorResponse(
				`Anda tidak dapat mengatur password baru karena status Anda '${existingMahasiswa.status}'. Hubungi KPUM jika ada kesalahan.`,
				403
			);
		}

		// Verifikasi NPM
		if (existingMahasiswa.npm !== npm) {
			return errorResponse('NPM tidak cocok dengan email yang diberikan', 400);
		}

		// Cek apakah password masih null (sudah direset oleh admin)
		if (existingMahasiswa.password !== null) {
			return errorResponse(
				'Anda sudah memiliki password. Jika lupa password, silakan hubungi admin untuk reset.',
				400
			);
		}

		// Hash password baru
		const hashedPassword = await hashPassword(password);
		
		// Update password
		await db
			.update(mahasiswa)
			.set({
				password: hashedPassword,
				updated_at: new Date(),
			})
			.where(eq(mahasiswa.id, existingMahasiswa.id))
			.run();

		// Log successful password reset
		await logMahasiswaActivity(db, {
			actorId: existingMahasiswa.id,
			actorNpm: existingMahasiswa.npm,
			actorName: existingMahasiswa.full_name,
			action: 'set_new_password',
			description: `Successfully set new password after admin reset`,
			ipAddress: getClientIP(c),
			userAgent: getUserAgent(c),
			metadata: {
				email: existingMahasiswa.email,
				prodi: existingMahasiswa.prodi,
			},
			status: 'success',
		});

		return successResponse(
			{
				email: existingMahasiswa.email,
				npm: existingMahasiswa.npm,
				full_name: existingMahasiswa.full_name,
			},
			'Password baru berhasil dibuat. Silakan login dengan password baru Anda.'
		);
	} catch (error) {
		console.error('Error setNewPassword:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}
