/**
 * Security Configuration
 * Centralized security settings for the application
 */

/**
 * Allowed Origins Configuration
 * Add your frontend domains here
 */
export const ALLOWED_ORIGINS = {
	// Development environments
	development: [
		// 'http://localhost:5173',
		// 'http://127.0.0.1:8787',
		// "https://pemira-frontend.anugrahdamarishakim.workers.dev",
		"https://pemira-fasilkom-unsika.tech",
	],
	
	// Production environments
	// Update these with your actual production domains
	production: [
		// 'http://localhost:5173',
		// 'http://127.0.0.1:8787',
		// "https://pemira-frontend.anugrahdamarishakim.workers.dev",
		"https://pemira-fasilkom-unsika.tech",
	],
};

/**
 * Get allowed origins based on environment
 * @param {string} env - Environment name (development/production)
 * @returns {string[]} Array of allowed origins
 */
export function getAllowedOrigins(env = 'development') {
	const isDevelopment = env !== 'production';
	
	if (isDevelopment) {
		return [...ALLOWED_ORIGINS.development, ...ALLOWED_ORIGINS.production];
	}
	
	return ALLOWED_ORIGINS.production;
}

/**
 * Check if origin is allowed
 * @param {string} origin - Origin to check
 * @param {string} env - Environment name
 * @returns {boolean}
 */
export function isOriginAllowed(origin, env = 'development') {
	if (!origin) return false;
	
	const allowedOrigins = getAllowedOrigins(env);
	return allowedOrigins.includes(origin);
}

/**
 * Check if referer is allowed
 * @param {string} referer - Referer to check
 * @param {string} env - Environment name
 * @returns {boolean}
 */
export function isRefererAllowed(referer, env = 'development') {
	if (!referer) return false;
	
	const allowedOrigins = getAllowedOrigins(env);
	return allowedOrigins.some(allowed => referer.startsWith(allowed));
}

/**
 * Security Headers Configuration
 */
export const SECURITY_HEADERS = {
	'X-Content-Type-Options': 'nosniff',
	'X-Frame-Options': 'DENY',
	'X-XSS-Protection': '1; mode=block',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
	'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
	'Strict-Transport-Security': 'max-age=31536000; includeSubDomains', // Uncomment for HTTPS
};

/**
 * Rate Limiting Configuration
 * Note: Rate limiting is now handled by Cloudflare Workers Rate Limiting Bindings.
 * Configuration is defined in wrangler.jsonc and src/middlewares/rateLimit.js
 */
// export const RATE_LIMIT = { ... } // Deprecated

/**
 * CORS Configuration
 */
export const CORS_CONFIG = {
	allowCredentials: true,
	maxAge: 86400, // 24 hours
	allowedMethods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
	allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
	exposedHeaders: ['X-Total-Count', 'X-Page', 'X-Per-Page'],
};
