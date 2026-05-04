import { eq, and } from 'drizzle-orm';
import { candidates_bem, candidates_blm } from '../db/schema.js';
import { v4 as uuidv4 } from 'uuid';
import { parseNPM } from '../utils/npm.js';
import {
	uploadToR2,
	deleteFromR2,
	extractKeyFromUrl,
	formatCandidateWithFullUrl,
} from '../utils/r2.js';
import {
	successResponse,
	errorResponse,
	notFoundResponse,
	validationErrorResponse,
	safeErrorResponse,
} from '../utils/response.js';
import { logAdminActivity, getClientIP, getUserAgent } from '../utils/auditLogger.js';

/**
 * ==========================================
 * CANDIDATES BEM CONTROLLERS
 * ==========================================
 */

/**
 * Get all BEM candidates (Public)
 */
export async function getAllBEMCandidates(c) {
	try {
		const db = c.get('db');
		const publicUrl = c.env.R2_PUBLIC_URL;

		const candidates = await db
			.select()
			.from(candidates_bem)
			.orderBy(candidates_bem.nomorUrut)
			.all();

		// Format semua candidates dengan full URL
		const formattedCandidates = candidates.map((candidate) =>
			formatCandidateWithFullUrl(candidate, publicUrl)
		);

		return successResponse(
        {
            candidates: formattedCandidates,
			total: formattedCandidates.length,
		}, 'Daftar kandidat BEM berhasil diambil');
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Get BEM candidate by ID (Public)
 */
export async function getBEMCandidateById(c) {
	try {
		const db = c.get('db');
		const publicUrl = c.env.R2_PUBLIC_URL;
		const id = c.req.param('id');

		const candidate = await db
			.select()
			.from(candidates_bem)
			.where(eq(candidates_bem.id, id))
			.get();

		if (!candidate) {
			return notFoundResponse('Kandidat BEM tidak ditemukan');
		}

		// Format dengan full URL
		const formattedCandidate = formatCandidateWithFullUrl(candidate, publicUrl);

		return successResponse( { candidate: formattedCandidate }, 'Kandidat BEM berhasil diambil');
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Create BEM candidate (Superadmin & KPUM only)
 */
export async function createBEMCandidate(c) {
	try {
		const db = c.get('db');
		const r2 = c.env.R2;
		const formData = await c.req.formData();

		// Get form fields
		const nomorUrut = parseInt(formData.get('nomor_urut'));
		const full_name1 = formData.get('full_name1');
		const full_name2 = formData.get('full_name2') || null;
		const npm1 = formData.get('npm1');
		const npm2 = formData.get('npm2') || null;
		const visi = formData.get('visi') || null;
		const misi = formData.get('misi') || null;
		const programUnggulan = formData.get('program_unggulan') || null;
		const isActive = formData.get('is_active') !== 'false'; // default true
		const photo = formData.get('photo'); // File

		// Validasi required fields
		if (!nomorUrut || !full_name1 || !npm1) {
			return validationErrorResponse('Field nomor_urut, full_name1, dan npm1 wajib diisi');
		}

		// Validasi nomor urut (harus unique)
		const existingNomor = await db
			.select()
			.from(candidates_bem)
			.where(eq(candidates_bem.nomorUrut, nomorUrut))
			.get();

		if (existingNomor) {
			return validationErrorResponse(`Nomor urut ${nomorUrut} sudah digunakan`);
		}

		// Validasi dan parse NPM1
		const npm1Parse = parseNPM(npm1);
		if (!npm1Parse.isValid) {
			return validationErrorResponse(`NPM1 tidak valid: ${npm1Parse.errors.join(', ')}`);
		}

		// Check NPM1 duplicate
		const existingNpm1 = await db
			.select()
			.from(candidates_bem)
			.where(eq(candidates_bem.npm1, npm1))
			.get();

		if (existingNpm1) {
			return validationErrorResponse(`NPM ${npm1} sudah terdaftar sebagai kandidat`);
		}

		// Validasi NPM2 jika ada
		let npm2Parse = null;
		if (npm2) {
			npm2Parse = parseNPM(npm2);
			if (!npm2Parse.isValid) {
				return validationErrorResponse(`NPM2 tidak valid: ${npm2Parse.errors.join(', ')}`);
			}

			// Check NPM2 duplicate
			const existingNpm2 = await db
				.select()
				.from(candidates_bem)
				.where(eq(candidates_bem.npm2, npm2))
				.get();

			if (existingNpm2) {
				return validationErrorResponse(`NPM ${npm2} sudah terdaftar sebagai kandidat`);
			}
		}

		// Generate UUID
		const id = uuidv4();

		// Upload photo jika ada
		let photoUrl = null;
		if (photo && photo.size > 0) {
			const uploadResult = await uploadToR2(r2, photo, 'candidates_bem', id);
			if (!uploadResult.success) {
				return errorResponse(`Gagal upload foto: ${uploadResult.error}`);
			}
			// Simpan full URL ke database
			photoUrl = `${c.env.R2_PUBLIC_URL}/${uploadResult.url}`;
		}

		// Insert ke database
		const newCandidate = {
			id,
			nomorUrut,
			full_name1,
			full_name2,
			npm1,
			npm2,
			prodi1: npm1Parse.prodi,
			prodi2: npm2Parse ? npm2Parse.prodi : null,
			angkatan1: npm1Parse.angkatan,
			angkatan2: npm2Parse ? npm2Parse.angkatan : null,
			photoUrl,
			visi,
			misi,
			programUnggulan,
			isActive,
			createdAt: new Date(),
			updatedAt: new Date(),
		};

		await db.insert(candidates_bem).values(newCandidate).run();

		// Format response dengan full URL
		const publicUrl = c.env.R2_PUBLIC_URL;
		const formattedCandidate = formatCandidateWithFullUrl(newCandidate, publicUrl);

		// 📝 Log audit: create BEM candidate
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'create_candidate_bem',
				resourceType: 'candidates',
				resourceId: id,
				description: `${user.role} ${user.full_name} menambahkan kandidat BEM #${nomorUrut}: ${full_name1}${full_name2 ? ' & ' + full_name2 : ''}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					nomor_urut: nomorUrut,
					npm1,
					npm2,
					prodi1: npm1Parse.prodi,
					prodi2: npm2Parse ? npm2Parse.prodi : null,
				},
				status: 'success',
			});
		}

		return successResponse(
			{ candidate: formattedCandidate },
			'Kandidat BEM berhasil ditambahkan',
			201
		);
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Update BEM candidate (Superadmin & KPUM only)
 */
export async function updateBEMCandidate(c) {
	try {
		const db = c.get('db');
		const r2 = c.env.R2;
		const id = c.req.param('id');
		const formData = await c.req.formData();

		// Check if candidate exists
		const existingCandidate = await db
			.select()
			.from(candidates_bem)
			.where(eq(candidates_bem.id, id))
			.get();

		if (!existingCandidate) {
			return notFoundResponse('Kandidat BEM tidak ditemukan');
		}

		// Get form fields
		const nomorUrut = formData.get('nomor_urut')
			? parseInt(formData.get('nomor_urut'))
			: existingCandidate.nomorUrut;
		const full_name1 = formData.get('full_name1') || existingCandidate.full_name1;
		const full_name2 = formData.get('full_name2') || existingCandidate.full_name2;
		const npm1 = formData.get('npm1') || existingCandidate.npm1;
		const npm2 = formData.get('npm2') || existingCandidate.npm2;
		const visi = formData.get('visi') !== null ? formData.get('visi') : existingCandidate.visi;
		const misi = formData.get('misi') !== null ? formData.get('misi') : existingCandidate.misi;
		const programUnggulan =
			formData.get('program_unggulan') !== null
				? formData.get('program_unggulan')
				: existingCandidate.programUnggulan;
		const isActive =
			formData.get('is_active') !== null
				? formData.get('is_active') !== 'false'
				: existingCandidate.isActive;
		const photo = formData.get('photo'); // File

		// Validasi nomor urut jika berubah
		if (nomorUrut !== existingCandidate.nomorUrut) {
			const existingNomor = await db
				.select()
				.from(candidates_bem)
				.where(eq(candidates_bem.nomorUrut, nomorUrut))
				.get();

			if (existingNomor && existingNomor.id !== id) {
				return validationErrorResponse(`Nomor urut ${nomorUrut} sudah digunakan`);
			}
		}

		// Validasi NPM1 jika berubah
		let npm1Parse = parseNPM(npm1);
		if (!npm1Parse.isValid) {
			return validationErrorResponse(`NPM1 tidak valid: ${npm1Parse.errors.join(', ')}`);
		}

		if (npm1 !== existingCandidate.npm1) {
			const existingNpm1 = await db
				.select()
				.from(candidates_bem)
				.where(eq(candidates_bem.npm1, npm1))
				.get();

			if (existingNpm1 && existingNpm1.id !== id) {
				return validationErrorResponse(`NPM ${npm1} sudah terdaftar sebagai kandidat`);
			}
		}

		// Validasi NPM2 jika ada dan berubah
		let npm2Parse = null;
		if (npm2) {
			npm2Parse = parseNPM(npm2);
			if (!npm2Parse.isValid) {
				return validationErrorResponse(`NPM2 tidak valid: ${npm2Parse.errors.join(', ')}`);
			}

			if (npm2 !== existingCandidate.npm2) {
				const existingNpm2 = await db
					.select()
					.from(candidates_bem)
					.where(eq(candidates_bem.npm2, npm2))
					.get();

				if (existingNpm2 && existingNpm2.id !== id) {
					return validationErrorResponse(`NPM ${npm2} sudah terdaftar sebagai kandidat`);
				}
			}
		}

		// Handle photo upload
		let photoUrl = existingCandidate.photoUrl;
		if (photo && photo.size > 0) {
			// Delete old photo if exists
			if (existingCandidate.photoUrl) {
				const oldKey = extractKeyFromUrl(existingCandidate.photoUrl);
				await deleteFromR2(r2, oldKey);
			}

			// Upload new photo
			const uploadResult = await uploadToR2(r2, photo, 'candidates_bem', id);
			if (!uploadResult.success) {
				return errorResponse(`Gagal upload foto: ${uploadResult.error}`);
			}
			// Simpan full URL ke database
			photoUrl = `${c.env.R2_PUBLIC_URL}/${uploadResult.url}`;
		}

		// Update database
		const updatedData = {
			nomorUrut,
			full_name1,
			full_name2,
			npm1,
			npm2,
			prodi1: npm1Parse.prodi,
			prodi2: npm2Parse ? npm2Parse.prodi : null,
			angkatan1: npm1Parse.angkatan,
			angkatan2: npm2Parse ? npm2Parse.angkatan : null,
			photoUrl,
			visi,
			misi,
			programUnggulan,
			isActive,
			updatedAt: new Date(),
		};

		await db.update(candidates_bem).set(updatedData).where(eq(candidates_bem.id, id)).run();

		// Format response dengan full URL
		const publicUrl = c.env.R2_PUBLIC_URL;
		const responseCandidate = { id, ...updatedData };
		const formattedCandidate = formatCandidateWithFullUrl(responseCandidate, publicUrl);

		// 📝 Log audit: update BEM candidate
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'update_candidate_bem',
				resourceType: 'candidates',
				resourceId: id,
				description: `${user.role} ${user.full_name} mengupdate kandidat BEM #${nomorUrut}: ${full_name1}${full_name2 ? ' & ' + full_name2 : ''}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					nomor_urut: nomorUrut,
					npm1,
					npm2,
					is_active: isActive,
					photo_updated: photo && photo.size > 0,
				},
				status: 'success',
			});
		}

		return successResponse({
			candidate: formattedCandidate,
		}, 'Kandidat BEM berhasil diupdate');
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Delete BEM candidate (Superadmin & KPUM only)
 */
export async function deleteBEMCandidate(c) {
	try {
		const db = c.get('db');
		const r2 = c.env.R2;
		const id = c.req.param('id');

		// Check if candidate exists
		const existingCandidate = await db
			.select()
			.from(candidates_bem)
			.where(eq(candidates_bem.id, id))
			.get();

		if (!existingCandidate) {
			return notFoundResponse('Kandidat BEM tidak ditemukan');
		}

		// Delete photo from R2 if exists
		if (existingCandidate.photoUrl) {
			const key = extractKeyFromUrl(existingCandidate.photoUrl);
			await deleteFromR2(r2, key);
		}

		// Delete from database
		await db.delete(candidates_bem).where(eq(candidates_bem.id, id)).run();

		// 📝 Log audit: delete BEM candidate
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'delete_candidate_bem',
				resourceType: 'candidates',
				resourceId: id,
				description: `${user.role} ${user.full_name} menghapus kandidat BEM #${existingCandidate.nomorUrut}: ${existingCandidate.full_name1}${existingCandidate.full_name2 ? ' & ' + existingCandidate.full_name2 : ''}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					nomor_urut: existingCandidate.nomorUrut,
					npm1: existingCandidate.npm1,
					npm2: existingCandidate.npm2,
				},
				status: 'success',
			});
		}

		return successResponse(id, 'Kandidat BEM berhasil dihapus');
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * ==========================================
 * CANDIDATES BLM CONTROLLERS
 * ==========================================
 */

/**
 * Get all BLM candidates (Public)
 */
export async function getAllBLMCandidates(c) {
	try {
		const db = c.get('db');
		const publicUrl = c.env.R2_PUBLIC_URL;

		const candidates = await db
			.select()
			.from(candidates_blm)
			.orderBy(candidates_blm.prodi, candidates_blm.nomorUrut)
			.all();

		// Format semua candidates dengan full URL
		const formattedCandidates = candidates.map((candidate) =>
			formatCandidateWithFullUrl(candidate, publicUrl)
		);

		// Group by prodi
		const grouped = {
			Informatika: formattedCandidates.filter((c) => c.prodi === 'Informatika'),
			'Sistem Informasi': formattedCandidates.filter((c) => c.prodi === 'Sistem Informasi'),
		};

		return successResponse({
			candidates: formattedCandidates,
			grouped,
			total: formattedCandidates.length,
		}, 'Daftar kandidat BLM berhasil diambil');
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Get BLM candidates by Prodi - Informatika (Public)
 */
export async function getBLMCandidatesInformatika(c) {
	try {
		const db = c.get('db');
		const publicUrl = c.env.R2_PUBLIC_URL;

		const candidates = await db
			.select()
			.from(candidates_blm)
			.where(eq(candidates_blm.prodi, 'Informatika'))
			.orderBy(candidates_blm.nomorUrut)
			.all();

		// Format semua candidates dengan full URL
		const formattedCandidates = candidates.map((candidate) =>
			formatCandidateWithFullUrl(candidate, publicUrl)
		);

		return successResponse({
			candidates: formattedCandidates,
			prodi: 'Informatika',
			total: formattedCandidates.length,
		}, 'Daftar kandidat BLM Informatika berhasil diambil');
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Get BLM candidates by Prodi - Sistem Informasi (Public)
 */
export async function getBLMCandidatesSistemInformasi(c) {
	try {
		const db = c.get('db');
		const publicUrl = c.env.R2_PUBLIC_URL;

		const candidates = await db
			.select()
			.from(candidates_blm)
			.where(eq(candidates_blm.prodi, 'Sistem Informasi'))
			.orderBy(candidates_blm.nomorUrut)
			.all();

		// Format semua candidates dengan full URL
		const formattedCandidates = candidates.map((candidate) =>
			formatCandidateWithFullUrl(candidate, publicUrl)
		);

		return successResponse({
			candidates: formattedCandidates,
			prodi: 'Sistem Informasi',
			total: formattedCandidates.length,
		}, 'Daftar kandidat BLM Sistem Informasi berhasil diambil');
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Get BLM candidate by ID (Public)
 */
export async function getBLMCandidateById(c) {
	try {
		const db = c.get('db');
		const publicUrl = c.env.R2_PUBLIC_URL;
		const id = c.req.param('id');

		const candidate = await db
			.select()
			.from(candidates_blm)
			.where(eq(candidates_blm.id, id))
			.get();

		if (!candidate) {
			return notFoundResponse('Kandidat BLM tidak ditemukan');
		}

		// Format dengan full URL
		const formattedCandidate = formatCandidateWithFullUrl(candidate, publicUrl);

		return successResponse({ candidate: formattedCandidate }, 'Kandidat BLM berhasil diambil');
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Create BLM candidate (Superadmin & KPUM only)
 */
export async function createBLMCandidate(c) {
	try {
		const db = c.get('db');
		const r2 = c.env.R2;
		const formData = await c.req.formData();

		// Get form fields
		const nomorUrut = parseInt(formData.get('nomor_urut'));
		const full_name = formData.get('full_name');
		const npm = formData.get('npm');
		const visi = formData.get('visi') || null;
		const misi = formData.get('misi') || null;
		const isActive = formData.get('is_active') !== 'false'; // default true
		const photo = formData.get('photo'); // File

		// Validasi required fields
		if (!nomorUrut || !full_name || !npm) {
			return validationErrorResponse('Field nomor_urut, full_name, dan npm wajib diisi');
		}

		// Validasi dan parse NPM
		const npmParse = parseNPM(npm);
		if (!npmParse.isValid) {
			return validationErrorResponse(`NPM tidak valid: ${npmParse.errors.join(', ')}`);
		}

		// Check NPM duplicate
		const existingNpm = await db
			.select()
			.from(candidates_blm)
			.where(eq(candidates_blm.npm, npm))
			.get();

		if (existingNpm) {
			return validationErrorResponse(`NPM ${npm} sudah terdaftar sebagai kandidat`);
		}

		// Generate UUID
		const id = uuidv4();

		// Upload photo jika ada
		let photoUrl = null;
		if (photo && photo.size > 0) {
			const uploadResult = await uploadToR2(r2, photo, 'candidates_blm', id);
			if (!uploadResult.success) {
				return errorResponse(`Gagal upload foto: ${uploadResult.error}`);
			}
			// Simpan full URL ke database
			photoUrl = `${c.env.R2_PUBLIC_URL}/${uploadResult.url}`;
		}

		// Insert ke database
		const newCandidate = {
			id,
			nomorUrut,
			full_name,
			npm,
			prodi: npmParse.prodi,
			angkatan: npmParse.angkatan,
			photoUrl,
			visi,
			misi,
			isActive,
			createdAt: new Date(),
			updatedAt: new Date(),
		};

		await db.insert(candidates_blm).values(newCandidate).run();

		// Format response dengan full URL
		const publicUrl = c.env.R2_PUBLIC_URL;
		const formattedCandidate = formatCandidateWithFullUrl(newCandidate, publicUrl);

		// 📝 Log audit: create BLM candidate
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'create_candidate_blm',
				resourceType: 'candidates',
				resourceId: id,
				description: `${user.role} ${user.full_name} menambahkan kandidat BLM ${npmParse.prodi} #${nomorUrut}: ${full_name}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					nomor_urut: nomorUrut,
					npm,
					prodi: npmParse.prodi,
				},
				status: 'success',
			});
		}

		return successResponse(
            { candidate: formattedCandidate },
			'Kandidat BLM berhasil ditambahkan',
			201
		);
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Update BLM candidate (Superadmin & KPUM only)
 */
export async function updateBLMCandidate(c) {
	try {
		const db = c.get('db');
		const r2 = c.env.R2;
		const id = c.req.param('id');
		const formData = await c.req.formData();

		// Check if candidate exists
		const existingCandidate = await db
			.select()
			.from(candidates_blm)
			.where(eq(candidates_blm.id, id))
			.get();

		if (!existingCandidate) {
			return notFoundResponse('Kandidat BLM tidak ditemukan');
		}

		// Get form fields
		const nomorUrut = formData.get('nomor_urut')
			? parseInt(formData.get('nomor_urut'))
			: existingCandidate.nomorUrut;
		const full_name = formData.get('full_name') || existingCandidate.full_name;
		const npm = formData.get('npm') || existingCandidate.npm;
		const visi = formData.get('visi') !== null ? formData.get('visi') : existingCandidate.visi;
		const misi = formData.get('misi') !== null ? formData.get('misi') : existingCandidate.misi;
		const isActive =
			formData.get('is_active') !== null
				? formData.get('is_active') !== 'false'
				: existingCandidate.isActive;
		const photo = formData.get('photo'); // File

		// Validasi NPM jika berubah
		let npmParse = parseNPM(npm);
		if (!npmParse.isValid) {
			return validationErrorResponse(`NPM tidak valid: ${npmParse.errors.join(', ')}`);
		}

		if (npm !== existingCandidate.npm) {
			const existingNpm = await db
				.select()
				.from(candidates_blm)
				.where(eq(candidates_blm.npm, npm))
				.get();

			if (existingNpm && existingNpm.id !== id) {
				return validationErrorResponse(`NPM ${npm} sudah terdaftar sebagai kandidat`);
			}
		}

		// Handle photo upload
		let photoUrl = existingCandidate.photoUrl;
		if (photo && photo.size > 0) {
			// Delete old photo if exists
			if (existingCandidate.photoUrl) {
				const oldKey = extractKeyFromUrl(existingCandidate.photoUrl);
				await deleteFromR2(r2, oldKey);
			}

			// Upload new photo
			const uploadResult = await uploadToR2(r2, photo, 'candidates_blm', id);
			if (!uploadResult.success) {
				return errorResponse(`Gagal upload foto: ${uploadResult.error}`);
			}
			// Simpan full URL ke database
			photoUrl = `${c.env.R2_PUBLIC_URL}/${uploadResult.url}`;
		}

		// Update database
		const updatedData = {
			nomorUrut,
			full_name,
			npm,
			prodi: npmParse.prodi,
			angkatan: npmParse.angkatan,
			photoUrl,
			visi,
			misi,
			isActive,
			updatedAt: new Date(),
		};

		await db.update(candidates_blm).set(updatedData).where(eq(candidates_blm.id, id)).run();

		// Format response dengan full URL
		const publicUrl = c.env.R2_PUBLIC_URL;
		const responseCandidate = { id, ...updatedData };
		const formattedCandidate = formatCandidateWithFullUrl(responseCandidate, publicUrl);

		// 📝 Log audit: update BLM candidate
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'update_candidate_blm',
				resourceType: 'candidates',
				resourceId: id,
				description: `${user.role} ${user.full_name} mengupdate kandidat BLM ${npmParse.prodi} #${nomorUrut}: ${full_name}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					nomor_urut: nomorUrut,
					npm,
					prodi: npmParse.prodi,
					is_active: isActive,
					photo_updated: photo && photo.size > 0,
				},
				status: 'success',
			});
		}

		return successResponse({
			candidate: formattedCandidate
		},'Kandidat BLM berhasil diupdate');
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Delete BLM candidate (Superadmin & KPUM only)
 */
export async function deleteBLMCandidate(c) {
	try {
		const db = c.get('db');
		const r2 = c.env.R2;
		const id = c.req.param('id');

		// Check if candidate exists
		const existingCandidate = await db
			.select()
			.from(candidates_blm)
			.where(eq(candidates_blm.id, id))
			.get();

		if (!existingCandidate) {
			return notFoundResponse('Kandidat BLM tidak ditemukan');
		}

		// Delete photo from R2 if exists
		if (existingCandidate.photoUrl) {
			const key = extractKeyFromUrl(existingCandidate.photoUrl);
			await deleteFromR2(r2, key);
		}

		// Delete from database
		await db.delete(candidates_blm).where(eq(candidates_blm.id, id)).run();

		// 📝 Log audit: delete BLM candidate
		const user = c.get('user');
		if (user) {
			await logAdminActivity(db, {
				actorId: user.id,
				actorNpm: user.npm,
				actorName: user.full_name,
				actorRole: user.role,
				action: 'delete_candidate_blm',
				resourceType: 'candidates',
				resourceId: id,
				description: `${user.role} ${user.full_name} menghapus kandidat BLM ${existingCandidate.prodi} #${existingCandidate.nomorUrut}: ${existingCandidate.full_name}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					nomor_urut: existingCandidate.nomorUrut,
					npm: existingCandidate.npm,
					prodi: existingCandidate.prodi,
				},
				status: 'success',
			});
		}

		return successResponse(id, 'Kandidat BLM berhasil dihapus');
	} catch (error) {
		return safeErrorResponse(error, c.env, 500);
	}
}
