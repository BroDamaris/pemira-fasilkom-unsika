import apiClient from './axios'

/**
 * Candidates API Service
 */

// BEM Candidates
export const candidatesAPI = {
  // Get all BEM candidates
  getAllBEM: () => {
    return apiClient.get('/candidates/bem')
  },

  // Get BEM candidate by ID
  getBEMById: (id) => {
    return apiClient.get(`/candidates/bem/${id}`)
  },

  // Create BEM candidate (Admin only)
  createBEM: (formData) => {
    return apiClient.post('/candidates/bem', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  // Update BEM candidate (Admin only)
  updateBEM: (id, formData) => {
    return apiClient.put(`/candidates/bem/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  // Delete BEM candidate (Admin only)
  deleteBEM: (id) => {
    return apiClient.delete(`/candidates/bem/${id}`)
  },

  // Get all BLM candidates
  getAllBLM: () => {
    return apiClient.get('/candidates/blm')
  },

  // Get BLM candidates by Prodi Informatika
  getBLMInformatika: () => {
    return apiClient.get('/candidates/blm/informatika')
  },

  // Get BLM candidates by Prodi Sistem Informasi
  getBLMSistemInformasi: () => {
    return apiClient.get('/candidates/blm/sistem-informasi')
  },

  // Get BLM candidate by ID
  getBLMById: (id) => {
    return apiClient.get(`/candidates/blm/${id}`)
  },

  // Create BLM candidate (Admin only)
  createBLM: (formData) => {
    return apiClient.post('/candidates/blm', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  // Update BLM candidate (Admin only)
  updateBLM: (id, formData) => {
    return apiClient.put(`/candidates/blm/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  // Delete BLM candidate (Admin only)
  deleteBLM: (id) => {
    return apiClient.delete(`/candidates/blm/${id}`)
  },
}

export default candidatesAPI
