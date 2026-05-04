/**
 * Admin Voting Controller
 * Handle voting management for KPUM and Superadmin
 * Only accessible after voting schedule is finished
 */

import { eq, and, sql, or, like } from 'drizzle-orm';
import * as XLSX from 'xlsx';
import { mahasiswa, candidates_bem, candidates_blm, votes_bem, votes_blm, schedules } from '../db/schema.js';
import { successResponse, errorResponse, validationErrorResponse, safeErrorResponse } from '../utils/response.js';
import { verifyEReceiptFormat } from '../utils/ereceipt.js';
import { SCHEDULE_TYPES } from '../utils/schedule.js';
import { z } from 'zod';

/**
 * Helper: Check if voting schedule is finished
 */
async function isVotingFinished(db) {
	const [votingSchedule] = await db
		.select()
		.from(schedules)
		.where(eq(schedules.type, SCHEDULE_TYPES.VOTING))
		.limit(1);

	if (!votingSchedule) {
		return {
			isFinished: false,
			message: 'Jadwal voting belum dibuat',
		};
	}

	if (votingSchedule.status !== 'finished') {
		return {
			isFinished: false,
			message: `Jadwal voting masih berstatus ${votingSchedule.status}. Fitur ini hanya tersedia setelah voting selesai.`,
			schedule: votingSchedule,
		};
	}

	return {
		isFinished: true,
		schedule: votingSchedule,
	};
}

/**
 * GET /api/admin/voting/details
 * Get detailed voting information (who voted for whom)
 * Protected: Superadmin & KPUM only
 * Available only after voting schedule finished
 */
export async function getVotingDetails(c) {
	try {
		const db = c.get('db');

		// Check if voting is finished
		const votingCheck = await isVotingFinished(db);
		if (!votingCheck.isFinished) {
			return errorResponse(votingCheck.message, 403);
		}

		// Query params for filtering
		const status = c.req.query('status'); // pending, confirmed, revoked
		const prodi = c.req.query('prodi'); // Informatika, Sistem Informasi
		const search = c.req.query('search'); // Search by NPM or Name
		const page = parseInt(c.req.query('page')) || 1;
		const limit = parseInt(c.req.query('limit')) || 50;
		const offset = (page - 1) * limit;

		// Build WHERE conditions for BEM votes
		let bemConditions = [];
		if (status) {
			bemConditions.push(eq(votes_bem.status, status));
		}
		if (search) {
			bemConditions.push(
				or(
					like(mahasiswa.npm, `%${search}%`),
					like(mahasiswa.full_name, `%${search}%`)
				)
			);
		}

		// Build WHERE conditions for BLM votes
		let blmConditions = [];
		if (status) {
			blmConditions.push(eq(votes_blm.status, status));
		}
		if (prodi) {
			blmConditions.push(eq(mahasiswa.prodi, prodi));
		}
		if (search) {
			blmConditions.push(
				or(
					like(mahasiswa.npm, `%${search}%`),
					like(mahasiswa.full_name, `%${search}%`)
				)
			);
		}

		// Get BEM votes with details
		const bemVotesQuery = db
			.select({
				vote_id: votes_bem.id,
				e_receipt: votes_bem.eReceipt,
				status: votes_bem.status,
				voted_at: votes_bem.voted_at,
				mahasiswa_id: mahasiswa.id,
				mahasiswa_npm: mahasiswa.npm,
				mahasiswa_name: mahasiswa.full_name,
				mahasiswa_email: mahasiswa.email,
				mahasiswa_prodi: mahasiswa.prodi,
				mahasiswa_angkatan: mahasiswa.angkatan,
				mahasiswa_status: mahasiswa.status,
				candidate_id: candidates_bem.id,
				candidate_nomor_urut: candidates_bem.nomorUrut,
				candidate_name1: candidates_bem.full_name1,
				candidate_name2: candidates_bem.full_name2,
				candidate_npm1: candidates_bem.npm1,
				candidate_npm2: candidates_bem.npm2,
				candidate_prodi1: candidates_bem.prodi1,
				candidate_prodi2: candidates_bem.prodi2,
			})
			.from(votes_bem)
			.innerJoin(mahasiswa, eq(votes_bem.mahasiswaId, mahasiswa.id))
			.innerJoin(candidates_bem, eq(votes_bem.candidateBemId, candidates_bem.id));

		if (bemConditions.length > 0) {
			bemVotesQuery.where(and(...bemConditions));
		}

		const bemVotes = await bemVotesQuery
			.orderBy(votes_bem.voted_at)
			.limit(limit)
			.offset(offset)
			.all();

		// Get BLM votes with details
		const blmVotesQuery = db
			.select({
				vote_id: votes_blm.id,
				e_receipt: votes_blm.eReceipt,
				status: votes_blm.status,
				voted_at: votes_blm.voted_at,
				mahasiswa_id: mahasiswa.id,
				mahasiswa_npm: mahasiswa.npm,
				mahasiswa_name: mahasiswa.full_name,
				mahasiswa_email: mahasiswa.email,
				mahasiswa_prodi: mahasiswa.prodi,
				mahasiswa_angkatan: mahasiswa.angkatan,
				mahasiswa_status: mahasiswa.status,
				candidate_id: candidates_blm.id,
				candidate_nomor_urut: candidates_blm.nomorUrut,
				candidate_name: candidates_blm.full_name,
				candidate_npm: candidates_blm.npm,
				candidate_prodi: candidates_blm.prodi,
			})
			.from(votes_blm)
			.innerJoin(mahasiswa, eq(votes_blm.mahasiswaId, mahasiswa.id))
			.innerJoin(candidates_blm, eq(votes_blm.candidateBlmId, candidates_blm.id));

		if (blmConditions.length > 0) {
			blmVotesQuery.where(and(...blmConditions));
		}

		const blmVotes = await blmVotesQuery
			.orderBy(votes_blm.voted_at)
			.limit(limit)
			.offset(offset)
			.all();


		// Get total counts
		const bemCountQuery = db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_bem)
			.innerJoin(mahasiswa, eq(votes_bem.mahasiswaId, mahasiswa.id)); // Join needed for search

		if (bemConditions.length > 0) {
			bemCountQuery.where(and(...bemConditions));
		}

		const [totalBemVotes] = await bemCountQuery.all();

		const blmCountQuery = db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_blm)
			.innerJoin(mahasiswa, eq(votes_blm.mahasiswaId, mahasiswa.id)); // Join needed for search

		if (blmConditions.length > 0) {
			blmCountQuery.where(and(...blmConditions));
		}

		const [totalBlmVotes] = await blmCountQuery.all();

		// Format response
		const formattedBemVotes = bemVotes.map((vote) => ({
			vote_id: vote.vote_id,
			e_receipt: vote.e_receipt,
			status: vote.status,
			voted_at: vote.voted_at,
			voter: {
				id: vote.mahasiswa_id,
				npm: vote.mahasiswa_npm,
				name: vote.mahasiswa_name,
				email: vote.mahasiswa_email,
				prodi: vote.mahasiswa_prodi,
				angkatan: vote.mahasiswa_angkatan,
				status: vote.mahasiswa_status,
			},
			candidate: {
				id: vote.candidate_id,
				nomor_urut: vote.candidate_nomor_urut,
				name: `${vote.candidate_name1}${vote.candidate_name2 ? ' & ' + vote.candidate_name2 : ''}`,
				npm1: vote.candidate_npm1,
				npm2: vote.candidate_npm2,
				prodi1: vote.candidate_prodi1,
				prodi2: vote.candidate_prodi2,
			},
		}));

		const formattedBlmVotes = blmVotes.map((vote) => ({
			vote_id: vote.vote_id,
			e_receipt: vote.e_receipt,
			status: vote.status,
			voted_at: vote.voted_at,
			voter: {
				id: vote.mahasiswa_id,
				npm: vote.mahasiswa_npm,
				name: vote.mahasiswa_name,
				email: vote.mahasiswa_email,
				prodi: vote.mahasiswa_prodi,
				angkatan: vote.mahasiswa_angkatan,
				status: vote.mahasiswa_status,
			},
			candidate: {
				id: vote.candidate_id,
				nomor_urut: vote.candidate_nomor_urut,
				name: vote.candidate_name,
				npm: vote.candidate_npm,
				prodi: vote.candidate_prodi,
			},
		}));

		return successResponse(
			{
				bem_votes: {
					data: formattedBemVotes,
					total: totalBemVotes.count,
					page,
					limit,
					total_pages: Math.ceil(totalBemVotes.count / limit),
				},
				blm_votes: {
					data: formattedBlmVotes,
					total: totalBlmVotes.count,
					page,
					limit,
					total_pages: Math.ceil(totalBlmVotes.count / limit),
				},
			},
			'Data detail voting berhasil diambil'
		);
	} catch (error) {
		console.error('Error getVotingDetails:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * GET /api/admin/voting/export
 * Export voting data to Excel
 * Protected: Superadmin & KPUM only
 * Available only after voting schedule finished
 */
export async function exportVotingData(c) {
	try {
		const db = c.get('db');

		// Check if voting is finished
		const votingCheck = await isVotingFinished(db);
		if (!votingCheck.isFinished) {
			return errorResponse(votingCheck.message, 403);
		}

		// Get all BEM votes
		const bemVotes = await db
			.select({
				vote_id: votes_bem.id,
				e_receipt: votes_bem.eReceipt,
				status: votes_bem.status,
				voted_at: votes_bem.voted_at,
				mahasiswa_npm: mahasiswa.npm,
				mahasiswa_name: mahasiswa.full_name,
				mahasiswa_email: mahasiswa.email,
				mahasiswa_prodi: mahasiswa.prodi,
				mahasiswa_angkatan: mahasiswa.angkatan,
				mahasiswa_status: mahasiswa.status,
				candidate_nomor_urut: candidates_bem.nomorUrut,
				candidate_name1: candidates_bem.full_name1,
				candidate_name2: candidates_bem.full_name2,
				candidate_npm1: candidates_bem.npm1,
				candidate_npm2: candidates_bem.npm2,
			})
			.from(votes_bem)
			.innerJoin(mahasiswa, eq(votes_bem.mahasiswaId, mahasiswa.id))
			.innerJoin(candidates_bem, eq(votes_bem.candidateBemId, candidates_bem.id))
			.orderBy(votes_bem.voted_at)
			.all();

		// Get all BLM votes
		const blmVotes = await db
			.select({
				vote_id: votes_blm.id,
				e_receipt: votes_blm.eReceipt,
				status: votes_blm.status,
				voted_at: votes_blm.voted_at,
				mahasiswa_npm: mahasiswa.npm,
				mahasiswa_name: mahasiswa.full_name,
				mahasiswa_email: mahasiswa.email,
				mahasiswa_prodi: mahasiswa.prodi,
				mahasiswa_angkatan: mahasiswa.angkatan,
				mahasiswa_status: mahasiswa.status,
				candidate_nomor_urut: candidates_blm.nomorUrut,
				candidate_name: candidates_blm.full_name,
				candidate_npm: candidates_blm.npm,
			})
			.from(votes_blm)
			.innerJoin(mahasiswa, eq(votes_blm.mahasiswaId, mahasiswa.id))
			.innerJoin(candidates_blm, eq(votes_blm.candidateBlmId, candidates_blm.id))
			.orderBy(votes_blm.voted_at)
			.all();

		// Format data for Excel - BEM Sheet
		const bemExcelData = bemVotes.map((vote, index) => ({
			No: index + 1,
			'Vote ID': vote.vote_id,
			'E-Receipt': vote.e_receipt,
			'Status Vote': vote.status,
			'Waktu Vote': new Date(vote.voted_at).toLocaleString('id-ID'),
			'NPM Pemilih': vote.mahasiswa_npm,
			'Nama Pemilih': vote.mahasiswa_name,
			'Email Pemilih': vote.mahasiswa_email,
			'Prodi Pemilih': vote.mahasiswa_prodi,
			'Angkatan Pemilih': vote.mahasiswa_angkatan,
			'Status Mahasiswa': vote.mahasiswa_status,
			'Nomor Urut Kandidat': vote.candidate_nomor_urut,
			'Nama Kandidat': `${vote.candidate_name1}${vote.candidate_name2 ? ' & ' + vote.candidate_name2 : ''}`,
			'NPM Kandidat 1': vote.candidate_npm1,
			'NPM Kandidat 2': vote.candidate_npm2 || '-',
		}));

		// Format data for Excel - BLM Sheet
		const blmExcelData = blmVotes.map((vote, index) => ({
			No: index + 1,
			'Vote ID': vote.vote_id,
			'E-Receipt': vote.e_receipt,
			'Status Vote': vote.status,
			'Waktu Vote': new Date(vote.voted_at).toLocaleString('id-ID'),
			'NPM Pemilih': vote.mahasiswa_npm,
			'Nama Pemilih': vote.mahasiswa_name,
			'Email Pemilih': vote.mahasiswa_email,
			'Prodi Pemilih': vote.mahasiswa_prodi,
			'Angkatan Pemilih': vote.mahasiswa_angkatan,
			'Status Mahasiswa': vote.mahasiswa_status,
			'Nomor Urut Kandidat': vote.candidate_nomor_urut,
			'Nama Kandidat': vote.candidate_name,
			'NPM Kandidat': vote.candidate_npm,
		}));

		// Create workbook
		const workbook = XLSX.utils.book_new();

		// Add BEM sheet
		const bemWorksheet = XLSX.utils.json_to_sheet(bemExcelData);
		XLSX.utils.book_append_sheet(workbook, bemWorksheet, 'Voting BEM');

		// Add BLM sheet
		const blmWorksheet = XLSX.utils.json_to_sheet(blmExcelData);
		XLSX.utils.book_append_sheet(workbook, blmWorksheet, 'Voting BLM');

		// Generate summary sheet
		const [totalBem] = await db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_bem)
			.all();

		const [totalBlm] = await db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_blm)
			.all();

		const [totalPending] = await db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_bem)
			.where(eq(votes_bem.status, 'pending'))
			.all();

		const [totalConfirmed] = await db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_bem)
			.where(eq(votes_bem.status, 'confirmed'))
			.all();

		const [totalRevoked] = await db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_bem)
			.where(eq(votes_bem.status, 'revoked'))
			.all();

		const summaryData = [
			{ Kategori: 'Total Voting BEM', Jumlah: totalBem.count },
			{ Kategori: 'Total Voting BLM', Jumlah: totalBlm.count },
			{ Kategori: '', Jumlah: '' },
			{ Kategori: 'Status Pending', Jumlah: totalPending.count },
			{ Kategori: 'Status Confirmed', Jumlah: totalConfirmed.count },
			{ Kategori: 'Status Revoked', Jumlah: totalRevoked.count },
			{ Kategori: '', Jumlah: '' },
			{ Kategori: 'Tanggal Export', Jumlah: new Date().toLocaleString('id-ID') },
		];

		const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData);
		XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Summary');

		// Generate Excel file buffer
		const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

		// Return as downloadable file
		const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
		const filename = `voting-data-${timestamp}.xlsx`;

		return new Response(excelBuffer, {
			status: 200,
			headers: {
				'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				'Content-Disposition': `attachment; filename="${filename}"`,
			},
		});
	} catch (error) {
		console.error('Error exportVotingData:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * PUT /api/admin/voting/update-status
 * Update vote status (pending -> confirmed/revoked) based on e-receipt
 * Protected: Superadmin & KPUM only
 * Available only after voting schedule finished
 */
export async function updateVoteStatus(c) {
	try {
		const db = c.get('db');
		const body = await c.req.json();

		// Check if voting is finished
		const votingCheck = await isVotingFinished(db);
		if (!votingCheck.isFinished) {
			return errorResponse(votingCheck.message, 403);
		}

		// Validation schema
		const updateStatusSchema = z.object({
			e_receipt: z.string().min(1, 'E-receipt wajib diisi'),
			status: z.enum(['pending', 'confirmed', 'revoked'], {
				errorMap: () => ({ message: 'Status harus pending, confirmed, atau revoked' }),
			}),
		});

		const validation = updateStatusSchema.safeParse(body);
		if (!validation.success) {
			return validationErrorResponse(
				'Validasi gagal',
				validation.error.errors.map((err) => ({
					field: err.path.join('.'),
					message: err.message,
				})),
				c.env
			);
		}

		const { e_receipt, status } = validation.data;

		// Verify e-receipt format
		const formatCheck = verifyEReceiptFormat(e_receipt);
		if (!formatCheck.isValid) {
			return errorResponse(formatCheck.message, 400);
		}

		// Check if e-receipt exists in BEM votes
		const [voteBem] = await db
			.select({
				vote_id: votes_bem.id,
				status: votes_bem.status,
				mahasiswa_id: votes_bem.mahasiswaId,
			})
			.from(votes_bem)
			.where(eq(votes_bem.eReceipt, e_receipt))
			.limit(1);

		// Check if e-receipt exists in BLM votes
		const [voteBlm] = await db
			.select({
				vote_id: votes_blm.id,
				status: votes_blm.status,
				mahasiswa_id: votes_blm.mahasiswaId,
			})
			.from(votes_blm)
			.where(eq(votes_blm.eReceipt, e_receipt))
			.limit(1);

		if (!voteBem && !voteBlm) {
			return errorResponse('E-receipt tidak ditemukan', 404);
		}

		const currentVote = voteBem || voteBlm;
		const voteType = voteBem ? 'BEM' : 'BLM';
		const voteTable = voteBem ? votes_bem : votes_blm;

		// Check if status is already the same
		if (currentVote.status === status) {
			return errorResponse(`Status voting sudah ${status}`, 400);
		}

		// Get mahasiswa ID for cascade operations
		const mahasiswaId = currentVote.mahasiswa_id;

		// If revoking a vote, cascade revoke the paired vote (BEM <-> BLM)
		if (status === 'revoked') {
			// Update current vote to revoked
			await db
				.update(voteTable)
				.set({
					status: 'revoked',
				})
				.where(eq(voteTable.eReceipt, e_receipt))
				.run();

			// CASCADE REVOKE: Also revoke the paired vote
			if (voteBem) {
				// Current vote is BEM, also revoke BLM vote if exists
				await db
					.update(votes_blm)
					.set({
						status: 'revoked',
					})
					.where(eq(votes_blm.mahasiswaId, mahasiswaId))
					.run();
			} else {
				// Current vote is BLM, also revoke BEM vote if exists
				await db
					.update(votes_bem)
					.set({
						status: 'revoked',
					})
					.where(eq(votes_bem.mahasiswaId, mahasiswaId))
					.run();
			}

			// Update mahasiswa status to 'suara_tidak_sah'
			await db
				.update(mahasiswa)
				.set({
					status: 'suara_tidak_sah',
					updated_at: new Date(),
				})
				.where(eq(mahasiswa.id, mahasiswaId))
				.run();

		} else if (status === 'pending') {
			// Allow changing from revoked/confirmed back to pending
			await db
				.update(voteTable)
				.set({
					status: 'pending',
				})
				.where(eq(voteTable.eReceipt, e_receipt))
				.run();

			// Check both votes status to determine mahasiswa status
			const [bemVoteStatus] = await db
				.select({ status: votes_bem.status })
				.from(votes_bem)
				.where(eq(votes_bem.mahasiswaId, mahasiswaId))
				.limit(1);

			const [blmVoteStatus] = await db
				.select({ status: votes_blm.status })
				.from(votes_blm)
				.where(eq(votes_blm.mahasiswaId, mahasiswaId))
				.limit(1);

			// If both votes are now pending or confirmed (not revoked), restore status to 'voted'
			const bothVotesNotRevoked = 
				(!bemVoteStatus || bemVoteStatus.status !== 'revoked') &&
				(!blmVoteStatus || blmVoteStatus.status !== 'revoked');

			if (bothVotesNotRevoked) {
				await db
					.update(mahasiswa)
					.set({
						status: 'voted',
						updated_at: new Date(),
					})
					.where(eq(mahasiswa.id, mahasiswaId))
					.run();
			}

		} else if (status === 'confirmed') {
			// Only allow pending -> confirmed
			if (currentVote.status !== 'pending') {
				return errorResponse(
					`Hanya dapat mengkonfirmasi dari status pending. Status saat ini: ${currentVote.status}`,
					400
				);
			}

			await db
				.update(voteTable)
				.set({
					status: 'confirmed',
				})
				.where(eq(voteTable.eReceipt, e_receipt))
				.run();
		}

		// Get updated vote details
		const updatedVoteQuery = voteBem
			? db
					.select({
						vote_id: votes_bem.id,
						e_receipt: votes_bem.eReceipt,
						status: votes_bem.status,
						mahasiswa_npm: mahasiswa.npm,
						mahasiswa_name: mahasiswa.full_name,
						candidate_name1: candidates_bem.full_name1,
						candidate_name2: candidates_bem.full_name2,
					})
					.from(votes_bem)
					.innerJoin(mahasiswa, eq(votes_bem.mahasiswaId, mahasiswa.id))
					.innerJoin(candidates_bem, eq(votes_bem.candidateBemId, candidates_bem.id))
					.where(eq(votes_bem.eReceipt, e_receipt))
					.limit(1)
			: db
					.select({
						vote_id: votes_blm.id,
						e_receipt: votes_blm.eReceipt,
						status: votes_blm.status,
						mahasiswa_npm: mahasiswa.npm,
						mahasiswa_name: mahasiswa.full_name,
						candidate_name: candidates_blm.full_name,
					})
					.from(votes_blm)
					.innerJoin(mahasiswa, eq(votes_blm.mahasiswaId, mahasiswa.id))
					.innerJoin(candidates_blm, eq(votes_blm.candidateBlmId, candidates_blm.id))
					.where(eq(votes_blm.eReceipt, e_receipt))
					.limit(1);

		const [updatedVote] = await updatedVoteQuery;

		// Get paired vote info for cascade notification
		let pairedVoteInfo = null;
		if (status === 'revoked') {
			if (voteBem) {
				const [blmPaired] = await db
					.select({
						e_receipt: votes_blm.eReceipt,
						status: votes_blm.status,
					})
					.from(votes_blm)
					.where(eq(votes_blm.mahasiswaId, mahasiswaId))
					.limit(1);
				pairedVoteInfo = blmPaired ? { type: 'BLM', e_receipt: blmPaired.e_receipt } : null;
			} else {
				const [bemPaired] = await db
					.select({
						e_receipt: votes_bem.eReceipt,
						status: votes_bem.status,
					})
					.from(votes_bem)
					.where(eq(votes_bem.mahasiswaId, mahasiswaId))
					.limit(1);
				pairedVoteInfo = bemPaired ? { type: 'BEM', e_receipt: bemPaired.e_receipt } : null;
			}
		}

		return successResponse(
			{
				vote_id: updatedVote.vote_id,
				e_receipt: updatedVote.e_receipt,
				status: updatedVote.status,
				type: voteType,
				voter: {
					npm: updatedVote.mahasiswa_npm,
					name: updatedVote.mahasiswa_name,
				},
				candidate: voteBem
					? `${updatedVote.candidate_name1}${updatedVote.candidate_name2 ? ' & ' + updatedVote.candidate_name2 : ''}`
					: updatedVote.candidate_name,
				mahasiswa_status_updated: status === 'revoked' ? 'suara_tidak_sah' : (status === 'pending' ? 'voted' : null),
				paired_vote_cascaded: pairedVoteInfo,
			},
			`Status voting berhasil diubah menjadi ${status}${pairedVoteInfo ? ` (Cascade: ${pairedVoteInfo.type} juga di-revoke)` : ''}`
		);
	} catch (error) {
		console.error('Error updateVoteStatus:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * GET /api/voting/by-status/:status
 * Get votes by status (pending/confirmed/revoked)
 * Public endpoint
 */
export async function getVotesByStatus(c) {
	try {
		const db = c.get('db');
		const { status } = c.req.param();

		// Validate status
		if (!['pending', 'confirmed', 'revoked'].includes(status)) {
			return errorResponse('Status harus pending, confirmed, atau revoked', 400);
		}

		// Get BEM votes by status
		const bemVotes = await db
			.select({
				candidate_id: candidates_bem.id,
				nomor_urut: candidates_bem.nomorUrut,
				candidate_name1: candidates_bem.full_name1,
				candidate_name2: candidates_bem.full_name2,
				prodi1: candidates_bem.prodi1,
				prodi2: candidates_bem.prodi2,
				total_votes: sql`COUNT(${votes_bem.id})`.as('total_votes'),
			})
			.from(candidates_bem)
			.leftJoin(
				votes_bem,
				and(eq(candidates_bem.id, votes_bem.candidateBemId), eq(votes_bem.status, status))
			)
			.groupBy(candidates_bem.id)
			.orderBy(candidates_bem.nomorUrut)
			.all();

		// Get BLM votes by status - Informatika
		const blmVotesInformatika = await db
			.select({
				candidate_id: candidates_blm.id,
				nomor_urut: candidates_blm.nomorUrut,
				candidate_name: candidates_blm.full_name,
				prodi: candidates_blm.prodi,
				total_votes: sql`COUNT(${votes_blm.id})`.as('total_votes'),
			})
			.from(candidates_blm)
			.leftJoin(
				votes_blm,
				and(eq(candidates_blm.id, votes_blm.candidateBlmId), eq(votes_blm.status, status))
			)
			.where(eq(candidates_blm.prodi, 'Informatika'))
			.groupBy(candidates_blm.id)
			.orderBy(candidates_blm.nomorUrut)
			.all();

		// Get BLM votes by status - Sistem Informasi
		const blmVotesSistemInformasi = await db
			.select({
				candidate_id: candidates_blm.id,
				nomor_urut: candidates_blm.nomorUrut,
				candidate_name: candidates_blm.full_name,
				prodi: candidates_blm.prodi,
				total_votes: sql`COUNT(${votes_blm.id})`.as('total_votes'),
			})
			.from(candidates_blm)
			.leftJoin(
				votes_blm,
				and(eq(candidates_blm.id, votes_blm.candidateBlmId), eq(votes_blm.status, status))
			)
			.where(eq(candidates_blm.prodi, 'Sistem Informasi'))
			.groupBy(candidates_blm.id)
			.orderBy(candidates_blm.nomorUrut)
			.all();

		// Get total votes with this status
		const [totalBemVotes] = await db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_bem)
			.where(eq(votes_bem.status, status))
			.all();

		const [totalBlmVotes] = await db
			.select({ count: sql`COUNT(*)`.as('count') })
			.from(votes_blm)
			.where(eq(votes_blm.status, status))
			.all();

		return successResponse(
			{
				status: status,
				description: `Penghitungan voting dengan status ${status}`,
				bem: {
					total_votes: totalBemVotes.count,
					candidates: bemVotes.map((v) => ({
						candidate_id: v.candidate_id,
						nomor_urut: v.nomor_urut,
						name: `${v.candidate_name1}${v.candidate_name2 ? ' & ' + v.candidate_name2 : ''}`,
						prodi1: v.prodi1,
						prodi2: v.prodi2,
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
							votes: Number(v.total_votes),
						})),
					},
				},
			},
			`Data voting dengan status ${status} berhasil diambil`
		);
	} catch (error) {
		console.error('Error getVotesByStatus:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}
