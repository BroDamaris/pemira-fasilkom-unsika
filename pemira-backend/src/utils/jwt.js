import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

/**
 * Generate Access Token
 * @param {Object} payload - User data { id, npm, role }
 * @param {string} secret - JWT access secret
 * @param {string} expiresIn - Token expiration time (default: '15m')
 * @returns {string} - JWT token
 */
export function generateAccessToken(payload, secret, expiresIn = '15m') {
	return jwt.sign(payload, secret, {
		expiresIn,
		issuer: 'pemira-backend',
	});
}

/**
 * Generate Refresh Token
 * @param {Object} payload - User data { id }
 * @param {string} secret - JWT refresh secret
 * @param {string} expiresIn - Token expiration time (default: '7d')
 * @returns {Object} - { token, tokenId, expiresAt }
 */
export function generateRefreshToken(payload, secret, expiresIn = '7d') {
	const tokenId = uuidv4();
	
	// Parse expiresIn to milliseconds
	const expiresInMs = parseExpiresIn(expiresIn);
	const expiresAt = new Date(Date.now() + expiresInMs);

	const token = jwt.sign({ ...payload, jti: tokenId }, secret, {
		expiresIn,
		issuer: 'pemira-backend',
	});

	return { token, tokenId, expiresAt };
}

/**
 * Verify JWT Token
 * @param {string} token - JWT token
 * @param {string} secret - JWT secret
 * @returns {Object} - Decoded payload or throws error
 */
export function verifyToken(token, secret) {
	try {
		return jwt.verify(token, secret, {
			issuer: 'pemira-backend',
		});
	} catch (error) {
		if (error.name === 'TokenExpiredError') {
			throw new Error('Token expired');
		}
		if (error.name === 'JsonWebTokenError') {
			throw new Error('Invalid token');
		}
		throw error;
	}
}

/**
 * Decode token tanpa verifikasi (untuk debugging)
 * @param {string} token
 * @returns {Object}
 */
export function decodeToken(token) {
	return jwt.decode(token);
}

/**
 * Parse expires in string to milliseconds
 * @param {string} expiresIn - e.g., '15m', '7d', '1h'
 * @returns {number} - milliseconds
 */
export function parseExpiresIn(expiresIn) {
	const units = {
		s: 1000,
		m: 60 * 1000,
		h: 60 * 60 * 1000,
		d: 24 * 60 * 60 * 1000,
	};

	const match = expiresIn.match(/^(\d+)([smhd])$/);
	if (!match) {
		throw new Error('Invalid expiresIn format');
	}

	const value = parseInt(match[1]);
	const unit = match[2];

	return value * units[unit];
}
