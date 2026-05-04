/**
 * Routes untuk Laporan Pelanggaran
 */

import { Hono } from 'hono';
import {
	createReport,
	getAllReports,
	getReportById,
	updateReportStatus,
	deleteReport,
	getReportStatistics,
} from '../controllers/reportController.js';
import { authMiddleware, authMahasiswaMiddleware, requireRole } from '../middlewares/auth.js';
import { rateLimiter } from '../middlewares/index.js';

const reportsRoutes = new Hono();

/**
 * MAHASISWA AUTHENTICATED ROUTES
 * Requires mahasiswa authentication
 */

/**
 * POST /api/reports
 * Create new report with evidence files (mahasiswa only)
 * Accepts multipart/form-data with evidence_files[] + form fields
 * Rate limited to prevent spam (10 reports per 5 minutes)
 */
reportsRoutes.post('/', authMahasiswaMiddleware, rateLimiter('create'), createReport);

/**
 * GET /api/reports (mahasiswa view - own reports only)
 * Get all reports (mahasiswa sees only their own)
 * Rate limited to prevent excessive requests
 */
reportsRoutes.get('/', authMahasiswaMiddleware, rateLimiter('api'), getAllReports);

/**
 * GET /api/reports/:id (mahasiswa view - own reports only)
 * Get report by ID (mahasiswa can only see their own)
 * Rate limited to prevent excessive requests
 */
reportsRoutes.get('/:id', authMahasiswaMiddleware, rateLimiter('api'), getReportById);

/**
 * DELETE /api/reports/:id (mahasiswa - own pending reports only)
 * Delete report (mahasiswa can only delete their own pending reports)
 * Rate limited for safety
 */
reportsRoutes.delete('/:id', authMahasiswaMiddleware, rateLimiter('create'), deleteReport);

/**
 * ADMIN AUTHENTICATED ROUTES
 * Requires admin authentication (superadmin, kpum, panwas)
 * All routes below require admin auth
 */
reportsRoutes.use('/*', authMiddleware);

/**
 * GET /api/reports/admin/all
 * Get all reports (admin view - see all reports)
 * Role: superadmin, panwas
 * Rate limited to prevent excessive requests
 */
reportsRoutes.get('/admin/all', requireRole('superadmin', 'panwas'), rateLimiter('api'), getAllReports);

/**
 * GET /api/reports/admin/statistics
 * Get report statistics (admin only)
 * Role: superadmin, panwas
 * Rate limited to prevent excessive requests
 */
reportsRoutes.get('/admin/statistics', requireRole('superadmin', 'panwas'), rateLimiter('api'), getReportStatistics);

/**
 * GET /api/reports/admin/:id
 * Get report by ID (admin view - can see any report)
 * Role: superadmin, panwas
 * Rate limited to prevent excessive requests
 */
reportsRoutes.get('/admin/:id', requireRole('superadmin', 'panwas'), rateLimiter('api'), getReportById);

/**
 * PUT /api/reports/admin/:id/status
 * Update report status (admin only)
 * Role: superadmin, panwas
 * Rate limited to prevent accidental multiple updates
 */
reportsRoutes.put('/admin/:id/status', requireRole('superadmin', 'panwas'), rateLimiter('api'), updateReportStatus);

/**
 * DELETE /api/reports/admin/:id
 * Delete report (admin can delete any report)
 * Role: superadmin, panwas
 * Rate limited for safety
 */
reportsRoutes.delete('/admin/:id', requireRole('superadmin', 'panwas'), rateLimiter('api'), deleteReport);

export default reportsRoutes;
