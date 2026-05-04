export default {
    async scheduled(event, env, ctx) {
        const db = getDB(env);
        const now = new Date();
        try {
            const allSchedules = await db.select().from(schedules).all();
            for (const s of allSchedules) {
                const status = getAutoStatus(s.startTime, s.endTime);
                if (s.status !== status) {
                    await db.update(schedules).set({ status, updatedAt: now }).where(eq(schedules.id, s.id)).run();
                }
            }
            const regFin = allSchedules.find(s => s.type === 'register' && s.status === 'finished');
            if (regFin) {
                await db.update(mahasiswa).set({ status: 'tidak_mendaftar', updated_at: now }).where(eq(mahasiswa.status, 'dps')).run();
            }
            const voteFin = allSchedules.find(s => s.type === 'voting' && s.status === 'finished');
            if (voteFin) {
                await db.update(mahasiswa).set({ status: 'tidak_memilih', updated_at: now }).where(eq(mahasiswa.status, 'dpt')).run();
            }
            await Promise.all([db.delete(refreshTokens).where(lt(refreshTokens.expires_at, now)).run(), db.delete(otpVerifications).where(lt(otpVerifications.expires_at, now)).run()]);
        } catch (error) {
            console.error("Cron Job Error:", error);
        }
    },
};

function getAutoStatus(start, end) {
    const now = new Date();
    if (now >= new Date(end)) return 'finished';
    if (now >= new Date(start)) return 'active';
    return 'pending';
}

export async function submitVote(c) {
    try {
        const db = c.get('db');
        const mAuth = c.get('mahasiswa');
        const { candidate_bem_id, candidate_blm_id, file } = await c.req.parseBody();
        const schedule = await isScheduleActive(db, SCHEDULE_TYPES.VOTING);
        if (!schedule.isActive) return errorResponse(schedule.message, 403);
        const [m] = await db.select().from(mahasiswa).where(eq(mahasiswa.id, mAuth.id)).limit(1);
        if (m.status !== 'dpt') return errorResponse("Status harus DPT", 403);
        const [voted] = await db.select().from(votes_bem).where(eq(votes_bem.mahasiswaId, m.id)).limit(1);
        if (voted) return errorResponse("Anda sudah melakukan voting", 400);
        const { uploadToR2 } = await import('../utils/r2.js');
        const upload = await uploadToR2(c.env.R2, file, 'bukti_voting', `${m.npm}_${uuidv4()}`);
        if (!upload.success) return errorResponse(upload.error, 500);
        const votedAt = new Date();
        const receiptBem = generateEncryptedEReceipt({ mId: m.id, cId: candidate_bem_id, type: 'bem' });
        const receiptBlm = generateEncryptedEReceipt({ mId: m.id, cId: candidate_blm_id, type: 'blm' });
        await db.batch([
            db.insert(votes_bem).values({ id: uuidv4(), candidateBemId: candidate_bem_id, mahasiswaId: m.id, eReceipt: receiptBem, status: 'pending', voted_at: votedAt }),
            db.insert(votes_blm).values({ id: uuidv4(), candidateBlmId: candidate_blm_id, mahasiswaId: m.id, eReceipt: receiptBlm, status: 'pending', voted_at: votedAt }),
            db.update(mahasiswa).set({ status: 'voted', bukti_foto: upload.url, updated_at: votedAt }).where(eq(mahasiswa.id, m.id)),
            logMahasiswaActivity(db, { actorId: m.id, action: 'vote', status: 'success' })
        ]);
        return successResponse({ receiptBem, receiptBlm, votedAt }, "Voting berhasil!", 201);
    } catch (error) {
        return safeErrorResponse(error, c.env, 500);
    }
}

import crypto from 'crypto';

export function generateEncryptedEReceipt(data) {
    const { mahasiswaId, candidateId, type } = data;
    const timestamp = Date.now();
    const randomSalt = crypto.randomBytes(8).toString('hex');
    const payload = JSON.stringify({
        m: mahasiswaId.substring(0, 8), c: candidateId, t: type, ts: timestamp, s: randomSalt,
    });
    const hash = crypto.createHash('sha256').update(payload).digest('hex');
    return `VOTE-${type.toUpperCase()}-${hash.substring(0, 16)}-${timestamp.toString(36)}`;
}
export function verifyEReceiptFormat(eReceipt) {
    if (!eReceipt || typeof eReceipt !== 'string') {
        return { isValid: false, message: 'E-receipt tidak valid' };
    }
    const votePattern = /^VOTE-([A-Z0-9]+)-([a-f0-9]+)-([a-z0-9]+)$/i;
    if (!votePattern.test(eReceipt)) {
        return { isValid: false, message: 'Format e-receipt tidak sesuai' };
    }
    return { isValid: true, message: 'Format e-receipt valid' };
}
export function parseEReceipt(eReceipt) {
    const parts = eReceipt.split('-');
    return {
        type: parts[1], hash: parts[2], timestamp: parts[3] ? parseInt(parts[3], 36) : null,
    };
}

export async function verifyAndCompleteRegistration(c) {
    try {
        const db = c.get('db');
        const { email, otp_code, password } = await c.req.json();
        const schedule = await isScheduleActive(db, SCHEDULE_TYPES.REGISTER);
        if (!schedule.isActive) return errorResponse(schedule.message, 403);
        const [otp] = await db.select().from(otpVerifications)
            .where(and(eq(otpVerifications.email, email), eq(otpVerifications.otp_code, otp_code),
            eq(otpVerifications.is_verified, false), gt(otpVerifications.expires_at, new Date()))).limit(1);
        if (!otp) {
            await db.update(otpVerifications).set({ attempts: sql`attempts + 1` }).where(eq(otpVerifications.email, email));
            return errorResponse("Kode OTP tidak valid atau kedaluwarsa", 400);
        }
        const [mhs] = await db.select().from(mahasiswa).where(eq(mahasiswa.email, email)).limit(1);
        if (mhs.status !== 'dps') return errorResponse("Akun sudah aktif atau tidak valid", 400);
        const hashedPassword = await hashPassword(password);
        await db.batch([
            db.update(mahasiswa).set({ password: hashedPassword, status: 'dpt', updated_at: new Date() }).where(eq(mahasiswa.id, mhs.id)),
            db.delete(otpVerifications).where(eq(otpVerifications.id, otp.id)), logMahasiswaActivity(db, { actorId: mhs.id, action: 'complete_registration', status: 'success' })
        ]);
        return successResponse(null, "Registrasi berhasil, status berubah menjadi DPT", 201);
    } catch (error) {
        return safeErrorResponse(error, c.env, 500);
    }
}

/** 
 * LOKASI: src/utils/auditLogger.js 
 * FUNGSI: Mencatat setiap jejak aktivitas ke tabel audit_logs
 */
export async function logMahasiswaActivity(db, params) {
    try {
        const {
            actorId, actorNpm, actorName, action, resourceType = null, resourceId = null, description, ipAddress = null, 
            userAgent = null, metadata = null, status = 'success', errorMessage = null
        } = params;
        await db.insert(auditLogs).values({
            id: uuidv4(), actor_type: 'mahasiswa', actor_id: actorId, actor_npm: actorNpm.toString(), actor_name: actorName, action, 
            resource_type: resourceType, resource_id: resourceId, description, ip_address: ipAddress, user_agent: userAgent,
            metadata: metadata ? JSON.stringify(metadata) : null, status, error_message: errorMessage
        });
    } catch (error) {
        console.error('Audit Log Error:', error);
    }
}
export function getClientIP(c) {
    return c.req.header('CF-Connecting-IP') || c.req.header('X-Real-IP') || 'unknown';
}
export function getUserAgent(c) {
    return c.req.header('User-Agent') || 'unknown';
}
