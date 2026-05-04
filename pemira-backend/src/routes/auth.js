import { Hono } from 'hono';
import { login, refresh, logout, getCurrentUser } from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/auth.js';
import { loginRateLimiter, rateLimiter } from '../middlewares/index.js';

const authRoutes = new Hono();

// Public routes with rate limiting
authRoutes.post('/login', loginRateLimiter(), login);
authRoutes.post('/refresh', rateLimiter('api'), refresh);

// Protected routes
authRoutes.post('/logout', authMiddleware, rateLimiter('api'), logout);
authRoutes.get('/me', authMiddleware, rateLimiter('api'), getCurrentUser);

export default authRoutes;
