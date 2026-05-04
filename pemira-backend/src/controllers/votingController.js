/**
 * Voting Controller
 * Handle voting operations for mahasiswa
 */

import { eq, and, sql } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { mahasiswa, candidates_bem, candidates_blm, votes_bem, votes_blm } from '../db/schema.js';
import { successResponse, errorResponse, validationErrorResponse, safeErrorResponse } from '../utils/response.js';
import { generateEncryptedEReceipt, verifyEReceiptFormat } from '../utils/ereceipt.js';
import { isScheduleActive, SCHEDULE_TYPES } from '../utils/schedule.js';
import { logMahasiswaActivity, getClientIP, getUserAgent } from '../utils/auditLogger.js';
import { sanitizeEReceipt } from '../utils/sanitize.js';

/**
 * POST /api/voting/votes
 * Submit votes for BEM and BLM candidates
 * Protected endpoint (requires mahasiswa authentication)
 */
export async function submitVote(c) {
	try {
		const db = c.get('db');
		const mahasiswaAuth = c.get('mahasiswa');
		
		// Parse form data instead of JSON
		const formData = await c.req.parseBody();
		const candidate_bem_id = formData['candidate_bem_id'];
		const candidate_blm_id = formData['candidate_blm_id'];
		const file = formData['file']; // Photo proof

		// ===== CEK SCHEDULE VOTING TERLEBIH DAHULU =====
		const scheduleCheck = await isScheduleActive(db, SCHEDULE_TYPES.VOTING);
		if (!scheduleCheck.isActive) {
			return c.json(
				{
					success: false,
					message: scheduleCheck.message,
				},
				403
			);
		}
		// ===============================================

		// Validasi input
		if (!candidate_bem_id || !candidate_blm_id) {
			return validationErrorResponse('candidate_bem_id dan candidate_blm_id wajib diisi');
		}

		// Validasi file bukti foto
		if (!file) {
			return validationErrorResponse('Bukti foto (selfie) wajib diupload');
		}

		// Ambil data mahasiswa
		const [currentMahasiswa] = await db
			.select()
			.from(mahasiswa)
			.where(eq(mahasiswa.id, mahasiswaAuth.id))
			.limit(1);

		if (!currentMahasiswa) {
			return errorResponse('Data mahasiswa tidak ditemukan', 404);
		}

		// Cek status mahasiswa harus DPT
		if (currentMahasiswa.status !== 'dpt') {
			return errorResponse(
				`Mahasiswa dengan status ${currentMahasiswa.status} tidak dapat melakukan voting. Status harus DPT.`,
				403
			);
		}

		// Cek apakah mahasiswa sudah voting sebelumnya
		const [existingVoteBem] = await db
			.select()
			.from(votes_bem)
			.where(eq(votes_bem.mahasiswaId, currentMahasiswa.id))
			.limit(1);

		const [existingVoteBlm] = await db
			.select()
			.from(votes_blm)
			.where(eq(votes_blm.mahasiswaId, currentMahasiswa.id))
			.limit(1);

		if (existingVoteBem || existingVoteBlm) {
			return errorResponse('Anda sudah melakukan voting sebelumnya', 400);
		}

		// Validasi kandidat BEM ada dan aktif
		const [candidateBem] = await db
			.select()
			.from(candidates_bem)
			.where(eq(candidates_bem.id, candidate_bem_id))
			.limit(1);

		if (!candidateBem) {
			return errorResponse('Kandidat BEM tidak ditemukan', 404);
		}

		if (!candidateBem.isActive) {
			return errorResponse('Kandidat BEM tidak aktif', 400);
		}

		// Validasi kandidat BLM ada, aktif, dan sesuai prodi mahasiswa
		const [candidateBlm] = await db
			.select()
			.from(candidates_blm)
			.where(eq(candidates_blm.id, candidate_blm_id))
			.limit(1);

		if (!candidateBlm) {
			return errorResponse('Kandidat BLM tidak ditemukan', 404);
		}

		if (!candidateBlm.isActive) {
			return errorResponse('Kandidat BLM tidak aktif', 400);
		}

		// Validasi prodi kandidat BLM harus sama dengan prodi mahasiswa
		if (candidateBlm.prodi !== currentMahasiswa.prodi) {
			return errorResponse(
				`Anda hanya dapat memilih kandidat BLM dari prodi ${currentMahasiswa.prodi}. Kandidat yang dipilih adalah prodi ${candidateBlm.prodi}.`,
				400
			);
		}

		// Upload bukti foto ke R2
		// Import uploadToR2 dynamically or ensure it is imported
		const { uploadToR2 } = await import('../utils/r2.js');
		const bucket = c.env.R2;
		const filename = `${currentMahasiswa.npm}_${uuidv4()}`;
		const uploadResult = await uploadToR2(bucket, file, 'bukti_voting', filename);

		if (!uploadResult.success) {
			return errorResponse(`Gagal upload bukti foto: ${uploadResult.error}`, 500);
		}

		const buktiFotoUrl = `${c.env.R2_PUBLIC_URL}/${uploadResult.url}`;

		// Generate e-receipts
		const eReceiptBem = generateEncryptedEReceipt({
			mahasiswaId: currentMahasiswa.id,
			candidateId: candidate_bem_id,
			type: 'bem',
		});

		const eReceiptBlm = generateEncryptedEReceipt({
			mahasiswaId: currentMahasiswa.id,
			candidateId: candidate_blm_id,
			type: 'blm',
		});

		const voteIdBem = uuidv4();
		const voteIdBlm = uuidv4();
		const votedAt = new Date();

		// Insert votes BEM dan BLM
		await db.insert(votes_bem).values({
			id: voteIdBem,
			candidateBemId: candidate_bem_id,
			mahasiswaId: currentMahasiswa.id,
			eReceipt: eReceiptBem,
			status: 'pending',
			voted_at: votedAt,
		}).run();

		await db.insert(votes_blm).values({
			id: voteIdBlm,
			candidateBlmId: candidate_blm_id,
			mahasiswaId: currentMahasiswa.id,
			eReceipt: eReceiptBlm,
			status: 'pending',
			voted_at: votedAt,
		}).run();

		// Update status mahasiswa menjadi 'voted' dan simpan bukti foto
		await db
			.update(mahasiswa)
			.set({
				status: 'voted',
				bukti_foto: buktiFotoUrl,
				updated_at: new Date(),
			})
			.where(eq(mahasiswa.id, currentMahasiswa.id))
			.run();

		// 📝 Log audit: mahasiswa voting
		await logMahasiswaActivity(db, {
			actorId: currentMahasiswa.id,
			actorNpm: currentMahasiswa.npm,
			actorName: currentMahasiswa.full_name,
			action: 'vote',
			resourceType: 'votes',
			resourceId: `${voteIdBem},${voteIdBlm}`,
			description: `Mahasiswa ${currentMahasiswa.npm} melakukan voting untuk BEM (${candidateBem.full_name1}${candidateBem.full_name2 ? ' & ' + candidateBem.full_name2 : ''}) dan BLM (${candidateBlm.full_name})`,
			ipAddress: getClientIP(c),
			userAgent: getUserAgent(c),
			metadata: {
				// bem_candidate_id: candidate_bem_id,
				// blm_candidate_id: candidate_blm_id,
				bem_vote_id: voteIdBem,
				blm_vote_id: voteIdBlm,
				prodi: currentMahasiswa.prodi,
				bukti_foto: buktiFotoUrl,
			},
			status: 'success',
		});

		return successResponse(
			{
				bem: {
					vote_id: voteIdBem,
					candidate_id: candidate_bem_id,
					candidate_name: `${candidateBem.full_name1}${candidateBem.full_name2 ? ' & ' + candidateBem.full_name2 : ''}`,
					e_receipt: eReceiptBem,
					status: 'pending',
				},
				blm: {
					vote_id: voteIdBlm,
					candidate_id: candidate_blm_id,
					candidate_name: candidateBlm.full_name,
					e_receipt: eReceiptBlm,
					status: 'pending',
				},
				voted_at: votedAt,
				bukti_foto: buktiFotoUrl,
			},
			'Voting berhasil! Simpan e-receipt Anda untuk verifikasi.',
			201
		);
	} catch (error) {
		console.error('Error submitVote:', error);
		
		// 📝 Log audit: voting failed
		const mahasiswaAuth = c.get('mahasiswa');
		if (mahasiswaAuth) {
			await logMahasiswaActivity(db, {
				actorId: mahasiswaAuth.id,
				actorNpm: mahasiswaAuth.npm || 'unknown',
				actorName: mahasiswaAuth.full_name || 'unknown',
				action: 'vote_failed',
				resourceType: 'votes',
				resourceId: null,
				description: `Gagal melakukan voting: ${error.message}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: { error: error.message },
				status: 'failed',
				errorMessage: error.message,
			});
		}
		
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * GET /api/voting/my-votes
 * Get current mahasiswa's votes
 * Protected endpoint (requires mahasiswa authentication)
 */
export async function getMyVotes(c) {
	try {
		const db = c.get('db');
		const mahasiswaAuth = c.get('mahasiswa');

		// Get BEM vote
		const [voteBem] = await db
			.select({
				vote_id: votes_bem.id,
				candidate_id: votes_bem.candidateBemId,
				candidate_nomor_urut: candidates_bem.nomorUrut,
				candidate_name1: candidates_bem.full_name1,
				candidate_name2: candidates_bem.full_name2,
				candidate_prodi1: candidates_bem.prodi1,
				candidate_prodi2: candidates_bem.prodi2,
				e_receipt: votes_bem.eReceipt,
				status: votes_bem.status,
				voted_at: votes_bem.voted_at,
			})
			.from(votes_bem)
			.leftJoin(candidates_bem, eq(votes_bem.candidateBemId, candidates_bem.id))
			.where(eq(votes_bem.mahasiswaId, mahasiswaAuth.id))
			.limit(1);

		// Get BLM vote
		const [voteBlm] = await db
			.select({
				vote_id: votes_blm.id,
				candidate_id: votes_blm.candidateBlmId,
				candidate_nomor_urut: candidates_blm.nomorUrut,
				candidate_name: candidates_blm.full_name,
				candidate_prodi: candidates_blm.prodi,
				e_receipt: votes_blm.eReceipt,
				status: votes_blm.status,
				voted_at: votes_blm.voted_at,
			})
			.from(votes_blm)
			.leftJoin(candidates_blm, eq(votes_blm.candidateBlmId, candidates_blm.id))
			.where(eq(votes_blm.mahasiswaId, mahasiswaAuth.id))
			.limit(1);

		if (!voteBem && !voteBlm) {
			return successResponse(
				{
					has_voted: false,
					bem: null,
					blm: null,
				},
				'Anda belum melakukan voting'
			);
		}

		return successResponse(
			{
				has_voted: true,
				bem: voteBem ? {
					vote_id: voteBem.vote_id,
					candidate: {
						id: voteBem.candidate_id,
						nomor_urut: voteBem.candidate_nomor_urut,
						name: `${voteBem.candidate_name1}${voteBem.candidate_name2 ? ' & ' + voteBem.candidate_name2 : ''}`,
						prodi1: voteBem.candidate_prodi1,
						prodi2: voteBem.candidate_prodi2,
					},
					e_receipt: voteBem.e_receipt,
					status: voteBem.status,
					voted_at: voteBem.voted_at,
				} : null,
				blm: voteBlm ? {
					vote_id: voteBlm.vote_id,
					candidate: {
						id: voteBlm.candidate_id,
						nomor_urut: voteBlm.candidate_nomor_urut,
						name: voteBlm.candidate_name,
						prodi: voteBlm.candidate_prodi,
					},
					e_receipt: voteBlm.e_receipt,
					status: voteBlm.status,
					voted_at: voteBlm.voted_at,
				} : null,
			},
			'Data voting berhasil diambil'
		);
	} catch (error) {
		console.error('Error getMyVotes:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * GET /api/voting/verify-ereceipt/:ereceipt
 * Verify e-receipt and show voting info (Public)
 * Public endpoint (no auth required)
 */
export async function verifyEReceipt(c) {
	try {
		const db = c.get('db');
		const rawEReceipt = c.req.param('ereceipt');

		// Sanitize input
		const ereceipt = sanitizeEReceipt(rawEReceipt);

		// Validasi format e-receipt
		const formatCheck = verifyEReceiptFormat(ereceipt);
		if (!formatCheck.isValid) {
			return errorResponse(formatCheck.message, 400);
		}

		// Cari di votes_bem
		const [voteBem] = await db
			.select({
				vote_id: votes_bem.id,
				mahasiswa_npm: mahasiswa.npm,
				mahasiswa_prodi: mahasiswa.prodi,
				status: votes_bem.status,
				voted_at: votes_bem.voted_at,
			})
			.from(votes_bem)
			.leftJoin(mahasiswa, eq(votes_bem.mahasiswaId, mahasiswa.id))
			.where(eq(votes_bem.eReceipt, ereceipt))
			.limit(1);

		if (voteBem) {
			return successResponse(
				{
					e_receipt: ereceipt,
					type: 'BEM',
					vote_id: voteBem.vote_id,
					voter: {
						npm: voteBem.mahasiswa_npm,
						prodi: voteBem.mahasiswa_prodi,
					},
					status: voteBem.status,
					voted_at: voteBem.voted_at,
				},
				'E-receipt valid - Vote BEM'
			);
		}

		// Cari di votes_blm
		const [voteBlm] = await db
			.select({
				vote_id: votes_blm.id,
				mahasiswa_npm: mahasiswa.npm,
				mahasiswa_prodi: mahasiswa.prodi,
				status: votes_blm.status,
				voted_at: votes_blm.voted_at,
			})
			.from(votes_blm)
			.leftJoin(mahasiswa, eq(votes_blm.mahasiswaId, mahasiswa.id))
			.where(eq(votes_blm.eReceipt, ereceipt))
			.limit(1);

		if (voteBlm) {
			return successResponse(
				{
					e_receipt: ereceipt,
					type: 'BLM',
					vote_id: voteBlm.vote_id,
					voter: {
						npm: voteBlm.mahasiswa_npm,
						prodi: voteBlm.mahasiswa_prodi,
					},
					status: voteBlm.status,
					voted_at: voteBlm.voted_at,
				},
				'E-receipt valid - Vote BLM'
			);
		}

		return errorResponse('E-receipt tidak ditemukan', 404);
	} catch (error) {
		console.error('Error verifyEReceipt:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * GET /api/voting/quick-count
 * Get quick count of all votes (including pending)
 * Public endpoint (no auth required)
 */
export async function getQuickCount(c) {
	try {
		const db = c.get('db');

		// Count BEM votes
		const bemVotes = await db
			.select({
				candidate_id: candidates_bem.id,
				nomor_urut: candidates_bem.nomorUrut,
				candidate_name1: candidates_bem.full_name1,
				candidate_name2: candidates_bem.full_name2,
				prodi1: candidates_bem.prodi1,
				prodi2: candidates_bem.prodi2,
				photo_url: candidates_bem.photoUrl,
				total_votes: sql`COUNT(${votes_bem.id})`.as('total_votes'),
			})
			.from(candidates_bem)
			.leftJoin(votes_bem, eq(candidates_bem.id, votes_bem.candidateBemId))
			.groupBy(candidates_bem.id)
			.orderBy(candidates_bem.nomorUrut)
			.all();

		// Count BLM votes Informatika
		const blmVotesInformatika = await db
			.select({
				candidate_id: candidates_blm.id,
				nomor_urut: candidates_blm.nomorUrut,
				candidate_name: candidates_blm.full_name,
				prodi: candidates_blm.prodi,
				photo_url: candidates_blm.photoUrl,
				total_votes: sql`COUNT(${votes_blm.id})`.as('total_votes'),
			})
			.from(candidates_blm)
			.leftJoin(votes_blm, eq(candidates_blm.id, votes_blm.candidateBlmId))
			.where(eq(candidates_blm.prodi, 'Informatika'))
			.groupBy(candidates_blm.id)
			.orderBy(candidates_blm.nomorUrut)
			.all();

		// Count BLM votes Sistem Informasi
		const blmVotesSistemInformasi = await db
			.select({
				candidate_id: candidates_blm.id,
				nomor_urut: candidates_blm.nomorUrut,
				candidate_name: candidates_blm.full_name,
				prodi: candidates_blm.prodi,
				photo_url: candidates_blm.photoUrl,
				total_votes: sql`COUNT(${votes_blm.id})`.as('total_votes'),
			})
			.from(candidates_blm)
			.leftJoin(votes_blm, eq(candidates_blm.id, votes_blm.candidateBlmId))
			.where(eq(candidates_blm.prodi, 'Sistem Informasi'))
			.groupBy(candidates_blm.id)
			.orderBy(candidates_blm.nomorUrut)
			.all();

		// Get total voters
		const [totalBemVotes] = await db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_bem)
			.all();

		const [totalBlmVotes] = await db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_blm)
			.all();

		return successResponse(
			{
				type: 'quick_count',
				description: 'Penghitungan cepat (termasuk status pending, confirmed, dan revoked)',
				bem: {
					total_votes: totalBemVotes.count,
					candidates: bemVotes.map((v) => ({
						candidate_id: v.candidate_id,
						nomor_urut: v.nomor_urut,
						name: `${v.candidate_name1}${v.candidate_name2 ? ' & ' + v.candidate_name2 : ''}`,
						prodi1: v.prodi1,
						prodi2: v.prodi2,
						photo_url: v.photo_url,
						votes: Number(v.total_votes),
					})),
				},
				blm: {
					informatika: {
						total_votes: blmVotesInformatika.reduce((sum, v) => sum + Number(v.total_votes), 0),
						candidates: blmVotesInformatika.map((v) => ({
							candidate_id: v.candidate_id,
							nomor_urut: v.nomor_urut,
							name: v.candidate_name,
							prodi: v.prodi,
							photo_url: v.photo_url,
							votes: Number(v.total_votes),
						})),
					},
					sistem_informasi: {
						total_votes: blmVotesSistemInformasi.reduce((sum, v) => sum + Number(v.total_votes), 0),
						candidates: blmVotesSistemInformasi.map((v) => ({
							candidate_id: v.candidate_id,
							nomor_urut: v.nomor_urut,
							name: v.candidate_name,
							prodi: v.prodi,
							photo_url: v.photo_url,
							votes: Number(v.total_votes),
						})),
					},
				},
			},
			'Quick count berhasil diambil'
		);
	} catch (error) {
		console.error('Error getQuickCount:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * GET /api/voting/real-count
 * Get real count of confirmed votes only
 * Public endpoint (no auth required)
 */
export async function getRealCount(c) {
	try {
		const db = c.get('db');

		// Count BEM votes (confirmed only)
		const bemVotes = await db
			.select({
				candidate_id: candidates_bem.id,
				nomor_urut: candidates_bem.nomorUrut,
				candidate_name1: candidates_bem.full_name1,
				candidate_name2: candidates_bem.full_name2,
				prodi1: candidates_bem.prodi1,
				prodi2: candidates_bem.prodi2,
				photo_url: candidates_bem.photoUrl,
				total_votes: sql`COUNT(${votes_bem.id})`.as('total_votes'),
			})
			.from(candidates_bem)
			.leftJoin(
				votes_bem,
				and(
					eq(candidates_bem.id, votes_bem.candidateBemId),
					eq(votes_bem.status, 'confirmed')
				)
			)
			.groupBy(candidates_bem.id)
			.orderBy(candidates_bem.nomorUrut)
			.all();

		// Count BLM votes Informatika (confirmed only)
		const blmVotesInformatika = await db
			.select({
				candidate_id: candidates_blm.id,
				nomor_urut: candidates_blm.nomorUrut,
				candidate_name: candidates_blm.full_name,
				prodi: candidates_blm.prodi,
				photo_url: candidates_blm.photoUrl,
				total_votes: sql`COUNT(${votes_blm.id})`.as('total_votes'),
			})
			.from(candidates_blm)
			.leftJoin(
				votes_blm,
				and(
					eq(candidates_blm.id, votes_blm.candidateBlmId),
					eq(votes_blm.status, 'confirmed')
				)
			)
			.where(eq(candidates_blm.prodi, 'Informatika'))
			.groupBy(candidates_blm.id)
			.orderBy(candidates_blm.nomorUrut)
			.all();

		// Count BLM votes Sistem Informasi (confirmed only)
		const blmVotesSistemInformasi = await db
			.select({
				candidate_id: candidates_blm.id,
				nomor_urut: candidates_blm.nomorUrut,
				candidate_name: candidates_blm.full_name,
				prodi: candidates_blm.prodi,
				photo_url: candidates_blm.photoUrl,
				total_votes: sql`COUNT(${votes_blm.id})`.as('total_votes'),
			})
			.from(candidates_blm)
			.leftJoin(
				votes_blm,
				and(
					eq(candidates_blm.id, votes_blm.candidateBlmId),
					eq(votes_blm.status, 'confirmed')
				)
			)
			.where(eq(candidates_blm.prodi, 'Sistem Informasi'))
			.groupBy(candidates_blm.id)
			.orderBy(candidates_blm.nomorUrut)
			.all();

		// Get total confirmed voters
		const [totalBemVotes] = await db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_bem)
			.where(eq(votes_bem.status, 'confirmed'))
			.all();

		const [totalBlmVotes] = await db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_blm)
			.where(eq(votes_blm.status, 'confirmed'))
			.all();

		return successResponse(
			{
				type: 'real_count',
				description: 'Penghitungan resmi (hanya status confirmed)',
				bem: {
					total_votes: totalBemVotes.count,
					candidates: bemVotes.map((v) => ({
						candidate_id: v.candidate_id,
						nomor_urut: v.nomor_urut,
						name: `${v.candidate_name1}${v.candidate_name2 ? ' & ' + v.candidate_name2 : ''}`,
						prodi1: v.prodi1,
						prodi2: v.prodi2,
						photo_url: v.photo_url,
						votes: Number(v.total_votes),
					})),
				},
				blm: {
					informatika: {
						total_votes: blmVotesInformatika.reduce((sum, v) => sum + Number(v.total_votes), 0),
						candidates: blmVotesInformatika.map((v) => ({
							candidate_id: v.candidate_id,
							nomor_urut: v.nomor_urut,
							name: v.candidate_name,
							prodi: v.prodi,
							photo_url: v.photo_url,
							votes: Number(v.total_votes),
						})),
					},
					sistem_informasi: {
						total_votes: blmVotesSistemInformasi.reduce((sum, v) => sum + Number(v.total_votes), 0),
						candidates: blmVotesSistemInformasi.map((v) => ({
							candidate_id: v.candidate_id,
							nomor_urut: v.nomor_urut,
							name: v.candidate_name,
							prodi: v.prodi,
							photo_url: v.photo_url,
							votes: Number(v.total_votes),
						})),
					},
				},
			},
			'Real count berhasil diambil'
		);
	} catch (error) {
		console.error('Error getRealCount:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}
