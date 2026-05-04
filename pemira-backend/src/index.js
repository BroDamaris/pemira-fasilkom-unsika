import { Hono } from 'hono';
import { getDB } from './db/index.js';
import { corsMiddleware, errorHandler, loggerMiddleware, securityHeadersMiddleware, rateLimiter } from './middlewares/index.js';
import api from './routes/index.js';
import cron from './cron.js';

const app = new Hono();

// Global middlewares
app.use('*', corsMiddleware);
app.use('*', securityHeadersMiddleware);
// Note: Sanitization available via utility functions in controllers
// Use getSanitizedBody() instead of c.req.json() for auto-sanitization
app.use('*', loggerMiddleware);
app.use('*', errorHandler);

// Inject database ke context
app.use('*', async (c, next) => {
	c.set('db', getDB(c.env));
	await next();
});

// Mount API routes
app.route('/api', api);

// Root endpoint
app.get('/', (c) => {
	return c.json({
		success: true,
		message: 'Pemira Backend API',
		version: '1.0.0',
		endpoints: {
			health: '/api/health',
			auth: {
				login: 'POST /api/auth/login',
				refresh: 'POST /api/auth/refresh',
				logout: 'POST /api/auth/logout',
				me: 'GET /api/auth/me',
			},
			users: {
				create: 'POST /api/users',
				getAll: 'GET /api/users',
				getById: 'GET /api/users/:id',
				update: 'PUT /api/users/:id',
				delete: 'DELETE /api/users/:id',
			},
			candidates: {
				bem: {
					getAll: 'GET /api/candidates/bem',
					getById: 'GET /api/candidates/bem/:id',
					create: 'POST /api/candidates/bem (superadmin, kpum)',
					update: 'PUT /api/candidates/bem/:id (superadmin, kpum)',
					delete: 'DELETE /api/candidates/bem/:id (superadmin, kpum)',
				},
				blm: {
					getAll: 'GET /api/candidates/blm',
					getById: 'GET /api/candidates/blm/:id',
					create: 'POST /api/candidates/blm (superadmin, kpum)',
					update: 'PUT /api/candidates/blm/:id (superadmin, kpum)',
					delete: 'DELETE /api/candidates/blm/:id (superadmin, kpum)',
				},
			},
			schedules: {
				getAll: 'GET /api/schedules (public)',
				getById: 'GET /api/schedules/:id (public)',
				create: 'POST /api/schedules (superadmin, kpum)',
				update: 'PUT /api/schedules/:id (superadmin, kpum)',
				delete: 'DELETE /api/schedules/:id (superadmin, kpum)',
			},
			mahasiswa: {
				getAll: 'GET /api/mahasiswa (public)',
				getById: 'GET /api/mahasiswa/:id (public)',
				create: 'POST /api/mahasiswa (superadmin, kpum)',
				bulkCreate: 'POST /api/mahasiswa/bulk (superadmin, kpum)',
				update: 'PUT /api/mahasiswa/:id (superadmin, kpum)',
				updateStatus: 'PUT /api/mahasiswa/:id/status (superadmin, kpum)',
				delete: 'DELETE /api/mahasiswa/:id (superadmin, kpum)',
			},
			mahasiswaAuth: {
				requestOTP: 'POST /api/mahasiswa/register/request-otp (public)',
				verifyOTP: 'POST /api/mahasiswa/register/verify-otp (public)',
				completeRegistration: 'POST /api/mahasiswa/register/complete (public)',
				login: 'POST /api/mahasiswa/auth/login (public)',
				refresh: 'POST /api/mahasiswa/auth/refresh (mahasiswa auth)',
			},
			voting: {
				submitVote: 'POST /api/voting/votes (mahasiswa auth)',
				getMyVotes: 'GET /api/voting/my-votes (mahasiswa auth)',
				verifyEReceipt: 'GET /api/voting/verify-ereceipt/:ereceipt (public)',
				quickCount: 'GET /api/voting/quick-count (public)',
				realCount: 'GET /api/voting/real-count (public)',
				byStatus: 'GET /api/voting/by-status/:status (public)',
				admin: {
					getDetails: 'GET /api/voting/admin/details (superadmin, kpum)',
					exportExcel: 'GET /api/voting/admin/export (superadmin, kpum)',
					updateStatus: 'PUT /api/voting/admin/update-status (superadmin, kpum)',
				},
			},
			reports: {
				mahasiswa: {
					uploadEvidence: 'POST /api/reports/upload-evidence (mahasiswa auth)',
					create: 'POST /api/reports (mahasiswa auth)',
					getMyReports: 'GET /api/reports (mahasiswa auth)',
					getById: 'GET /api/reports/:id (mahasiswa auth)',
					delete: 'DELETE /api/reports/:id (mahasiswa auth, own pending only)',
				},
				admin: {
					getAll: 'GET /api/reports/admin/all (panwas, superadmin)',
					getById: 'GET /api/reports/admin/:id (panwas, superadmin)',
					updateStatus: 'PUT /api/reports/admin/:id/status (panwas, superadmin)',
					delete: 'DELETE /api/reports/admin/:id (panwas, superadmin)',
					statistics: 'GET /api/reports/admin/statistics (panwas, superadmin)',
				},
			},
		},
	});
});

// 404 handler
app.notFound( (c) => {
	return c.json(
		{
			success: false,
			message: 'Endpoint tidak ditemukan',
		},
		404
	);
});

// Export default object dengan fetch dan scheduled handlers
export default {
	fetch: app.fetch,
	scheduled: cron.scheduled,
};
