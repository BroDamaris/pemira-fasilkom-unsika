/**
 * E-Receipt Generator Utility
 * Generate encrypted e-receipt for voting
 */

import crypto from 'crypto';

/**
 * Generate random e-receipt
 * Format: VOTE-{RANDOM_STRING}-{TIMESTAMP}
 * @returns {string} Generated e-receipt
 */
export function generateEReceipt() {
	const timestamp = Date.now().toString(36);
	const randomString = crypto.randomBytes(16).toString('hex');
	return `VOTE-${randomString}-${timestamp}`;
}

/**
 * Generate e-receipt with metadata (encrypted)
 * @param {Object} data - Voting data
 * @param {string} data.mahasiswaId - Mahasiswa ID
 * @param {string} data.candidateId - Candidate ID
 * @param {string} data.type - Vote type ('bem' or 'blm')
 * @returns {string} Encrypted e-receipt
 */
export function generateEncryptedEReceipt(data) {
	const { mahasiswaId, candidateId, type } = data;
	const timestamp = Date.now();
	const randomSalt = crypto.randomBytes(8).toString('hex');
	
	// Create payload
	const payload = JSON.stringify({
		m: mahasiswaId.substring(0, 8), // Partial mahasiswa ID for privacy
		c: candidateId,
		t: type,
		ts: timestamp,
		s: randomSalt,
	});
	
	// Encrypt payload using SHA256 hash
	const hash = crypto.createHash('sha256').update(payload).digest('hex');
	
	// Format: VOTE-{TYPE}-{HASH_PART}-{TIMESTAMP}
	const receiptId = `VOTE-${type.toUpperCase()}-${hash.substring(0, 16)}-${timestamp.toString(36)}`;
	
	return receiptId;
}

/**
 * Verify e-receipt format
 * @param {string} eReceipt - E-receipt to verify
 * @returns {Object} Verification result
 */
export function verifyEReceiptFormat(eReceipt) {
	if (!eReceipt || typeof eReceipt !== 'string') {
		return {
			isValid: false,
			message: 'E-receipt tidak valid',
		};
	}

	// Check format: VOTE-{TYPE}-{HASH}-{TIMESTAMP} or VOTE-{RANDOM}-{TIMESTAMP}
	const votePattern = /^VOTE-([A-Z0-9]+)-([a-f0-9]+)-([a-z0-9]+)$/i;
	
	if (!votePattern.test(eReceipt)) {
		return {
			isValid: false,
			message: 'Format e-receipt tidak sesuai',
		};
	}

	return {
		isValid: true,
		message: 'Format e-receipt valid',
	};
}

/**
 * Parse e-receipt to get metadata
 * @param {string} eReceipt - E-receipt to parse
 * @returns {Object} Parsed data
 */
export function parseEReceipt(eReceipt) {
	const parts = eReceipt.split('-');
	
	if (parts.length < 3) {
		return null;
	}

	return {
		prefix: parts[0], // VOTE
		type: parts[1], // BEM or BLM or random string
		hash: parts[2], // Hash part
		timestamp: parts[3] ? parseInt(parts[3], 36) : null,
	};
}
