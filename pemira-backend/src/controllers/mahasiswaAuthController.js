import { z } from 'zod';
import { setCookie, getCookie, deleteCookie } from 'hono/cookie';
import { eq, and, gt } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { mahasiswa, otpVerifications, schedules, refreshTokens } from '../db/schema.js';
import {
	successResponse,
	errorResponse,
	validationErrorResponse,
	safeErrorResponse,
} from '../utils/response.js';
import { generateOTP, sendOTPEmail, isValidOTPFormat } from '../utils/email.js';
import { hashPassword } from '../utils/password.js';
import { passwordSchema } from '../utils/validation.js';
import { isScheduleActive, SCHEDULE_TYPES } from '../utils/schedule.js';
import { sanitizeEmail } from '../utils/sanitize.js';
import { logMahasiswaActivity, getClientIP, getUserAgent } from '../utils/auditLogger.js';

/**
 * Schema validasi untuk request OTP
 */
const requestOTPSchema = z.object({
	email: z.string().email('Email tidak valid').min(1, 'Email wajib diisi'),
});

/**
 * Schema validasi untuk verify OTP
 */
const verifyOTPSchema = z.object({
	email: z.string().email('Email tidak valid').min(1, 'Email wajib diisi'),
	otp_code: z.string().length(6, 'Kode OTP harus 6 digit'),
});

/**
 * Schema validasi untuk complete registration
 */
const completeRegistrationSchema = z.object({
	email: z.string().email('Email tidak valid').min(1, 'Email wajib diisi'),
	otp_code: z.string().length(6, 'Kode OTP harus 6 digit'),
	password: passwordSchema,
	confirm_password: z.string().min(1, 'Konfirmasi password wajib diisi'),
}).refine((data) => data.password === data.confirm_password, {
	message: 'Password dan konfirmasi password tidak cocok',
	path: ['confirm_password'],
});

/**
 * Helper: Validate data with Zod schema
 */
function validateData(schema, data) {
	try {
		const validated = schema.parse(data);
		return { success: true, data: validated };
	} catch (error) {
		if (error instanceof z.ZodError) {
			return {
				success: false,
				errors: error.errors.map((err) => ({
					field: err.path.join('.'),
					message: err.message,
				})),
			};
		}
		return { success: false, errors: [{ message: error.message }] };
	}
}

/**
 * STEP 1: Request OTP
 * POST /api/mahasiswa/register/request-otp
 * Public endpoint (no auth required)
 * 
 * Flow:
 * 1. Mahasiswa memasukkan email kampus
 * 2. Cek apakah email ada di tabel mahasiswa
 * 3. Cek apakah status = 'dps'
 * 4. Generate OTP dan kirim ke email
 */
export async function requestOTP(c) {
	try {
		const db = c.get('db');
		const body = await c.req.json();

		const fromEmail = c.env.SYSTEM_EMAIL || 'noreply@pemira-fasilkom-unsika.tech';
		const smtpConfig = {
			host: c.env.SMTP_HOST,
			port: c.env.SMTP_PORT,
			user: c.env.SMTP_USER,
			pass: c.env.SMTP_PASS,
		};

		// ===== CEK SCHEDULE REGISTRASI TERLEBIH DAHULU =====
		const scheduleCheck = await isScheduleActive(db, SCHEDULE_TYPES.REGISTER);
		if (!scheduleCheck.isActive) {
			return errorResponse(scheduleCheck.message, 403);
		}
		// ===================================================

		// SANITIZE INPUT FIRST
		const sanitizedBody = {
			email: sanitizeEmail(body.email || ''),
		};

		// Validasi input
		const validation = validateData(requestOTPSchema, sanitizedBody);
		if (!validation.success) {
			return validationErrorResponse(
				'Validasi gagal',
				validation.errors,
				c.env
			);
		}

		const { email } = validation.data;

		// Cek apakah email ada di tabel mahasiswa
		const [existingMahasiswa] = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.email, email))
			.limit(1);

		if (!existingMahasiswa) {
			return errorResponse(
				'Email tidak terdaftar. Hubungi KPUM untuk mendaftar sebagai DPS terlebih dahulu.',
				404
			);
		}

		// Cek status mahasiswa
		if (existingMahasiswa.status !== 'dps') {
			if (existingMahasiswa.status === 'dpt') {
				return errorResponse(
					'Anda sudah terdaftar sebagai DPT. Silakan login.',
					400
				);
			}
			if (existingMahasiswa.status === 'voted') {
				return errorResponse(
					'Anda sudah melakukan voting. Tidak dapat melakukan registrasi ulang.',
					400
				);
			}
			return errorResponse(
				'Status Anda tidak valid untuk registrasi. Hubungi KPUM untuk informasi lebih lanjut.',
				400
			);
			// if (existingMahasiswa.status === 'tidak_mendaftar' || existingMahasiswa.status === 'ditolak' || existingMahasiswa.status === 'banned') {
			// 	return errorResponse(
			// 		'Status Anda tidak valid untuk registrasi.',
			// 		403
			// 	);
			// }
		}

		// Cek apakah ada OTP yang masih valid (belum expired) dalam 1 menit terakhir
		const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
		const [recentOTP] = await db
			.select()
			.from(otpVerifications)
			.where(
				and(
					eq(otpVerifications.email, email),
					gt(otpVerifications.created_at, oneMinuteAgo)
				)
			)
			.orderBy(otpVerifications.created_at)
			.limit(1);

		if (recentOTP) {
			return errorResponse(
				'Kode OTP baru saja dikirim. Silakan tunggu 1 menit sebelum meminta kode OTP baru.',
				429
			);
		}

		// Generate OTP
		const otpCode = generateOTP();
		const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 menit

		console.log('🔐 Generated OTP:', otpCode);
		console.log('📧 Email:', email);
		console.log('⏰ Expires at:', expiresAt);

		// Simpan OTP ke database
		try {
			const otpData = {
				id: uuidv4(),
				email: email,
				otp_code: otpCode,
				expires_at: expiresAt,
				is_verified: false,
				attempts: 0,
			};
			
			console.log('💾 Saving OTP to database:', otpData);
			
			const insertResult = await db.insert(otpVerifications).values(otpData);
			
			console.log('✅ OTP saved to database successfully!', insertResult);
			
			// Verifikasi data tersimpan
			const [savedOTP] = await db
				.select()
				.from(otpVerifications)
				.where(eq(otpVerifications.email, email))
				.orderBy(otpVerifications.created_at)
				.limit(1);
			
			if (savedOTP) {
				console.log('✅ Verified OTP in database:', savedOTP);
			} else {
				console.error('❌ OTP not found in database after insert!');
			}
		} catch (dbError) {
			console.error('❌ Database insert error:', dbError);
			return errorResponse(
				'Gagal menyimpan OTP ke database: ' + dbError.message,
				500
			);
		}

		// Kirim OTP via email dengan Brevo SMTP
		console.log('📧 Sending OTP email to:', email);
		const emailSent = await sendOTPEmail(email, otpCode, fromEmail, smtpConfig);

		if (!emailSent) {
			// Log failed OTP request
			await logMahasiswaActivity(db, {
				actorId: existingMahasiswa.id,
				actorNpm: existingMahasiswa.npm,
				actorName: existingMahasiswa.full_name,
				action: 'request_otp_registration_failed',
				description: `Failed to send OTP email during registration`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					email: email,
					prodi: existingMahasiswa.prodi,
					error: 'Email sending failed',
				},
				status: 'failed',
				errorMessage: 'Gagal mengirim email OTP',
			});
			
			return errorResponse(
				'Gagal mengirim email OTP. Silakan coba lagi.',
				500
			);
		}

		// Log successful OTP request
		await logMahasiswaActivity(db, {
			actorId: existingMahasiswa.id,
			actorNpm: existingMahasiswa.npm,
			actorName: existingMahasiswa.full_name,
			action: 'request_otp_registration',
			description: `Requested OTP for registration`,
			ipAddress: getClientIP(c),
			userAgent: getUserAgent(c),
			metadata: {
				email: email,
				prodi: existingMahasiswa.prodi,
				expires_in: '10 menit',
			},
			status: 'success',
		});

		return successResponse(
			{
				email: email,
				message: 'Kode OTP telah dikirim ke email Anda',
				expires_in: '10 menit',
			},
			'OTP berhasil dikirim'
		);
	} catch (error) {
		console.error('Request OTP error:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * STEP 2: Verify OTP
 * POST /api/mahasiswa/register/verify-otp
 * Public endpoint (no auth required)
 * 
 * Flow:
 * 1. Mahasiswa memasukkan email dan kode OTP
 * 2. Verifikasi OTP valid dan belum expired
 * 3. Mark OTP as verified
 */
export async function verifyOTP(c) {
	try {
		const db = c.get('db');
		const body = await c.req.json();

		// ===== CEK SCHEDULE REGISTRASI TERLEBIH DAHULU =====
		const scheduleCheck = await isScheduleActive(db, SCHEDULE_TYPES.REGISTER);
		if (!scheduleCheck.isActive) {
			return errorResponse(scheduleCheck.message, 403);
		}
		// ===================================================

		const sanitizedBody = {
		email: sanitizeEmail(body.email || ''),
		otp_code: (body.otp_code || '').replace(/\D/g, ''), // Only numbers
	};

		// Validasi input
		const validation = validateData(verifyOTPSchema, sanitizedBody);
		if (!validation.success) {
			return validationErrorResponse(
				'Validasi gagal',
				validation.errors,
				c.env
			);
		}

		const { email, otp_code } = validation.data;

		// Validasi format OTP
		if (!isValidOTPFormat(otp_code)) {
			return errorResponse('Format kode OTP tidak valid. Harus 6 digit angka.', 400);
		}

		// Cari OTP yang belum verified dan belum expired
		const now = new Date();
		const [otpRecord] = await db
			.select()
			.from(otpVerifications)
			.where(
				and(
					eq(otpVerifications.email, email),
					eq(otpVerifications.otp_code, otp_code),
					eq(otpVerifications.is_verified, false),
					gt(otpVerifications.expires_at, now)
				)
			)
			.orderBy(otpVerifications.created_at)
			.limit(1);

		if (!otpRecord) {
			// Increment attempts jika OTP ditemukan tapi salah
			const [existingOTP] = await db
				.select()
				.from(otpVerifications)
				.where(
					and(
						eq(otpVerifications.email, email),
						gt(otpVerifications.expires_at, now)
					)
				)
				.orderBy(otpVerifications.created_at)
				.limit(1);

			if (existingOTP) {
				const newAttempts = existingOTP.attempts + 1;
				
				await db
					.update(otpVerifications)
					.set({ 
						attempts: newAttempts,
						updated_at: new Date()
					})
					.where(eq(otpVerifications.id, existingOTP.id));

				if (newAttempts >= 3) {
					return errorResponse(
						'Terlalu banyak percobaan gagal. Silakan minta kode OTP baru.',
						429
					);
				}

				return errorResponse(
					`Kode OTP salah. Sisa percobaan: ${3 - newAttempts}`,
					400
				);
			}

			return errorResponse(
				'Kode OTP tidak valid atau sudah expired. Silakan minta kode OTP baru.',
				400
			);
		}

		// Mark OTP as verified
		await db
			.update(otpVerifications)
			.set({ 
				is_verified: true,
				updated_at: new Date()
			})
			.where(eq(otpVerifications.id, otpRecord.id));

		// Get mahasiswa data for logging
		const [mhsData] = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.email, email))
			.limit(1);

		// Log successful OTP verification
		if (mhsData) {
			await logMahasiswaActivity(db, {
				actorId: mhsData.id,
				actorNpm: mhsData.npm,
				actorName: mhsData.full_name,
				action: 'verify_otp_registration',
				description: `Successfully verified OTP for registration`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					email: email,
					prodi: mhsData.prodi,
				},
				status: 'success',
			});
		}

		return successResponse(
			{
				email: email,
				verified: true,
				message: 'Kode OTP valid. Silakan lanjutkan dengan membuat password.',
			},
			'Verifikasi OTP berhasil'
		);
	} catch (error) {
		console.error('Verify OTP error:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * STEP 3: Complete Registration (Set Password)
 * POST /api/mahasiswa/register/complete
 * Public endpoint (no auth required)
 * 
 * Flow:
 * 1. Mahasiswa memasukkan email, OTP, password, dan confirm password
 * 2. Verifikasi OTP sudah di-verify
 * 3. Set password di tabel mahasiswa
 * 4. Update status dari 'dps' menjadi 'dpt'
 */
export async function completeRegistration(c) {
	try {
		const db = c.get('db');
		const body = await c.req.json();

		const sanitizedBody = {
			email: sanitizeEmail(body.email || ''),
			otp_code: (body.otp_code || '').replace(/\D/g, ''),
			password: body.password || '',
			confirm_password: body.confirm_password || '',
		};

		// ===== CEK SCHEDULE REGISTRASI TERLEBIH DAHULU =====
		const scheduleCheck = await isScheduleActive(db, SCHEDULE_TYPES.REGISTER);
		if (!scheduleCheck.isActive) {
			return errorResponse(scheduleCheck.message, 403);
		}
		// ===================================================

		// Validasi input
		const validation = validateData(completeRegistrationSchema, sanitizedBody);
		if (!validation.success) {
			return validationErrorResponse(
				'Validasi gagal',
				validation.errors,
				c.env
			);
		}

		const { email, otp_code, password } = validation.data;

		// Cek apakah OTP sudah di-verify
		const now = new Date();
		const [otpRecord] = await db
			.select()
			.from(otpVerifications)
			.where(
				and(
					eq(otpVerifications.email, email),
					eq(otpVerifications.otp_code, otp_code),
					eq(otpVerifications.is_verified, true),
					gt(otpVerifications.expires_at, now)
				)
			)
			.orderBy(otpVerifications.created_at)
			.limit(1);

		if (!otpRecord) {
			return errorResponse(
				'Kode OTP tidak valid atau belum diverifikasi. Silakan verifikasi OTP terlebih dahulu.',
				400
			);
		}

		// Ambil data mahasiswa
		const [existingMahasiswa] = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.email, email))
			.limit(1);

		if (!existingMahasiswa) {
			return errorResponse('Data mahasiswa tidak ditemukan', 404);
		}

		// Cek status mahasiswa masih DPS
		if (existingMahasiswa.status !== 'dps') {
			if (existingMahasiswa.status === 'dpt') {
				return errorResponse(
					'Anda sudah terdaftar sebagai DPT. Silakan login.',
					400
				);
			}
			return errorResponse(
				'Status Anda tidak valid untuk registrasi. Hubungi KPUM untuk informasi lebih lanjut.',
				400
			);
		}

		// Hash password
		const hashedPassword = await hashPassword(password);

		// Update mahasiswa: set password dan ubah status ke DPT
		await db
			.update(mahasiswa)
			.set({
				password: hashedPassword,
				status: 'dpt',
				updated_at: new Date(),
			})
			.where(eq(mahasiswa.id, existingMahasiswa.id));

		// Hapus OTP yang sudah digunakan (optional, untuk keamanan)
		await db
			.delete(otpVerifications)
			.where(eq(otpVerifications.id, otpRecord.id));

		// Log successful registration completion
		await logMahasiswaActivity(db, {
			actorId: existingMahasiswa.id,
			actorNpm: existingMahasiswa.npm,
			actorName: existingMahasiswa.full_name,
			action: 'complete_registration',
			description: `Completed registration - status changed from DPS to DPT`,
			ipAddress: getClientIP(c),
			userAgent: getUserAgent(c),
			metadata: {
				email: existingMahasiswa.email,
				prodi: existingMahasiswa.prodi,
				angkatan: existingMahasiswa.angkatan,
				old_status: 'dps',
				new_status: 'dpt',
			},
			status: 'success',
		});

		return successResponse(
			{
				npm: existingMahasiswa.npm,
				full_name: existingMahasiswa.full_name,
				email: existingMahasiswa.email,
				status: 'dpt',
				message: 'Registrasi berhasil! Anda sekarang dapat login dengan email dan password Anda.',
			},
			'Registrasi berhasil',
			201
		);
	} catch (error) {
		console.error('Complete registration error:', error);
		
		// Log failed registration
		try {
			const [mhsData] = await db
				.select()
				.from(mahasiswa)
				.where(eq(mahasiswa.email, body.email))
				.limit(1);
			
			if (mhsData) {
				await logMahasiswaActivity(db, {
					actorId: mhsData.id,
					actorNpm: mhsData.npm,
					actorName: mhsData.full_name,
					action: 'complete_registration_failed',
					description: `Failed to complete registration`,
					ipAddress: getClientIP(c),
					userAgent: getUserAgent(c),
					status: 'failed',
					errorMessage: error.message,
				});
			}
		} catch (logError) {
			console.error('Failed to log registration error:', logError);
		}
		
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Login Mahasiswa
 * POST /api/mahasiswa/auth/login
 * Public endpoint (no auth required)
 * 
 * Mahasiswa login menggunakan email dan password
 */
export async function loginMahasiswa(c) {
	try {
		const db = c.get('db');
		const body = await c.req.json();

		const sanitizedBody = {
			email: sanitizeEmail(body.email || ''),
			password: body.password || '',
		};
		const { comparePassword } = await import('../utils/password.js');
		const { generateAccessToken, generateRefreshToken, parseExpiresIn } = await import('../utils/jwt.js');

		// Validasi input
		const loginSchema = z.object({
			email: z.string().email('Email tidak valid').min(1, 'Email wajib diisi'),
			password: z.string().min(1, 'Password wajib diisi'),
		});

		const validation = validateData(loginSchema, sanitizedBody);
		if (!validation.success) {
			return validationErrorResponse('Validasi gagal', validation.errors, c.env);
		}

		const { email, password } = validation.data;

		// Cari mahasiswa berdasarkan email
		const [mhs] = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.email, email))
			.limit(1);

		if (!mhs) {
			return errorResponse('Email atau password salah', 401);
		}

		// Cek apakah password sudah di-set
		if (!mhs.password) {
			return errorResponse(
				'Akun Anda belum memiliki password. Silakan lakukan registrasi terlebih dahulu.',
				400
			);
		}

		// Cek status mahasiswa
		if (mhs.status === 'dps') {
			return errorResponse(
				'Akun Anda masih berstatus DPS. Silakan lakukan registrasi untuk menjadi DPT.',
				403
			);
		}

		if (mhs.status === 'tidak_mendaftar') {
			return errorResponse(
				'Status Anda ditolak. Hubungi KPUM untuk informasi lebih lanjut.',
				403
			);
		}

		// Verify password
		const isPasswordValid = await comparePassword(password, mhs.password);
		if (!isPasswordValid) {
			// Log failed login
			await logMahasiswaActivity(db, {
				actorId: mhs.id,
				actorNpm: mhs.npm,
				actorName: mhs.full_name,
				action: 'login_failed',
				description: `Failed login attempt - invalid password`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				status: 'failed',
				errorMessage: 'Email atau password salah',
			});
			return errorResponse('Email atau password salah', 401);
		}

		// Generate tokens
		const accessSecret = c.env.JWT_ACCESS_SECRET;
		const refreshSecret = c.env.JWT_REFRESH_SECRET;
		const accessExpiresIn = c.env.MAHASISWA_ACCESS_EXPIRES_IN || '15m';
		const refreshExpiresIn = c.env.MAHASISWA_REFRESH_EXPIRES_IN || '7d';

		const accessToken = generateAccessToken(
			{
				id: mhs.id,
				npm: mhs.npm,
				email: mhs.email,
				role: 'mahasiswa', // Special role untuk mahasiswa
			},
			accessSecret,
			accessExpiresIn
		);

		const refreshTokenData = generateRefreshToken(
			{ id: mhs.id },
			refreshSecret,
			refreshExpiresIn
		);

		// Simpan refresh token ke database (mahasiswa)
		// PENTING: mahasiswa_id diisi, user_id WAJIB NULL
		await db.insert(refreshTokens).values({
			id: refreshTokenData.tokenId,
			mahasiswa_id: mhs.id,
			user_id: null, // Eksplisit set NULL untuk mahasiswa
			token: refreshTokenData.token,
			expires_at: refreshTokenData.expiresAt,
		});

		// Set HttpOnly Cookie for Refresh Token
		const isProduction = c.env.ENVIRONMENT === 'production';
		const url = new URL(c.req.url);
		const hostname = url.hostname;
		
		// Determine cookie domain and security settings
		// Default to production domain, but allow workers.dev for testing
		let cookieDomain = isProduction ? '.pemira-fasilkom-unsika.tech' : undefined;
		if (isProduction && hostname.includes('workers.dev')) {
			cookieDomain = undefined; // HostOnly cookie for workers.dev
		}

		console.log(`🍪 Setting cookie. Env: ${c.env.ENVIRONMENT}, Host: ${hostname}, Domain: ${cookieDomain}`);
		
		const refreshExpiresInMs = parseExpiresIn(refreshExpiresIn);

		// Use Lax for dev (HTTP) and None for prod (HTTPS/Cross-Site)
		// Secure must be true if SameSite=None
		const sameSite = isProduction ? 'None' : 'Lax';
		const secure = isProduction;

		setCookie(c, 'mahasiswa_refresh_token', refreshTokenData.token, {
			httpOnly: true,
			secure: secure, 
			sameSite: sameSite, 
			domain: cookieDomain,
			path: '/',
			maxAge: Math.floor(refreshExpiresInMs / 1000),
		});

		// Log successful login
		await logMahasiswaActivity(db, {
			actorId: mhs.id,
			actorNpm: mhs.npm,
			actorName: mhs.full_name,
			action: 'login',
			description: `Mahasiswa ${mhs.full_name} logged in successfully`,
			ipAddress: getClientIP(c),
			userAgent: getUserAgent(c),
			metadata: {
				email: mhs.email,
				prodi: mhs.prodi,
				status: mhs.status,
			},
			status: 'success',
		});

		// Return response (WITHOUT refresh_token in body)
		return successResponse(
			{
				access_token: accessToken,
				token_type: 'Bearer',
				expires_in: accessExpiresIn,
				mahasiswa: {
					id: mhs.id,
					npm: mhs.npm,
					full_name: mhs.full_name,
					email: mhs.email,
					prodi: mhs.prodi,
					angkatan: mhs.angkatan,
					status: mhs.status,
				},
			},
			'Login berhasil',
			200,
			c // Pass context to preserve headers (cookies)
		);
	} catch (error) {
		console.error('Login mahasiswa error:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Refresh Token Mahasiswa
 * POST /api/mahasiswa/auth/refresh
 * Protected endpoint (requires mahasiswa authentication)
 * 
 * Mahasiswa refresh access token menggunakan refresh token
 */
export async function refreshTokenMahasiswa(c) {
	try {
		const db = c.get('db');
		// const mahasiswaAuth = c.get('mahasiswa'); // Removed: Refresh token endpoint is public/protected by token itself, not access token
		
		// Try to get token from cookie first, then body
		const cookieToken = getCookie(c, 'mahasiswa_refresh_token');

		let bodyToken;
		try {
			const body = await c.req.json();
			bodyToken = body.refresh_token || body.refreshToken;
		} catch (e) {
			// Ignore json parse error if body is empty
		}

		const refreshToken = cookieToken || bodyToken;

		if (!refreshToken) {
			console.error('❌ Refresh token missing: Cookie not found and Body empty');
			return errorResponse('Refresh token missing (Cookie/Body)', 401);
		}

		const { verifyToken, generateAccessToken, generateRefreshToken, parseExpiresIn } = await import('../utils/jwt.js');

		// Verifikasi refresh token
		const refreshSecret = c.env.JWT_REFRESH_SECRET;
		let decoded;
		try {
			decoded = verifyToken(refreshToken, refreshSecret);
		} catch (error) {
			console.error('❌ Refresh token invalid/expired (JWT verify failed):', error.message);
			return errorResponse(`Refresh token invalid: ${error.message}`, 401);
		}

		const [tokenRecord] = await db
			.select()
			.from(refreshTokens)
			.where(eq(refreshTokens.token, refreshToken))
			.limit(1);

		if (!tokenRecord) {
			console.error('❌ Refresh token not found in database');
			return errorResponse('Refresh token not found in database', 401);
		}

		// Validasi: pastikan token milik mahasiswa (bukan user/admin)
		if (tokenRecord.user_id !== null || tokenRecord.mahasiswa_id === null) {
			console.error('❌ Refresh token owner mismatch (expected mahasiswa, got user/admin)');
			return errorResponse('Refresh token owner mismatch', 401);
		}

		// Validasi: pastikan token milik mahasiswa yang sesuai dengan token
		if (tokenRecord.mahasiswa_id !== decoded.id) {
			console.error(`❌ Refresh token ID mismatch: DB(${tokenRecord.mahasiswa_id}) vs JWT(${decoded.id})`);
			return errorResponse('Refresh token ID mismatch', 401);
		}

		console.log(`🔄 Refresh token request for mahasiswa_id: ${tokenRecord.mahasiswa_id}`);

		// Cek apakah token sudah expired
		const now = new Date();
		if (now > new Date(tokenRecord.expires_at)) {
			console.error(`❌ Refresh token expired in DB. ExpiresAt: ${tokenRecord.expires_at}, Now: ${now}`);
			await db.delete(refreshTokens).where(eq(refreshTokens.id, tokenRecord.id));
			return errorResponse('Refresh token expired in database', 401);
		}

		// Ambil data mahasiswa terbaru
		const [mhs] = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.id, tokenRecord.mahasiswa_id))
			.limit(1);

		if (!mhs) {
			return errorResponse('Mahasiswa tidak ditemukan', 404);
		}

		if (mhs.status === 'dps') {
			return errorResponse('Status Anda masih DPS. Tidak dapat melanjutkan.', 403);
		}

		// Generate Access Token Baru
		const accessSecret = c.env.JWT_ACCESS_SECRET;
		const accessExpiresIn = c.env.MAHASISWA_ACCESS_EXPIRES_IN || '1m';

		const accessToken = generateAccessToken(
			{
				id: mhs.id,
				npm: mhs.npm,
				email: mhs.email,
				role: 'mahasiswa',
			},
			accessSecret,
			accessExpiresIn
		);

		// Refresh Token Rotation (Generate token baru, hapus yang lama)
		const refreshExpiresIn = c.env.MAHASISWA_REFRESH_EXPIRES_IN || '15m';
		const newRefreshTokenData = generateRefreshToken(
			{ id: mhs.id },
			c.env.JWT_REFRESH_SECRET,
			refreshExpiresIn
		);

		// Hapus token lama
		await db.delete(refreshTokens).where(eq(refreshTokens.id, tokenRecord.id));

		// Simpan token baru
		await db.insert(refreshTokens).values({
			id: newRefreshTokenData.tokenId,
			mahasiswa_id: mhs.id,
			user_id: null,
			token: newRefreshTokenData.token,
			expires_at: newRefreshTokenData.expiresAt,
		});
		// Set New HttpOnly Cookie
		const isProduction = c.env.ENVIRONMENT === 'production';
		const url = new URL(c.req.url);
		const hostname = url.hostname;
		
		// Determine cookie domain and security settings
		// Default to production domain, but allow workers.dev for testing
		let cookieDomain = isProduction ? '.pemira-fasilkom-unsika.tech' : undefined;
		if (isProduction && hostname.includes('workers.dev')) {
			cookieDomain = undefined; // HostOnly cookie for workers.dev
		}

		const refreshExpiresInMs = parseExpiresIn(refreshExpiresIn);
		
		// Use Lax for dev (HTTP) and None for prod (HTTPS/Cross-Site)
		const sameSite = isProduction ? 'None' : 'Lax';
		const secure = isProduction;

		setCookie(c, 'mahasiswa_refresh_token', newRefreshTokenData.token, {
			httpOnly: true,
			secure: secure,
			sameSite: sameSite,
			domain: cookieDomain,
			path: '/',
			maxAge: Math.floor(refreshExpiresInMs / 1000),
		});

		return successResponse(
			{
				access_token: accessToken,
				token_type: 'Bearer',
				expires_in: accessExpiresIn,
				// refresh_token: newRefreshTokenData.token, // Removed for security
			},
			'Refresh token berhasil',
			200,
			c // Pass context to preserve headers (cookies)
		);
	} catch (error) {
		console.error('Refresh token mahasiswa error:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Get Current Mahasiswa
 * GET /api/mahasiswa/auth/me
 * Protected endpoint (requires mahasiswa authentication)
 * 
 * Mendapatkan data mahasiswa yang sedang login
 */
export async function getCurrentMahasiswa(c) {
	try {
		const db = c.get('db');
		const mahasiswaAuth = c.get('mahasiswa'); // From authMahasiswaMiddleware

		if (!mahasiswaAuth || !mahasiswaAuth.id) {
			return errorResponse('Data mahasiswa tidak ditemukan di token', 401);
		}

		// Get mahasiswa data from database
		const [mhs] = await db
			.select({
				id: mahasiswa.id,
				npm: mahasiswa.npm,
				full_name: mahasiswa.full_name,
				email: mahasiswa.email,
				prodi: mahasiswa.prodi,
				angkatan: mahasiswa.angkatan,
				status: mahasiswa.status,
				created_at: mahasiswa.created_at,
				updated_at: mahasiswa.updated_at,
			})
			.from(mahasiswa)
			.where(eq(mahasiswa.id, mahasiswaAuth.id))
			.limit(1);

		if (!mhs) {
			return errorResponse('Mahasiswa tidak ditemukan', 404);
		}

		return successResponse(mhs, 'Data mahasiswa berhasil diambil');
	} catch (error) {
		console.error('Error getting current mahasiswa:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Logout Mahasiswa
 * POST /api/mahasiswa/auth/logout
 * Protected endpoint (requires mahasiswa authentication)
 * 
 * Best Practice:
 * - Logout tetap berhasil meskipun refresh token tidak valid/expired
 * - Menghapus semua refresh token milik mahasiswa untuk keamanan
 * - Client harus menghapus token dari localStorage/sessionStorage
 */
export async function logoutMahasiswa(c) {
	try {
		const db = c.get('db');
		const mahasiswaAuth = c.get('mahasiswa'); // From authMahasiswaMiddleware

		console.log(`🔒 Logout request from mahasiswa ${mahasiswaAuth.id} (${mahasiswaAuth.email})`);

		// Hitung berapa token yang akan dihapus
		// HANYA cari berdasarkan mahasiswa_id (tidak perlu cek user_id = null)
		const existingTokens = await db
			.select({ id: refreshTokens.id })
			.from(refreshTokens)
			.where(eq(refreshTokens.mahasiswa_id, mahasiswaAuth.id));

		const tokenCount = existingTokens.length;
		console.log(`📊 Found ${tokenCount} refresh token(s) for mahasiswa ${mahasiswaAuth.id}`);

		if (tokenCount > 0) {
			// Hapus SEMUA refresh token milik mahasiswa ini dari database
			await db
				.delete(refreshTokens)
				.where(eq(refreshTokens.mahasiswa_id, mahasiswaAuth.id));

			console.log(`✅ Successfully deleted ${tokenCount} refresh token(s)`);
		}

		// Clear cookie from browser
		const isProduction = c.env.ENVIRONMENT === 'production';
		const url = new URL(c.req.url);
		const hostname = url.hostname;
		
		let cookieDomain = isProduction ? '.pemira-fasilkom-unsika.tech' : undefined;
		if (isProduction && hostname.includes('workers.dev')) {
			cookieDomain = undefined;
		}

		const sameSite = isProduction ? 'None' : 'Lax';
		const secure = isProduction;

		setCookie(c, 'mahasiswa_refresh_token', '', {
			httpOnly: true,
			secure: secure,
			sameSite: sameSite,
			domain: cookieDomain,
			path: '/',
			maxAge: 0, // Delete immediately
		});

		return successResponse(
			{
				message: tokenCount > 0 
					? `Logout berhasil. Anda telah keluar dari ${tokenCount} sesi.`
					: 'Logout berhasil. Tidak ada sesi aktif yang dihapus.',
				tokens_cleared: tokenCount,
				mahasiswa_id: mahasiswaAuth.id,
				mahasiswa_email: mahasiswaAuth.email,
			},
			'Logout berhasil'
		);
	} catch (error) {
		console.error('Logout mahasiswa error:', error);
		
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
