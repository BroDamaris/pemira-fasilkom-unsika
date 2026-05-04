import apiClient from './axios'
import { getAccessToken } from './authService'

/**
 * Users Service
 * Handles CRUD operations for admin users (superadmin, kpum, panwas)
 */

/**
 * Get KPUM and Panwas list (PUBLIC - no auth required)
 * @returns {Promise<Object>} List of KPUM and Panwas users
 */
export const getKPUMPanwas = async () => {
  try {
    const response = await apiClient.get('/users/public/kpum-panwas')
    
    if (response.data.success) {
      return response.data.data
    }
    
    throw new Error(response.data.message || 'Failed to fetch KPUM and Panwas')
  } catch (error) {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

/**
 * Get all users (filtered by role permission)
 * @returns {Promise<Object>} List of users
 */
export const getAllUsers = async () => {
  try {
    const token = getAccessToken()
    
    if (!token) {
      throw new Error('No access token available')
    }
    
    const response = await apiClient.get('/users', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (response.data.success) {
      return response.data.data
    }
    
    throw new Error(response.data.message || 'Failed to fetch users')
  } catch (error) {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

/**
 * Get user by ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User data
 */
export const getUserById = async (userId) => {
  try {
    const token = getAccessToken()
    
    if (!token) {
      throw new Error('No access token available')
    }
    
    const response = await apiClient.get(`/users/${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (response.data.success) {
      return response.data.data
    }
    
    throw new Error(response.data.message || 'Failed to fetch user')
  } catch (error) {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

/**
 * Create new user
 * @param {Object} userData - { npm, full_name, password, role }
 * @returns {Promise<Object>} Created user data
 */
export const createUser = async (userData) => {
  try {
    const token = getAccessToken()
    
    if (!token) {
      throw new Error('No access token available')
    }
    
    const response = await apiClient.post('/users', userData, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (response.data.success) {
      return response.data.data
    }
    
    throw new Error(response.data.message || 'Failed to create user')
  } catch (error) {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

/**
 * Update user
 * @param {string} userId - User ID
 * @param {Object} userData - { npm, full_name, password, role } (all optional)
 * @returns {Promise<Object>} Updated user data
 */
export const updateUser = async (userId, userData) => {
  try {
    const token = getAccessToken()
    
    if (!token) {
      throw new Error('No access token available')
    }
    
    const response = await apiClient.put(`/users/${userId}`, userData, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (response.data.success) {
      return response.data.data
    }
    
    throw new Error(response.data.message || 'Failed to update user')
  } catch (error) {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

/**
 * Delete user
 * @param {string} userId - User ID
 * @returns {Promise<Object>} Deletion confirmation
 */
export const deleteUser = async (userId) => {
  try {
    const token = getAccessToken()
    
    if (!token) {
      throw new Error('No access token available')
    }
    
    const response = await apiClient.delete(`/users/${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (response.data.success) {
      return response.data
    }
    
    throw new Error(response.data.message || 'Failed to delete user')
  } catch (error) {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}
