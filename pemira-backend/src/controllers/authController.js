import { setCookie, getCookie, deleteCookie } from 'hono/cookie';
import { eq, and } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { users, refreshTokens } from '../db/schema.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateAccessToken, generateRefreshToken, verifyToken, parseExpiresIn } from '../utils/jwt.js';
import { validateData, loginSchema, refreshTokenSchema } from '../utils/validation.js';
import { successResponse, errorResponse, unauthorizedResponse, safeErrorResponse } from '../utils/response.js';
import { sanitizeEmail } from '../utils/sanitize.js';
import { logAdminActivity, getClientIP, getUserAgent } from '../utils/auditLogger.js';

/**
 * Login Handler
 * POST /api/auth/login
 * Login menggunakan EMAIL bukan NPM
 */
export async function login(c) {
	try {
		const body = await c.req.json();
		const db = c.get('db');
		const accessSecret = c.env.JWT_ACCESS_SECRET;
		const refreshSecret = c.env.JWT_REFRESH_SECRET;
		const accessExpiresIn = c.env.JWT_ACCESS_EXPIRES_IN || '15m';
		const refreshExpiresIn = c.env.JWT_REFRESH_EXPIRES_IN || '7d';

		// SANITIZE INPUT FIRST
		const sanitizedBody = {
			email: sanitizeEmail(body.email || ''),
			password: body.password || '', // Password tidak perlu di-sanitize (akan di-hash)
		};

		// Validasi input
		const validation = validateData(loginSchema, sanitizedBody);
		if (!validation.success) {
			return errorResponse('Validasi gagal', 400, validation.errors, c.env);
		}

		const { email, password } = validation.data;

		// Cari user berdasarkan EMAIL
		const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

		if (!user) {
			// Log failed login attempt
			await logAdminActivity(db, {
				actorId: 'unknown',
				actorNpm: 'unknown',
				actorName: 'Unknown User',
				actorRole: 'unknown',
				action: 'login_failed',
				description: `Failed login attempt with email: ${email}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				status: 'failed',
				errorMessage: 'Email atau password salah',
			});
			return unauthorizedResponse('Email atau password salah', c.env);
		}

		// Verify password
		const isPasswordValid = await comparePassword(password, user.password);
		if (!isPasswordValid) {
			// Log failed login attempt
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'login_failed',
				description: `Failed login attempt - invalid password`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				status: 'failed',
				errorMessage: 'Email atau password salah',
			});
			return unauthorizedResponse('Email atau password salah', c.env);
		}

		// Generate tokens dengan secret dan expiry yang berbeda
		const accessToken = generateAccessToken(
			{
				id: user.id,
				npm: user.npm,
				full_name: user.full_name,
				email: user.email,
				role: user.role,
			},
			accessSecret,
			accessExpiresIn
		);

		const refreshTokenData = generateRefreshToken(
			{ id: user.id }, 
			refreshSecret,
			refreshExpiresIn
		);

		// Simpan refresh token ke database (admin/user)
		// PENTING: user_id diisi, mahasiswa_id WAJIB NULL
		await db.insert(refreshTokens).values({
			id: refreshTokenData.tokenId,
			user_id: user.id,
			mahasiswa_id: null, // Eksplisit set NULL untuk admin/user
			token: refreshTokenData.token,
			expires_at: refreshTokenData.expiresAt,
		});

		// Set HttpOnly Cookie for Refresh Token
		const isProduction = c.env.ENVIRONMENT === 'production';
		const refreshExpiresInMs = parseExpiresIn(refreshExpiresIn);

		const sameSite = isProduction ? 'None' : 'Lax';
		const secure = isProduction;

		setCookie(c, 'admin_refresh_token', refreshTokenData.token, {
			httpOnly: true,
			secure: secure, 
			sameSite: sameSite, 
			domain: isProduction ? '.pemira-fasilkom-unsika.tech' : undefined,
			path: '/',
			maxAge: Math.floor(refreshExpiresInMs / 1000),
		});

		// Log successful login
		await logAdminActivity(db, {
			actorId: user.id,
			actorNpm: user.npm,
			actorName: user.full_name,
			actorRole: user.role,
			action: 'login',
			description: `User ${user.full_name} (${user.role}) logged in successfully`,
			ipAddress: getClientIP(c),
			userAgent: getUserAgent(c),
			metadata: {
				email: user.email,
				prodi: user.prodi,
			},
			status: 'success',
		});

		// Return response tanpa password dan tanpa refresh_token (karena sudah di cookie)
		return successResponse(
			{
				user: {
					id: user.id,
					npm: user.npm,
					full_name: user.full_name,
					email: user.email,
					prodi: user.prodi,
					angkatan: user.angkatan,
					role: user.role,
				},
				access_token: accessToken,
				// refresh_token: refreshTokenData.token, // Removed
				token_type: 'Bearer',
				expires_in: accessExpiresIn,
			},
			'Login berhasil',
			200,
			c // Pass context for cookies
		);
	} catch (error) {
		// Use safeErrorResponse for automatic sanitization in production
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Refresh Token Handler
 * POST /api/auth/refresh
 */
export async function refresh(c) {
	try {
		const db = c.get('db');
		const accessSecret = c.env.JWT_ACCESS_SECRET;
		const refreshSecret = c.env.JWT_REFRESH_SECRET;
		const accessExpiresIn = c.env.JWT_ACCESS_EXPIRES_IN || '15m';

		// Try to get token from cookie first, then body (fallback)
		const cookieToken = getCookie(c, 'admin_refresh_token');
		let bodyToken;
		try {
			// Optional body parsing
			if (c.req.header('content-type')?.includes('application/json')) {
				const body = await c.req.json();
				bodyToken = body.refresh_token || body.refreshToken;
			}
		} catch (e) {
			// Ignore
		}

		const refresh_token = cookieToken || bodyToken;

		if (!refresh_token) {
			return unauthorizedResponse('Refresh token tidak ditemukan (Cookie/Body)');
		}

		// Verify refresh token dengan refresh secret
		let decoded;
		try {
			decoded = verifyToken(refresh_token, refreshSecret);
		} catch (error) {
			return unauthorizedResponse('Refresh token tidak valid atau sudah kadaluarsa');
		}

	// Cek apakah refresh token ada di database dan milik user (bukan mahasiswa)
	const [tokenRecord] = await db
		.select()
		.from(refreshTokens)
		.where(eq(refreshTokens.token, refresh_token))
		.limit(1);

	if (!tokenRecord) {
		// Reuse Detection Logic could go here (if token valid but not in DB, it might be reused)
		return unauthorizedResponse('Refresh token tidak ditemukan (Revoked/Invalid)');
	}

	// Validasi KRITIS: pastikan ini token untuk user (admin), bukan mahasiswa
	if (tokenRecord.user_id === null || tokenRecord.mahasiswa_id !== null) {
		return unauthorizedResponse('Refresh token tidak valid. Token mahasiswa tidak dapat digunakan di endpoint admin.');
	}

	console.log(`🔄 Refresh token request for user_id: ${tokenRecord.user_id}`);
		
		// Cek apakah token sudah expired
		if (new Date(tokenRecord.expires_at) < new Date()) {
			// Hapus token yang expired
			await db.delete(refreshTokens).where(eq(refreshTokens.id, tokenRecord.id));
			return unauthorizedResponse('Refresh token sudah kadaluarsa');
		}

		// Ambil data user
		const [user] = await db
			.select()
			.from(users)
			.where(eq(users.id, tokenRecord.user_id))
			.limit(1);

		if (!user) {
			return unauthorizedResponse('User tidak ditemukan');
		}

		// Generate access token baru
		const newAccessToken = generateAccessToken(
			{
				id: user.id,
				npm: user.npm,
				full_name: user.full_name,
				email: user.email,
				role: user.role,
			},
			accessSecret,
			accessExpiresIn
		);

		// === TOKEN ROTATION ===
		// 1. Generate new refresh token
		const refreshExpiresIn = c.env.JWT_REFRESH_EXPIRES_IN || '7d';
		const newRefreshTokenData = generateRefreshToken(
			{ id: user.id },
			refreshSecret,
			refreshExpiresIn
		);

		// 2. Delete OLD token
		await db.delete(refreshTokens).where(eq(refreshTokens.id, tokenRecord.id));

		// 3. Insert NEW token
		await db.insert(refreshTokens).values({
			id: newRefreshTokenData.tokenId,
			user_id: user.id,
			mahasiswa_id: null,
			token: newRefreshTokenData.token,
			expires_at: newRefreshTokenData.expiresAt,
		});

		// 4. Set NEW Cookie
		const isProduction = c.env.ENVIRONMENT === 'production';
		const refreshExpiresInMs = parseExpiresIn(refreshExpiresIn);

		const sameSite = isProduction ? 'None' : 'Lax';
		const secure = isProduction;

		setCookie(c, 'admin_refresh_token', newRefreshTokenData.token, {
			httpOnly: true,
			secure: secure,
			sameSite: sameSite,
			domain: isProduction ? '.pemira-fasilkom-unsika.tech' : undefined,
			path: '/',
			maxAge: Math.floor(refreshExpiresInMs / 1000),
		});

		return successResponse(
			{
				access_token: newAccessToken,
				token_type: 'Bearer',
				expires_in: accessExpiresIn,
			},
			'Token berhasil di-refresh',
			200,
			c
		);
	} catch (error) {
		console.error('Refresh token error:', error);
		return errorResponse('Refresh token gagal: ' + error.message, 500);
	}
}

/**
 * Logout Handler (Admin/User)
 * POST /api/auth/logout
 * 
 * Best Practice:
 * - Logout tetap berhasil meskipun refresh token tidak valid/expired
 * - Menghapus semua refresh token milik user untuk keamanan
 * - Client harus menghapus token dari localStorage/sessionStorage
 */
export async function logout(c) {
	try {
		const db = c.get('db');
		const user = c.get('user');

		console.log(`🔒 Logout request from user ${user.id} (${user.email})`);

		// Validasi: Pastikan user bukan mahasiswa
		if (user.role === 'mahasiswa') {
			return errorResponse('Endpoint ini hanya untuk admin/user. Gunakan /api/mahasiswa/auth/logout', 403);
		}

		// Hitung berapa token yang akan dihapus
		// HANYA cari berdasarkan user_id (tidak perlu cek mahasiswa_id = null)
		const existingTokens = await db
			.select({ id: refreshTokens.id })
			.from(refreshTokens)
			.where(eq(refreshTokens.user_id, user.id));

		const tokenCount = existingTokens.length;
		console.log(`📊 Found ${tokenCount} refresh token(s) for user ${user.id}`);

		if (tokenCount > 0) {
			// Hapus SEMUA refresh token milik user ini dari database
			await db
				.delete(refreshTokens)
				.where(eq(refreshTokens.user_id, user.id));

			console.log(`✅ Successfully deleted ${tokenCount} refresh token(s)`);
		}

		// Log logout activity
		// await logAdminActivity(db, {
		// 	actorId: user.id,
		// 	actorNpm: user.npm,
		// 	actorName: user.full_name || 'Unknown',
		// 	actorRole: user.role,
		// 	action: 'logout',
		// 	description: `User logged out successfully. ${tokenCount} session(s) cleared.`,
		// 	ipAddress: getClientIP(c),
		// 	userAgent: getUserAgent(c),
		// 	metadata: {
		// 		tokens_cleared: tokenCount,
		// 	},
		// 	status: 'success',
		// });

		// Clear Cookie
		const isProduction = c.env.ENVIRONMENT === 'production';
		const sameSite = isProduction ? 'None' : 'Lax';
		const secure = isProduction;

		deleteCookie(c, 'admin_refresh_token', {
			path: '/',
			secure: secure,
			sameSite: sameSite,
			domain: isProduction ? '.pemira-fasilkom-unsika.tech' : undefined,
		});

		return successResponse(
			{
				message: tokenCount > 0 
					? `Logout berhasil. Anda telah keluar dari ${tokenCount} sesi.`
					: 'Logout berhasil. Tidak ada sesi aktif yang dihapus.',
				tokens_cleared: tokenCount,
				user_id: user.id,
				user_email: user.email,
			},
			'Logout berhasil',
			200,
			c
		);
	} catch (error) {
		console.error('Logout error:', error);
		
		// Tetap return success response meskipun ada error
		// Karena logout harus tetap berhasil di client side
		return successResponse(
			{
				message: 'Logout berhasil. Pastikan Anda menghapus token di client.',
				warning: 'Terjadi error saat menghapus token dari server.',
				error_detail: error.message,
			},
			'Logout berhasil'
		);
	}
}

/**
 * Get Current User
 * GET /api/auth/me
 */
export async function getCurrentUser(c) {
	try {
		const db = c.get('db');
		const currentUser = c.get('user');

		// Ambil data lengkap user dari database
		const [user] = await db
			.select()
			.from(users)
			.where(eq(users.id, currentUser.id))
			.limit(1);

		if (!user) {
			return unauthorizedResponse('User tidak ditemukan');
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
		});
	} catch (error) {
		console.error('Get current user error:', error);
		return errorResponse('Gagal mengambil data user: ' + error.message, 500);
	}
}
