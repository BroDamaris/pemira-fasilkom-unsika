import { Hono } from 'hono';
import { authMiddleware, requireRole } from '../middlewares/auth.js';
import { rateLimiter } from '../middlewares/index.js';
import {
	getAllBEMCandidates,
	getBEMCandidateById,
	createBEMCandidate,
	updateBEMCandidate,
	deleteBEMCandidate,
	getAllBLMCandidates,
	getBLMCandidatesInformatika,
	getBLMCandidatesSistemInformasi,
	getBLMCandidateById,
	createBLMCandidate,
	updateBLMCandidate,
	deleteBLMCandidate,
} from '../controllers/candidateController.js';

const candidates = new Hono();

/**
 * ==========================================
 * CANDIDATES BEM ROUTES
 * ==========================================
 */

// Public routes - Read only (rate limited to prevent scraping)
candidates.get('/bem', rateLimiter('api'), getAllBEMCandidates);
candidates.get('/bem/:id', rateLimiter('api'), getBEMCandidateById);

// Protected routes - Superadmin & KPUM only (with rate limiting)
candidates.post('/bem', authMiddleware, requireRole('superadmin', 'kpum'), rateLimiter('api'), createBEMCandidate);
candidates.put('/bem/:id', authMiddleware, requireRole('superadmin', 'kpum'), rateLimiter('api'), updateBEMCandidate);
candidates.delete(
	'/bem/:id',
	authMiddleware,
	requireRole('superadmin', 'kpum'),
	rateLimiter('api'),
	deleteBEMCandidate
);

/**
 * ==========================================
 * CANDIDATES BLM ROUTES
 * ==========================================
 */

// Public routes - Read only (rate limited to prevent scraping)
candidates.get('/blm', rateLimiter('api'), getAllBLMCandidates);
candidates.get('/blm/informatika', rateLimiter('api'), getBLMCandidatesInformatika);
candidates.get('/blm/sistem-informasi', rateLimiter('api'), getBLMCandidatesSistemInformasi);
candidates.get('/blm/:id', rateLimiter('api'), getBLMCandidateById);

// Protected routes - Superadmin & KPUM only (with rate limiting)
candidates.post('/blm', authMiddleware, requireRole('superadmin', 'kpum'), rateLimiter('api'), createBLMCandidate);
candidates.put('/blm/:id', authMiddleware, requireRole('superadmin', 'kpum'), rateLimiter('api'), updateBLMCandidate);
candidates.delete(
	'/blm/:id',
	authMiddleware,
	requireRole('superadmin', 'kpum'),
	rateLimiter('api'),
	deleteBLMCandidate
);

export default candidates;
