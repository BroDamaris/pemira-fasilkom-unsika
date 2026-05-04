/**
 * Input Sanitization Middleware
 * Automatically sanitize all incoming request data
 */

import { sanitizeUserInput, sanitizeName, sanitizeEmail, sanitizeNotes } from '../utils/sanitize.js';

/**
 * Middleware untuk sanitasi semua input dari request body
 * Applies untuk POST, PUT, PATCH requests
 * 
 * IMPORTANT: This middleware provides sanitization utilities
 * Controllers should call c.get('sanitize') to sanitize their data
 */
export async function sanitizeInputMiddleware(c, next) {
	// Inject sanitization helper function into context
	c.set('sanitize', {
		body: sanitizeRequestBody,
		name: sanitizeName,
		email: sanitizeEmail,
		notes: sanitizeNotes,
		input: sanitizeUserInput,
		html: sanitizeHTML,
	});

	await next();
}

/**
 * Alternative: Auto-sanitize middleware (use with caution)
 * This intercepts the request and pre-sanitizes all JSON body data
 * Only use if you want automatic sanitization for all endpoints
 */
export async function autoSanitizeMiddleware(c, next) {
	const method = c.req.method;

	// Only sanitize for methods with body
	if (['POST', 'PUT', 'PATCH'].includes(method)) {
		const contentType = c.req.header('Content-Type') || '';

		// Handle JSON requests only
		if (contentType.includes('application/json')) {
			try {
				// Clone the request to read body
				const clonedReq = c.req.raw.clone();
				const body = await clonedReq.json();
				
				// Sanitize the body
				const sanitized = sanitizeRequestBody(body);
				
				// Store sanitized body in context
				c.set('_sanitizedBody', sanitized);
			} catch (error) {
				// Ignore errors, let controller handle invalid JSON
				console.error('Auto-sanitization error:', error);
			}
		}
	}

	await next();
}

/**
 * Recursively sanitize request body
 * @param {Object} body - Request body
 * @returns {Object} - Sanitized body
 */
function sanitizeRequestBody(body) {
	if (!body || typeof body !== 'object') {
		return body;
	}

	const sanitized = Array.isArray(body) ? [] : {};

	for (const key in body) {
		if (body.hasOwnProperty(key)) {
			const value = body[key];

			// Apply specific sanitization based on field name
			if (typeof value === 'string') {
				sanitized[key] = sanitizeFieldByName(key, value);
			} else if (typeof value === 'object' && value !== null) {
				sanitized[key] = sanitizeRequestBody(value);
			} else {
				sanitized[key] = value;
			}
		}
	}

	return sanitized;
}

/**
 * Apply sanitization based on field name
 * @param {string} fieldName - Field name
 * @param {string} value - Field value
 * @returns {string} - Sanitized value
 */
function sanitizeFieldByName(fieldName, value) {
	const lowerField = fieldName.toLowerCase();

	// Name fields
	if (lowerField.includes('name') || lowerField === 'full_name' || lowerField === 'nama') {
		return sanitizeName(value);
	}

	// Email fields
	if (lowerField.includes('email')) {
		return sanitizeEmail(value);
	}

	// Notes, description, vision, mission fields
	if (
		lowerField.includes('note') ||
		lowerField.includes('description') ||
		lowerField.includes('vision') ||
		lowerField.includes('mission') ||
		lowerField.includes('visi') ||
		lowerField.includes('misi') ||
		lowerField.includes('deskripsi') ||
		lowerField.includes('keterangan') ||
		lowerField.includes('catatan')
	) {
		return sanitizeNotes(value);
	}

	// Title fields
	if (lowerField.includes('title') || lowerField.includes('judul')) {
		return sanitizeUserInput(value);
	}

	// Default: basic sanitization
	return sanitizeUserInput(value);
}

/**
 * Security headers middleware
 * Add security headers to all responses
 */
export async function securityHeadersMiddleware(c, next) {
	await next();

	// Add security headers
	c.header('X-Content-Type-Options', 'nosniff');
	c.header('X-Frame-Options', 'DENY');
	c.header('X-XSS-Protection', '1; mode=block');
	c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
	c.header('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

	// CSP for JSON API (relaxed for API usage)
	if (c.req.header('Accept')?.includes('application/json')) {
		c.header('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
	} else {
		c.header('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; frame-ancestors 'none'");
	}
}
