/**
 * Audit Logs API Service
 * Untuk monitoring dan tracking aktivitas admin dan mahasiswa
 * Access: Superadmin & Panwas only
 */

import apiClient from './axios'

/**
 * Get all audit logs dengan filter dan pagination
 * @param {Object} params - Query parameters
 * @returns {Promise}
 */
export const getAllAuditLogs = async (params = {}) => {
  try {
    const response = await apiClient.get('/audit-logs', { params })
    return response.data
  } catch (error) {
    console.error('Get all audit logs error:', error)
    throw error
  }
}

/**
 * Get audit log by ID
 * @param {string} id - Audit log ID
 * @returns {Promise}
 */
export const getAuditLogById = async (id) => {
  try {
    const response = await apiClient.get(`/audit-logs/${id}`)
    return response.data
  } catch (error) {
    console.error('Get audit log by ID error:', error)
    throw error
  }
}

/**
 * Get audit logs statistics
 * @param {Object} params - Query parameters (date_from, date_to)
 * @returns {Promise}
 */
export const getAuditStatistics = async (params = {}) => {
  try {
    const response = await apiClient.get('/audit-logs/statistics', { params })
    return response.data
  } catch (error) {
    console.error('Get audit statistics error:', error)
    throw error
  }
}

/**
 * Get audit logs by actor NPM
 * @param {string} npm - Actor NPM
 * @param {Object} params - Query parameters (page, limit)
 * @returns {Promise}
 */
export const getAuditLogsByActor = async (npm, params = {}) => {
  try {
    const response = await apiClient.get(`/audit-logs/actor/${npm}`, { params })
    return response.data
  } catch (error) {
    console.error('Get audit logs by actor error:', error)
    throw error
  }
}

/**
 * Get recent activities
 * @param {Object} params - Query parameters (actor_type, limit)
 * @returns {Promise}
 */
export const getRecentActivities = async (params = {}) => {
  try {
    const response = await apiClient.get('/audit-logs/recent', { params })
    return response.data
  } catch (error) {
    console.error('Get recent activities error:', error)
    throw error
  }
}

/**
 * Cleanup old audit logs (Superadmin only)
 * @param {number} daysOld - Delete logs older than X days
 * @returns {Promise}
 */
export const cleanupOldLogs = async (daysOld = 90) => {
  try {
    const response = await apiClient.delete('/audit-logs/cleanup', {
      params: { days_old: daysOld }
    })
    return response.data
  } catch (error) {
    console.error('Cleanup old logs error:', error)
    throw error
  }
}

/**
 * Helper: Format date for API
 * @param {Date} date
 * @returns {string} ISO date string
 */
export const formatDateForAPI = (date) => {
  if (!date) return null
  return new Date(date).toISOString().split('T')[0]
}

/**
 * Helper: Get action label
 * @param {string} action
 * @returns {string}
 */
export const getActionLabel = (action) => {
  const labels = {
    // Authentication
    login: 'Login',
    login_failed: 'Login Gagal',
    logout: 'Logout',
    
    // Registration Mahasiswa
    request_otp_registration: 'Request OTP Registrasi',
    request_otp_registration_failed: 'Request OTP Gagal',
    verify_otp_registration: 'Verifikasi OTP',
    complete_registration: 'Selesai Registrasi',
    complete_registration_failed: 'Registrasi Gagal',
    
    // Reset Password
    admin_reset_password: 'Admin Reset Password',
    check_reset_status: 'Cek Status Reset',
    set_new_password: 'Set Password Baru',
    
    // Voting
    vote: 'Voting',
    vote_failed: 'Voting Gagal',
    view_voting_details: 'Lihat Detail Voting',
    export_voting_data: 'Export Data Voting',
    
    // Reports
    create_report: 'Buat Laporan',
    create_report_failed: 'Buat Laporan Gagal',
    update_report: 'Update Laporan',
    delete_report: 'Hapus Laporan',
    update_report_status: 'Update Status Laporan',
    
    // Candidates BEM
    create_candidate_bem: 'Tambah Kandidat BEM',
    update_candidate_bem: 'Update Kandidat BEM',
    delete_candidate_bem: 'Hapus Kandidat BEM',
    
    // Candidates BLM
    create_candidate_blm: 'Tambah Kandidat BLM',
    update_candidate_blm: 'Update Kandidat BLM',
    delete_candidate_blm: 'Hapus Kandidat BLM',
    
    // Mahasiswa Management
    create_mahasiswa: 'Tambah Mahasiswa',
    bulk_create_mahasiswa: 'Import Mahasiswa Excel',
    update_mahasiswa: 'Update Mahasiswa',
    delete_mahasiswa: 'Hapus Mahasiswa',
    update_mahasiswa_status: 'Update Status Mahasiswa',
    
    // Schedule Management
    create_schedule: 'Buat Jadwal',
    update_schedule: 'Update Jadwal',
    delete_schedule: 'Hapus Jadwal',
    
    // Legacy/Other
    create_user: 'Buat User',
    update_user: 'Update User',
    delete_user: 'Hapus User',
    create_candidate: 'Buat Kandidat',
    update_candidate: 'Update Kandidat',
    delete_candidate: 'Hapus Kandidat',
    register_request_otp: 'Request OTP',
    register_verify_otp: 'Verifikasi OTP',
    register_complete: 'Registrasi Selesai'
  }
  
  return labels[action] || action
}

/**
 * Helper: Get status badge class
 * @param {string} status
 * @returns {string}
 */
export const getStatusBadgeClass = (status) => {
  return status === 'success' ? 'badge-success' : 'badge-danger'
}

/**
 * Helper: Get actor type label
 * @param {string} actorType
 * @returns {string}
 */
export const getActorTypeLabel = (actorType) => {
  return actorType === 'admin' ? 'Admin' : 'Mahasiswa'
}

/**
 * Helper: Get role label
 * @param {string} role
 * @returns {string}
 */
export const getRoleLabel = (role) => {
  const labels = {
    superadmin: 'Superadmin',
    kpum: 'KPUM',
    panwas: 'Panwas'
  }
  return labels[role] || role || 'Mahasiswa'
}
