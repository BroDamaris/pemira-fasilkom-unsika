import { Hono } from 'hono';
import { rateLimiter } from '../middlewares/index.js';
import authRoutes from './auth.js';
import userRoutes from './users.js';
import mahasiswaRoutes from './mahasiswa.js';
import candidatesRoutes from './candidates.js';
import schedulesRoutes from './schedules.js';
import votingRoutes from './votingRoutes.js';
import reportsRoutes from './reports.js';
import auditLogRoutes from './auditLogRoutes.js';

const api = new Hono();

// Mount routes
api.route('/auth', authRoutes);
api.route('/users', userRoutes);
api.route('/mahasiswa', mahasiswaRoutes);
api.route('/candidates', candidatesRoutes);
api.route('/schedules', schedulesRoutes);
api.route('/voting', votingRoutes);
api.route('/reports', reportsRoutes);
api.route('/audit-logs', auditLogRoutes);

// Health check (rate limited to prevent excessive polling)
api.get('/health', rateLimiter('api'), (c) => {
	return c.json({
		success: true,
		message: 'API is running',
		timestamp: new Date().toISOString(),
	});
});

export default api;
