/**
 * Input Sanitization Utility
 * Proteksi terhadap XSS (Cross-Site Scripting) attacks
 * Custom implementation untuk Cloudflare Workers (no DOM/window)
 */

/**
 * Sanitize HTML string untuk mencegah XSS
 * Custom implementation tanpa DOMPurify (Workers compatible)
 * @param {string} dirty - String yang belum di-sanitize
 * @param {Object} options - Sanitization options
 * @returns {string} - String yang sudah di-sanitize
 */
export function sanitizeHTML(dirty, options = {}) {
	if (!dirty || typeof dirty !== 'string') {
		return dirty;
	}

	const allowedTags = options.ALLOWED_TAGS || [];
	const keepContent = options.KEEP_CONTENT !== false;

	// Remove all HTML tags
	if (allowedTags.length === 0) {
		// Strip all HTML tags but keep content
		return dirty.replace(/<[^>]*>/g, '');
	}

	// Remove specific dangerous tags while keeping allowed ones
	let sanitized = dirty;
	
	// Remove script tags and content
	sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
	
	// Remove style tags and content
	sanitized = sanitized.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
	
	// Remove iframe tags
	sanitized = sanitized.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '');
	
	// Remove object tags
	sanitized = sanitized.replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '');
	
	// Remove embed tags
	sanitized = sanitized.replace(/<embed[^>]*>/gi, '');
	
	// Remove on* event handlers
	sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
	sanitized = sanitized.replace(/\s*on\w+\s*=\s*[^\s>]*/gi, '');
	
	// Remove javascript: protocol
	sanitized = sanitized.replace(/javascript:/gi, '');
	sanitized = sanitized.replace(/vbscript:/gi, '');
	sanitized = sanitized.replace(/data:text\/html/gi, '');
	
	// If specific tags are allowed, remove all others
	if (allowedTags.length > 0) {
		const allowedPattern = allowedTags.join('|');
		const tagPattern = new RegExp(`<(?!\/?(${allowedPattern})\\b)[^>]*>`, 'gi');
		sanitized = sanitized.replace(tagPattern, '');
	}

	return sanitized;
}

/**
 * Sanitize user input (nama, title, notes, dll)
 * Menghilangkan semua HTML tags dan dangerous characters
 * @param {string} input - User input
 * @returns {string} - Sanitized input
 */
export function sanitizeUserInput(input) {
	if (!input || typeof input !== 'string') {
		return input;
	}

	// Remove HTML tags
	let sanitized = sanitizeHTML(input);

	// Remove dangerous characters
	sanitized = sanitized
		.replace(/[<>]/g, '') // Remove < and >
		.replace(/javascript:/gi, '') // Remove javascript: protocol
		.replace(/on\w+\s*=/gi, '') // Remove event handlers (onclick, onerror, etc)
		.trim();

	return sanitized;
}

/**
 * Sanitize nama lengkap
 * Hanya izinkan huruf, spasi, titik, dan apostrof
 * @param {string} name - Nama lengkap
 * @returns {string} - Sanitized name
 */
export function sanitizeName(name) {
	if (!name || typeof name !== 'string') {
		return name;
	}

	// First, sanitize HTML
	let sanitized = sanitizeHTML(name);

	// Only allow: letters (including unicode), spaces, dots, apostrophes, hyphens
	sanitized = sanitized.replace(/[^a-zA-Z\s\u00C0-\u024F\u1E00-\u1EFF.''-]/g, '');

	// Normalize multiple spaces to single space
	sanitized = sanitized.replace(/\s+/g, ' ').trim();

	return sanitized;
}

/**
 * Sanitize email
 * Basic email format validation and sanitization
 * @param {string} email - Email address
 * @returns {string} - Sanitized email
 */
export function sanitizeEmail(email) {
	if (!email || typeof email !== 'string') {
		return email;
	}

	// Remove HTML and dangerous characters
	let sanitized = sanitizeHTML(email);
	sanitized = sanitized.toLowerCase().trim();

	// Remove any characters that are not valid in email
	sanitized = sanitized.replace(/[^\w.@+-]/g, '');

	return sanitized;
}

/**
 * Sanitize notes/description (allow some formatting but no scripts)
 * @param {string} notes - Notes or description
 * @returns {string} - Sanitized notes
 */
export function sanitizeNotes(notes) {
	if (!notes || typeof notes !== 'string') {
		return notes;
	}

	// Allow some basic formatting tags
	const config = {
		ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'br', 'p'],
		KEEP_CONTENT: true,
	};

	let sanitized = sanitizeHTML(notes, config);

	// Additional cleaning
	sanitized = sanitized
		.replace(/javascript:/gi, '')
		.replace(/on\w+\s*=/gi, '')
		.trim();

	return sanitized;
}

/**
 * Sanitize object - recursively sanitize all string properties
 * @param {Object} obj - Object to sanitize
 * @returns {Object} - Sanitized object
 */
export function sanitizeObject(obj) {
	if (!obj || typeof obj !== 'object') {
		return obj;
	}

	const sanitized = {};

	for (const key in obj) {
		if (obj.hasOwnProperty(key)) {
			const value = obj[key];

			if (typeof value === 'string') {
				sanitized[key] = sanitizeUserInput(value);
			} else if (typeof value === 'object' && value !== null) {
				sanitized[key] = sanitizeObject(value);
			} else {
				sanitized[key] = value;
			}
		}
	}

	return sanitized;
}

/**
 * SQL Injection Protection - Escape single quotes
 * Catatan: Drizzle ORM sudah handle SQL injection secara otomatis
 * Fungsi ini sebagai layer tambahan jika diperlukan
 * @param {string} input - User input
 * @returns {string} - Escaped input
 */
export function escapeSQLInput(input) {
	if (!input || typeof input !== 'string') {
		return input;
	}

	return input.replace(/'/g, "''");
}

/**
 * Validate dan sanitize NPM (hanya angka)
 * @param {string} npm - NPM input
 * @returns {string} - Sanitized NPM (only numbers)
 */
export function sanitizeNPM(npm) {
	if (!npm || typeof npm !== 'string') {
		return npm;
	}

	// Remove all non-numeric characters
	return npm.replace(/\D/g, '');
}

/**
 * Command Injection Protection - Remove shell metacharacters
 * @param {string} input - User input
 * @returns {string} - Safe input
 */
export function preventCommandInjection(input) {
	if (!input || typeof input !== 'string') {
		return input;
	}

	// Remove shell metacharacters
	const dangerous = /[;&|`$(){}[\]<>\\]/g;
	return input.replace(dangerous, '');
}

/**
 * Path Traversal Protection - Remove ../ and similar
 * @param {string} path - File path input
 * @returns {string} - Safe path
 */
export function preventPathTraversal(path) {
	if (!path || typeof path !== 'string') {
		return path;
	}

	// Remove ../ and ..\
	return path.replace(/\.\.[/\\]/g, '').replace(/^[/\\]+/, '');
}

/**
 * Validate and sanitize URL
 * @param {string} url - URL input
 * @returns {string|null} - Valid URL or null
 */
export function sanitizeURL(url) {
	if (!url || typeof url !== 'string') {
		return null;
	}

	try {
		const parsed = new URL(url);
		
		// Only allow http and https protocols
		if (!['http:', 'https:'].includes(parsed.protocol)) {
			return null;
		}

		return parsed.toString();
	} catch {
		return null;
	}
}

/**
 * Content Security Policy Headers
 */
export const CSP_HEADERS = {
	'Content-Security-Policy': [
		"default-src 'self'",
		"script-src 'self'",
		"style-src 'self' 'unsafe-inline'",
		"img-src 'self' data: https:",
		"font-src 'self'",
		"connect-src 'self'",
		"frame-ancestors 'none'",
		"base-uri 'self'",
		"form-action 'self'",
	].join('; '),
	'X-Content-Type-Options': 'nosniff',
	'X-Frame-Options': 'DENY',
	'X-XSS-Protection': '1; mode=block',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
};

/**
 * HTML Entity Encoding (additional XSS protection)
 * @param {string} str - String to encode
 * @returns {string} - Encoded string
 */
export function htmlEncode(str) {
	if (!str || typeof str !== 'string') {
		return str;
	}

	const entityMap = {
		'&': '&amp;',
		'<': '&lt;',
		'>': '&gt;',
		'"': '&quot;',
		"'": '&#39;',
		'/': '&#x2F;',
	};

	return str.replace(/[&<>"'\/]/g, (char) => entityMap[char]);
}

/**
 * Strip all HTML tags completely
 * @param {string} html - HTML string
 * @returns {string} - Plain text
 */
export function stripHTMLTags(html) {
	if (!html || typeof html !== 'string') {
		return html;
	}

	return html
		.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
		.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
		.replace(/<[^>]+>/g, '')
		.trim();
}

/**
 * Sanitize e-receipt input
 * Allow only alphanumeric and hyphens
 * @param {string} ereceipt - E-receipt string
 * @returns {string} - Sanitized e-receipt
 */
export function sanitizeEReceipt(ereceipt) {
	if (!ereceipt || typeof ereceipt !== 'string') {
		return '';
	}

	// Remove any character that is not alphanumeric or hyphen
	return ereceipt.replace(/[^a-zA-Z0-9-]/g, '').trim();
}
