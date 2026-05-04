/**
 * Request Helper with Auto-Sanitization
 * Helper functions untuk mendapatkan request data yang sudah di-sanitize
 */

import {
	sanitizeRequestBody,
	sanitizeName,
	sanitizeEmail,
	sanitizeNotes,
	sanitizeUserInput,
} from './sanitize.js';

/**
 * Get sanitized JSON body from request
 * @param {Context} c - Hono context
 * @returns {Promise<Object>} - Sanitized body
 */
export async function getSanitizedBody(c) {
	const body = await c.req.json();
	return sanitizeRequestBody(body);
}

/**
 * Get sanitized form data from request
 * @param {Context} c - Hono context
 * @returns {Promise<FormData>} - Sanitized form data
 */
export async function getSanitizedFormData(c) {
	const formData = await c.req.formData();
	const sanitized = new FormData();

	for (const [key, value] of formData.entries()) {
		if (typeof value === 'string') {
			sanitized.append(key, sanitizeUserInput(value));
		} else {
			// File uploads are not sanitized
			sanitized.append(key, value);
		}
	}

	return sanitized;
}

/**
 * Get sanitized query params
 * @param {Context} c - Hono context
 * @returns {Object} - Sanitized query params
 */
export function getSanitizedQuery(c) {
	const query = c.req.query();
	const sanitized = {};

	for (const [key, value] of Object.entries(query)) {
		if (typeof value === 'string') {
			sanitized[key] = sanitizeUserInput(value);
		} else {
			sanitized[key] = value;
		}
	}

	return sanitized;
}

/**
 * Get sanitized path params
 * @param {Context} c - Hono context
 * @returns {Object} - Sanitized path params
 */
export function getSanitizedParams(c) {
	const params = c.req.param();
	const sanitized = {};

	for (const [key, value] of Object.entries(params)) {
		if (typeof value === 'string') {
			sanitized[key] = sanitizeUserInput(value);
		} else {
			sanitized[key] = value;
		}
	}

	return sanitized;
}
