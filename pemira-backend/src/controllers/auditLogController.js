/**
 * Audit Log Controller
 * Untuk monitoring aktivitas admin dan mahasiswa
 * Hanya bisa diakses oleh Superadmin dan Panwas
 */

import { eq, desc, and, or, gte, lte, like, sql } from 'drizzle-orm';
import { auditLogs } from '../db/schema.js';
import { successResponse, errorResponse, safeErrorResponse } from '../utils/response.js';

/**
 * Get All Audit Logs dengan filter dan pagination
 * GET /api/audit-logs
 * Access: superadmin, panwas
 */
export async function getAllAuditLogs(c) {
	try {
		const db = c.get('db');
		const user = c.get('user');

		// Query parameters untuk filter
		const {
			actor_type, // 'admin' atau 'mahasiswa'
			actor_npm, // Filter by NPM
			actor_role, // Filter by role (superadmin, kpum, panwas)
			action, // Filter by action (login, create, update, delete, etc)
			resource_type, // Filter by resource (users, mahasiswa, votes, reports, etc)
			status, // 'success' atau 'failed'
			date_from, // ISO date string
			date_to, // ISO date string
			search, // Search in description, actor_name, atau actor_npm
			page = '1',
			limit = '50',
		} = c.req.query();

		const pageNum = parseInt(page);
		const limitNum = parseInt(limit);
		const offset = (pageNum - 1) * limitNum;

		// Build conditions
		let conditions = [];

		if (actor_type) {
			conditions.push(eq(auditLogs.actor_type, actor_type));
		}

		if (actor_npm) {
			conditions.push(eq(auditLogs.actor_npm, actor_npm));
		}

		if (actor_role) {
			conditions.push(eq(auditLogs.actor_role, actor_role));
		}

		if (action) {
			conditions.push(eq(auditLogs.action, action));
		}

		if (resource_type) {
			conditions.push(eq(auditLogs.resource_type, resource_type));
		}

		if (status) {
			conditions.push(eq(auditLogs.status, status));
		}

		// Date range filter
		if (date_from) {
			const fromDate = new Date(date_from);
			conditions.push(gte(auditLogs.created_at, fromDate));
		}

		if (date_to) {
			const toDate = new Date(date_to);
			conditions.push(lte(auditLogs.created_at, toDate));
		}

		// Search in description, actor_name, atau actor_npm
		if (search) {
			conditions.push(
				or(
					like(auditLogs.description, `%${search}%`),
					like(auditLogs.actor_name, `%${search}%`),
					like(auditLogs.actor_npm, `%${search}%`)
				)
			);
		}

		// Query dengan filter
		const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

		// Get total count
		const [{ count }] = await db
			.select({ count: sql`count(*)` })
			.from(auditLogs)
			.where(whereClause);

		// Get paginated data
		const logs = await db
			.select()
			.from(auditLogs)
			.where(whereClause)
			.orderBy(desc(auditLogs.created_at))
			.limit(limitNum)
			.offset(offset);

		// Parse metadata JSON
		const parsedLogs = logs.map((log) => ({
			...log,
			metadata: log.metadata ? JSON.parse(log.metadata) : null,
		}));

		return successResponse(
			{
				logs: parsedLogs,
				pagination: {
					page: pageNum,
					limit: limitNum,
					total: count,
					total_pages: Math.ceil(count / limitNum),
				},
				filters_applied: {
					actor_type,
					actor_npm,
					actor_role,
					action,
					resource_type,
					status,
					date_from,
					date_to,
					search,
				},
			},
			'Audit logs berhasil diambil'
		);
	} catch (error) {
		console.error('Get audit logs error:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Get Audit Log by ID
 * GET /api/audit-logs/:id
 * Access: superadmin, panwas
 */
export async function getAuditLogById(c) {
	try {
		const db = c.get('db');
		const { id } = c.req.param();

		const [log] = await db
			.select()
			.from(auditLogs)
			.where(eq(auditLogs.id, id))
			.limit(1);

		if (!log) {
			return errorResponse('Audit log tidak ditemukan', 404);
		}

		// Parse metadata
		const parsedLog = {
			...log,
			metadata: log.metadata ? JSON.parse(log.metadata) : null,
		};

		return successResponse(parsedLog, 'Audit log berhasil diambil');
	} catch (error) {
		console.error('Get audit log by ID error:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Get Audit Logs Statistics
 * GET /api/audit-logs/statistics
 * Access: superadmin, panwas
 */
export async function getAuditStatistics(c) {
	try {
		const db = c.get('db');
		const { date_from, date_to } = c.req.query();

		// Build date conditions
		let dateConditions = [];
		if (date_from) {
			dateConditions.push(gte(auditLogs.created_at, new Date(date_from)));
		}
		if (date_to) {
			dateConditions.push(lte(auditLogs.created_at, new Date(date_to)));
		}
		const dateClause = dateConditions.length > 0 ? and(...dateConditions) : undefined;

		// Total logs
		const [{ totalLogs }] = await db
			.select({ totalLogs: sql`count(*)` })
			.from(auditLogs)
			.where(dateClause);

		// Logs by actor type
		const logsByActorType = await db
			.select({
				actor_type: auditLogs.actor_type,
				count: sql`count(*)`,
			})
			.from(auditLogs)
			.where(dateClause)
			.groupBy(auditLogs.actor_type);

		// Logs by action
		const logsByAction = await db
			.select({
				action: auditLogs.action,
				count: sql`count(*)`,
			})
			.from(auditLogs)
			.where(dateClause)
			.groupBy(auditLogs.action)
			.orderBy(desc(sql`count(*)`))
			.limit(10);

		// Logs by status
		const logsByStatus = await db
			.select({
				status: auditLogs.status,
				count: sql`count(*)`,
			})
			.from(auditLogs)
			.where(dateClause)
			.groupBy(auditLogs.status);

		// Logs by resource type
		const logsByResourceType = await db
			.select({
				resource_type: auditLogs.resource_type,
				count: sql`count(*)`,
			})
			.from(auditLogs)
			.where(dateClause)
			.groupBy(auditLogs.resource_type)
			.orderBy(desc(sql`count(*)`))
			.limit(10);

		// Top actors (most active users)
		const topActors = await db
			.select({
				actor_npm: auditLogs.actor_npm,
				actor_name: auditLogs.actor_name,
				actor_type: auditLogs.actor_type,
				actor_role: auditLogs.actor_role,
				count: sql`count(*)`,
			})
			.from(auditLogs)
			.where(dateClause)
			.groupBy(auditLogs.actor_npm, auditLogs.actor_name, auditLogs.actor_type, auditLogs.actor_role)
			.orderBy(desc(sql`count(*)`))
			.limit(10);

		// Recent failed activities
		const recentFailures = await db
			.select()
			.from(auditLogs)
			.where(and(eq(auditLogs.status, 'failed'), dateClause))
			.orderBy(desc(auditLogs.created_at))
			.limit(20);

		return successResponse(
			{
				total_logs: totalLogs,
				by_actor_type: logsByActorType,
				by_action: logsByAction,
				by_status: logsByStatus,
				by_resource_type: logsByResourceType,
				top_actors: topActors,
				recent_failures: recentFailures.map((log) => ({
					...log,
					metadata: log.metadata ? JSON.parse(log.metadata) : null,
				})),
				date_range: {
					from: date_from || 'all time',
					to: date_to || 'now',
				},
			},
			'Statistik audit logs berhasil diambil'
		);
	} catch (error) {
		console.error('Get audit statistics error:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Get Audit Logs by Actor (Admin or Mahasiswa)
 * GET /api/audit-logs/actor/:npm
 * Access: superadmin, panwas
 */
export async function getAuditLogsByActor(c) {
	try {
		const db = c.get('db');
		const { npm } = c.req.param();
		const { page = '1', limit = '50' } = c.req.query();

		const pageNum = parseInt(page);
		const limitNum = parseInt(limit);
		const offset = (pageNum - 1) * limitNum;

		// Get total count
		const [{ count }] = await db
			.select({ count: sql`count(*)` })
			.from(auditLogs)
			.where(eq(auditLogs.actor_npm, npm));

		// Get paginated logs
		const logs = await db
			.select()
			.from(auditLogs)
			.where(eq(auditLogs.actor_npm, npm))
			.orderBy(desc(auditLogs.created_at))
			.limit(limitNum)
			.offset(offset);

		if (logs.length === 0) {
			return errorResponse('Tidak ada audit log untuk NPM ini', 404);
		}

		// Parse metadata
		const parsedLogs = logs.map((log) => ({
			...log,
			metadata: log.metadata ? JSON.parse(log.metadata) : null,
		}));

		return successResponse(
			{
				actor_info: {
					npm: logs[0].actor_npm,
					name: logs[0].actor_name,
					type: logs[0].actor_type,
					role: logs[0].actor_role,
				},
				logs: parsedLogs,
				pagination: {
					page: pageNum,
					limit: limitNum,
					total: count,
					total_pages: Math.ceil(count / limitNum),
				},
			},
			'Audit logs untuk actor berhasil diambil'
		);
	} catch (error) {
		console.error('Get audit logs by actor error:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Get Recent Activities (Last 100)
 * GET /api/audit-logs/recent
 * Access: superadmin, panwas
 */
export async function getRecentActivities(c) {
	try {
		const db = c.get('db');
		const { actor_type, limit = '100' } = c.req.query();

		const limitNum = parseInt(limit);

		let conditions = [];
		if (actor_type) {
			conditions.push(eq(auditLogs.actor_type, actor_type));
		}

		const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

		const logs = await db
			.select()
			.from(auditLogs)
			.where(whereClause)
			.orderBy(desc(auditLogs.created_at))
			.limit(limitNum);

		const parsedLogs = logs.map((log) => ({
			...log,
			metadata: log.metadata ? JSON.parse(log.metadata) : null,
		}));

		return successResponse(
			{
				recent_activities: parsedLogs,
				count: parsedLogs.length,
				filter: actor_type || 'all',
			},
			'Recent activities berhasil diambil'
		);
	} catch (error) {
		console.error('Get recent activities error:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Delete Old Audit Logs (cleanup)
 * DELETE /api/audit-logs/cleanup
 * Access: superadmin only
 * Menghapus log yang lebih lama dari X hari
 */
export async function cleanupOldLogs(c) {
	try {
		const db = c.get('db');
		const user = c.get('user');

		// Only superadmin can cleanup
		if (user.role !== 'superadmin') {
			return errorResponse('Hanya administrator yang dapat melakukan cleanup', 403);
		}

		const { days_old = '90' } = c.req.query();
		const daysOld = parseInt(days_old);

		// Calculate date threshold
		const thresholdDate = new Date();
		thresholdDate.setDate(thresholdDate.getDate() - daysOld);

		// Count logs to be deleted
		const [{ count }] = await db
			.select({ count: sql`count(*)` })
			.from(auditLogs)
			.where(lte(auditLogs.created_at, thresholdDate));

		// Delete old logs
		await db.delete(auditLogs).where(lte(auditLogs.created_at, thresholdDate));

		return successResponse(
			{
				deleted_count: count,
				days_old: daysOld,
				threshold_date: thresholdDate,
			},
			`Berhasil menghapus ${count} audit logs yang lebih lama dari ${daysOld} hari`
		);
	} catch (error) {
		console.error('Cleanup old logs error:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}
