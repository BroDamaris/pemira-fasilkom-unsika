import apiClient from './axios'

/**
 * Mahasiswa Registration Service
 * Handles all registration-related API calls
 */

/**
 * Step 1: Request OTP
 * POST /mahasiswa/register/request-otp
 * @param {string} email - Email kampus mahasiswa
 * @returns {Promise} Response with success status and message
 */
export const requestOTP = async (email) => {
  try {
    const response = await apiClient.post('/mahasiswa/register/request-otp', {
      email
    })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Step 2: Verify OTP
 * POST /mahasiswa/register/verify-otp
 * @param {string} email - Email kampus mahasiswa
 * @param {string} otpCode - 6 digit OTP code
 * @returns {Promise} Response with success status and message
 */
export const verifyOTP = async (email, otpCode) => {
  try {
    const response = await apiClient.post('/mahasiswa/register/verify-otp', {
      email,
      otp_code: otpCode
    })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Step 3: Complete Registration
 * POST /mahasiswa/register/complete
 * @param {string} email - Email kampus mahasiswa
 * @param {string} otpCode - 6 digit OTP code
 * @param {string} password - Password baru
 * @param {string} confirmPassword - Konfirmasi password
 * @returns {Promise} Response with success status and mahasiswa data
 */
export const completeRegistration = async (email, otpCode, password, confirmPassword) => {
  try {
    const response = await apiClient.post('/mahasiswa/register/complete', {
      email,
      otp_code: otpCode,
      password,
      confirm_password: confirmPassword
    })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Login Mahasiswa
 * POST /mahasiswa/auth/login
 * @param {string} email - Email kampus mahasiswa
 * @param {string} password - Password
 * @returns {Promise} Response with token and mahasiswa data
 */
export const loginMahasiswa = async (email, password) => {
  try {
    const response = await apiClient.post('/mahasiswa/auth/login', {
      email,
      password
    })
    
    // Store token if login successful
    if (response.data.success && response.data.data?.access_token) {
      localStorage.setItem('token', response.data.data.access_token)
      localStorage.setItem('user', JSON.stringify(response.data.data.mahasiswa))
    }
    
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Logout Mahasiswa
 * POST /mahasiswa/auth/logout
 * @returns {Promise} Response with success status
 */
export const logoutMahasiswa = async () => {
  try {
    const response = await apiClient.post('/mahasiswa/auth/logout')
    
    // Clear stored token and user data
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    
    return response.data
  } catch (error) {
    // Even if API call fails, clear local storage
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    throw error.response?.data || error
  }
}

/**
 * Get Current Mahasiswa
 * GET /mahasiswa/auth/me
 * @returns {Promise} Response with mahasiswa data
 */
export const getCurrentMahasiswa = async () => {
  try {
    const response = await apiClient.get('/mahasiswa/auth/me')
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Refresh Token
 * POST /mahasiswa/auth/refresh
 * @param {string} refreshToken - Refresh token
 * @returns {Promise} Response with new access token
 */
export const refreshToken = async (refreshToken) => {
  try {
    // Don't send refresh_token in body, use cookie
    const response = await apiClient.post('/mahasiswa/auth/refresh', {})
    
    // Update stored token
    if (response.data.success && response.data.data?.access_token) {
      localStorage.setItem('token', response.data.data.access_token)
    }
    
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Get All Mahasiswa (Public)
 * GET /mahasiswa
 * @param {Object} params - Query parameters for filtering and pagination
 * @param {number} params.page - Page number
 * @param {number} params.limit - Items per page
 * @param {string} params.search - Search query
 * @param {string} params.status - Filter by status
 * @param {string} params.prodi - Filter by prodi
 * @param {string} params.angkatan - Filter by angkatan
 * @returns {Promise} Response with mahasiswa data and pagination
 */
export const getAllMahasiswa = async (params = {}) => {
  try {
    const response = await apiClient.get('/mahasiswa', { params })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Get Mahasiswa by ID
 * GET /mahasiswa/:id
 * @param {string} id - Mahasiswa ID
 * @returns {Promise} Response with mahasiswa data
 */
export const getMahasiswaById = async (id) => {
  try {
    const response = await apiClient.get(`/mahasiswa/${id}`)
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Create Mahasiswa (Admin)
 * POST /mahasiswa
 * @param {Object} data - Mahasiswa data
 * @param {string} data.npm - NPM mahasiswa
 * @param {string} data.full_name - Nama lengkap mahasiswa
 * @returns {Promise} Response with created mahasiswa data
 */
export const createMahasiswa = async (data) => {
  try {
    const response = await apiClient.post('/mahasiswa', data)
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Create Mahasiswa Bulk (Admin)
 * POST /mahasiswa/bulk
 * @param {File} file - Excel file with mahasiswa data
 * @returns {Promise} Response with bulk creation result
 */
export const createMahasiswaBulk = async (file) => {
  try {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await apiClient.post('/mahasiswa/bulk', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Update Mahasiswa (Admin)
 * PUT /mahasiswa/:id
 * @param {string} id - Mahasiswa ID
 * @param {Object} data - Updated mahasiswa data
 * @param {string} data.npm - NPM mahasiswa (optional)
 * @param {string} data.full_name - Nama lengkap mahasiswa (optional)
 * @returns {Promise} Response with updated mahasiswa data
 */
export const updateMahasiswa = async (id, data) => {
  try {
    const response = await apiClient.put(`/mahasiswa/${id}`, data)
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Delete Mahasiswa (Admin)
 * DELETE /mahasiswa/:id
 * @param {string} id - Mahasiswa ID
 * @returns {Promise} Response with success status
 */
export const deleteMahasiswa = async (id) => {
  try {
    const response = await apiClient.delete(`/mahasiswa/${id}`)
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Reset Password Mahasiswa (Admin)
 * PUT /mahasiswa/:id/reset-password
 * @param {string} id - Mahasiswa ID
 * @returns {Promise} Response with success status
 */
export const adminResetPassword = async (id) => {
  try {
    const response = await apiClient.put(`/mahasiswa/${id}/reset-password`)
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Check Reset Status (Lupa Password)
 * POST /mahasiswa/check-reset-status
 * @param {string} email - Email kampus mahasiswa
 * @param {string} npm - NPM mahasiswa
 * @returns {Promise} Response with reset status
 */
export const checkResetStatus = async (email, npm) => {
  try {
    const response = await apiClient.post('/mahasiswa/check-reset-status', {
      email,
      npm
    })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Set New Password (After Admin Reset)
 * POST /mahasiswa/set-new-password
 * @param {string} email - Email kampus mahasiswa
 * @param {string} npm - NPM mahasiswa
 * @param {string} password - Password baru
 * @param {string} confirmPassword - Konfirmasi password
 * @returns {Promise} Response with success status
 */
export const setNewPassword = async (email, npm, password, confirmPassword) => {
  try {
    const response = await apiClient.post('/mahasiswa/set-new-password', {
      email,
      npm,
      password,
      confirm_password: confirmPassword
    })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export default {
  requestOTP,
  verifyOTP,
  completeRegistration,
  loginMahasiswa,
  logoutMahasiswa,
  getCurrentMahasiswa,
  refreshToken,
  getAllMahasiswa,
  getMahasiswaById,
  createMahasiswa,
  createMahasiswaBulk,
  updateMahasiswa,
  deleteMahasiswa,
  adminResetPassword,
  checkResetStatus,
  setNewPassword
}
