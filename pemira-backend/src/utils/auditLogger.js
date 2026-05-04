/**
 * Audit Logger Utility
 * Helper functions untuk mencatat aktivitas pengguna
 */

import { v4 as uuidv4 } from 'uuid';
import { auditLogs } from '../db/schema.js';

/**
 * Log audit untuk admin (superadmin, kpum, panwas)
 * @param {Object} db - Database instance
 * @param {Object} params - Parameters
 * @param {string} params.actorId - ID admin dari context user
 * @param {string} params.actorNpm - NPM admin
 * @param {string} params.actorName - Nama lengkap admin
 * @param {string} params.actorRole - Role admin (superadmin, kpum, panwas)
 * @param {string} params.action - Aksi yang dilakukan (login, create_user, update_mahasiswa, etc)
 * @param {string} params.resourceType - Tipe resource (users, mahasiswa, candidates, votes, reports)
 * @param {string} params.resourceId - ID resource yang diakses
 * @param {string} params.description - Deskripsi detail
 * @param {string} params.ipAddress - IP address
 * @param {string} params.userAgent - User agent
 * @param {Object} params.metadata - Data tambahan (akan di-JSON.stringify)
 * @param {string} params.status - Status (success/failed)
 * @param {string} params.errorMessage - Pesan error jika gagal
 */
export async function logAdminActivity(db, params) {
	try {
		const {
			actorId,
			actorNpm,
			actorName,
			actorRole,
			action,
			resourceType = null,
			resourceId = null,
			description,
			ipAddress = null,
			userAgent = null,
			metadata = null,
			status = 'success',
			errorMessage = null,
		} = params;

		// 🚫 SKIP logging untuk superadmin
		if (actorRole === 'superadmin') {
			console.log(`⏭️  Audit Log SKIPPED: [superadmin] ${actorName} - ${action} (superadmin tidak di-log)`);
			return;
		}

		// Pastikan actorNpm adalah string
		const npmString = actorNpm != null ? actorNpm.toString() : '';
		
		console.log('🔍 Debug actorNpm:', { original: actorNpm, type: typeof actorNpm, converted: npmString });

		await db.insert(auditLogs).values({
			id: uuidv4(),
			actor_type: 'admin',
			actor_id: actorId,
			actor_npm: npmString,
			actor_name: actorName,
			actor_role: actorRole,
			action,
			resource_type: resourceType,
			resource_id: resourceId,
			description,
			ip_address: ipAddress,
			user_agent: userAgent,
			metadata: metadata ? JSON.stringify(metadata) : null,
			status,
			error_message: errorMessage,
		});

		console.log(`📝 Audit Log: [${actorRole}] ${actorName} - ${action} ${resourceType ? `on ${resourceType}` : ''}`);
	} catch (error) {
		// Jangan throw error, karena audit log tidak boleh mengganggu flow utama
		console.error('Failed to log admin activity:', error);
	}
}

/**
 * Log audit untuk mahasiswa
 * @param {Object} db - Database instance
 * @param {Object} params - Parameters
 * @param {string} params.actorId - ID mahasiswa dari context
 * @param {string} params.actorNpm - NPM mahasiswa
 * @param {string} params.actorName - Nama lengkap mahasiswa
 * @param {string} params.action - Aksi yang dilakukan (login, register, vote, create_report, etc)
 * @param {string} params.resourceType - Tipe resource (votes, reports, profile)
 * @param {string} params.resourceId - ID resource yang diakses
 * @param {string} params.description - Deskripsi detail
 * @param {string} params.ipAddress - IP address
 * @param {string} params.userAgent - User agent
 * @param {Object} params.metadata - Data tambahan
 * @param {string} params.status - Status (success/failed)
 * @param {string} params.errorMessage - Pesan error
 */
export async function logMahasiswaActivity(db, params) {
	try {
		const {
			actorId,
			actorNpm,
			actorName,
			action,
			resourceType = null,
			resourceId = null,
			description,
			ipAddress = null,
			userAgent = null,
			metadata = null,
			status = 'success',
			errorMessage = null,
		} = params;

		// Pastikan actorNpm adalah string
		const npmString = actorNpm != null ? actorNpm.toString() : '';

		await db.insert(auditLogs).values({
			id: uuidv4(),
			actor_type: 'mahasiswa',
			actor_id: actorId,
			actor_npm: npmString,
			actor_name: actorName,
			actor_role: null, // Mahasiswa tidak punya role
			action,
			resource_type: resourceType,
			resource_id: resourceId,
			description,
			ip_address: ipAddress,
			user_agent: userAgent,
			metadata: metadata ? JSON.stringify(metadata) : null,
			status,
			error_message: errorMessage,
		});

		console.log(`📝 Audit Log: [Mahasiswa] ${actorName} - ${action} ${resourceType ? `on ${resourceType}` : ''}`);
	} catch (error) {
		console.error('Failed to log mahasiswa activity:', error);
	}
}

/**
 * Helper untuk mendapatkan IP address dari request
 */
export function getClientIP(c) {
	return (
		c.req.header('CF-Connecting-IP') || // Cloudflare
		c.req.header('X-Real-IP') || // Nginx
		c.req.header('X-Forwarded-For')?.split(',')[0] || // Proxy
		'unknown'
	);
}

/**
 * Helper untuk mendapatkan User Agent
 */
export function getUserAgent(c) {
	return c.req.header('User-Agent') || 'unknown';
}
