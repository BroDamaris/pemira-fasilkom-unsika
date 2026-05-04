/**
 * Standard response format
 * IMPORTANT: These create Response objects but don't include CORS headers
 * The CORS headers are added by the corsMiddleware in the request pipeline
 * 
 * For proper CORS support, controllers should return these responses
 * and Hono will merge the headers automatically
 */

/**
 * Check if we're in production environment
 * @param {object} env - Environment variables
 * @returns {boolean}
 */
function isProduction(env) {
	return env?.ENVIRONMENT === 'production';
}

/**
 * Sanitize error message for production
 * Prevents information disclosure and database implementation details leak
 * @param {string} message - Original error message
 * @param {object} env - Environment variables
 * @returns {string} - Safe error message
 */
function sanitizeErrorMessage(message, env) {
	if (!isProduction(env)) {
		return message; // Return detailed message in development
	}

	// List of sensitive patterns that should not be exposed in production
	const sensitivePatterns = [
		/UNIQUE constraint failed/i,
		/FOREIGN KEY constraint failed/i,
		/NOT NULL constraint failed/i,
		/CHECK constraint failed/i,
		/syntax error/i,
		/table .* (doesn't exist|not found)/i,
		/column .* (doesn't exist|not found)/i,
		/database error/i,
		/SQL error/i,
		/D1_ERROR/i,
		/binding .* not found/i,
		/at .* \(.*:\d+:\d+\)/i, // Stack trace patterns
		/Error: .*at/i,
		/\.js:\d+:\d+/i, // File path with line numbers
		/node_modules/i,
		/worker\.js/i,
		/src\//i,
	];

	// Check if message contains sensitive information
	for (const pattern of sensitivePatterns) {
		if (pattern.test(message)) {
			// Map specific database errors to user-friendly messages
			if (/UNIQUE constraint/i.test(message)) {
				return 'Data sudah terdaftar dalam sistem';
			}
			if (/FOREIGN KEY constraint/i.test(message)) {
				return 'Tidak dapat memproses data karena ada data terkait';
			}
			if (/NOT NULL constraint/i.test(message)) {
				return 'Data yang dikirim tidak lengkap';
			}
			if (/table .* (doesn't exist|not found)/i.test(message) || /column .* (doesn't exist|not found)/i.test(message)) {
				return 'Terjadi kesalahan sistem. Silakan hubungi administrator';
			}
			// Generic message for other database/technical errors
			return 'Terjadi kesalahan pada server. Silakan coba lagi';
		}
	}

	return message; // Return message as-is if no sensitive pattern found
}

export function successResponse(data, message = 'Success', statusCode = 200, c = null) {
	const headers = c ? new Headers(c.res.headers) : new Headers();
	
	return Response.json(
		{
			success: true,
			message,
			data,
		},
		{ 
			status: statusCode,
			headers
		}
	);
}

export function errorResponse(message, statusCode = 400, errors = null, env = null, c = null) {
	// Sanitize message in production
	const safeMessage = sanitizeErrorMessage(message, env);
	
	const response = {
		success: false,
		message: safeMessage,
	};

	// Only include detailed errors in development
	if (errors && !isProduction(env)) {
		response.errors = errors;
	} else if (errors && isProduction(env)) {
		// In production, only show generic validation errors
		response.errors = 'Validasi data gagal. Periksa kembali data yang dikirim';
	}

	const headers = c ? new Headers(c.res.headers) : new Headers();

	return Response.json(response, { 
		status: statusCode,
		headers
	});
}

export function unauthorizedResponse(message = 'Unauthorized', env = null) {
	return errorResponse(message, 401, null, env);
}

export function forbiddenResponse(message = 'Forbidden', env = null) {
	return errorResponse(message, 403, null, env);
}

export function notFoundResponse(message = 'Not found', env = null) {
	return errorResponse(message, 404, null, env);
}

export function validationErrorResponse(message = 'Validation error', errors = null, env = null) {
	return errorResponse(message, 400, errors, env);
}

/**
 * Safe error response for production
 * Automatically sanitizes error messages and prevents information disclosure
 * @param {Error} error - Error object
 * @param {object} env - Environment variables
 * @param {number} defaultStatusCode - Default HTTP status code
 * @returns {Response}
 */
export function safeErrorResponse(error, env = null, defaultStatusCode = 500) {
	const statusCode = error.statusCode || defaultStatusCode;
	const message = error.message || 'Terjadi kesalahan pada server';
	
	// Log full error in development for debugging
	if (!isProduction(env)) {
		console.error('🔴 Error Details:', {
			message: error.message,
			stack: error.stack,
			statusCode,
		});
	} else {
		// Log minimal info in production (no stack traces)
		console.error('🔴 Error:', message);
	}
	
	return errorResponse(message, statusCode, null, env);
}
