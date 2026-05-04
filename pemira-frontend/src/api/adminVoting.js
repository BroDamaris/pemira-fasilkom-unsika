import apiClient from './axios'

/**
 * Admin Voting API Service
 * For KPUM and Superadmin roles only
 * Available only after voting schedule is finished
 */

/**
 * Get detailed voting information
 * @param {Object} params - { status, prodi, page, limit }
 * @returns {Promise}
 */
export const getVotingDetails = async (params = {}) => {
  try {
    const response = await apiClient.get('/voting/admin/details', { params })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Export voting data to Excel
 * @returns {Promise<Blob>} Excel file blob
 */
export const exportVotingData = async () => {
  try {
    const response = await apiClient.get('/voting/admin/export', {
      responseType: 'blob'
    })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Update vote status (pending -> confirmed/revoked)
 * @param {Object} data - { e_receipt, status, notes? }
 * @returns {Promise}
 */
export const updateVoteStatus = async (data) => {
  try {
    const response = await apiClient.put('/voting/admin/update-status', data)
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Get votes by status (public endpoint)
 * @param {string} status - pending, confirmed, or revoked
 * @returns {Promise}
 */
export const getVotesByStatus = async (status) => {
  try {
    const response = await apiClient.get(`/voting/by-status/${status}`)
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Get quick count (all votes including pending)
 * @returns {Promise}
 */
export const getQuickCount = async () => {
  try {
    const response = await apiClient.get('/voting/quick-count')
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Get real count (confirmed votes only)
 * @returns {Promise}
 */
export const getRealCount = async () => {
  try {
    const response = await apiClient.get('/voting/real-count')
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}
