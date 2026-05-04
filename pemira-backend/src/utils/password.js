import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

/**
 * Hash password dengan bcrypt
 * @param {string} password - Plain text password
 * @returns {Promise<string>} - Hashed password
 */
export async function hashPassword(password) {
	return await bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Compare password dengan hash
 * @param {string} password - Plain text password
 * @param {string} hash - Hashed password
 * @returns {Promise<boolean>} - True jika cocok
 */
export async function comparePassword(password, hash) {
	return await bcrypt.compare(password, hash);
}
