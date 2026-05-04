import { Hono } from 'hono';
import {
	createUser,
	getAllUsers,
	getUserById,
	updateUser,
	deleteUser,
	getKPUMPanwas,
} from '../controllers/userController.js';
import { authMiddleware, requireRole } from '../middlewares/auth.js';
import { rateLimiter } from '../middlewares/index.js';

const userRoutes = new Hono();

// PUBLIC ROUTES - Data KPUM dan Panwas (no auth required)
// Rate limited to prevent excessive requests
userRoutes.get('/public/kpum-panwas', rateLimiter('api'), getKPUMPanwas);

// Semua routes memerlukan autentikasi
userRoutes.use('*', authMiddleware);

// Create user - semua role yang terautentikasi bisa create (tapi dibatasi di controller)
// Rate limited to prevent mass account creation
userRoutes.post('/', rateLimiter('api'), createUser);

// Get all users - semua role bisa access (tapi filter di controller)
// Rate limited to prevent excessive requests
userRoutes.get('/', rateLimiter('api'), getAllUsers);

// Get user by ID - semua role bisa access (tapi dibatasi di controller)
// Rate limited to prevent excessive requests
userRoutes.get('/:id', rateLimiter('api'), getUserById);

// Update user - semua role bisa access (tapi dibatasi di controller)
// Rate limited to prevent accidental multiple submissions
userRoutes.put('/:id', rateLimiter('api'), updateUser);

// Delete user - semua role bisa access (tapi dibatasi di controller)
// Rate limited for safety
userRoutes.delete('/:id', rateLimiter('api'), deleteUser);

export default userRoutes;
