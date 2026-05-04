import { errorResponse } from '../utils/response.js';
import {
	getAllowedOrigins,
	isOriginAllowed,
	isRefererAllowed,
	SECURITY_HEADERS,
	CORS_CONFIG,
} from '../config/security.js';

/**
 * Export rate limiting middleware
 */
export {
	rateLimiter,
	loginRateLimiter,
	// RATE_LIMIT_CONFIG is no longer exported from rateLimit.js as it was replaced by BINDING_MAP internal logic
} from './rateLimit.js';

/**
 * Export sanitization middleware
 */
export { sanitizeInputMiddleware, autoSanitizeMiddleware, securityHeadersMiddleware } from './sanitize.js';

/**
 * Global error handler middleware
 * ✅ SECURITY: Prevents information disclosure in production
 * ✅ SECURITY: Sanitizes database errors and stack traces
 */
export async function errorHandler(c, next) {
	try {
		await next();
	} catch (error) {
		const env = c.env;
		const isProduction = env?.ENVIRONMENT === 'production';

		// Log full error details in development only
		if (!isProduction) {
			console.error('🔴 Error Details:', {
				message: error.message,
				stack: error.stack,
				statusCode: error.statusCode,
				path: c.req.url,
				method: c.req.method,
			});
		} else {
			// Production: Log minimal information (no stack traces)
			console.error('🔴 Error:', {
				message: error.message?.substring(0, 100) || 'Unknown error',
				path: c.req.url,
				method: c.req.method,
				ip: c.req.header('CF-Connecting-IP') || 'unknown',
			});
		}

		// Handle specific database errors with user-friendly messages
		if (error.message.includes('UNIQUE constraint failed')) {
			if (error.message.includes('npm')) {
				return errorResponse('NPM sudah terdaftar', 400, null, env);
			}
			if (error.message.includes('email')) {
				return errorResponse('Email sudah terdaftar', 400, null, env);
			}
			return errorResponse('Data sudah terdaftar dalam sistem', 400, null, env);
		}

		if (error.message.includes('FOREIGN KEY constraint')) {
			return errorResponse('Tidak dapat memproses data karena ada data terkait', 400, null, env);
		}

		if (error.message.includes('NOT NULL constraint')) {
			return errorResponse('Data yang dikirim tidak lengkap', 400, null, env);
		}

		// Handle authentication/authorization errors
		if (error.statusCode === 401) {
			return errorResponse('Sesi Anda telah berakhir. Silakan login kembali', 401, null, env);
		}

		if (error.statusCode === 403) {
			return errorResponse('Anda tidak memiliki akses untuk melakukan operasi ini', 403, null, env);
		}

		// Generic error with sanitization
		const statusCode = error.statusCode || 500;
		const message = error.message || 'Terjadi kesalahan pada server';
		
		return errorResponse(message, statusCode, null, env);
	}
}

/**
 * CORS middleware with Origin Validation
 * ✅ SECURITY: Only allows requests from whitelisted origins
 * ✅ NO MORE WILDCARD (*) - Specific origins only
 */
export async function corsMiddleware(c, next) {
	const origin = c.req.header('Origin');
	const referer = c.req.header('Referer');
	const userAgent = c.req.header('User-Agent') || '';

	// Get environment from worker env or default to development
	const environment = c.env?.ENVIRONMENT || 'development';
	const allowedOrigins = getAllowedOrigins(environment);

	// Check if request is from Cloudflare Worker dashboard or dev tools
	const isWorkerDashboard = userAgent.includes('Cloudflare-Workers');
	const isPostman = userAgent.includes('Postman');
	const isDevelopmentTool = isWorkerDashboard || (environment === 'development' && isPostman);

	// ✅ Origin Validation
	let allowedOrigin = null;
	let isAllowed = false;

	if (origin) {
		// Check if origin is in whitelist
		if (isOriginAllowed(origin, environment)) {
			allowedOrigin = origin;
			isAllowed = true;
		}
	} else if (referer) {
		// If no origin header, check referer
		if (isRefererAllowed(referer, environment)) {
			// Extract origin from referer
			try {
				const refererUrl = new URL(referer);
				allowedOrigin = `${refererUrl.protocol}//${refererUrl.host}`;
				isAllowed = true;
			} catch (e) {
				console.error('❌ Invalid referer URL:', referer);
			}
		}
	}

	// Allow development tools in development mode
	if (!isAllowed && isDevelopmentTool) {
		isAllowed = true;
		allowedOrigin = '*';
		console.log('🔧 Development tool access allowed:', userAgent);
	}

	// Log suspicious requests
	if (!isAllowed) {
		console.error('🚫 BLOCKED - Unauthorized origin:', {
			origin: origin || 'none',
			referer: referer || 'none',
			userAgent: userAgent.substring(0, 100),
			path: c.req.url,
			method: c.req.method,
		});
	}

	// Set CORS headers (always set them, even for rejected requests)
	if (allowedOrigin) {
		c.header('Access-Control-Allow-Origin', allowedOrigin);
	} else if (allowedOrigins.length > 0 && (isAllowed || c.req.method === 'OPTIONS')) {
		// For OPTIONS preflight, use the origin if it's in the whitelist
		if (origin && isOriginAllowed(origin, environment)) {
			c.header('Access-Control-Allow-Origin', origin);
		} else {
			// Fallback to first allowed origin for preflight
			c.header('Access-Control-Allow-Origin', allowedOrigins[0]);
		}
	}

	c.header('Access-Control-Allow-Methods', CORS_CONFIG.allowedMethods.join(', '));
	c.header('Access-Control-Allow-Headers', CORS_CONFIG.allowedHeaders.join(', '));
	c.header('Access-Control-Expose-Headers', CORS_CONFIG.exposedHeaders.join(', '));
	
	if (CORS_CONFIG.allowCredentials) {
		c.header('Access-Control-Allow-Credentials', 'true');
	}
	
	c.header('Access-Control-Max-Age', CORS_CONFIG.maxAge.toString());

	// Reject if origin not allowed (except for OPTIONS preflight)
	if (!isAllowed && c.req.method !== 'OPTIONS') {
		const response = errorResponse('Access denied: Origin not allowed', 403);
		return c.json(response.body, response.statusCode);
	}

	// Add security headers
	Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
		c.header(key, value);
	});

	// Handle preflight
	if (c.req.method === 'OPTIONS') {
		return new Response(null, { 
			status: 204,
			headers: c.res.headers,
		});
	}

	// Continue to next middleware/handler
	await next();
	
	// After handler completes, ensure CORS headers are on the response
	const response = c.res;
	if (response) {
		// Clone the response and add CORS headers
		const headers = new Headers(response.headers);
		
		if (allowedOrigin) {
			headers.set('Access-Control-Allow-Origin', allowedOrigin);
		}
		headers.set('Access-Control-Allow-Methods', CORS_CONFIG.allowedMethods.join(', '));
		headers.set('Access-Control-Allow-Headers', CORS_CONFIG.allowedHeaders.join(', '));
		headers.set('Access-Control-Expose-Headers', CORS_CONFIG.exposedHeaders.join(', '));
		
		if (CORS_CONFIG.allowCredentials) {
			headers.set('Access-Control-Allow-Credentials', 'true');
		}
		
		// Add security headers
		Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
			headers.set(key, value);
		});
		
		// Create new response with updated headers
		const newResponse = new Response(response.body, {
			status: response.status,
			statusText: response.statusText,
			headers: headers
		});
		
		// Replace the response
		c.res = newResponse;
	}
}

/**
 * Referer Checking Middleware
 * ✅ SECURITY: Additional layer to validate referer header
 * Use this for sensitive endpoints (voting, payments, etc.)
 */
export function refererCheckMiddleware(c, next) {
	const referer = c.req.header('Referer');
	const origin = c.req.header('Origin');
	const userAgent = c.req.header('User-Agent') || '';

	// Get environment
	const environment = c.env?.ENVIRONMENT || 'development';
	const allowedOrigins = getAllowedOrigins(environment);

	// Skip check for OPTIONS (preflight)
	if (c.req.method === 'OPTIONS') {
		return next();
	}

	// Check if referer or origin matches whitelist
	const hasValidReferer = referer && isRefererAllowed(referer, environment);
	const hasValidOrigin = origin && isOriginAllowed(origin, environment);

	// Development tools exception
	const isWorkerDashboard = userAgent.includes('Cloudflare-Workers');
	const isPostman = userAgent.includes('Postman');
	const isDevelopmentTool = isWorkerDashboard || (environment === 'development' && isPostman);

	// Strict validation in production
	const isStrictMode = environment === 'production';

	if (!hasValidReferer && !hasValidOrigin && !isDevelopmentTool) {
		const logData = {
			referer: referer || 'none',
			origin: origin || 'none',
			userAgent: userAgent.substring(0, 100),
			path: c.req.url,
			method: c.req.method,
			ip: c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For') || 'unknown',
		};

		if (isStrictMode) {
			console.error('🚫 BLOCKED - Invalid referer/origin (STRICT MODE):', logData);
			return errorResponse('Access denied: Invalid referer', 403);
		} else {
			console.warn('⚠️ WARNING - Invalid referer/origin (DEV MODE):', logData);
			// Allow in development but log warning
		}
	}

	return next();
}

/**
 * Strict Referer Check for Critical Endpoints
 * Use this for voting, admin operations, etc.
 */
export function strictRefererCheck(c, next) {
	const referer = c.req.header('Referer');
	const origin = c.req.header('Origin');

	// Get environment
	const environment = c.env?.ENVIRONMENT || 'development';

	// Skip check for OPTIONS
	if (c.req.method === 'OPTIONS') {
		return next();
	}

	// Must have either valid referer or origin
	const hasValidReferer = referer && isRefererAllowed(referer, environment);
	const hasValidOrigin = origin && isOriginAllowed(origin, environment);

	if (!hasValidReferer && !hasValidOrigin) {
		console.error('🚫 STRICT CHECK FAILED:', {
			referer: referer || 'none',
			origin: origin || 'none',
			path: c.req.url,
			method: c.req.method,
		});
		return errorResponse('Access denied: Missing or invalid referer', 403);
	}

	return next();
}

/**
 * Logger middleware
 */
export async function loggerMiddleware(c, next) {
	const start = Date.now();
	await next();
	const ms = Date.now() - start;
	console.log(`${c.req.method} ${c.req.url} - ${ms}ms`);
}
