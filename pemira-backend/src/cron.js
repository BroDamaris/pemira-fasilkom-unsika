import { getDB } from './db/index.js';
import { schedules, mahasiswa, refreshTokens } from './db/schema.js';
import { eq, lt, sql } from 'drizzle-orm';

/**
 * Helper function untuk menentukan status berdasarkan waktu
 */
function getAutoStatus(startTime, endTime) {
	const now = new Date();
	
	// Parse startTime
	let start;
	if (typeof startTime === 'string') {
		start = new Date(startTime);
	} else if (typeof startTime === 'number') {
		start = new Date(startTime * 1000);
	} else {
		start = startTime;
	}
	
	// Parse endTime
	let end;
	if (typeof endTime === 'string') {
		end = new Date(endTime);
	} else if (typeof endTime === 'number') {
		end = new Date(endTime * 1000);
	} else {
		end = endTime;
	}
	
	if (now >= end) {
		return 'finished';
	} else if (now >= start) {
		return 'active';
	} else {
		return 'pending';
	}
}

/**
 * Auto-update status mahasiswa berdasarkan schedule yang finished
 * - DPS → tidak_mendaftar jika schedule "register" finished
 * - DPT → tidak_memilih jika schedule "voting" finished
 */
async function autoUpdateMahasiswaStatus(db) {
	console.log('👥 Checking mahasiswa status based on finished schedules...');
	
	try {
		// Fetch all schedules (FRESH data after PART 1 update)
		const allSchedules = await db.select().from(schedules).all();
		
		console.log(`📋 Found ${allSchedules.length} total schedules`);
		
		let mahasiswaUpdated = 0;
		
		// Check schedule "register" yang finished
		const registerSchedule = allSchedules.find(s => s.type === 'register' && s.status === 'finished');
		console.log(`🔍 Register schedule: ${registerSchedule ? `Found (status: ${registerSchedule.status})` : 'Not found or not finished'}`);
		
		if (registerSchedule) {
			// Count DPS mahasiswa before update
			const dpsCount = await db
				.select()
				.from(mahasiswa)
				.where(eq(mahasiswa.status, 'dps'))
				.all();
			
			console.log(`📊 Found ${dpsCount.length} mahasiswa with DPS status`);
			
			if (dpsCount.length > 0) {
				// Update mahasiswa dengan status 'dps' → 'tidak_mendaftar'
				const dpsResult = await db
					.update(mahasiswa)
					.set({ 
						status: 'tidak_mendaftar',
						updated_at: new Date()
					})
					.where(eq(mahasiswa.status, 'dps'))
					.run();
				
				if (dpsResult.changes > 0) {
					console.log(`✅ Updated ${dpsResult.changes} mahasiswa: DPS → tidak_mendaftar (register finished)`);
					mahasiswaUpdated += dpsResult.changes;
				}
			}
		}
		
		// Check schedule "voting" yang finished
		const votingSchedule = allSchedules.find(s => s.type === 'voting' && s.status === 'finished');
		console.log(`🔍 Voting schedule: ${votingSchedule ? `Found (status: ${votingSchedule.status})` : 'Not found or not finished'}`);
		
		if (votingSchedule) {
			// Count DPT mahasiswa before update
			const dptCount = await db
				.select()
				.from(mahasiswa)
				.where(eq(mahasiswa.status, 'dpt'))
				.all();
			
			console.log(`📊 Found ${dptCount.length} mahasiswa with DPT status`);
			
			if (dptCount.length > 0) {
				// Update mahasiswa dengan status 'dpt' → 'tidak_memilih'
				const dptResult = await db
					.update(mahasiswa)
					.set({ 
						status: 'tidak_memilih',
						updated_at: new Date()
					})
					.where(eq(mahasiswa.status, 'dpt'))
					.run();
				
				if (dptResult.changes > 0) {
					console.log(`✅ Updated ${dptResult.changes} mahasiswa: DPT → tidak_memilih (voting finished)`);
					mahasiswaUpdated += dptResult.changes;
				}
			}
		}
		
		if (mahasiswaUpdated === 0) {
			console.log('✅ No mahasiswa status need to be updated');
		} else {
			console.log(`✅ Total mahasiswa updated: ${mahasiswaUpdated}`);
		}
		
	} catch (error) {
		console.error('❌ Error auto-updating mahasiswa status:', error);
		throw error;
	}
}

/**
 * Cron handler untuk auto-update status schedules dan mahasiswa
 * Akan dijalankan setiap 1 menit
 */
export default {
	async scheduled(event, env, ctx) {
		console.log('🕐 Running scheduled task: Auto-update schedules and mahasiswa status');
		console.log('⏰ Triggered at:', new Date().toISOString());
		
		try {
			const db = getDB(env);
			
			// ===== PART 1: Auto-update schedules status =====
			console.log('\n📅 PART 1: Auto-update schedules status');
			const allSchedules = await db.select().from(schedules).all();
			
			console.log(`📋 Found ${allSchedules.length} schedules to check`);
			
			// Check and update status
			const updates = [];
			let updatedCount = 0;
			
			for (const schedule of allSchedules) {
				const correctStatus = getAutoStatus(schedule.startTime, schedule.endTime);
				
				// Update jika status berbeda
				if (schedule.status !== correctStatus) {
					console.log(`🔄 Updating schedule "${schedule.title}" (${schedule.type}): ${schedule.status} → ${correctStatus}`);
					
					updates.push(
						db.update(schedules)
							.set({ 
								status: correctStatus,
								updatedAt: new Date()
							})
							.where(eq(schedules.id, schedule.id))
							.run()
					);
					updatedCount++;
				}
			}
			
			// Execute all updates in parallel
			if (updates.length > 0) {
				await Promise.all(updates);
				console.log(`✅ Successfully updated ${updatedCount} schedule(s)`);
			} else {
				console.log('✅ No schedules need status update');
			}
			
			// ===== PART 2: Auto-update mahasiswa status =====
			console.log('\n👥 PART 2: Auto-update mahasiswa status');
			// Re-fetch schedules AFTER update to get latest status
			await autoUpdateMahasiswaStatus(db);

			// ===== PART 3: Auto-delete expired refresh tokens =====
			console.log('\n🧹 PART 3: Auto-delete expired refresh tokens');
			const deletedTokens = await db
				.delete(refreshTokens)
				.where(lt(refreshTokens.expires_at, new Date()))
				.run();
			
			if (deletedTokens.changes > 0) {
				console.log(`✅ Deleted ${deletedTokens.changes} expired refresh token(s)`);
			} else {
				console.log('✅ No expired refresh tokens found');
			}
			
			console.log('\n✅ Scheduled task completed successfully\n');
			
		} catch (error) {
			console.error('❌ Error in scheduled task:', error);
		}
	},
};
