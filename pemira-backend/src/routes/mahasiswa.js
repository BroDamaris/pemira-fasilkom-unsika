import { Hono } from 'hono';
import { authMiddleware, requireRole, authMahasiswaMiddleware } from '../middlewares/auth.js';
import { rateLimiter, loginRateLimiter } from '../middlewares/index.js';
import {
	createMahasiswa,
	createMahasiswaBulk,
	getAllMahasiswa,
	getMahasiswaById,
	updateMahasiswa,
	deleteMahasiswa,
	adminResetPassword,
	checkResetStatus,
	setNewPassword,
	// updateMahasiswaStatus,
} from '../controllers/mahasiswaController.js';
import {
	requestOTP,
	verifyOTP,
	completeRegistration,
	loginMahasiswa,
	refreshTokenMahasiswa,
	getCurrentMahasiswa,
	logoutMahasiswa,
} from '../controllers/mahasiswaAuthController.js';

const mahasiswaRoutes = new Hono();

/**
 * PUBLIC ROUTES - Registrasi & Login Mahasiswa (no auth required)
 * With rate limiting to prevent brute force attacks
 */
// Step 1: Request OTP - Rate limited (3 requests per 5 minutes)
mahasiswaRoutes.post('/register/request-otp', rateLimiter('otp'), requestOTP);

// Step 2: Verify OTP - Rate limited (3 requests per 5 minutes)
mahasiswaRoutes.post('/register/verify-otp', rateLimiter('otp'), verifyOTP);

// Step 3: Complete Registration (Set Password) - Rate limited
mahasiswaRoutes.post('/register/complete', rateLimiter('register'), completeRegistration);

// Login Mahasiswa - Strict rate limiting (5 attempts per 15 minutes)
mahasiswaRoutes.post('/auth/login', loginRateLimiter(), loginMahasiswa);

// Refresh Token Mahasiswa
mahasiswaRoutes.post('/auth/refresh', rateLimiter('api'), refreshTokenMahasiswa);

// Logout Mahasiswa (requires mahasiswa authentication)
mahasiswaRoutes.post('/auth/logout', authMahasiswaMiddleware, rateLimiter('api'), logoutMahasiswa);

// Get Current Mahasiswa (requires mahasiswa authentication)
mahasiswaRoutes.get('/auth/me', authMahasiswaMiddleware, rateLimiter('api'), getCurrentMahasiswa);

// Check Reset Status (lupa password) - Public endpoint with rate limiting
mahasiswaRoutes.post('/check-reset-status', rateLimiter('resetPassword'), checkResetStatus);

// Set New Password (after admin reset) - Public endpoint with rate limiting
mahasiswaRoutes.post('/set-new-password', rateLimiter('resetPassword'), setNewPassword);

/**
 * PUBLIC READ ROUTES - Mahasiswa list dan detail (no auth required)
 * Rate limited to prevent scraping
 */
// Get all mahasiswa (public)
mahasiswaRoutes.get('/', rateLimiter('api'), getAllMahasiswa);

// Get mahasiswa by ID (public)
mahasiswaRoutes.get('/:id', rateLimiter('api'), getMahasiswaById);

/**
 * PROTECTED ROUTES - Semua route di bawah ini memerlukan autentikasi admin
 */
mahasiswaRoutes.use('/*', authMiddleware);

/**
 * CREATE - Tambah mahasiswa manual (single)
 * POST /api/mahasiswa
 * Role: superadmin, kpum
 * Rate limited to prevent accidental multiple submissions
 */
mahasiswaRoutes.post('/', requireRole('superadmin', 'kpum'), rateLimiter('api'), createMahasiswa);

/**
 * CREATE BULK - Tambah mahasiswa dari Excel
 * POST /api/mahasiswa/bulk
 * Role: superadmin, kpum
 * Rate limited to prevent accidental multiple uploads
 */
mahasiswaRoutes.post('/bulk', requireRole('superadmin', 'kpum'), rateLimiter('api'), createMahasiswaBulk);

/**
 * UPDATE - Update mahasiswa
 * PUT /api/mahasiswa/:id
 * Role: superadmin, kpum
 * Rate limited to prevent accidental multiple updates
 */
mahasiswaRoutes.put('/:id', requireRole('superadmin', 'kpum'), rateLimiter('api'), updateMahasiswa);

/**
 * RESET PASSWORD - Admin reset password mahasiswa
 * PUT /api/mahasiswa/:id/reset-password
 * Role: superadmin, kpum
 * Rate limited for security
 */
mahasiswaRoutes.put('/:id/reset-password', requireRole('superadmin', 'kpum'), rateLimiter('api'), adminResetPassword);

/**
 * UPDATE STATUS - Update status mahasiswa (hanya downgrade)
 * PUT /api/mahasiswa/:id/status
 * Role: superadmin, kpum
 */
// mahasiswaRoutes.put('/:id/status', requireRole('superadmin', 'kpum'), updateMahasiswaStatus);

/**
 * DELETE - Hapus mahasiswa
 * DELETE /api/mahasiswa/:id
 * Role: superadmin, kpum
 * Rate limited for safety
 */
mahasiswaRoutes.delete('/:id', requireRole('superadmin', 'kpum'), rateLimiter('api'), deleteMahasiswa);

export default mahasiswaRoutes;
