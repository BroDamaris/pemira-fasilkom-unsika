import { verifyToken } from '../utils/jwt.js';
import { unauthorizedResponse } from '../utils/response.js';

/**
 * Middleware untuk autentikasi menggunakan JWT
 * Memverifikasi Access Token dari header Authorization
 */
export async function authMiddleware(c, next) {
	try {
		// Ambil token dari header Authorization
		const authHeader = c.req.header('Authorization');

		if (!authHeader || !authHeader.startsWith('Bearer ')) {
			return unauthorizedResponse('Token tidak ditemukan. Gunakan format: Bearer <token>');
		}

		const token = authHeader.substring(7); // Remove 'Bearer '

		// Verifikasi token dengan ACCESS SECRET
		const accessSecret = c.env.JWT_ACCESS_SECRET;
		if (!accessSecret) {
			throw new Error('JWT_ACCESS_SECRET tidak dikonfigurasi');
		}

		const decoded = verifyToken(token, accessSecret);

		// Simpan user info di context untuk digunakan di handler
		c.set('user', {
			id: decoded.id,
			npm: decoded.npm,
			full_name: decoded.full_name,
			role: decoded.role,
		});

		await next();
	} catch (error) {
		if (error.message === 'Token expired') {
			return unauthorizedResponse('Token sudah kadaluarsa. Silakan login ulang.');
		}
		if (error.message === 'Invalid token') {
			return unauthorizedResponse('Token tidak valid');
		}
		return unauthorizedResponse('Autentikasi gagal: ' + error.message);
	}
}

/**
 * Middleware untuk autentikasi mahasiswa menggunakan JWT
 * Memverifikasi Access Token dari header Authorization untuk mahasiswa
 */
export async function authMahasiswaMiddleware(c, next) {
	try {
		// Ambil token dari header Authorization
		const authHeader = c.req.header('Authorization');

		if (!authHeader || !authHeader.startsWith('Bearer ')) {
			return unauthorizedResponse('Token tidak ditemukan. Gunakan format: Bearer <token>');
		}

		const token = authHeader.substring(7); // Remove 'Bearer '

		// Verifikasi token dengan ACCESS SECRET
		const accessSecret = c.env.JWT_ACCESS_SECRET;
		if (!accessSecret) {
			throw new Error('JWT_ACCESS_SECRET tidak dikonfigurasi');
		}

		const decoded = verifyToken(token, accessSecret);

		// Validasi bahwa ini adalah token mahasiswa (bukan admin)
		if (decoded.role && ['superadmin', 'kpum', 'panwas'].includes(decoded.role)) {
			return unauthorizedResponse('Token tidak valid untuk mahasiswa');
		}

		// Simpan mahasiswa info di context untuk digunakan di handler
		c.set('mahasiswa', {
			id: decoded.id,
			npm: decoded.npm,
			email: decoded.email,
		});

		await next();
	} catch (error) {
		if (error.message === 'Token expired') {
			return unauthorizedResponse('Token sudah kadaluarsa. Silakan login ulang.');
		}
		if (error.message === 'Invalid token') {
			return unauthorizedResponse('Token tidak valid');
		}
		return unauthorizedResponse('Autentikasi gagal: ' + error.message);
	}
}

/**
 * Middleware untuk memeriksa role user
 * @param {string[]} allowedRoles - Array of allowed roles
 */
export function requireRole(...allowedRoles) {
	return async (c, next) => {
		const user = c.get('user');

		if (!user) {
			return unauthorizedResponse('User tidak terautentikasi');
		}

		if (!allowedRoles.includes(user.role)) {
			
			const displayedRoles = allowedRoles.filter(
                (role) => role !== 'superadmin'
            );

			return Response.json(
				{
					success: false,
					message: 'Anda tidak memiliki akses ke resource ini',
					required_role: displayedRoles.length > 0 ? displayedRoles : ['Tidak ada akses'],
					your_role: user.role,
				},
				{ status: 403 }
			);
		}

		await next();
	};
}

/**
 * Helper function to check if user has any of the specified roles
 * @param {object} user - User object from context
 * @param {string[]} roles - Array of roles to check
 * @returns {boolean}
 */
export function hasRole(user, ...roles) {
	if (!user || !user.role) {
		return false;
	}
	return roles.includes(user.role);
}

/**
 * Middleware untuk memeriksa multiple role options (OR condition)
 * User bisa mengakses jika memiliki salah satu dari role yang disebutkan
 * @param {string[]} roles - Array of allowed roles
 */
export function requireAnyRole(...roles) {
	return async (c, next) => {
		const user = c.get('user');

		if (!user) {
			return unauthorizedResponse('User tidak terautentikasi');
		}

		if (!hasRole(user, ...roles)) {
			return Response.json(
				{
					success: false,
					message: 'Anda tidak memiliki akses ke resource ini',
					required_roles: roles.filter(role => role !== 'superadmin'),
					your_role: user.role,
				},
				{ status: 403 }
			);
		}

		await next();
	};
}
