/**
 * Error Handler Utilities
 * Utilities untuk handle berbagai jenis error dan redirect ke halaman yang sesuai
 */

import router from '@/router'

/**
 * Handle API Error Response
 * @param {Error} error - Error object dari API call
 * @param {Object} options - Options untuk custom handling
 */
export function handleApiError(error, options = {}) {
  const { showAlert = true, redirectOnError = true } = options

  // Log error for debugging
  console.error('API Error:', error)

  // Extract error details
  const status = error.response?.status
  const message = error.response?.data?.message || error.message || 'Terjadi kesalahan'

  // Handle different status codes
  switch (status) {
    case 401:
      // Unauthorized - Token expired or invalid
      if (showAlert) {
        alert('Sesi Anda telah berakhir. Silakan login kembali.')
      }
      if (redirectOnError) {
        router.push('/401')
      }
      break

    case 403:
      // Forbidden - Access denied
      if (showAlert) {
        alert('Anda tidak memiliki akses ke resource ini.')
      }
      if (redirectOnError) {
        router.push('/403')
      }
      break

    case 404:
      // Not Found
      if (showAlert) {
        alert('Resource tidak ditemukan.')
      }
      if (redirectOnError) {
        router.push('/404')
      }
      break

    case 429:
      // Too Many Requests
      if (showAlert) {
        alert('Terlalu banyak request. Silakan coba beberapa saat lagi.')
      }
      break

    case 500:
    case 502:
    case 503:
      // Server Error
      if (showAlert) {
        alert('Terjadi kesalahan pada server. Silakan coba lagi nanti.')
      }
      break

    default:
      // Other errors
      if (showAlert) {
        alert(message)
      }
  }

  return {
    status,
    message,
    data: error.response?.data
  }
}

/**
 * Check if user has access to specific roles
 * @param {Array} requiredRoles - Array of required roles
 * @param {Object} user - User object
 * @returns {boolean}
 */
export function hasRoleAccess(requiredRoles, user) {
  if (!user || !user.role) {
    return false
  }
  return requiredRoles.includes(user.role)
}

/**
 * Redirect to forbidden page with context
 * @param {string} reason - Reason for access denial
 */
export function redirectToForbidden(reason = null) {
  console.warn('Access denied:', reason)
  router.push({
    path: '/403',
    query: reason ? { reason } : {}
  })
}

/**
 * Redirect to not found page
 * @param {string} path - Original path that was not found
 */
export function redirectToNotFound(path = null) {
  console.warn('Page not found:', path)
  router.push({
    path: '/404',
    query: path ? { path } : {}
  })
}

/**
 * Redirect to unauthorized page
 * @param {string} reason - Reason for unauthorized access
 */
export function redirectToUnauthorized(reason = null) {
  console.warn('Unauthorized access:', reason)
  router.push({
    path: '/401',
    query: reason ? { reason } : {}
  })
}

/**
 * Handle network errors (offline, timeout, etc)
 * @param {Error} error - Network error
 */
export function handleNetworkError(error) {
  console.error('Network Error:', error)

  if (!navigator.onLine) {
    alert('Tidak ada koneksi internet. Periksa koneksi Anda dan coba lagi.')
    return
  }

  if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
    alert('Request timeout. Koneksi terlalu lambat, silakan coba lagi.')
    return
  }

  alert('Terjadi kesalahan jaringan. Silakan coba lagi.')
}

/**
 * Check if error is authentication related
 * @param {Error} error - Error object
 * @returns {boolean}
 */
export function isAuthError(error) {
  const status = error.response?.status
  return status === 401 || status === 403
}

/**
 * Check if error is network related
 * @param {Error} error - Error object
 * @returns {boolean}
 */
export function isNetworkError(error) {
  return !error.response && (
    error.message === 'Network Error' ||
    error.code === 'ECONNABORTED' ||
    !navigator.onLine
  )
}

/**
 * Format error message for display
 * @param {Error} error - Error object
 * @returns {string}
 */
export function formatErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message
  }

  if (error.message) {
    return error.message
  }

  return 'Terjadi kesalahan yang tidak diketahui'
}

/**
 * Global error handler for Vue app
 * Can be used in main.js: app.config.errorHandler = globalErrorHandler
 */
export function globalErrorHandler(error, instance, info) {
  console.error('Global Error:', error)
  console.error('Component:', instance)
  console.error('Error Info:', info)

  // You can add error reporting service here
  // Example: Sentry.captureException(error)

  // Show user-friendly message
  if (error.message.includes('Failed to fetch')) {
    handleNetworkError(error)
  } else {
    alert('Terjadi kesalahan pada aplikasi. Silakan refresh halaman.')
  }
}

export default {
  handleApiError,
  hasRoleAccess,
  redirectToForbidden,
  redirectToNotFound,
  redirectToUnauthorized,
  handleNetworkError,
  isAuthError,
  isNetworkError,
  formatErrorMessage,
  globalErrorHandler
}
