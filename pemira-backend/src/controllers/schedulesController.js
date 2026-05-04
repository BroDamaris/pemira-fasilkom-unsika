import { eq, sql } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { schedules } from '../db/schema.js';
import { successResponse, errorResponse, notFoundResponse, validationErrorResponse, safeErrorResponse } from '../utils/response.js';
import { validateData, createScheduleSchema, updateScheduleSchema } from '../utils/validation.js';
import { logAdminActivity, getClientIP, getUserAgent } from '../utils/auditLogger.js';

/**
 * CREATE - Tambah schedule baru
 * POST /api/schedules
 * Role: superadmin, kpum
 */
export async function createSchedule(c) {
	try {
		const db = c.get('db');
		const body = await c.req.json();

		// Validasi input
		const validation = validateData(createScheduleSchema, body);
		if (!validation.success) {
			return validationErrorResponse('Validasi gagal', validation.errors, c.env);
		}

		const { title, type, startTime, endTime, notes } = validation.data;

		// Cek apakah type sudah ada (unique constraint)
		const existingSchedule = await db
			.select()
			.from(schedules)
			.where(eq(schedules.type, type))
			.get();

		if (existingSchedule) {
			return errorResponse(`Schedule dengan type "${type}" sudah ada`, 400);
		}

		// Create schedule - Drizzle akan otomatis convert Date ke Unix timestamp
		const newSchedule = {
			id: uuidv4(),
			title,
			type,
			startTime: startTime, // Keep as Date object
			endTime: endTime,     // Keep as Date object
			status: 'pending',    // Default status, cron will update
			notes: notes || null,
		};

		await db.insert(schedules).values(newSchedule).run();

		// Fetch created schedule to get auto-generated timestamps
		const createdSchedule = await db
			.select()
			.from(schedules)
			.where(eq(schedules.id, newSchedule.id))
			.get();

		// 📝 Log audit: create schedule
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'create_schedule',
				resourceType: 'schedules',
				resourceId: newSchedule.id,
				description: `${user.role} ${user.full_name} membuat jadwal "${title}" (${type})`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					type,
					start_time: startTime,
					end_time: endTime,
				},
				status: 'success',
			});
		}

		return successResponse(createdSchedule, 'Schedule berhasil dibuat', 201);
	} catch (error) {
		console.error('Error creating schedule:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * READ ALL - Ambil semua schedules
 * GET /api/schedules
 * Role: Public (no auth required)
 */
export async function getAllSchedules(c) {
	try {
		const db = c.get('db');

		// Fetch all schedules
		const allSchedules = await db.select().from(schedules).all();

		return successResponse(allSchedules, 'Schedules berhasil diambil');
	} catch (error) {
		console.error('Error fetching schedules:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * READ ONE - Ambil schedule berdasarkan ID
 * GET /api/schedules/:id
 * Role: Public (no auth required)
 */
export async function getScheduleById(c) {
	try {
		const db = c.get('db');
		const { id } = c.req.param();

		const schedule = await db
			.select()
			.from(schedules)
			.where(eq(schedules.id, id))
			.get();

		if (!schedule) {
			return notFoundResponse('Schedule tidak ditemukan');
		}

		return successResponse(schedule, 'Schedule berhasil diambil');
	} catch (error) {
		console.error('Error fetching schedule:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * UPDATE - Update schedule
 * PUT /api/schedules/:id
 * Role: superadmin, kpum
 */
export async function updateSchedule(c) {
	try {
		const db = c.get('db');
		const { id } = c.req.param();
		const body = await c.req.json();

		// Validasi input
		const validation = validateData(updateScheduleSchema, body);
		if (!validation.success) {
			return validationErrorResponse('Validasi gagal', validation.errors, c.env);
		}

		// Cek apakah schedule ada
		const existingSchedule = await db
			.select()
			.from(schedules)
			.where(eq(schedules.id, id))
			.get();

		if (!existingSchedule) {
			return notFoundResponse('Schedule tidak ditemukan');
		}

		// Jika mengubah type, cek uniqueness
		if (validation.data.type && validation.data.type !== existingSchedule.type) {
			const typeExists = await db
				.select()
				.from(schedules)
				.where(eq(schedules.type, validation.data.type))
				.get();

			if (typeExists) {
				return errorResponse(`Schedule dengan type "${validation.data.type}" sudah ada`, 400);
			}
		}

		// Prepare update data
		const updateData = {
			updatedAt: new Date(), // Keep as Date object
		};

		if (validation.data.title) updateData.title = validation.data.title;
		if (validation.data.type) updateData.type = validation.data.type;
		if (validation.data.notes !== undefined) updateData.notes = validation.data.notes || null;

		// Handle timestamps - Keep as Date objects
		if (validation.data.startTime) {
			updateData.startTime = validation.data.startTime;
		}
		if (validation.data.endTime) {
			updateData.endTime = validation.data.endTime;
		}

		// Use status from request if provided, otherwise keep existing
		if (validation.data.status) {
			updateData.status = validation.data.status;
		}

		// Update schedule
		await db
			.update(schedules)
			.set(updateData)
			.where(eq(schedules.id, id))
			.run();

		// Fetch updated schedule
		const updatedSchedule = await db
			.select()
			.from(schedules)
			.where(eq(schedules.id, id))
			.get();

		// 📝 Log audit: update schedule
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'update_schedule',
				resourceType: 'schedules',
				resourceId: id,
				description: `${user.role} ${user.full_name} mengupdate jadwal "${existingSchedule.title}" (${existingSchedule.type})`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					old_type: existingSchedule.type,
					new_type: updatedSchedule.type,
					old_start: existingSchedule.startTime,
					new_start: updatedSchedule.startTime,
					old_end: existingSchedule.endTime,
					new_end: updatedSchedule.endTime,
				},
				status: 'success',
			});
		}

		return successResponse(updatedSchedule, 'Schedule berhasil diupdate');
	} catch (error) {
		console.error('Error updating schedule:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * DELETE - Hapus schedule
 * DELETE /api/schedules/:id
 * Role: superadmin, kpum
 */
export async function deleteSchedule(c) {
	try {
		const db = c.get('db');
		const { id } = c.req.param();

		// Cek apakah schedule ada
		const schedule = await db
			.select()
			.from(schedules)
			.where(eq(schedules.id, id))
			.get();

		if (!schedule) {
			return notFoundResponse('Schedule tidak ditemukan');
		}

		// Delete schedule
		await db.delete(schedules).where(eq(schedules.id, id)).run();

		// 📝 Log audit: delete schedule
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'delete_schedule',
				resourceType: 'schedules',
				resourceId: id,
				description: `${user.role} ${user.full_name} menghapus jadwal "${schedule.title}" (${schedule.type})`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					type: schedule.type,
					start_time: schedule.startTime,
					end_time: schedule.endTime,
				},
				status: 'success',
			});
		}

		return successResponse(null, 'Schedule berhasil dihapus');
	} catch (error) {
		console.error('Error deleting schedule:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}
