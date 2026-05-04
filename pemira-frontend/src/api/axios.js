import axios from 'axios'

// Get API base URL from environment variable or fallback
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://pemira-backend.anugrahdamarishakim.workers.dev/api'

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Enable credentials for CORS
})

// Note: Request and response interceptors are set up in authService.js
// via setupAxiosInterceptor() to avoid duplicate token injection

export default apiClient
