/**
 * Utility untuk parsing dan validasi NPM
 */

const PRODI_CODES = {
	'10631170': 'Informatika',
	'10631250': 'Sistem Informasi',
};

// Hanya angkatan 2019-2025 (2 digit awal: 19, 20, 21, 22, 23, 24, 25)
const VALID_ANGKATAN_CODES = ['19', '20', '21', '22', '23', '24', '25'];

/**
 * Parse NPM dan ekstrak informasi
 * @param {string} npm - NPM 13 digit
 * @returns {Object} - { angkatan, prodiCode, prodi, isValid, errors }
 */
export function parseNPM(npm) {
	const errors = [];

	// Validasi panjang
	if (!npm || npm.length !== 13) {
		errors.push('NPM harus 13 karakter');
		return { isValid: false, errors };
	}

	// Validasi hanya angka (tidak boleh ada huruf atau karakter lain)
	if (!/^\d+$/.test(npm)) {
		errors.push('NPM hanya boleh berisi angka, tidak boleh ada huruf atau karakter lain');
		return { isValid: false, errors };
	}

	// Ekstrak angkatan (2 digit pertama)
	const angkatanCode = npm.substring(0, 2);
	
	// Validasi angkatan - hanya 19, 20, 21, 22, 23, 24, 25
	if (!VALID_ANGKATAN_CODES.includes(angkatanCode)) {
		errors.push(
			`Angkatan tidak valid. Hanya 2 digit awal 19, 20, 21, 22, 23, 24, atau 25 yang diperbolehkan (tahun 2019-2025). Anda memasukkan: ${angkatanCode}`
		);
	}
	
	const angkatan = '20' + angkatanCode;

	// Ekstrak kode prodi (digit 3-10)
	const prodiCode = npm.substring(2, 10);

	// Validasi prodi
	const prodi = PRODI_CODES[prodiCode];
	if (!prodi) {
		errors.push(
			`Kode prodi tidak valid. Kode yang diterima: ${Object.keys(PRODI_CODES).join(', ')}`
		);
	}

	return {
		angkatan,
		angkatanCode,
		prodiCode,
		prodi: prodi || null,
		isValid: errors.length === 0,
		errors,
	};
}

/**
 * Generate email dari NPM
 * @param {string} npm - NPM 13 digit
 * @returns {string} - Email format {npm}@student.unsika.ac.id
 */
export function generateEmail(npm) {
	return `${npm}@student.unsika.ac.id`;
}

/**
 * Validasi format NPM lengkap
 * @param {string} npm
 * @returns {Object} - { isValid, message, data }
 */
export function validateNPM(npm) {
	const parseResult = parseNPM(npm);

	if (!parseResult.isValid) {
		return {
			isValid: false,
			message: parseResult.errors.join('. '),
			data: null,
		};
	}

	return {
		isValid: true,
		message: 'NPM valid',
		data: {
			npm,
			angkatan: parseResult.angkatan,
			prodi: parseResult.prodi,
			email: generateEmail(npm),
		},
	};
}
