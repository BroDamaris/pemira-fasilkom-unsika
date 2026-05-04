/**
 * Schedule validation utilities
 * Check if specific schedule type is active
 */

import { eq } from 'drizzle-orm';
import { schedules } from '../db/schema.js';

/**
 * Check if schedule is active for a specific type
 * @param {Object} db - Database connection
 * @param {string} scheduleType - Type of schedule to check
 * @returns {Promise<{isActive: boolean, schedule?: Object, message?: string}>}
 */
export async function isScheduleActive(db, scheduleType) {
	try {
		const [schedule] = await db
			.select()
			.from(schedules)
			.where(eq(schedules.type, scheduleType))
			.limit(1);

		if (!schedule) {
			return {
				isActive: false,
				message: `Jadwal ${scheduleType} belum dibuat oleh KPUM`,
			};
		}

		if (schedule.status !== 'active') {
			const statusMessage = {
				pending: `Jadwal ${scheduleType} belum dimulai`,
				finished: `Jadwal ${scheduleType} sudah berakhir`,
			};

			return {
				isActive: false,
				schedule: schedule,
				message: statusMessage[schedule.status] || `Jadwal ${scheduleType} tidak aktif`,
			};
		}

		// Check if current time is within schedule time range
		const now = new Date();
		const startTime = new Date(schedule.startTime);
		const endTime = new Date(schedule.endTime);

		if (now < startTime) {
			return {
				isActive: false,
				schedule: schedule,
				message: `Jadwal ${scheduleType} belum dimulai. Dimulai pada ${startTime.toLocaleString('id-ID')}`,
			};
		}

		if (now > endTime) {
			return {
				isActive: false,
				schedule: schedule,
				message: `Jadwal ${scheduleType} sudah berakhir pada ${endTime.toLocaleString('id-ID')}`,
			};
		}

		return {
			isActive: true,
			schedule: schedule,
			message: `Jadwal ${scheduleType} sedang aktif`,
		};
	} catch (error) {
		console.error('Error checking schedule:', error);
		return {
			isActive: false,
			message: 'Gagal memeriksa jadwal',
		};
	}
}

/**
 * Get schedule info for display
 * @param {Object} schedule - Schedule object
 * @returns {Object} Formatted schedule info
 */
export function formatScheduleInfo(schedule) {
	if (!schedule) return null;

	return {
		id: schedule.id,
		title: schedule.title,
		type: schedule.type,
		status: schedule.status,
		startTime: schedule.startTime,
		endTime: schedule.endTime,
		startTimeFormatted: new Date(schedule.startTime).toLocaleString('id-ID', {
			dateStyle: 'full',
			timeStyle: 'short',
		}),
		endTimeFormatted: new Date(schedule.endTime).toLocaleString('id-ID', {
			dateStyle: 'full',
			timeStyle: 'short',
		}),
		notes: schedule.notes,
	};
}

/**
 * Schedule type constants
 */
export const SCHEDULE_TYPES = {
	REGISTER: 'register', // Jadwal registrasi mahasiswa DPS -> DPT
	VOTING: 'voting', // Jadwal pemilihan/voting
	CAMPAIGN: 'campaign', // Jadwal kampanye
	REGISTRATION_CANDIDATE: 'registration-candidate', // Jadwal pendaftaran kandidat
};

/**
 * Middleware to check schedule before allowing action
 * @param {string} scheduleType - Type of schedule to check
 * @returns {Function} Middleware function
 */
export function requireActiveSchedule(scheduleType) {
	return async (c, next) => {
		const db = c.get('db');

		const scheduleCheck = await isScheduleActive(db, scheduleType);

		if (!scheduleCheck.isActive) {
			return c.json(
				{
					success: false,
					message: scheduleCheck.message,
					schedule: scheduleCheck.schedule
						? formatScheduleInfo(scheduleCheck.schedule)
						: null,
				},
				403
			);
		}

		// Store schedule info in context for use in handler
		c.set('activeSchedule', scheduleCheck.schedule);

		await next();
	};
}
