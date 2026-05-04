/**
 * Utility untuk upload file ke Cloudflare R2
 */

/**
 * Upload file ke R2 bucket
 * @param {R2Bucket} bucket - R2 bucket binding dari env
 * @param {File|Blob} file - File yang akan diupload
 * @param {string} folder - Folder tujuan (misal: 'candidates_bem', 'candidates_blm', 'evidence')
 * @param {string} filename - Nama file (tanpa extension)
 * @returns {Promise<Object>} - { success, url, key, error }
 */
export async function uploadToR2(bucket, file, folder, filename) {
	try {
		if (!file) {
			throw new Error('File tidak ditemukan');
		}

		// Validasi ukuran file (max 10MB)
		const maxSize = 10 * 1024 * 1024; // 10MB
		if (file.size > maxSize) {
			throw new Error('Ukuran file maksimal 10MB');
		}

		// Validasi tipe file (hanya gambar)
		const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
		if (!allowedTypes.includes(file.type)) {
			throw new Error('Format file harus JPG, PNG, atau WEBP');
		}

		// Validasi Magic Number (File Signature)
		const isValidSignature = await validateFileSignature(file);
		if (!isValidSignature) {
			throw new Error('File corrupt atau tidak sesuai dengan format yang diizinkan (Invalid Signature)');
		}

		// Generate file extension
		const ext = file.type.split('/')[1];
		const key = `${folder}/${filename}.${ext}`;

		// Convert File/Blob to ArrayBuffer
		const arrayBuffer = await file.arrayBuffer();

		// Upload ke R2
		await bucket.put(key, arrayBuffer, {
			httpMetadata: {
				contentType: file.type,
			},
		});

		return {
			success: true,
			key,
			url: `${folder}/${filename}.${ext}`,
			message: 'File berhasil diupload',
		};
	} catch (error) {
		return {
			success: false,
			error: error.message,
		};
	}
}

/**
 * Upload evidence file ke R2 bucket (for reports)
 * Support: foto, video, audio, dokumen
 * @param {R2Bucket} bucket - R2 bucket binding dari env
 * @param {File|Blob} file - File yang akan diupload
 * @param {string} filename - Nama file (tanpa extension)
 * @returns {Promise<Object>} - { success, url, key, error }
 */
export async function uploadEvidenceToR2(bucket, file, filename) {
	try {
		if (!file) {
			throw new Error('File tidak ditemukan');
		}

		// Validasi ukuran file (max 100MB untuk video, 10MB untuk foto/audio/dokumen)
		const isVideo = file.type.startsWith('video/');
		const maxSize = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024; // 100MB or 10MB
		if (file.size > maxSize) {
			throw new Error(`Ukuran file maksimal ${isVideo ? '100MB' : '10MB'}`);
		}

		// Validasi tipe file (foto, video, audio, dokumen)
		const allowedTypes = [
			// Images
			'image/jpeg',
			'image/jpg',
			'image/png',
			'image/webp',
			'image/gif',
			// Videos
			'video/mp4',
			'video/webm',
			'video/ogg',
			'video/quicktime', // .mov
			'video/x-msvideo', // .avi
			// Audio
			'audio/mpeg', // .mp3
			'audio/wav',
			'audio/ogg',
			'audio/webm',
			'audio/aac',
			'audio/m4a',
			'audio/x-m4a',
			// Documents
			'application/pdf',
			'application/msword', // .doc
			'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
			'application/vnd.ms-excel', // .xls
			'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
			'text/plain', // .txt
		];

		if (!allowedTypes.includes(file.type)) {
			throw new Error(
				'Format file tidak didukung. Hanya mendukung: gambar (JPG, PNG, WEBP, GIF), video (MP4, WEBM, OGG, MOV, AVI), audio (MP3, WAV, OGG, AAC, M4A), dokumen (PDF, DOC, DOCX, XLS, XLSX, TXT)'
			);
		}

		// Validasi Magic Number (File Signature)
		const isValidSignature = await validateFileSignature(file);
		if (!isValidSignature) {
			throw new Error('File corrupt atau tidak sesuai dengan format yang diizinkan (Invalid Signature)');
		}

		// Generate file extension dari MIME type
		const mimeToExt = {
			'image/jpeg': 'jpg',
			'image/jpg': 'jpg',
			'image/png': 'png',
			'image/webp': 'webp',
			'image/gif': 'gif',
			'video/mp4': 'mp4',
			'video/webm': 'webm',
			'video/ogg': 'ogv',
			'video/quicktime': 'mov',
			'video/x-msvideo': 'avi',
			'audio/mpeg': 'mp3',
			'audio/wav': 'wav',
			'audio/ogg': 'oga',
			'audio/webm': 'weba',
			'audio/aac': 'aac',
			'audio/m4a': 'm4a',
			'audio/x-m4a': 'm4a',
			'application/pdf': 'pdf',
			'application/msword': 'doc',
			'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
			'application/vnd.ms-excel': 'xls',
			'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
			'text/plain': 'txt',
		};

		const ext = mimeToExt[file.type] || file.type.split('/')[1];
		const key = `evidence/${filename}.${ext}`;

		// Convert File/Blob to ArrayBuffer
		const arrayBuffer = await file.arrayBuffer();

		// Upload ke R2
		await bucket.put(key, arrayBuffer, {
			httpMetadata: {
				contentType: file.type,
			},
		});

		return {
			success: true,
			key,
			url: `evidence/${filename}.${ext}`,
			message: 'File bukti berhasil diupload',
		};
	} catch (error) {
		return {
			success: false,
			error: error.message,
		};
	}
}

/**
 * Delete file dari R2 bucket
 * @param {R2Bucket} bucket - R2 bucket binding dari env
 * @param {string} key - Key/path file di R2
 * @returns {Promise<Object>} - { success, message, error }
 */
export async function deleteFromR2(bucket, key) {
	try {
		if (!key) {
			throw new Error('Key file tidak ditemukan');
		}

		await bucket.delete(key);

		return {
			success: true,
			message: 'File berhasil dihapus',
		};
	} catch (error) {
		return {
			success: false,
			error: error.message,
		};
	}
}

/**
 * Get file dari R2 bucket
 * @param {R2Bucket} bucket - R2 bucket binding dari env
 * @param {string} key - Key/path file di R2
 * @returns {Promise<R2ObjectBody|null>}
 */
export async function getFromR2(bucket, key) {
	try {
		const object = await bucket.get(key);
		return object;
	} catch (error) {
		console.error('Error getting file from R2:', error);
		return null;
	}
}

/**
 * Extract key dari URL
 * @param {string} url - URL dari photo_url
 * @returns {string} - Key untuk R2
 */
export function extractKeyFromUrl(url) {
	if (!url) return null;
	// Jika url sudah full URL, extract path-nya
	if (url.startsWith('http://') || url.startsWith('https://')) {
		const urlObj = new URL(url);
		return urlObj.pathname.substring(1); // Remove leading slash
	}
	// Jika url hanya path (tanpa domain), langsung return
	// Format: candidates_bem/filename.jpg atau candidates_blm/filename.png
	return url;
}

/**
 * Generate full URL dari path
 * @param {string} path - Path file (e.g., 'candidates_bem/uuid.jpg')
 * @param {string} publicUrl - R2 public URL dari env
 * @returns {string|null} - Full URL atau null
 */
export function getFullUrl(path, publicUrl) {
	if (!path) return null;
	// Jika sudah full URL, return as is
	if (path.startsWith('http://') || path.startsWith('https://')) {
		return path;
	}
	// Generate full URL
	return `${publicUrl}/${path}`;
}

/**
 * Format candidate object dengan full URL untuk photo
 * @param {Object} candidate - Candidate object dari database
 * @param {string} publicUrl - R2 public URL dari env
 * @returns {Object} - Candidate dengan photoUrl full URL
 */
export function formatCandidateWithFullUrl(candidate, publicUrl) {
	if (!candidate) return null;
	
	return {
		...candidate,
		photoUrl: candidate.photoUrl ? getFullUrl(candidate.photoUrl, publicUrl) : null,
	};
}

/**
 * Validasi signature file (Magic Number)
 * @param {File|Blob} file 
 * @returns {Promise<boolean>}
 */
async function validateFileSignature(file) {
	// Read first 24 bytes
	const slice = file.slice(0, 24);
	const buffer = await slice.arrayBuffer();
	const uint8 = new Uint8Array(buffer);
	const header = Array.from(uint8).map(b => b.toString(16).padStart(2, '0').toUpperCase()).join('');
	
	const type = file.type;

	// Common Signatures
	// JPEG: FF D8 FF
	if (type === 'image/jpeg' || type === 'image/jpg') {
		return header.startsWith('FFD8FF');
	}
	
	// PNG: 89 50 4E 47 0D 0A 1A 0A
	if (type === 'image/png') {
		return header.startsWith('89504E470D0A1A0A');
	}
	
	// GIF: GIF8 (47 49 46 38)
	if (type === 'image/gif') {
		return header.startsWith('47494638');
	}
	
	// WEBP: RIFF....WEBP
	if (type === 'image/webp') {
		return header.startsWith('52494646') && header.slice(16, 24) === '57454250';
	}
	
	// PDF: %PDF (25 50 44 46)
	if (type === 'application/pdf') {
		return header.startsWith('25504446');
	}
	
	// ZIP-based Office (DOCX, XLSX): PK.. (50 4B 03 04)
	if (
		type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
		type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
	) {
		return header.startsWith('504B0304');
	}
	
	// Legacy Office (DOC, XLS): D0 CF 11 E0 A1 B1 1A E1
	if (type === 'application/msword' || type === 'application/vnd.ms-excel') {
		return header.startsWith('D0CF11E0A1B11AE1');
	}
	
	// MP4 / MOV / M4A / AAC: ftyp (at offset 4)
	// 00 00 00 .. 66 74 79 70
	if (
		type === 'video/mp4' || 
		type === 'video/quicktime' || 
		type === 'audio/m4a' || 
		type === 'audio/x-m4a' || 
		type === 'audio/aac'
	) {
		return header.slice(8, 16) === '66747970';
	}
	
	// WEBM / OGG: 1A 45 DF A3 (EBML)
	if (
		type === 'video/webm' || 
		type === 'audio/webm' || 
		type === 'video/ogg' || 
		type === 'audio/ogg'
	) {
		return header.startsWith('1A45DFA3');
	}
	
	// AVI: RIFF....AVI 
	if (type === 'video/x-msvideo') {
		return header.startsWith('52494646') && header.slice(16, 24) === '41564920';
	}
	
	// WAV: RIFF....WAVE
	if (type === 'audio/wav') {
		return header.startsWith('52494646') && header.slice(16, 24) === '57415645';
	}
	
	// MP3: ID3 (49 44 33) OR FF FB (MPEG-1 Layer 3)
	if (type === 'audio/mpeg') {
		return header.startsWith('494433') || header.startsWith('FFFB');
	}
	
	// Text: Pass through (hard to validate signature)
	if (type === 'text/plain') {
		return true;
	}

	// Default: if type is allowed but we don't have a specific validator, 
	// we should probably allow it but ensure it's not an executable (MZ / ELF)
	// MZ: 4D 5A, ELF: 7F 45 4C 46
	if (header.startsWith('4D5A') || header.startsWith('7F454C46')) {
		return false;
	}
	
	return true;
}
