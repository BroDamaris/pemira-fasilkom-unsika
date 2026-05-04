/**
 * Email utility untuk mengirim OTP menggunakan Brevo SMTP
 * Brevo (formerly Sendinblue) - Free 300 emails/day
 */

/**
 * Generate OTP code 6 digit
 * @returns {string} - 6 digit OTP code
 */
export function generateOTP() {
	return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Kirim email OTP ke mahasiswa menggunakan Brevo SMTP
 * @param {string} to - Email tujuan
 * @param {string} otpCode - Kode OTP
 * @param {string} fromEmail - Email pengirim dari env
 * @param {Object} smtpConfig - {host, port, user, pass}
 * @returns {Promise<boolean>} - Success status
 */
export async function sendOTPEmail(to, otpCode, fromEmail, smtpConfig) {
	try {
		// Template email
		const subject = '[UNSIKA] Kode OTP Registrasi Pemira Fasilkom';
		const htmlBody = `
<!DOCTYPE html>
<html lang="id">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<meta name="x-apple-disable-message-reformatting">
	<meta http-equiv="X-UA-Compatible" content="IE=edge">
	<title>Kode OTP Registrasi Pemira</title>
	<style>
		body {
			font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
			line-height: 1.6;
			color: #333;
			max-width: 600px;
			margin: 0 auto;
			padding: 20px;
			background-color: #f4f4f4;
		}
		.container {
			background-color: white;
			border-radius: 10px;
			padding: 30px;
			box-shadow: 0 2px 10px rgba(0,0,0,0.1);
		}
		.header {
			text-align: center;
			border-bottom: 3px solid #4CAF50;
			padding-bottom: 20px;
			margin-bottom: 30px;
		}
		.header h1 {
			color: #4CAF50;
			margin: 0;
			font-size: 24px;
		}
		.otp-box {
			background-color: #f8f9fa;
			border: 2px dashed #4CAF50;
			border-radius: 8px;
			padding: 25px;
			text-align: center;
			margin: 30px 0;
		}
		.otp-code {
			font-size: 36px;
			font-weight: bold;
			color: #4CAF50;
			letter-spacing: 8px;
			font-family: 'Courier New', monospace;
		}
		.warning {
			background-color: #fff3cd;
			border-left: 4px solid #ffc107;
			padding: 15px;
			margin: 20px 0;
			border-radius: 4px;
		}
		.warning p {
			margin: 5px 0;
			font-size: 14px;
		}
		.footer {
			margin-top: 30px;
			padding-top: 20px;
			border-top: 1px solid #ddd;
			text-align: center;
			font-size: 12px;
			color: #666;
		}
		.institution {
			background-color: #f0f0f0;
			padding: 10px;
			margin: 20px 0;
			border-radius: 5px;
			text-align: center;
			font-size: 14px;
			color: #555;
		}
	</style>
</head>
<body>
	<!--[if mso]>
	<div style="font-family: Arial, sans-serif;">
	<![endif]-->
	<div class="container">
		<div class="header">
			<h1>🗳️ PEMIRA FASILKOM UNSIKA</h1>
			<p>Verifikasi Email Registrasi</p>
		</div>
		
		<div class="institution">
			<strong>Fakultas Ilmu Komputer - Universitas Singaperbangsa Karawang</strong>
		</div>
		
		<p>Kepada Yth. Mahasiswa/i Fasilkom UNSIKA,</p>
		<p>Anda telah meminta kode OTP untuk registrasi akun Pemilihan Raya (Pemira) Fasilkom UNSIKA.</p>
		
		<div class="otp-box">
			<p style="margin: 0; font-size: 14px; color: #666;">Kode OTP Anda:</p>
			<div class="otp-code">${otpCode}</div>
			<p style="margin: 10px 0 0 0; font-size: 12px; color: #999;">Berlaku selama 10 menit</p>
		</div>
		
		<div class="warning">
			<p><strong>⚠️ Perhatian:</strong></p>
			<p>• Jangan berikan kode OTP ini kepada siapapun</p>
			<p>• Kode OTP hanya berlaku selama <strong>10 menit</strong></p>
			<p>• Jika Anda tidak melakukan registrasi, abaikan email ini</p>
		</div>
		
		<p>Setelah memasukkan kode OTP, Anda akan diminta untuk membuat password untuk akun Anda.</p>
		
		<div class="footer">
			<p><strong>Email Otomatis - Mohon Tidak Membalas</strong></p>
			<p>Email ini dikirim otomatis oleh sistem Pemilihan Raya Fakultas Ilmu Komputer</p>
			<p><strong>Universitas Singaperbangsa Karawang</strong></p>
			<p>Jl. HS. Ronggowaluyo, Telukjambe Timur, Karawang, Jawa Barat 41361</p>
			<p style="margin-top: 10px; color: #999;">&copy; 2025 PEMIRA FASILKOM UNSIKA. All rights reserved.</p>
			<p style="font-size: 10px; color: #999; margin-top: 10px;">
				Jika Anda merasa tidak melakukan permintaan ini, silakan abaikan email ini atau hubungi panitia Pemira.
			</p>
		</div>
	</div>
	<!--[if mso]>
	</div>
	<![endif]-->
</body>
</html>
		`;

		const textBody = `
========================================
PEMIRA FASILKOM UNSIKA
Verifikasi Email Registrasi
========================================

Fakultas Ilmu Komputer
Universitas Singaperbangsa Karawang

Kepada Yth. Mahasiswa/i Fasilkom UNSIKA,

Anda telah meminta kode OTP untuk registrasi akun Pemilihan Raya (Pemira) Fasilkom UNSIKA.

----------------------------------------
KODE OTP ANDA: ${otpCode}
Berlaku selama: 10 menit
----------------------------------------

PERHATIAN PENTING:
- Jangan berikan kode OTP ini kepada siapapun
- Kode ini bersifat rahasia dan hanya untuk Anda
- Jika Anda tidak melakukan registrasi, abaikan email ini

LANGKAH SELANJUTNYA:
Setelah memasukkan kode OTP, Anda akan diminta untuk membuat password untuk akun Anda.

========================================
EMAIL OTOMATIS - MOHON TIDAK MEMBALAS
========================================

Email ini dikirim otomatis oleh sistem Pemilihan Raya
Fakultas Ilmu Komputer - Universitas Singaperbangsa Karawang
Jl. HS. Ronggowaluyo, Telukjambe Timur, Karawang, Jawa Barat 41361

© 2025 PEMIRA FASILKOM UNSIKA. All rights reserved.

Jika Anda merasa tidak melakukan permintaan ini, silakan abaikan email ini atau hubungi panitia Pemira.
		`;

		// Log untuk debugging
		console.log('=== SENDING OTP EMAIL ===');
		console.log('From:', fromEmail);
		console.log('To:', to);
		console.log('Subject:', subject);
		console.log('OTP Code:', otpCode);
		console.log('========================');

		// Validate SMTP config
		if (!smtpConfig || !smtpConfig.pass) {
			console.error('❌ SMTP_PASS (Brevo API Key) tidak ditemukan!');
			console.log('📝 Setup: https://www.brevo.com → SMTP & API → Generate SMTP key');
			console.log('💡 Guide lengkap: SETUP_EMAIL_BREVO.md');
			throw new Error('SMTP_PASS (Brevo API Key) tidak dikonfigurasi');
		}

		console.log('🔑 Using API Key:', smtpConfig.pass.substring(0, 15) + '...');

		// Kirim email menggunakan Brevo Transactional Email API
		// API key format: xkeysib-xxxx atau xsmtpsib-xxxx (both work)
		const response = await fetch('https://api.brevo.com/v3/smtp/email', {
			method: 'POST',
			headers: {
				'accept': 'application/json',
				'api-key': smtpConfig.pass,
				'content-type': 'application/json',
			},
			body: JSON.stringify({
				sender: {
					name: 'PANITIA PEMIRA FASILKOM UNSIKA',
					email: fromEmail,
				},
				to: [
					{
						email: to,
					},
				],
				subject: subject,
				htmlContent: htmlBody,
				textContent: textBody,
				// Anti-spam headers
				headers: {
					'X-Mailer': 'Pemira-Fasilkom-UNSIKA',
					'X-Priority': '1', // High priority untuk OTP
					'Importance': 'high',
					'X-MSMail-Priority': 'High',
					'List-Unsubscribe': '<mailto:' + fromEmail + '?subject=unsubscribe>',
				},
				// Tags untuk tracking dan anti-spam
				tags: ['otp', 'verification', 'transactional'],
			}),
		});

		if (!response.ok) {
			let errorText;
			let errorData;
			try {
				errorText = await response.text();
				errorData = JSON.parse(errorText);
			} catch (e) {
				errorText = await response.text();
			}

			console.error('❌ Gagal mengirim email via Brevo:');
			console.error('Status:', response.status);
			console.error('Response:', errorText);
			
			// Handle specific errors
			if (response.status === 401) {
				console.error('🔐 API Key tidak valid atau expired');
				throw new Error('API key tidak valid. Generate new SMTP key di Brevo dashboard');
			}
			if (response.status === 400) {
				const message = errorData?.message || errorText;
				console.error('📧 Email validation error:', message);
				throw new Error('Sender email belum di-verify di Brevo: ' + message);
			}
			if (response.status === 402) {
				throw new Error('Daily limit exceeded. Free tier: 300 emails/day. Tunggu 24 jam atau upgrade plan');
			}
			
			throw new Error('Gagal mengirim email: ' + (errorData?.message || errorText));
		}

		const responseData = await response.json();
		console.log('✅ Email berhasil dikirim via Brevo!');
		console.log('📧 Message ID:', responseData.messageId);
		
		return true;
	} catch (error) {
		console.error('Error sending OTP email:', error);
		throw error;
	}
}

/**
 * Validasi OTP code format (6 digit)
 * @param {string} code - OTP code to validate
 * @returns {boolean}
 */
export function isValidOTPFormat(code) {
	return /^\d{6}$/.test(code);
}
