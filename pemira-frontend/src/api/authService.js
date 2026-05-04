import apiClient from './axios'

/**
 * Admin Authentication Service
 * Handles login, logout, refresh token, and get current user for admin
 */

const TOKEN_KEYS = {
  ACCESS: 'admin_access_token',
  REFRESH: 'admin_refresh_token',
  USER: 'admin_user'
}

/**
 * Login admin (superadmin, kpum, panwas)
 * @param {Object} credentials - { email, password }
 * @param {boolean} rememberMe - Store in localStorage or sessionStorage
 * @returns {Promise<Object>} User data with tokens
 */
export const loginAdmin = async (credentials, rememberMe = false) => {
  try {
    // Clear any existing auth data before login
    clearAuthData()
    
    const response = await apiClient.post('/auth/login', credentials)
    
    if (response.data.success) {
      const { access_token, refresh_token, user } = response.data.data
      
      // Store tokens based on rememberMe preference
      const storage = rememberMe ? localStorage : sessionStorage
      storage.setItem(TOKEN_KEYS.ACCESS, access_token)
      // storage.setItem(TOKEN_KEYS.REFRESH, refresh_token) // No longer stored, handled by cookie
      storage.setItem(TOKEN_KEYS.USER, JSON.stringify(user))
      
      return response.data.data
    }
    
    throw new Error(response.data.message || 'Login gagal')
  } catch (error) {
    // Clear auth data on login failure
    clearAuthData()
    
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

/**
 * Logout admin
 * @returns {Promise<void>}
 */
export const logoutAdmin = async () => {
  try {
      // Call backend logout endpoint (cookie cleared by server)
      await apiClient.post('/auth/logout', {}, {
        headers: {
          'Authorization': `Bearer ${getAccessToken()}`
        }
      })
  } catch (error) {
    console.error('Logout error:', error)
    // Continue with local cleanup even if API call fails
  } finally {
    // Clear all tokens from both storages
    clearAuthData()
  }
}

/**
 * Refresh access token
 * @returns {Promise<string>} New access token
 */
export const refreshToken = async () => {
  try {
    // Cookie is sent automatically
    const response = await apiClient.post('/auth/refresh')
    
    if (response.data.success) {
      const { access_token } = response.data.data
      
      // Update access token in storage
      const storage = localStorage.getItem(TOKEN_KEYS.ACCESS) ? localStorage : sessionStorage
      storage.setItem(TOKEN_KEYS.ACCESS, access_token)
      
      return access_token
    }
    
    throw new Error('Refresh token failed')
  } catch (error) {
    // If refresh fails, clear auth data and redirect to login
    clearAuthData()
    throw error
  }
}

/**
 * Get current admin user from API
 * @returns {Promise<Object>} Current user data
 */
export const getCurrentAdmin = async () => {
  try {
    const token = getAccessToken()
    
    if (!token) {
      throw new Error('No access token available')
    }
    
    const response = await apiClient.get('/auth/me', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    if (response.data.success) {
      const user = response.data.data
      
      // Update stored user data
      const storage = localStorage.getItem(TOKEN_KEYS.USER) ? localStorage : sessionStorage
      storage.setItem(TOKEN_KEYS.USER, JSON.stringify(user))
      
      return user
    }
    
    throw new Error('Failed to get current user')
  } catch (error) {
    // Don't try to refresh here - let interceptor handle it
    if (error.response?.status === 401) {
      throw new Error('Session expired, please login again')
    }
    throw error
  }
}

/**
 * Get access token from storage
 * @returns {string|null}
 */
export const getAccessToken = () => {
  return localStorage.getItem(TOKEN_KEYS.ACCESS) || sessionStorage.getItem(TOKEN_KEYS.ACCESS)
}

/**
 * Get refresh token from storage
 * @returns {string|null}
 */
export const getRefreshToken = () => {
  return localStorage.getItem(TOKEN_KEYS.REFRESH) || sessionStorage.getItem(TOKEN_KEYS.REFRESH)
}

/**
 * Get stored user data
 * @returns {Object|null}
 */
export const getStoredUser = () => {
  const userStr = localStorage.getItem(TOKEN_KEYS.USER) || sessionStorage.getItem(TOKEN_KEYS.USER)
  return userStr ? JSON.parse(userStr) : null
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export const isAuthenticated = () => {
  return !!getAccessToken()
}

/**
 * Check if user has admin role
 * @returns {boolean}
 */
export const isAdmin = () => {
  const user = getStoredUser()
  return user && ['superadmin', 'kpum', 'panwas'].includes(user.role)
}

/**
 * Clear all auth data from storage
 */
export const clearAuthData = () => {
  // Clear from both localStorage and sessionStorage
  Object.values(TOKEN_KEYS).forEach(key => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  })
}

/**
 * Setup axios interceptor for automatic token refresh
 */
let isAdminInterceptorSetup = false

export const setupAxiosInterceptor = () => {
  if (isAdminInterceptorSetup) return
  
  // Request interceptor - add token to admin requests
  apiClient.interceptors.request.use(
    (config) => {
      // Exclude Mahasiswa-specific endpoints (to prevent token conflict)
      const excludedEndpoints = [
        '/mahasiswa/auth/',
        '/mahasiswa/register/',
        '/mahasiswa/set-new-password',
        '/mahasiswa/check-reset-status',
        '/voting/votes',
        '/voting/my-votes'
      ]

      // Also exclude /reports unless it is an admin route
      const isMahasiswaReport = config.url?.includes('/reports') && !config.url?.includes('/admin/')
      
      const isExcluded = excludedEndpoints.some(endpoint => 
        config.url?.includes(endpoint)
      ) || isMahasiswaReport
      
      // Add token for all non-excluded endpoints
      if (!isExcluded) {
        const token = getAccessToken()
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
      }
      return config
    },
    (error) => {
      return Promise.reject(error)
    }
  )

  // Response interceptor - handle 401 errors and refresh token
  apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config

      // Skip retry for login, refresh, and public mahasiswa endpoints
      const skipEndpoints = [
        '/auth/login', 
        '/auth/refresh',
        '/mahasiswa/register/',
        '/mahasiswa/auth/login',
        '/mahasiswa/auth/refresh',
        '/mahasiswa/set-new-password'
      ]
      const isSkipEndpoint = skipEndpoints.some(endpoint => 
        originalRequest.url?.includes(endpoint)
      )

      // Exclude Mahasiswa endpoints from Admin refresh logic
      const isMahasiswaEndpoint = originalRequest.url?.includes('/mahasiswa/') || 
                                  originalRequest.url?.includes('/voting/') ||
                                  (originalRequest.url?.includes('/reports') && !originalRequest.url?.includes('/admin/'))

      // If error is 401 and we haven't retried yet and not a skip endpoint AND not a mahasiswa endpoint
      if (error.response?.status === 401 && !originalRequest._retry && !isSkipEndpoint && !isMahasiswaEndpoint) {
        originalRequest._retry = true

        // Try to refresh (cookie will be sent automatically)
        // If cookie is missing/expired, backend will return 401, and we catch it below

        try {
          const newToken = await refreshToken()
          originalRequest.headers.Authorization = `Bearer ${newToken}`
          return apiClient(originalRequest)
        } catch (refreshError) {
          clearAuthData()
          if (window.location.pathname.startsWith('/admin')) {
            window.location.href = '/admin'
          }
          return Promise.reject(refreshError)
        }
      }

      return Promise.reject(error)
    }
  )
  
  isAdminInterceptorSetup = true
}
