import apiClient from './axios'

/**
 * Verify E-Receipt
 * @param {string} ereceipt - E-receipt code
 * @returns {Promise}
 */
export const verifyEReceipt = async (ereceipt) => {
  try {
    const response = await apiClient.get(`/voting/verify-ereceipt/${ereceipt}`)
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Submit Vote
 * @param {Object} voteData - { candidate_bem_id, candidate_blm_id }
 * @returns {Promise}
 */
export const submitVote = async (voteData) => {
  try {
    // Check if voteData is FormData
    const isFormData = voteData instanceof FormData
    
    const config = isFormData 
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {}

    const response = await apiClient.post('/voting/votes', voteData, config)
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Get My Votes
 * @returns {Promise}
 */
export const getMyVotes = async () => {
  try {
    const response = await apiClient.get('/voting/my-votes')
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

/**
 * Get Quick Count (all votes)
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
 * Get Real Count (confirmed votes only)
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

/**
 * Get Votes by Status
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
