import { eq, or, and, inArray } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { users, mahasiswa } from '../db/schema.js';
import { hashPassword } from '../utils/password.js';
import { validateNPM, generateEmail } from '../utils/npm.js';
import { validateData, createUserSchema, updateUserSchema } from '../utils/validation.js';
import {
	successResponse,
	errorResponse,
	notFoundResponse,
	forbiddenResponse,
	safeErrorResponse,
} from '../utils/response.js';

/**
 * Helper: Check permission untuk melihat user
 */
function canViewUser(currentUserRole, targetUserRole) {
	// Superadmin bisa lihat semua
	if (currentUserRole === 'superadmin') return true;

	// KPUM hanya bisa lihat KPUM
	if (currentUserRole === 'kpum' && targetUserRole === 'kpum') return true;

	// Panwas bisa lihat KPUM dan Panwas (tidak bisa lihat Superadmin)
	if (
		currentUserRole === 'panwas' &&
		(targetUserRole === 'kpum' || targetUserRole === 'panwas')
	)
		return true;

	return false;
}

/**
 * Helper: Check permission untuk manage (create, update, delete) user
 */
function canManageUser(currentUserRole, targetUserRole) {
	// Superadmin bisa manage semua role (termasuk superadmin)
	if (currentUserRole === 'superadmin') return true;

	// KPUM hanya bisa manage KPUM
	if (currentUserRole === 'kpum' && targetUserRole === 'kpum') return true;

	// Panwas hanya bisa manage Panwas
	if (currentUserRole === 'panwas' && targetUserRole === 'panwas') return true;

	return false;
}

/**
 * Helper: Get allowed roles to view based on current user role
 */
function getAllowedViewRoles(currentUserRole) {
	if (currentUserRole === 'superadmin') return ['superadmin', 'kpum', 'panwas'];
	if (currentUserRole === 'kpum') return ['kpum'];
	if (currentUserRole === 'panwas') return ['kpum', 'panwas'];
	return [];
}

/**
 * Create User (Register)
 * POST /api/users
 */
export async function createUser(c) {
	try {
		const body = await c.req.json();
		const db = c.get('db');
		const currentUser = c.get('user');

		// Validasi input
		const validation = validateData(createUserSchema, body);
		if (!validation.success) {
			return errorResponse('Validasi gagal', 400, validation.errors, c.env);
		}

		const { npm, full_name, password, role } = validation.data;

		// Check permission: apakah user boleh create role ini?
		if (!canManageUser(currentUser.role, role)) {
			return forbiddenResponse(
				`Anda tidak memiliki izin untuk membuat user dengan role ${role}`
			);
		}

		// Validasi dan parse NPM
		const npmValidation = validateNPM(npm);
		if (!npmValidation.isValid) {
			return errorResponse(npmValidation.message, 400);
		}

		const { angkatan, prodi, email } = npmValidation.data;

		// Check apakah NPM sudah ada di tabel users
		const existingUser = await db
			.select()
			.from(users)
			.where(eq(users.npm, npm))
			.limit(1);

		if (existingUser.length > 0) {
			return errorResponse('NPM sudah terdaftar di tabel users', 400);
		}

		// Check apakah NPM sudah ada di tabel mahasiswa
		const existingMahasiswa = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.npm, npm))
			.limit(1);

		if (existingMahasiswa.length > 0) {
			return errorResponse(
				'NPM sudah terdaftar di tabel mahasiswa. NPM tidak boleh sama antara mahasiswa dan admin/kpum/panwas',
				400
			);
		}

		// Check apakah email sudah ada di tabel users
		const existingUserEmail = await db
			.select()
			.from(users)
			.where(eq(users.email, email))
			.limit(1);

		if (existingUserEmail.length > 0) {
			return errorResponse('Email sudah terdaftar di tabel users', 400);
		}

		// Check apakah email sudah ada di tabel mahasiswa
		const existingMahasiswaEmail = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.email, email))
			.limit(1);

		if (existingMahasiswaEmail.length > 0) {
			return errorResponse('Email sudah terdaftar di tabel mahasiswa', 400);
		}

		// Hash password
		const hashedPassword = await hashPassword(password);

		// Create user
		const userId = uuidv4();
		await db.insert(users).values({
			id: userId,
			npm,
			full_name,
			email,
			prodi,
			angkatan,
			password: hashedPassword,
			role,
		});

		// Ambil user yang baru dibuat
		const [newUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

		return successResponse(
			{
				id: newUser.id,
				npm: newUser.npm,
				full_name: newUser.full_name,
				email: newUser.email,
				prodi: newUser.prodi,
				angkatan: newUser.angkatan,
				role: newUser.role,
				created_at: newUser.created_at,
			},
			'User berhasil dibuat',
			201
		);
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Get All Users (dengan filter berdasarkan role)
 * GET /api/users
 */
export async function getAllUsers(c) {
	try {
		const db = c.get('db');
		const currentUser = c.get('user');

		// Get roles yang boleh dilihat
		const allowedRoles = getAllowedViewRoles(currentUser.role);

		// Query users berdasarkan allowed roles
		const userList = await db
			.select({
				id: users.id,
				npm: users.npm,
				full_name: users.full_name,
				email: users.email,
				prodi: users.prodi,
				angkatan: users.angkatan,
				role: users.role,
				created_at: users.created_at,
			})
			.from(users)
			.where(inArray(users.role, allowedRoles))
			.orderBy(users.created_at);

		return successResponse({
			users: userList,
			total: userList.length,
		});
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Get User by ID
 * GET /api/users/:id
 */
export async function getUserById(c) {
	try {
		const db = c.get('db');
		const currentUser = c.get('user');
		const userId = c.req.param('id');

		// Ambil user dari database
		const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

		if (!user) {
			return notFoundResponse('User tidak ditemukan');
		}

		// Check permission
		if (!canViewUser(currentUser.role, user.role)) {
			return forbiddenResponse('Anda tidak memiliki izin untuk melihat user ini');
		}

		return successResponse({
			id: user.id,
			npm: user.npm,
			full_name: user.full_name,
			email: user.email,
			prodi: user.prodi,
			angkatan: user.angkatan,
			role: user.role,
			created_at: user.created_at,
			updated_at: user.updated_at,
		});
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Update User
 * PUT /api/users/:id
 */
export async function updateUser(c) {
	try {
		const body = await c.req.json();
		const db = c.get('db');
		const currentUser = c.get('user');
		const userId = c.req.param('id');

		// Validasi input
		const validation = validateData(updateUserSchema, body);
		if (!validation.success) {
			return errorResponse('Validasi gagal', 400, validation.errors, c.env);
		}

		// Ambil user yang akan diupdate
		const [targetUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

		if (!targetUser) {
			return notFoundResponse('User tidak ditemukan');
		}

		// Check permission untuk update
		const roleToCheck = validation.data.role || targetUser.role;
		if (!canManageUser(currentUser.role, roleToCheck)) {
			return forbiddenResponse('Anda tidak memiliki izin untuk mengupdate user ini');
		}

		// Jika mengupdate role, pastikan tidak mengubah role sendiri
		if (validation.data.role && targetUser.id === currentUser.id) {
			return errorResponse('Anda tidak dapat mengubah role Anda sendiri', 400);
		}

		// Check permission untuk update NPM (hanya superadmin)
		if (validation.data.npm && currentUser.role !== 'superadmin') {
			return forbiddenResponse('Hanya administrator yang dapat mengubah NPM');
		}

		// Prepare update data
		const updateData = {
			updated_at: new Date(),
		};

		// Update NPM dan generate email, angkatan, prodi otomatis (hanya superadmin)
		if (validation.data.npm) {
			const newNpm = validation.data.npm;

			// Validasi dan parse NPM baru
			const npmValidation = validateNPM(newNpm);
			if (!npmValidation.isValid) {
				return errorResponse(npmValidation.message, 400);
			}

			const { angkatan, prodi, email } = npmValidation.data;

			// Check apakah NPM baru sudah digunakan user lain
			const existingUsers = await db
				.select()
				.from(users)
				.where(eq(users.npm, newNpm))
				.limit(2);

			// Jika NPM sudah ada dan bukan milik user ini
			const npmExists = existingUsers.find(u => u.id !== userId);
			if (npmExists) {
				return errorResponse('NPM sudah digunakan oleh user lain di tabel users', 400);
			}

			// Check apakah NPM sudah ada di tabel mahasiswa
			const existingMahasiswa = await db
				.select()
				.from(mahasiswa)
				.where(eq(mahasiswa.npm, newNpm))
				.limit(1);

			if (existingMahasiswa.length > 0) {
				return errorResponse(
					'NPM sudah digunakan di tabel mahasiswa. NPM tidak boleh sama antara mahasiswa dan admin/kpum/panwas',
					400
				);
			}

			// Check apakah email baru sudah digunakan user lain
			const existingEmails = await db
				.select()
				.from(users)
				.where(eq(users.email, email))
				.limit(2);

			const emailExists = existingEmails.find(u => u.id !== userId);
			if (emailExists) {
				return errorResponse('Email sudah digunakan oleh user lain di tabel users', 400);
			}

			// Check apakah email sudah ada di tabel mahasiswa
			const existingMahasiswaEmail = await db
				.select()
				.from(mahasiswa)
				.where(eq(mahasiswa.email, email))
				.limit(1);

			if (existingMahasiswaEmail.length > 0) {
				return errorResponse('Email sudah digunakan di tabel mahasiswa', 400);
			}

			// Update NPM dan data terkait
			updateData.npm = newNpm;
			updateData.email = email;
			updateData.angkatan = angkatan;
			updateData.prodi = prodi;
		}

		if (validation.data.full_name) {
			updateData.full_name = validation.data.full_name;
		}

		if (validation.data.password) {
			updateData.password = await hashPassword(validation.data.password);
		}

		if (validation.data.role) {
			// Validasi permission untuk role baru
			if (!canManageUser(currentUser.role, validation.data.role)) {
				return forbiddenResponse(
					`Anda tidak memiliki izin untuk mengubah role menjadi ${validation.data.role}`
				);
			}
			updateData.role = validation.data.role;
		}

		// Update user
		await db.update(users).set(updateData).where(eq(users.id, userId));

		// Ambil user yang sudah diupdate
		const [updatedUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

		return successResponse(
			{
				id: updatedUser.id,
				npm: updatedUser.npm,
				full_name: updatedUser.full_name,
				email: updatedUser.email,
				prodi: updatedUser.prodi,
				angkatan: updatedUser.angkatan,
				role: updatedUser.role,
				updated_at: updatedUser.updated_at,
			},
			'User berhasil diperbarui'
		);
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Get KPUM and Panwas List (PUBLIC)
 * GET /api/users/public/kpum-panwas
 */
export async function getKPUMPanwas(c) {
	try {
		const db = c.get('db');

		// Query users dengan role KPUM dan Panwas
		const userList = await db
			.select({
				id: users.id,
				npm: users.npm,
				full_name: users.full_name,
				email: users.email,
				prodi: users.prodi,
				angkatan: users.angkatan,
				role: users.role,
			})
			.from(users)
			.where(inArray(users.role, ['kpum', 'panwas']))
			.orderBy(users.role, users.full_name);

		// Kelompokkan berdasarkan role
		const kpumList = userList.filter((user) => user.role === 'kpum');
		const panwasList = userList.filter((user) => user.role === 'panwas');

		return successResponse({
			kpum: kpumList,
			panwas: panwasList,
			total: {
				kpum: kpumList.length,
				panwas: panwasList.length,
			},
		});
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Delete User
 * DELETE /api/users/:id
 */
export async function deleteUser(c) {
	try {
		const db = c.get('db');
		const currentUser = c.get('user');
		const userId = c.req.param('id');

		// Ambil user yang akan dihapus
		const [targetUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

		if (!targetUser) {
			return notFoundResponse('User tidak ditemukan');
		}

		// Check permission untuk delete
		if (!canManageUser(currentUser.role, targetUser.role)) {
			return forbiddenResponse('Anda tidak memiliki izin untuk menghapus user ini');
		}

		// Prevent deleting own account
		if (targetUser.id === currentUser.id) {
			return errorResponse('Anda tidak dapat menghapus akun Anda sendiri', 400);
		}

		// Superadmin bisa menghapus superadmin lain (tidak ada pembatasan)
		// KPUM hanya bisa hapus KPUM
		// Panwas hanya bisa hapus Panwas

		// Delete user
		await db.delete(users).where(eq(users.id, userId));

		return successResponse(null, 'User berhasil dihapus');
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}
