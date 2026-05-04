/**
 * Reports API Service
 * Handle laporan pelanggaran
 */

import apiClient from './axios';

// ===== MAHASISWA ENDPOINTS =====

/**
 * Get my reports (mahasiswa only - own reports)
 * @param {Object} params - Query parameters
 * @returns {Promise}
 */
export const getMyReports = (params = {}) => {
  return apiClient.get('/reports', { params });
};

/**
 * Get my report by ID (mahasiswa only - own report)
 * @param {string} id - Report ID
 * @returns {Promise}
 */
export const getMyReportById = (id) => {
  return apiClient.get(`/reports/${id}`);
};

/**
 * Create new report (mahasiswa only)
 * @param {FormData} formData - Report data with evidence files
 * @returns {Promise}
 */
export const createReport = (formData) => {
  return apiClient.post('/reports', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

/**
 * Delete my report (mahasiswa only - own pending reports)
 * @param {string} id - Report ID
 * @returns {Promise}
 */
export const deleteMyReport = (id) => {
  return apiClient.delete(`/reports/${id}`);
};

// ===== ADMIN ENDPOINTS =====

/**
 * Get all reports (admin: all reports)
 * @param {Object} params - Query parameters
 * @returns {Promise}
 */
export const getAllReports = (params = {}) => {
  return apiClient.get('/reports/admin/all', { params });
};

/**
 * Get report by ID (admin)
 * @param {string} id - Report ID
 * @returns {Promise}
 */
export const getReportById = (id) => {
  return apiClient.get(`/reports/admin/${id}`);
};

/**
 * Update report status (admin only)
 * @param {string} id - Report ID
 * @param {Object} data - Status update data
 * @returns {Promise}
 */
export const updateReportStatus = (id, data) => {
  return apiClient.put(`/reports/admin/${id}/status`, data);
};

/**
 * Delete report (admin only)
 * @param {string} id - Report ID
 * @returns {Promise}
 */
export const deleteReport = (id) => {
  return apiClient.delete(`/reports/admin/${id}`);
};

/**
 * Get report statistics (admin only)
 * @returns {Promise}
 */
export const getReportStatistics = () => {
  return apiClient.get('/reports/admin/statistics');
};

export default {
  // Mahasiswa
  getMyReports,
  getMyReportById,
  createReport,
  deleteMyReport,
  // Admin
  getAllReports,
  getReportById,
  updateReportStatus,
  deleteReport,
  getReportStatistics,
};
