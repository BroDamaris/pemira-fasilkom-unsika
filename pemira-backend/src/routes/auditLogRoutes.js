/**
 * Audit Log Routes
 * Endpoint untuk monitoring aktivitas admin dan mahasiswa
 * Hanya untuk Superadmin dan Panwas
 */

import { Hono } from 'hono';
import { authMiddleware, requireAnyRole } from '../middlewares/auth.js';
import {
	getAllAuditLogs,
	getAuditLogById,
	getAuditStatistics,
	getAuditLogsByActor,
	getRecentActivities,
	cleanupOldLogs,
} from '../controllers/auditLogController.js';

const auditLogRoutes = new Hono();

// Semua endpoint audit log hanya bisa diakses oleh superadmin dan panwas
auditLogRoutes.use('*', authMiddleware);
auditLogRoutes.use('*', requireAnyRole('superadmin', 'panwas'));

/**
 * GET /api/audit-logs
 * Get all audit logs dengan filter dan pagination
 * Query params:
 * - actor_type: 'admin' atau 'mahasiswa'
 * - actor_npm: Filter by NPM
 * - actor_role: Filter by role (superadmin, kpum, panwas)
 * - action: Filter by action (login, create, update, delete, etc)
 * - resource_type: Filter by resource (users, mahasiswa, votes, reports, etc)
 * - status: 'success' atau 'failed'
 * - date_from: ISO date string
 * - date_to: ISO date string
 * - search: Search in description, actor_name, atau actor_npm
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 50)
 */
auditLogRoutes.get('/', getAllAuditLogs);

/**
 * GET /api/audit-logs/statistics
 * Get statistics dari audit logs
 * Query params:
 * - date_from: ISO date string
 * - date_to: ISO date string
 */
auditLogRoutes.get('/statistics', getAuditStatistics);

/**
 * GET /api/audit-logs/recent
 * Get recent activities (last 100)
 * Query params:
 * - actor_type: 'admin' atau 'mahasiswa'
 * - limit: Number of items (default: 100)
 */
auditLogRoutes.get('/recent', getRecentActivities);

/**
 * GET /api/audit-logs/actor/:npm
 * Get audit logs by actor NPM
 * Query params:
 * - page: Page number
 * - limit: Items per page
 */
auditLogRoutes.get('/actor/:npm', getAuditLogsByActor);

/**
 * GET /api/audit-logs/:id
 * Get audit log by ID
 */
auditLogRoutes.get('/:id', getAuditLogById);

/**
 * DELETE /api/audit-logs/cleanup
 * Cleanup old audit logs (superadmin only)
 * Query params:
 * - days_old: Hapus log yang lebih lama dari X hari (default: 90)
 */
auditLogRoutes.delete('/cleanup', cleanupOldLogs);

export default auditLogRoutes;
