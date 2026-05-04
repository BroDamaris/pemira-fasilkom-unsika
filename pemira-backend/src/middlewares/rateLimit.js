/**
 * Rate Limiting Middleware
 * Proteksi terhadap brute force attacks
 * Menggunakan Cloudflare Rate Limiting Bindings
 */

// Konfigurasi mapping config key ke binding name
const BINDING_MAP = {
	login: 'RL_LOGIN',
	otp: 'RL_SENSITIVE',
	register: 'RL_SENSITIVE',
	resetPassword: 'RL_SENSITIVE',
	voting: 'RL_ACTION',
	create: 'RL_ACTION',
	api: 'RL_API'
};

// Keys yang akan memicu IP block jika limit terlampaui
const BLOCK_TRIGGER_KEYS = ['login', 'otp', 'register', 'resetPassword', 'voting', 'create', 'api'];

// Pesan error default
const ERROR_MESSAGES = {
	login: 'Terlalu banyak percobaan login. Silakan coba lagi nanti.',
	otp: 'Terlalu banyak permintaan OTP. Silakan coba lagi nanti.',
	register: 'Terlalu banyak percobaan registrasi. Silakan coba lagi nanti.',
	resetPassword: 'Terlalu banyak percobaan reset password. Silakan coba lagi nanti.',
	voting: 'Terlalu banyak percobaan voting. Silakan coba lagi nanti.',
	create: 'Terlalu banyak permintaan pembuatan data. Silakan coba lagi nanti.',
	api: 'Terlalu banyak permintaan. Silakan coba lagi nanti.'
};

/**
 * Get client identifier (IP address atau user ID jika authenticated)
 */
function getClientIdentifier(c) {
	// Prioritas: authenticated user ID > IP address
	const user = c.get('user');
	const mahasiswa = c.get('mahasiswa');
	
	if (user?.id) {
		return `user:${user.id}`;
	}
	
	if (mahasiswa?.id) {
		return `mahasiswa:${mahasiswa.id}`;
	}
	
	return `ip:${getClientIp(c)}`;
}

/**
 * Get Client IP Helper
 */
function getClientIp(c) {
	return c.req.header('cf-connecting-ip') || 
	       c.req.header('x-forwarded-for') || 
	       c.req.header('x-real-ip') ||
	       'unknown';
}

/**
 * Check if IP is blocked in D1
 */
async function checkIpBlock(c, ip) {
	const db = c.env.D1;
	if (!db) return null;

	try {
		const now = Date.now();
		const blockRecord = await db.prepare('SELECT blocked_until FROM ip_blocks WHERE ip = ? AND blocked_until > ?')
			.bind(ip, now)
			.first();

		if (blockRecord) {
			const remainingMs = blockRecord.blocked_until - now;
			const remainingMinutes = Math.ceil(remainingMs / 1000 / 60);
			return { remainingMinutes, remainingMs };
		}
	} catch (error) {
		console.error('Error checking IP block:', error);
	}
	return null;
}

/**
 * Add IP block to D1
 */
async function addIpBlock(c, ip, reason, durationMs = 15 * 60 * 1000) {
	const db = c.env.D1;
	if (!db) return;

	try {
		const blockedUntil = Date.now() + durationMs;
		
		await db.prepare('INSERT OR REPLACE INTO ip_blocks (ip, blocked_until, reason) VALUES (?, ?, ?)')
			.bind(ip, blockedUntil, reason)
			.run();
			
		console.log(`🔒 IP ${ip} blocked until ${new Date(blockedUntil).toISOString()} Reason: ${reason}`);
	} catch (error) {
		console.error('Error adding IP block:', error);
	}
}

/**
 * Create rate limit middleware
 * @param {string} configKey - Key untuk menentukan binding dan pesan error
 * @returns {Function} Middleware function
 */
export function rateLimiter(configKey = 'api') {
	return async (c, next) => {
		try {
			const bindingName = BINDING_MAP[configKey] || 'RL_API';
			const limiter = c.env[bindingName];

			if (!limiter) {
				console.warn(`Rate limiter binding ${bindingName} not found for key: ${configKey}`);
				return await next();
			}

			const ip = getClientIp(c);
			const shouldEnforceBlock = BLOCK_TRIGGER_KEYS.includes(configKey);

			// 1. Check D1 Block (Only for sensitive endpoints)
			if (shouldEnforceBlock) {
				const blockStatus = await checkIpBlock(c, ip);
				if (blockStatus) {
					console.warn(`🚫 IP ${ip} is blocked for ${blockStatus.remainingMinutes} more minutes`);
					return Response.json(
						{
							success: false,
							message: `Terlalu banyak percobaan. IP Anda diblokir sementara. Silakan coba lagi dalam ${blockStatus.remainingMinutes} menit.`,
							error: 'IP_BLOCKED',
							remainingMinutes: blockStatus.remainingMinutes
						},
						{ 
							status: 429,
							headers: {
								'Retry-After': Math.ceil(blockStatus.remainingMs / 1000).toString(),
							}
						}
					);
				}
			}

			const clientId = getClientIdentifier(c);
			const key = `${configKey}:${clientId}`;

			// 2. Check Cloudflare Rate Limit
			const { success } = await limiter.limit({ key });

			if (!success) {
				console.warn(`🚨 Rate limit exceeded for ${clientId} on ${configKey}`);

				// 3. Add D1 Block (Only for sensitive endpoints)
				if (shouldEnforceBlock) {
					// Determine block duration: 5 minutes for 'api', 15 minutes for others
					const durationMs = configKey === 'api' ? 5 * 60 * 1000 : 15 * 60 * 1000;
					const durationMinutes = Math.ceil(durationMs / 1000 / 60);

					await addIpBlock(c, ip, `Exceeded ${configKey} rate limit`, durationMs);
					
					return Response.json(
						{
							success: false,
							message: `Terlalu banyak permintaan. IP Anda diblokir selama ${durationMinutes} menit.`,
							error: 'RATE_LIMIT_EXCEEDED',
						},
						{ 
							status: 429,
							headers: {
								'Retry-After': Math.ceil(durationMs / 1000).toString(),
							}
						}
					);
				}

				return Response.json(
					{
						success: false,
						message: ERROR_MESSAGES[configKey] || ERROR_MESSAGES.api,
						error: 'RATE_LIMIT_EXCEEDED',
					},
					{ 
						status: 429,
						headers: {
							'Retry-After': '60',
						}
					}
				);
			}

			await next();
		} catch (error) {
			console.error('Rate limiter error:', error);
			// Jangan block request jika ada error di rate limiter logic
			await next();
		}
	};
}

/**
 * Rate limiter khusus untuk login (track by IP + email)
 * Dengan proteksi tambahan: Block IP 15 menit jika limit terlampaui
 */
export function loginRateLimiter() {
	return async (c, next) => {
		try {
			const limiter = c.env.RL_LOGIN;
			
			if (!limiter) {
				console.warn('Rate limiter binding RL_LOGIN not found');
				return await next();
			}
			
			const ip = getClientIp(c);

			// 1. Check D1 for existing block
			const blockStatus = await checkIpBlock(c, ip);
			if (blockStatus) {
				console.warn(`🚫 IP ${ip} is blocked for ${blockStatus.remainingMinutes} more minutes`);
				return Response.json(
					{
						success: false,
						message: `Terlalu banyak percobaan login. IP Anda diblokir sementara. Silakan coba lagi dalam ${blockStatus.remainingMinutes} menit.`,
						error: 'IP_BLOCKED',
						remainingMinutes: blockStatus.remainingMinutes
					},
					{ 
						status: 429,
						headers: {
							'Retry-After': Math.ceil(blockStatus.remainingMs / 1000).toString(),
						}
					}
				);
			}
			
			// Clone request untuk membaca body tanpa mengkonsumsinya
			const clonedReq = c.req.raw.clone();
			let email = 'unknown';
			
			try {
				const body = await clonedReq.json();
				email = body?.email || 'unknown';
			} catch (e) {
				console.warn('Failed to parse body in loginRateLimiter:', e.message);
			}
			
			const key = `login:${ip}:${email}`;

			// 2. Check Cloudflare Rate Limit
			const { success } = await limiter.limit({ key });

			if (!success) {
				console.warn(`🚨 Login rate limit exceeded for IP: ${ip}, Email: ${email}`);
				
				// 3. Insert Block into D1 (15 minutes for login)
				const durationMs = 15 * 60 * 1000;
				await addIpBlock(c, ip, 'Exceeded login rate limit', durationMs);

				return Response.json(
					{
						success: false,
						message: 'Terlalu banyak percobaan login. IP Anda diblokir selama 15 menit.',
						error: 'RATE_LIMIT_EXCEEDED',
					},
					{ 
						status: 429,
						headers: {
							'Retry-After': '900', // 15 minutes in seconds
						}
					}
				);
			}

			await next();
		} catch (error) {
			console.error('Login rate limiter error:', error);
			await next();
		}
	};
}
