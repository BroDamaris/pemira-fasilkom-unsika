/**
 * Voting Routes
 * Routes untuk voting system
 */

import { Hono } from 'hono';
import {
	submitVote,
	getMyVotes,
	verifyEReceipt,
	getQuickCount,
	getRealCount,
} from '../controllers/votingController.js';
import {
	getVotingDetails,
	exportVotingData,
	updateVoteStatus,
	getVotesByStatus,
} from '../controllers/adminVotingController.js';
import { authMahasiswaMiddleware, authMiddleware, requireRole } from '../middlewares/auth.js';
import { rateLimiter } from '../middlewares/index.js';

const voting = new Hono();

/**
 * POST /api/voting/votes
 * Submit votes (BEM & BLM)
 * Protected: Mahasiswa only
 * Rate limited to prevent abuse (10 requests per hour)
 */
voting.post('/votes', authMahasiswaMiddleware, rateLimiter('voting'), submitVote);

/**
 * GET /api/voting/my-votes
 * Get my votes
 * Protected: Mahasiswa only
 * Rate limited to prevent excessive requests
 */
voting.get('/my-votes', authMahasiswaMiddleware, rateLimiter('api'), getMyVotes);

/**
 * GET /api/voting/verify-ereceipt/:ereceipt
 * Verify e-receipt
 * Public
 * Rate limited to prevent scraping
 */
voting.get('/verify-ereceipt/:ereceipt', rateLimiter('api'), verifyEReceipt);

/**	x
 * GET /api/voting/quick-count
 * Get quick count (all votes)
 * Public
 * Rate limited to prevent excessive polling
 */
voting.get('/quick-count', rateLimiter('api'), getQuickCount);

/**
 * GET /api/voting/real-count
 * Get real count (confirmed votes only)
 * Public
 * Rate limited to prevent excessive polling
 */
voting.get('/real-count', rateLimiter('api'), getRealCount);

/**
 * GET /api/voting/by-status/:status
 * Get votes by status (pending/confirmed/revoked)
 * Public
 * Rate limited to prevent excessive requests
 */
voting.get('/by-status/:status', getVotesByStatus);

/**
 * ==========================================
 * ADMIN ROUTES (KPUM & SUPERADMIN ONLY)
 * Available only after voting schedule finished
 * ==========================================
 */

/**
 * GET /api/voting/admin/details
 * Get detailed voting information (who voted for whom)
 * Protected: Superadmin & KPUM only
 * Rate limited to prevent excessive requests
 */
voting.get('/admin/details', authMiddleware, requireRole('superadmin', 'kpum'), getVotingDetails);

/**
 * GET /api/voting/admin/export
 * Export voting data to Excel
 * Protected: Superadmin & KPUM only
 * Rate limited to prevent excessive export requests
 */
voting.get('/admin/export', authMiddleware, requireRole('superadmin', 'kpum'), rateLimiter('api'), exportVotingData);

/**
 * PUT /api/voting/admin/update-status
 * Update vote status (pending -> confirmed/revoked)
 * Protected: Superadmin & KPUM only
 * Rate limited to prevent accidental multiple updates
 */
voting.put('/admin/update-status', authMiddleware, requireRole('superadmin', 'kpum'), rateLimiter('api'), updateVoteStatus);

export default voting;
