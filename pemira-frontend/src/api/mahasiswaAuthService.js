/**
 * Mahasiswa Authentication Service
 * Handles login, logout, refresh token, and get current user for mahasiswa
 */

import apiClient from './axios'

const TOKEN_KEYS = {
  ACCESS: 'mahasiswa_access_token',
  REFRESH: 'mahasiswa_refresh_token',
  USER: 'mahasiswa_user'
}

/**
 * Helper: Parse JWT Token
 * @param {string} token 
 * @returns {Object|null}
 */
const parseJwt = (token) => {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    }).join(''))
    return JSON.parse(jsonPayload)
  } catch (e) {
    return null
  }
}

/**
 * Helper: Check if token is expired or expiring soon (within 30s)
 * @param {string} token 
 * @returns {boolean}
 */
const isTokenExpired = (token) => {
  const payload = parseJwt(token)
  if (!payload) return true
  
  const expiresAt = payload.exp * 1000
  const now = Date.now()
  
  // Consider expired if less than 30 seconds remaining
  return expiresAt - now < 30 * 1000
}

/**
 * Get access token from storage
 * @returns {string|null}
 */
export const getAccessToken = () => {
  return localStorage.getItem(TOKEN_KEYS.ACCESS) || sessionStorage.getItem(TOKEN_KEYS.ACCESS)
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
 * Clear all auth data from storage
 * @param {boolean} broadcast - Whether to broadcast logout event
 */
export const clearAuthData = (broadcast = true) => {
  // Clear from both localStorage and sessionStorage
  Object.values(TOKEN_KEYS).forEach(key => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  })
  
  if (broadcast && authChannel) {
    authChannel.postMessage({ type: 'LOGOUT' })
  }
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export const isAuthenticated = () => {
  const token = getAccessToken()
  return !!token
}

/**
 * Check authentication status (with silent refresh)
 * @returns {Promise<boolean>}
 */
export const checkAuth = async () => {
  // 1. Check if we have access token
  const token = getAccessToken()
  
  if (token) {
    // Check if token is valid (not expired)
    if (!isTokenExpired(token)) {
      return true
    }
    
    // If expired, try to refresh
    console.log('🔄 Token expired or close to expiry, refreshing...')
  }
  
  // 2. Try to refresh token (using cookie)
  try {
    await refreshToken()
    return true
  } catch (error) {
    return false
  }
}

/**
 * Login mahasiswa
 * @param {Object} credentials - { email, password }
 * @param {boolean} rememberMe - Store in localStorage or sessionStorage
 * @returns {Promise<Object>} User data with tokens
 */
export const loginMahasiswa = async (credentials, rememberMe = false) => {
  try {
    // Clear any existing auth data before login
    clearAuthData()
    
    const response = await apiClient.post('/mahasiswa/auth/login', credentials)
    
    if (response.data.success) {
      const { access_token, mahasiswa } = response.data.data
      
      // Store tokens and user data
      const storage = rememberMe ? localStorage : sessionStorage
      storage.setItem(TOKEN_KEYS.ACCESS, access_token)
      storage.setItem(TOKEN_KEYS.USER, JSON.stringify(mahasiswa))
      
      return response.data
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
 * Logout mahasiswa
 * @returns {Promise<void>}
 */
export const logoutMahasiswa = async () => {
  try {
    // Call logout API (cookie will be cleared by backend)
    await apiClient.post('/mahasiswa/auth/logout', {}, {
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
 * Get current mahasiswa
 * @returns {Promise<Object>} User data
 */
export const getCurrentMahasiswa = async () => {
  try {
    const response = await apiClient.get('/mahasiswa/auth/me')
    
    if (response.data.success) {
      return response.data.data
    }
    throw new Error('Failed to get user data')
  } catch (error) {
    throw error
  }
}

/**
 * Broadcast Channel for multi-tab synchronization
 */
const authChannel = new BroadcastChannel('mahasiswa_auth_channel')

authChannel.onmessage = (event) => {
  if (event.data.type === 'LOGOUT') {
    // Another tab logged out
    clearAuthData(false) // false = don't broadcast again
    
    // Redirect to login if not already there
    if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
      window.location.href = '/login'
    }
  }
}

/**
 * Refresh access token
 * Uses Web Locks API to prevent race conditions in multi-tab
 * @returns {Promise<string>} New access token
 */
export const refreshToken = async () => {
  // Use Web Locks API if available
  if (navigator.locks) {
    return navigator.locks.request('mahasiswa_refresh_token_lock', async () => {
      return await performRefreshToken()
    })
  } else {
    // Fallback for older browsers
    return await performRefreshToken()
  }
}

/**
 * Actual refresh token logic
 */
const performRefreshToken = async () => {
  try {
    // 1. Check if another tab already refreshed the token
    const currentAccessToken = getAccessToken()
    if (currentAccessToken) {
      // Decode token to check expiry using helper
      const payload = parseJwt(currentAccessToken)
      
      if (payload) {
        const expiresAt = payload.exp * 1000
        const now = Date.now()
        
        // If token is still valid for at least 10 seconds, use it
        if (expiresAt - now > 10 * 1000) {
          console.log('♻️ Using token refreshed by another tab')
          return currentAccessToken
        }
      }
    }

    // Don't send Authorization header for refresh request
    // The refresh token is sent in the cookie automatically
    const response = await apiClient.post('/mahasiswa/auth/refresh', {}, {
      skipAuthInjection: true // Flag to skip auto token injection
    })
    
    if (response.data.success) {
      const { access_token } = response.data.data
      
      // Update tokens in storage
      const storage = localStorage.getItem(TOKEN_KEYS.ACCESS) ? localStorage : sessionStorage
      storage.setItem(TOKEN_KEYS.ACCESS, access_token)
      
      // Refresh token is updated in cookie automatically by backend
      
      return access_token
    }
    
    throw new Error('Refresh token failed')
  } catch (error) {
    // Only clear if it's a real error, not just a lock wait issue
    if (error.response?.status === 401 || error.message === 'No refresh token available') {
      clearAuthData()
    }
    throw error
  }
}

/**
 * Setup axios interceptor for automatic token refresh
 */
let isInterceptorSetup = false
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  
  failedQueue = []
}

export const setupMahasiswaAxiosInterceptor = () => {
  if (isInterceptorSetup) return
  
  // Request interceptor - add token to mahasiswa requests
  apiClient.interceptors.request.use(
    (config) => {
      // Skip token injection if flag is set (for refresh token request)
      if (config.skipAuthInjection) {
        return config
      }
      
      const token = getAccessToken()
      
      // Add token to all requests if available (except admin routes and auth endpoints)
      if (token && 
          !config.url?.includes('/admin/') && 
          !config.url?.includes('/auth/login') && 
          !config.url?.includes('/auth/register') &&
          !config.url?.includes('/auth/refresh')) {
        config.headers.Authorization = `Bearer ${token}`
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

      // Don't retry if this is already a refresh request or login request
      if (originalRequest.url?.includes('/auth/refresh') || 
          originalRequest.url?.includes('/auth/login') ||
          originalRequest.skipAuthInjection) {
        return Promise.reject(error)
      }

      // Check if error is 401 and we haven't tried to refresh yet
      if (error.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          // If already refreshing, queue this request
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject })
          }).then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return apiClient(originalRequest)
          }).catch(err => {
            return Promise.reject(err)
          })
        }

        originalRequest._retry = true
        isRefreshing = true

        try {
          // Try to refresh token
          const newAccessToken = await refreshToken()
          
          // Process queued requests
          processQueue(null, newAccessToken)
          
          // Update the authorization header
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
          
          // Retry the original request
          return apiClient(originalRequest)
        } catch (refreshError) {
          // Process queued requests with error
          processQueue(refreshError, null)
          
          // Refresh failed, clear auth data and redirect to login
          clearAuthData()
          
          // Only redirect if we're not already on login page
          if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
            window.location.href = '/login'
          }
          
          return Promise.reject(refreshError)
        } finally {
          isRefreshing = false
        }
      }

      return Promise.reject(error)
    }
  )
  
  isInterceptorSetup = true
}

// Background refresh removed in favor of on-demand refresh (interceptor)
