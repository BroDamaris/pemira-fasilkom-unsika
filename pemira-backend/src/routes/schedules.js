import { Hono } from 'hono';
import { authMiddleware, requireRole } from '../middlewares/auth.js';
import { rateLimiter } from '../middlewares/index.js';
import {
	createSchedule,
	getAllSchedules,
	getScheduleById,
	updateSchedule,
	deleteSchedule,
} from '../controllers/schedulesController.js';

const schedulesRoutes = new Hono();

/**
 * READ ALL - Ambil semua schedules (PUBLIC - no auth required)
 * GET /api/schedules
 * Role: Public
 * Rate limited to prevent excessive polling
 */
schedulesRoutes.get('/', rateLimiter('api'), getAllSchedules);

/**
 * READ ONE - Ambil schedule berdasarkan ID (PUBLIC - no auth required)
 * GET /api/schedules/:id
 * Role: Public
 * Rate limited to prevent excessive polling
 */
schedulesRoutes.get('/:id', rateLimiter('api'), getScheduleById);

/**
 * Routes dibawah ini memerlukan autentikasi
 */
schedulesRoutes.use('/*', authMiddleware);

/**
 * CREATE - Tambah schedule baru
 * POST /api/schedules
 * Role: superadmin, kpum
 * Rate limited to prevent accidental multiple submissions
 */
schedulesRoutes.post('/', requireRole('superadmin', 'kpum'), rateLimiter('api'), createSchedule);

/**
 * UPDATE - Update schedule
 * PUT /api/schedules/:id
 * Role: superadmin, kpum
 * Rate limited to prevent accidental multiple submissions
 */
schedulesRoutes.put('/:id', requireRole('superadmin', 'kpum'), rateLimiter('api'), updateSchedule);

/**
 * DELETE - Hapus schedule
 * DELETE /api/schedules/:id
 * Role: superadmin, kpum
 * Rate limited for safety
 */
schedulesRoutes.delete('/:id', requireRole('superadmin', 'kpum'), rateLimiter('api'), deleteSchedule);

export default schedulesRoutes;
