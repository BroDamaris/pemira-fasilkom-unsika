import apiClient from './axios'

/**
 * Schedules API Service
 */

export const schedulesAPI = {
  // Get all schedules (Public)
  getAll: () => {
    return apiClient.get('/schedules')
  },

  // Get schedule by ID (Public)
  getById: (id) => {
    return apiClient.get(`/schedules/${id}`)
  },

  // Create new schedule (Admin: superadmin, kpum)
  create: (data) => {
    return apiClient.post('/schedules', data)
  },

  // Update schedule (Admin: superadmin, kpum)
  update: (id, data) => {
    return apiClient.put(`/schedules/${id}`, data)
  },

  // Delete schedule (Admin: superadmin, kpum)
  delete: (id) => {
    return apiClient.delete(`/schedules/${id}`)
  },
}

export default schedulesAPI
