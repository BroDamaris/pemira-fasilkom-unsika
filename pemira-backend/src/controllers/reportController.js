/**
 * Controller untuk Laporan Pelanggaran
 * Mahasiswa yang sudah login bisa membuat laporan
 * Hanya pelapor, panwas, dan superadmin yang bisa melihat laporan
 */

import { eq, and, desc } from 'drizzle-orm';
import { reports, mahasiswa } from '../db/schema.js';
import { successResponse, errorResponse, notFoundResponse, validationErrorResponse, safeErrorResponse } from '../utils/response.js';
import { validateData, createReportSchema, updateReportStatusSchema } from '../utils/validation.js';
import { v4 as uuidv4 } from 'uuid';
import { uploadToR2, uploadEvidenceToR2, deleteFromR2, extractKeyFromUrl, getFullUrl } from '../utils/r2.js';
import { sanitizeUserInput, sanitizeNotes } from '../utils/sanitize.js';
import { logMahasiswaActivity, logAdminActivity, getClientIP, getUserAgent } from '../utils/auditLogger.js';

/**
 * POST /api/reports
 * Create new report with evidence files (mahasiswa only)
 * Accepts multipart/form-data with files + JSON data
 */
export async function createReport(c) {
	try {
		const db = c.get('db');
		const env = c.env;
		
		// Get mahasiswa from context (set by authMahasiswaMiddleware)
		const mahasiswaUser = c.get('mahasiswa');

		// Pastikan yang membuat laporan adalah mahasiswa
		if (!mahasiswaUser) {
			return errorResponse('Hanya mahasiswa yang bisa membuat laporan', 403);
		}

		// Parse multipart form data
		const formData = await c.req.formData();
		
		// Extract form fields
		const whatsappNumber = sanitizeUserInput(formData.get('whatsapp_number') || '');
		const incidentDatetime = formData.get('incident_datetime'); // Date, tidak perlu sanitize
		const incidentLocation = sanitizeUserInput(formData.get('incident_location') || '');
		const violatorName = sanitizeUserInput(formData.get('violator_name') || '');
		const witnessesStr = sanitizeUserInput(formData.get('witnesses') || ''); // JSON string
		const chronology = sanitizeNotes(formData.get('chronology') || '');
		const declarationConfirmed = formData.get('declaration_confirmed');
		
		// Extract evidence files
		const evidenceFiles = formData.getAll('evidence_files');
		
		// Filter out empty file entries
		const validFiles = evidenceFiles.filter(file => file && file.size > 0);
		
		console.log('Debug - Form data:', {
			whatsapp_number: whatsappNumber,
			incident_datetime: incidentDatetime,
			incident_location: incidentLocation,
			chronology: chronology ? chronology.substring(0, 50) + '...' : null,
			declaration_confirmed: declarationConfirmed,
			files_count: validFiles.length,
			file_sizes: validFiles.map(f => f.size),
			witnesses: witnessesStr
		});
		
		// Validate required fields manually
		if (!whatsappNumber || !incidentDatetime || !incidentLocation || !chronology) {
			return validationErrorResponse('Field required missing', {
				whatsapp_number: !whatsappNumber ? 'WhatsApp number required' : undefined,
				incident_datetime: !incidentDatetime ? 'Incident datetime required' : undefined,
				incident_location: !incidentLocation ? 'Incident location required' : undefined,
				chronology: !chronology ? 'Chronology required' : undefined,
			});
		}
		
		// Validate declaration confirmed
		if (declarationConfirmed !== 'true' && declarationConfirmed !== true) {
			return validationErrorResponse('Declaration must be confirmed', {
				declaration_confirmed: 'Anda harus menyetujui pernyataan',
			});
		}
		
		// Validate evidence files (min 1 valid file)
		if (validFiles.length === 0) {
			return validationErrorResponse('Evidence files required', {
				evidence_files: 'Minimal 1 bukti (foto/video/audio/dokumen) harus diupload',
			});
		}
		
		// Parse witnesses if provided
		let witnesses = null;
		if (witnessesStr && witnessesStr.trim() !== '') {
			try {
				witnesses = JSON.parse(witnessesStr);
				if (!Array.isArray(witnesses)) {
					return validationErrorResponse('Witnesses must be an array', {
						witnesses: 'Format saksi tidak valid',
					});
				}
			} catch (e) {
				console.error('Failed to parse witnesses:', e);
				return validationErrorResponse('Invalid witnesses format', {
					witnesses: 'Format JSON saksi tidak valid',
				});
			}
		}
		
		// Upload evidence files to R2
		const evidenceUrls = [];
		const bucket = env.R2; // Get R2 bucket from environment (binding name from wrangler.jsonc)
		const publicUrl = env.R2_PUBLIC_URL; // Get R2 public URL from environment
		
		for (const file of validFiles) {
			try {
				// Generate unique filename using UUID
				const uniqueFilename = `${uuidv4()}_${Date.now()}`;
				
				console.log('Uploading file:', file.name, 'Size:', file.size, 'Type:', file.type);
				const uploadResult = await uploadEvidenceToR2(bucket, file, uniqueFilename);
				
				if (!uploadResult.success) {
					throw new Error(uploadResult.error || 'Upload failed');
				}
				
				// Convert relative path to full URL
				const fullUrl = getFullUrl(uploadResult.url, publicUrl);
				evidenceUrls.push(fullUrl);
				console.log('Upload success:', fullUrl);
			} catch (error) {
				console.error('Upload error:', error);
				// Delete previously uploaded files
				for (const url of evidenceUrls) {
					try {
						const key = extractKeyFromUrl(url);
						if (key) await deleteFromR2(bucket, key);
					} catch (e) {
						console.error('Error deleting file during cleanup:', e);
					}
				}
				return errorResponse(`Error uploading evidence: ${error.message}`, 400);
			}
		}
		
		// Build data object for validation
		const body = {
			whatsapp_number: whatsappNumber,
			incident_datetime: incidentDatetime,
			incident_location: incidentLocation,
			violator_name: violatorName || null,
			witnesses: witnesses,
			chronology: chronology,
			evidence_urls: evidenceUrls,
			declaration_confirmed: true,
		};

		// Validate input with schema
		console.log('Validating data:', body);
		const validation = validateData(createReportSchema, body);
		if (!validation.success) {
			console.error('Validation failed:', validation.errors);
			// Delete uploaded files if validation fails
			for (const url of evidenceUrls) {
				try {
					const key = extractKeyFromUrl(url);
					if (key) await deleteFromR2(bucket, key);
				} catch (e) {
					console.error('Error deleting file:', e);
				}
			}
			return validationErrorResponse('Data laporan tidak valid', validation.errors, c.env);
		}

		const validatedData = validation.data;

		// Convert witnesses and evidence_urls to JSON string for storage
		const witnessesJson = validatedData.witnesses ? JSON.stringify(validatedData.witnesses) : null;
		const evidenceUrlsJson = JSON.stringify(validatedData.evidence_urls);

		// Create report with UUID
		const reportId = uuidv4();
		const newReport = {
			id: reportId,
			mahasiswa_id: mahasiswaUser.id,
			whatsapp_number: validatedData.whatsapp_number,
			incident_datetime: validatedData.incident_datetime,
			incident_location: validatedData.incident_location,
			violator_name: validatedData.violator_name || null,
			witnesses: witnessesJson,
			chronology: validatedData.chronology,
			evidence_urls: evidenceUrlsJson,
			declaration_confirmed: validatedData.declaration_confirmed ? 1 : 0,
			status: 'pending',
			admin_notes: null,
		};

		await db.insert(reports).values(newReport);

		// Fetch created report with mahasiswa info
		const createdReport = await db
			.select({
				id: reports.id,
				mahasiswa_id: reports.mahasiswa_id,
				mahasiswa_name: mahasiswa.full_name,
				mahasiswa_npm: mahasiswa.npm,
				mahasiswa_email: mahasiswa.email,
				whatsapp_number: reports.whatsapp_number,
				incident_datetime: reports.incident_datetime,
				incident_location: reports.incident_location,
				violator_name: reports.violator_name,
				witnesses: reports.witnesses,
				chronology: reports.chronology,
				evidence_urls: reports.evidence_urls,
				declaration_confirmed: reports.declaration_confirmed,
				status: reports.status,
				admin_notes: reports.admin_notes,
				created_at: reports.created_at,
				updated_at: reports.updated_at,
			})
			.from(reports)
			.leftJoin(mahasiswa, eq(reports.mahasiswa_id, mahasiswa.id))
			.where(eq(reports.id, reportId))
			.get();

		// Parse JSON fields
		const formattedReport = {
			...createdReport,
			witnesses: createdReport.witnesses ? JSON.parse(createdReport.witnesses) : null,
			evidence_urls: JSON.parse(createdReport.evidence_urls),
			declaration_confirmed: Boolean(createdReport.declaration_confirmed),
		};

		// 📝 Log audit: mahasiswa membuat laporan
		await logMahasiswaActivity(db, {
			actorId: mahasiswaUser.id,
			actorNpm: createdReport.mahasiswa_npm,
			actorName: createdReport.mahasiswa_name,
			action: 'create_report',
			resourceType: 'reports',
			resourceId: reportId,
			description: `Mahasiswa ${createdReport.mahasiswa_npm} membuat laporan pelanggaran di ${validatedData.incident_location}`,
			ipAddress: getClientIP(c),
			userAgent: getUserAgent(c),
			metadata: {
				incident_location: validatedData.incident_location,
				violator_name: validatedData.violator_name,
				evidence_count: evidenceUrls.length,
			},
			status: 'success',
		});

		return successResponse(
			formattedReport,
			'Laporan pelanggaran berhasil dibuat dengan ' + evidenceUrls.length + ' bukti',
			201
		);
	} catch (error) {
		console.error('Error creating report:', error);
		
		// 📝 Log audit: create report failed
		const mahasiswaUser = c.get('mahasiswa');
		if (mahasiswaUser) {
			await logMahasiswaActivity(db, {
				actorId: mahasiswaUser.id,
				actorNpm: mahasiswaUser.npm || 'unknown',
				actorName: mahasiswaUser.full_name || 'unknown',
				action: 'create_report_failed',
				resourceType: 'reports',
				resourceId: null,
				description: `Gagal membuat laporan: ${error.message}`,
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
 * GET /api/reports
 * Get all reports (with access control)
 * - Mahasiswa: hanya bisa melihat laporan mereka sendiri
 * - Panwas/Superadmin: bisa melihat semua laporan
 */
export async function getAllReports(c) {
	try {
		const db = c.get('db');
		
		// Get user from either mahasiswa or admin context
		const mahasiswaUser = c.get('mahasiswa');
		const adminUser = c.get('user');
		
		// Determine if this is a mahasiswa or admin request
		const isMahasiswa = !!mahasiswaUser;
		const mahasiswaId = isMahasiswa ? mahasiswaUser.id : null;

		let query = db
			.select({
				id: reports.id,
				mahasiswa_id: reports.mahasiswa_id,
				mahasiswa_name: mahasiswa.full_name,
				mahasiswa_npm: mahasiswa.npm,
				mahasiswa_email: mahasiswa.email,
				whatsapp_number: reports.whatsapp_number,
				incident_datetime: reports.incident_datetime,
				incident_location: reports.incident_location,
				violator_name: reports.violator_name,
				witnesses: reports.witnesses,
				chronology: reports.chronology,
				evidence_urls: reports.evidence_urls,
				declaration_confirmed: reports.declaration_confirmed,
				status: reports.status,
				admin_notes: reports.admin_notes,
				created_at: reports.created_at,
				updated_at: reports.updated_at,
			})
			.from(reports)
			.leftJoin(mahasiswa, eq(reports.mahasiswa_id, mahasiswa.id));

		// Access control
		if (isMahasiswa) {
			// Mahasiswa hanya bisa melihat laporan mereka sendiri
			query = query.where(eq(reports.mahasiswa_id, mahasiswaId));
		}
		// Panwas dan superadmin bisa melihat semua laporan (no additional filter)

		const allReports = await query.orderBy(desc(reports.created_at)).all();

		// Parse JSON fields
		const formattedReports = allReports.map(report => ({
			...report,
			witnesses: report.witnesses ? JSON.parse(report.witnesses) : null,
			evidence_urls: report.evidence_urls ? JSON.parse(report.evidence_urls) : [],
			declaration_confirmed: Boolean(report.declaration_confirmed),
		}));

		return successResponse({
			reports: formattedReports,
			total: formattedReports.length,
		}, 'Berhasil mengambil data laporan');
	} catch (error) {
		console.error('Error getting reports:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * GET /api/reports/:id
 * Get report by ID (with access control)
 */
export async function getReportById(c) {
	try {
		const db = c.get('db');
		
		// Get user from either mahasiswa or admin context
		const mahasiswaUser = c.get('mahasiswa');
		const adminUser = c.get('user');
		
		const isMahasiswa = !!mahasiswaUser;
		const mahasiswaId = isMahasiswa ? mahasiswaUser.id : null;
		
		const reportId = c.req.param('id');

		const report = await db
			.select({
				id: reports.id,
				mahasiswa_id: reports.mahasiswa_id,
				mahasiswa_name: mahasiswa.full_name,
				mahasiswa_npm: mahasiswa.npm,
				mahasiswa_email: mahasiswa.email,
				whatsapp_number: reports.whatsapp_number,
				incident_datetime: reports.incident_datetime,
				incident_location: reports.incident_location,
				violator_name: reports.violator_name,
				witnesses: reports.witnesses,
				chronology: reports.chronology,
				evidence_urls: reports.evidence_urls,
				declaration_confirmed: reports.declaration_confirmed,
				status: reports.status,
				admin_notes: reports.admin_notes,
				created_at: reports.created_at,
				updated_at: reports.updated_at,
			})
			.from(reports)
			.leftJoin(mahasiswa, eq(reports.mahasiswa_id, mahasiswa.id))
			.where(eq(reports.id, reportId))
			.get();

		if (!report) {
			return notFoundResponse('Laporan tidak ditemukan');
		}

		// Access control: mahasiswa hanya bisa melihat laporan mereka sendiri
		if (isMahasiswa && report.mahasiswa_id !== mahasiswaId) {
			return errorResponse('Anda tidak memiliki akses ke laporan ini', 403);
		}

		// Parse JSON fields
		const formattedReport = {
			...report,
			witnesses: report.witnesses ? JSON.parse(report.witnesses) : null,
			evidence_urls: report.evidence_urls ? JSON.parse(report.evidence_urls) : [],
			declaration_confirmed: Boolean(report.declaration_confirmed),
		};

		return successResponse(formattedReport, 'Berhasil mengambil data laporan');
	} catch (error) {
		console.error('Error getting report:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * PUT /api/reports/:id/status
 * Update report status (panwas and superadmin only)
 */
export async function updateReportStatus(c) {
	try {
		const db = c.get('db');
		const user = c.get('user');
		const reportId = c.req.param('id');

		// Only panwas and superadmin can update status
		if (user.mahasiswa_id) {
			return errorResponse('Hanya panwas yang bisa mengupdate status laporan', 403);
		}

		// Check if report exists
		const existingReport = await db
			.select()
			.from(reports)
			.where(eq(reports.id, reportId))
			.get();

		if (!existingReport) {
			return notFoundResponse('Laporan tidak ditemukan');
		}

		// Parse request body
		const body = await c.req.json();

		// Validate input
		const validation = validateData(updateReportStatusSchema, body);
		if (!validation.success) {
			return validationErrorResponse('Data tidak valid', validation.errors, c.env);
		}

		const validatedData = validation.data;

		// Update report status
		await db
			.update(reports)
			.set({
				status: validatedData.status,
				admin_notes: validatedData.admin_notes || existingReport.admin_notes,
				updated_at: new Date(),
			})
			.where(eq(reports.id, reportId));

		// Fetch updated report
		const updatedReport = await db
			.select({
				id: reports.id,
				mahasiswa_id: reports.mahasiswa_id,
				mahasiswa_name: mahasiswa.full_name,
				mahasiswa_npm: mahasiswa.npm,
				mahasiswa_email: mahasiswa.email,
				whatsapp_number: reports.whatsapp_number,
				incident_datetime: reports.incident_datetime,
				incident_location: reports.incident_location,
				violator_name: reports.violator_name,
				witnesses: reports.witnesses,
				chronology: reports.chronology,
				evidence_urls: reports.evidence_urls,
				declaration_confirmed: reports.declaration_confirmed,
				status: reports.status,
				admin_notes: reports.admin_notes,
				created_at: reports.created_at,
				updated_at: reports.updated_at,
			})
			.from(reports)
			.leftJoin(mahasiswa, eq(reports.mahasiswa_id, mahasiswa.id))
			.where(eq(reports.id, reportId))
			.get();

		// Parse JSON fields
		const formattedReport = {
			...updatedReport,
			witnesses: updatedReport.witnesses ? JSON.parse(updatedReport.witnesses) : null,
			evidence_urls: updatedReport.evidence_urls ? JSON.parse(updatedReport.evidence_urls) : [],
			declaration_confirmed: Boolean(updatedReport.declaration_confirmed),
		};

		// 📝 Log audit: admin update report status
		await logAdminActivity(db, {
			actorId: user.id,
			actorNpm: user.npm,
			actorName: user.full_name,
			actorRole: user.role,
			action: 'update_report_status',
			resourceType: 'reports',
			resourceId: reportId,
			description: `${user.role} ${user.full_name} mengubah status laporan ${reportId} menjadi ${validatedData.status}`,
			ipAddress: getClientIP(c),
			userAgent: getUserAgent(c),
			metadata: {
				old_status: existingReport.status,
				new_status: validatedData.status,
				admin_notes: validatedData.admin_notes,
			},
			status: 'success',
		});

		return successResponse(formattedReport, 'Status laporan berhasil diupdate');
	} catch (error) {
		console.error('Error updating report status:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * DELETE /api/reports/:id
 * Delete report
 * - Superadmin & Panwas: can delete any report
 * - Mahasiswa: can only delete their own pending reports
 */
export async function deleteReport(c) {
	try {
		const db = c.get('db');
		
		// Get user from either mahasiswa or admin context
		const mahasiswaUser = c.get('mahasiswa');
		const adminUser = c.get('user');
		
		const isMahasiswa = !!mahasiswaUser;
		const mahasiswaId = isMahasiswa ? mahasiswaUser.id : null;
		
		const reportId = c.req.param('id');

		// Check if report exists
		const existingReport = await db
			.select()
			.from(reports)
			.where(eq(reports.id, reportId))
			.get();

		if (!existingReport) {
			return notFoundResponse('Laporan tidak ditemukan');
		}

		// Access control
		// - Superadmin & Panwas can delete any report
		// - Mahasiswa can only delete their own pending reports
		if (isMahasiswa) {
			if (existingReport.mahasiswa_id !== mahasiswaId) {
				return errorResponse('Anda tidak memiliki akses untuk menghapus laporan ini', 403);
			}
			if (existingReport.status !== 'pending') {
				return errorResponse('Hanya laporan dengan status pending yang bisa dihapus', 403);
			}
		}

		// Delete report
		await db.delete(reports).where(eq(reports.id, reportId));

		// 📝 Log audit: delete report
		if (isMahasiswa) {
			// Log as mahasiswa
			await logMahasiswaActivity(db, {
				actorId: mahasiswaUser.id,
				actorNpm: mahasiswaUser.npm,
				actorName: mahasiswaUser.full_name,
				action: 'delete_report',
				resourceType: 'reports',
				resourceId: reportId,
				description: `Mahasiswa ${mahasiswaUser.npm} menghapus laporan sendiri dengan status ${existingReport.status}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					report_status: existingReport.status,
					incident_location: existingReport.incident_location,
				},
				status: 'success',
			});
		} else {
			// Log as admin
			await logAdminActivity(db, {
				actorId: adminUser.id,
				actorNpm: adminUser.npm,
				actorName: adminUser.full_name,
				actorRole: adminUser.role,
				action: 'delete_report',
				resourceType: 'reports',
				resourceId: reportId,
				description: `${adminUser.role} ${adminUser.full_name} menghapus laporan ${reportId}`,
				ipAddress: getClientIP(c),
				userAgent: getUserAgent(c),
				metadata: {
					report_status: existingReport.status,
					mahasiswa_npm: existingReport.mahasiswa_id,
				},
				status: 'success',
			});
		}

		return successResponse(null, 'Laporan berhasil dihapus');
	} catch (error) {
		console.error('Error deleting report:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * GET /api/reports/statistics
 * Get report statistics (panwas and superadmin only)
 */
export async function getReportStatistics(c) {
	try {
		const db = c.get('db');
		const user = c.get('user');

		// Only panwas and superadmin can view statistics
		if (user.mahasiswa_id) {
			return errorResponse('Hanya panwas yang bisa melihat statistik', 403);
		}

		const allReports = await db.select().from(reports).all();

		const statistics = {
			total: allReports.length,
			pending: allReports.filter(r => r.status === 'pending').length,
			in_review: allReports.filter(r => r.status === 'in_review').length,
			resolved: allReports.filter(r => r.status === 'resolved').length,
			rejected: allReports.filter(r => r.status === 'rejected').length,
		};

		return successResponse(statistics, 'Berhasil mengambil statistik laporan');
	} catch (error) {
		console.error('Error getting report statistics:', error);
		return safeErrorResponse(error, c.env, 500);
	}
}

/**
 * Note: Upload evidence sekarang digabung dengan create report
 * Endpoint /api/reports menerima multipart/form-data dengan evidence_files[]
 * Tidak perlu upload terpisah lagi
 */
