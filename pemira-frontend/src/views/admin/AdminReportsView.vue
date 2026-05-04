<template>
  <div class="admin-page">
    <div class="page-header mb-4">
      <h2 class="mb-2">
        <i class="bi bi-file-earmark-bar-graph me-2"></i>
        Laporan Pelanggaran
      </h2>
      <p class="text-muted mb-0">Manajemen laporan pelanggaran PEMIRA</p>
    </div>

    <!-- Stats Cards -->
    <div class="row g-3 mb-4">
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-primary">
          <div class="stats-icon">
            <i class="bi bi-file-earmark-text-fill"></i>
          </div>
          <div class="stats-content">
            <h3>{{ stats.total }}</h3>
            <p>Total Laporan</p>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-warning">
          <div class="stats-icon">
            <i class="bi bi-hourglass-split"></i>
          </div>
          <div class="stats-content">
            <h3>{{ stats.pending }}</h3>
            <p>Menunggu Tinjauan</p>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-info">
          <div class="stats-icon">
            <i class="bi bi-search"></i>
          </div>
          <div class="stats-content">
            <h3>{{ stats.in_review }}</h3>
            <p>Sedang Ditinjau</p>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-success">
          <div class="stats-icon">
            <i class="bi bi-check-circle-fill"></i>
          </div>
          <div class="stats-content">
            <h3>{{ stats.resolved }}</h3>
            <p>Selesai</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content Card -->
    <div class="card border-0 shadow-sm">
      <div class="card-header bg-white py-3">
        <div class="row align-items-center g-3">
          <div class="col-lg-4">
            <div class="input-group">
              <span class="input-group-text bg-light border-0">
                <i class="bi bi-search"></i>
              </span>
              <input 
                type="text" 
                class="form-control border-0 bg-light" 
                placeholder="Cari laporan..."
                v-model="searchQuery"
                @input="debouncedSearch"
              >
            </div>
          </div>
          <div class="col-lg-8">
            <div class="d-flex flex-wrap gap-2 justify-content-lg-end">
              <!-- Filter Status -->
              <select class="form-select" style="width: auto;" v-model="filters.status" @change="loadReports">
                <option value="">Semua Status</option>
                <option value="pending">Menunggu Tinjauan</option>
                <option value="in_review">Sedang Ditinjau</option>
                <option value="resolved">Selesai</option>
                <option value="rejected">Ditolak</option>
              </select>
              
              <!-- Refresh Button -->
              <button class="btn btn-outline-primary" @click="loadReports" :disabled="loading">
                <i class="bi bi-arrow-clockwise me-2"></i>
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="card-body p-0">
        <!-- Loading State -->
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="text-muted mt-3">Memuat data laporan...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="reports.length === 0" class="text-center py-5">
          <i class="bi bi-inbox display-1 text-muted"></i>
          <p class="text-muted mt-3">Tidak ada data laporan</p>
        </div>

        <!-- Data Display -->
        <div v-else>
          <!-- Table - Desktop View -->
          <div class="table-responsive d-none d-lg-block">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 50px;">#</th>
                  <th>Pelapor</th>
                  <th>Waktu Kejadian</th>
                  <th>Lokasi</th>
                  <th>Status</th>
                  <th>Dilaporkan</th>
                  <th style="width: 150px;">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(report, index) in reports" :key="report.id">
                  <td>{{ (pagination.page - 1) * pagination.limit + index + 1 }}</td>
                  <td>
                    <div>
                      <strong>{{ report.mahasiswa_name }}</strong>
                      <br>
                      <small class="text-muted">{{ report.mahasiswa_npm }}</small>
                    </div>
                  </td>
                  <td>
                    <small>{{ formatDateTime(report.incident_datetime) }}</small>
                  </td>
                  <td>
                    <small>{{ truncateText(report.incident_location, 30) }}</small>
                  </td>
                  <td>
                    <span class="badge" :class="getStatusBadgeClass(report.status)">
                      {{ getStatusLabel(report.status) }}
                    </span>
                  </td>
                  <td>
                    <small>{{ formatDateTime(report.created_at) }}</small>
                  </td>
                  <td>
                    <div class="btn-group btn-group-sm">
                      <button 
                        class="btn btn-outline-info" 
                        @click="showDetailModal(report)"
                        title="Lihat Detail"
                      >
                        <i class="bi bi-eye"></i>
                      </button>
                      <button 
                        class="btn btn-outline-primary" 
                        @click="showUpdateStatusModal(report)"
                        title="Update Status"
                        v-if="canManage"
                      >
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button 
                        class="btn btn-outline-danger" 
                        @click="confirmDelete(report)"
                        title="Hapus"
                        v-if="canManage"
                      >
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Mobile Cards View -->
          <div class="mobile-cards d-lg-none">
            <div 
              v-for="report in reports" 
              :key="report.id" 
              class="mobile-card"
              @click="showDetailModal(report)"
            >
              <div class="mobile-card-header">
                <div class="d-flex justify-content-between align-items-start">
                  <div>
                    <strong>{{ report.mahasiswa_name }}</strong>
                    <br>
                    <small class="text-muted">{{ report.mahasiswa_npm }}</small>
                  </div>
                  <span class="badge" :class="getStatusBadgeClass(report.status)">
                    {{ getStatusLabel(report.status) }}
                  </span>
                </div>
              </div>
              <div class="mobile-card-body">
                <div class="info-row">
                  <i class="bi bi-calendar-event text-muted"></i>
                  <span>{{ formatDateTime(report.incident_datetime) }}</span>
                </div>
                <div class="info-row">
                  <i class="bi bi-geo-alt text-muted"></i>
                  <span>{{ report.incident_location }}</span>
                </div>
                <div class="info-row">
                  <i class="bi bi-clock text-muted"></i>
                  <span>{{ formatDateTime(report.created_at) }}</span>
                </div>
              </div>
              <div class="mobile-card-footer">
                <button 
                  class="btn btn-sm btn-outline-info"
                  @click.stop="showDetailModal(report)"
                >
                  <i class="bi bi-eye me-1"></i>
                  Detail
                </button>
                <button 
                  class="btn btn-sm btn-outline-primary"
                  @click.stop="showUpdateStatusModal(report)"
                  v-if="canManage"
                >
                  <i class="bi bi-pencil me-1"></i>
                  Update
                </button>
                <button 
                  class="btn btn-sm btn-outline-danger"
                  @click.stop="confirmDelete(report)"
                  v-if="canManage"
                >
                  <i class="bi bi-trash me-1"></i>
                  Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div class="card-footer bg-white" v-if="reports.length > 0">
        <div class="row align-items-center">
          <div class="col-md-6">
            <p class="text-muted mb-0 small">
              Menampilkan {{ (pagination.page - 1) * pagination.limit + 1 }} - 
              {{ Math.min(pagination.page * pagination.limit, pagination.total) }} 
              dari {{ pagination.total }} laporan
            </p>
          </div>
          <div class="col-md-6">
            <nav>
              <ul class="pagination pagination-sm justify-content-md-end mb-0 mt-3 mt-md-0">
                <li class="page-item" :class="{ disabled: pagination.page === 1 }">
                  <button class="page-link" @click="changePage(pagination.page - 1)">
                    <i class="bi bi-chevron-left"></i>
                  </button>
                </li>
                <li 
                  class="page-item" 
                  v-for="page in displayedPages" 
                  :key="page"
                  :class="{ active: page === pagination.page }"
                >
                  <button class="page-link" @click="changePage(page)">{{ page }}</button>
                </li>
                <li class="page-item" :class="{ disabled: pagination.page === pagination.totalPages }">
                  <button class="page-link" @click="changePage(pagination.page + 1)">
                    <i class="bi bi-chevron-right"></i>
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Detail Modal -->
  <div class="modal fade" id="detailModal" tabindex="-1">
    <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="bi bi-file-earmark-text me-2"></i>
            Detail Laporan
          </h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body" v-if="selectedReport">
          <!-- Reporter Info -->
          <div class="detail-section">
            <h6 class="detail-section-title">
              <i class="bi bi-person-fill me-2"></i>
              Informasi Pelapor
            </h6>
            <div class="row">
              <div class="col-md-6">
                <div class="detail-item">
                  <label>Nama</label>
                  <p>{{ selectedReport.mahasiswa_name }}</p>
                </div>
              </div>
              <div class="col-md-6">
                <div class="detail-item">
                  <label>NPM</label>
                  <p>{{ selectedReport.mahasiswa_npm }}</p>
                </div>
              </div>
              <div class="col-md-6">
                <div class="detail-item">
                  <label>Email</label>
                  <p>{{ selectedReport.mahasiswa_email }}</p>
                </div>
              </div>
              <div class="col-md-6">
                <div class="detail-item">
                  <label>WhatsApp</label>
                  <p>{{ selectedReport.whatsapp_number }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Incident Info -->
          <div class="detail-section">
            <h6 class="detail-section-title">
              <i class="bi bi-exclamation-triangle-fill me-2"></i>
              Informasi Kejadian
            </h6>
            <div class="row">
              <div class="col-md-6">
                <div class="detail-item">
                  <label>Waktu Kejadian</label>
                  <p>{{ formatDateTime(selectedReport.incident_datetime) }}</p>
                </div>
              </div>
              <div class="col-md-6">
                <div class="detail-item">
                  <label>Lokasi Kejadian</label>
                  <p>{{ selectedReport.incident_location }}</p>
                </div>
              </div>
              <div class="col-md-6" v-if="selectedReport.violator_name">
                <div class="detail-item">
                  <label>Nama Pelanggar</label>
                  <p>{{ selectedReport.violator_name }}</p>
                </div>
              </div>
              <div class="col-md-6" v-if="selectedReport.witnesses && selectedReport.witnesses.length > 0">
                <div class="detail-item">
                  <label>Saksi</label>
                  <p>{{ selectedReport.witnesses.join(', ') }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Chronology -->
          <div class="detail-section">
            <h6 class="detail-section-title">
              <i class="bi bi-journal-text me-2"></i>
              Kronologi Kejadian
            </h6>
            <div class="chronology-text">
              {{ selectedReport.chronology }}
            </div>
          </div>

          <!-- Evidence -->
          <div class="detail-section" v-if="selectedReport.evidence_urls && selectedReport.evidence_urls.length > 0">
            <h6 class="detail-section-title">
              <i class="bi bi-paperclip me-2"></i>
              Bukti ({{ selectedReport.evidence_urls.length }})
            </h6>
            <div class="evidence-grid">
              <div 
                v-for="(evidence, idx) in selectedReport.evidence_urls" 
                :key="idx"
                class="evidence-item"
              >
                <a :href="evidence" target="_blank" rel="noopener noreferrer" class="evidence-link">
                  <!-- Image Preview -->
                  <img 
                    v-if="isImageFile(evidence)" 
                    :src="evidence" 
                    :alt="`Bukti ${idx + 1}`" 
                    class="evidence-image"
                  >
                  <!-- Video Icon -->
                  <div v-else-if="isVideoFile(evidence)" class="evidence-icon-wrapper bg-primary bg-opacity-10">
                    <i class="bi bi-file-earmark-play-fill text-primary"></i>
                    <small class="file-type-label">Video</small>
                  </div>
                  <!-- Audio Icon -->
                  <div v-else-if="isAudioFile(evidence)" class="evidence-icon-wrapper bg-success bg-opacity-10">
                    <i class="bi bi-file-earmark-music-fill text-success"></i>
                    <small class="file-type-label">Audio</small>
                  </div>
                  <!-- PDF Icon -->
                  <div v-else-if="isPDFFile(evidence)" class="evidence-icon-wrapper bg-danger bg-opacity-10">
                    <i class="bi bi-file-earmark-pdf-fill text-danger"></i>
                    <small class="file-type-label">PDF</small>
                  </div>
                  <!-- Word Icon -->
                  <div v-else-if="isWordFile(evidence)" class="evidence-icon-wrapper bg-info bg-opacity-10">
                    <i class="bi bi-file-earmark-word-fill text-info"></i>
                    <small class="file-type-label">Word</small>
                  </div>
                  <!-- Excel Icon -->
                  <div v-else-if="isExcelFile(evidence)" class="evidence-icon-wrapper bg-success bg-opacity-10">
                    <i class="bi bi-file-earmark-excel-fill text-success"></i>
                    <small class="file-type-label">Excel</small>
                  </div>
                  <!-- Text/Other Document Icon -->
                  <div v-else class="evidence-icon-wrapper bg-secondary bg-opacity-10">
                    <i class="bi bi-file-earmark-text-fill text-secondary"></i>
                    <small class="file-type-label">Dokumen</small>
                  </div>
                  
                  <div class="evidence-overlay">
                    <i class="bi bi-eye"></i>
                  </div>
                </a>
              </div>
            </div>
          </div>

          <!-- Status Info -->
          <div class="detail-section">
            <h6 class="detail-section-title">
              <i class="bi bi-info-circle-fill me-2"></i>
              Informasi Status
            </h6>
            <div class="row">
              <div class="col-md-6">
                <div class="detail-item">
                  <label>Status</label>
                  <p>
                    <span class="badge" :class="getStatusBadgeClass(selectedReport.status)">
                      {{ getStatusLabel(selectedReport.status) }}
                    </span>
                  </p>
                </div>
              </div>
              <div class="col-md-6">
                <div class="detail-item">
                  <label>Waktu Pelaporan</label>
                  <p>{{ formatDateTime(selectedReport.created_at) }}</p>
                </div>
              </div>
              <div class="col-12" v-if="selectedReport.admin_notes">
                <div class="detail-item">
                  <label>Catatan Admin</label>
                  <div class="alert alert-info mb-0">
                    {{ selectedReport.admin_notes }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
            <i class="bi bi-x-circle me-2"></i>
            Tutup
          </button>
          <button 
            type="button" 
            class="btn btn-primary" 
            @click="showUpdateStatusModalFromDetail"
            v-if="canManage"
          >
            <i class="bi bi-pencil-square me-2"></i>
            Update Status
          </button>
          <button 
            type="button" 
            class="btn btn-danger" 
            @click="confirmDeleteFromDetail"
            v-if="canManage"
          >
            <i class="bi bi-trash me-2"></i>
            Hapus Laporan
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Update Status Modal -->
  <div class="modal fade" id="updateStatusModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="bi bi-pencil-square me-2"></i>
            Update Status Laporan
          </h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <form @submit.prevent="handleUpdateStatus">
          <div class="modal-body">
            <div class="mb-3">
              <label class="form-label">Status <span class="text-danger">*</span></label>
              <select class="form-select" v-model="statusForm.status" required>
                <option value="">Pilih Status</option>
                <option value="pending">Menunggu Tinjauan</option>
                <option value="in_review">Sedang Ditinjau</option>
                <option value="resolved">Selesai</option>
                <option value="rejected">Ditolak</option>
              </select>
            </div>
            <div class="mb-3">
              <label class="form-label">Catatan Admin</label>
              <textarea 
                class="form-control" 
                v-model="statusForm.admin_notes"
                rows="4"
                placeholder="Tambahkan catatan untuk pelapor..."
              ></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
              <i class="bi bi-x-circle me-2"></i>
              Batal
            </button>
            <button type="submit" class="btn btn-primary" :disabled="updating">
              <span v-if="updating">
                <span class="spinner-border spinner-border-sm me-2"></span>
                Menyimpan...
              </span>
              <span v-else>
                <i class="bi bi-check-circle me-2"></i>
                Simpan
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { Modal } from 'bootstrap';
import { getAllReports, getReportStatistics, updateReportStatus, deleteReport } from '@/api/reports';
import Swal from 'sweetalert2';

// State
const reports = ref([]);
const loading = ref(false);
const updating = ref(false);
const searchQuery = ref('');
const selectedReport = ref(null);

// Stats
const stats = ref({
  total: 0,
  pending: 0,
  in_review: 0,
  resolved: 0,
  rejected: 0
});

// Filters
const filters = ref({
  status: '',
});

// Pagination
const pagination = ref({
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
});

// Status Form
const statusForm = ref({
  status: '',
  admin_notes: ''
});

// Modals
let detailModal = null;
let updateStatusModal = null;

// Permission check
const canManage = computed(() => {
  const user = JSON.parse(localStorage.getItem('admin_user') || sessionStorage.getItem('admin_user') || '{}');
  return ['superadmin', 'panwas'].includes(user.role);
});

// Computed
const displayedPages = computed(() => {
  const pages = [];
  const currentPage = pagination.value.page;
  const totalPages = pagination.value.totalPages;
  
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    if (currentPage <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i);
      pages.push('...');
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 3) {
      pages.push(1);
      pages.push('...');
      for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      pages.push('...');
      for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
      pages.push('...');
      pages.push(totalPages);
    }
  }
  
  return pages;
});

// Methods
const loadReports = async () => {
  try {
    loading.value = true;
    
    const params = {
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: searchQuery.value,
      status: filters.value.status,
    };
    
    const response = await getAllReports(params);
    
    if (response.data.success) {
      reports.value = response.data.data.reports || [];
      pagination.value.total = response.data.data.pagination?.total || 0;
      pagination.value.totalPages = response.data.data.pagination?.totalPages || 1;
    }
  } catch (error) {
    console.error('Error loading reports:', error);
    Swal.fire({
      icon: 'error',
      title: 'Gagal!',
      text: 'Gagal memuat data laporan',
      confirmButtonColor: '#06b6d4'
    });
  } finally {
    loading.value = false;
  }
};

const loadStatistics = async () => {
  try {
    const response = await getReportStatistics();
    
    if (response.data.success) {
      stats.value = response.data.data;
    }
  } catch (error) {
    console.error('Error loading statistics:', error);
  }
};

const showDetailModal = (report) => {
  selectedReport.value = report;
  if (!detailModal) {
    detailModal = new Modal(document.getElementById('detailModal'));
  }
  detailModal.show();
};

const showUpdateStatusModal = (report) => {
  selectedReport.value = report;
  statusForm.value = {
    status: report.status,
    admin_notes: report.admin_notes || ''
  };
  if (!updateStatusModal) {
    updateStatusModal = new Modal(document.getElementById('updateStatusModal'));
  }
  updateStatusModal.show();
};

const showUpdateStatusModalFromDetail = () => {
  // Close detail modal first
  if (detailModal) {
    detailModal.hide();
  }
  // Open update status modal with current report data
  statusForm.value = {
    status: selectedReport.value.status,
    admin_notes: selectedReport.value.admin_notes || ''
  };
  if (!updateStatusModal) {
    updateStatusModal = new Modal(document.getElementById('updateStatusModal'));
  }
  updateStatusModal.show();
};

const confirmDeleteFromDetail = async () => {
  // Close detail modal first
  if (detailModal) {
    detailModal.hide();
  }
  // Call delete with current selected report
  await confirmDelete(selectedReport.value);
};

const handleUpdateStatus = async () => {
  try {
    updating.value = true;
    
    const response = await updateReportStatus(selectedReport.value.id, statusForm.value);
    
    if (response.data.success) {
      await Swal.fire({
        icon: 'success',
        title: 'Berhasil!',
        text: 'Status laporan berhasil diupdate',
        confirmButtonColor: '#06b6d4',
        timer: 2000,
        timerProgressBar: true
      });
      updateStatusModal.hide();
      await loadReports();
      await loadStatistics();
    }
  } catch (error) {
    console.error('Error updating status:', error);
    Swal.fire({
      icon: 'error',
      title: 'Gagal!',
      text: error.response?.data?.message || 'Gagal mengupdate status',
      confirmButtonColor: '#06b6d4'
    });
  } finally {
    updating.value = false;
  }
};

const confirmDelete = async (report) => {
  const result = await Swal.fire({
    title: 'Hapus Laporan?',
    html: `Apakah Anda yakin ingin menghapus laporan dari <strong>${report.mahasiswa_name}</strong>?<br><small class="text-muted">Tindakan ini tidak dapat dibatalkan</small>`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'Ya, Hapus!',
    cancelButtonText: 'Batal',
    reverseButtons: true
  });
  
  if (!result.isConfirmed) return;
  
  try {
    const response = await deleteReport(report.id);
    
    if (response.data.success) {
      await Swal.fire({
        icon: 'success',
        title: 'Terhapus!',
        text: 'Laporan berhasil dihapus',
        confirmButtonColor: '#06b6d4',
        timer: 2000,
        timerProgressBar: true
      });
      await loadReports();
      await loadStatistics();
    }
  } catch (error) {
    console.error('Error deleting report:', error);
    Swal.fire({
      icon: 'error',
      title: 'Gagal!',
      text: error.response?.data?.message || 'Gagal menghapus laporan',
      confirmButtonColor: '#06b6d4'
    });
  }
};

const changePage = (page) => {
  if (page < 1 || page > pagination.value.totalPages) return;
  pagination.value.page = page;
  loadReports();
};

let searchTimeout;
const debouncedSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    pagination.value.page = 1;
    loadReports();
  }, 500);
};

// Utility functions
const formatDateTime = (datetime) => {
  if (!datetime) return '-';
  const date = new Date(datetime);
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// File type detection helpers
const getFileExtension = (url) => {
  if (!url) return '';
  const path = url.split('?')[0]; // Remove query params
  const ext = path.split('.').pop().toLowerCase();
  return ext;
};

const isImageFile = (url) => {
  const ext = getFileExtension(url);
  return ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext);
};

const isVideoFile = (url) => {
  const ext = getFileExtension(url);
  return ['mp4', 'webm', 'ogg', 'ogv', 'mov', 'avi'].includes(ext);
};

const isAudioFile = (url) => {
  const ext = getFileExtension(url);
  return ['mp3', 'wav', 'oga', 'weba', 'aac', 'm4a'].includes(ext);
};

const isPDFFile = (url) => {
  const ext = getFileExtension(url);
  return ext === 'pdf';
};

const isWordFile = (url) => {
  const ext = getFileExtension(url);
  return ['doc', 'docx'].includes(ext);
};

const isExcelFile = (url) => {
  const ext = getFileExtension(url);
  return ['xls', 'xlsx'].includes(ext);
};

const truncateText = (text, length) => {
  if (!text) return '-';
  return text.length > length ? text.substring(0, length) + '...' : text;
};

const getStatusLabel = (status) => {
  const labels = {
    pending: 'Menunggu Tinjauan',
    in_review: 'Sedang Ditinjau',
    resolved: 'Selesai',
    rejected: 'Ditolak'
  };
  return labels[status] || status;
};

const getStatusBadgeClass = (status) => {
  const classes = {
    pending: 'bg-warning',
    in_review: 'bg-info',
    resolved: 'bg-success',
    rejected: 'bg-danger'
  };
  return classes[status] || 'bg-secondary';
};

// Lifecycle
onMounted(async () => {
  await Promise.all([
    loadReports(),
    loadStatistics()
  ]);
});
</script>

<style scoped>
.admin-page {
  animation: fadeIn 0.5s ease-out;
  max-width: 1400px;
  margin: 0 auto;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.page-header {
  position: relative;
  padding: 1.5rem 0;
}

.page-header h2 {
  color: #1e293b;
  font-weight: 700;
  font-size: 2rem;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  font-size: 1rem;
  color: #64748b;
}

/* Stats Cards */
.stats-card {
  border-radius: 16px;
  padding: 1.5rem;
  color: white;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stats-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.bg-gradient-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.bg-gradient-success {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.bg-gradient-info {
  background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
}

.bg-gradient-warning {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.bg-gradient-danger {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

.bg-gradient-dark {
  background: linear-gradient(135deg, #475569 0%, #334155 100%);
}

.stats-icon {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  font-size: 1.75rem;
  flex-shrink: 0;
}

.stats-content h3 {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
  line-height: 1;
}

.stats-content p {
  margin: 0.5rem 0 0;
  font-size: 0.875rem;
  opacity: 0.9;
}

/* Card */
.card {
  border-radius: 16px;
  overflow: hidden;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.card-header {
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.card-footer {
  border-top: 1px solid rgba(0, 0, 0, 0.05);
  padding: 1rem 1.25rem;
}

/* Form Controls */
.form-control,
.form-select {
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  padding: 0.625rem 1rem;
  transition: all 0.2s ease;
}

.form-control:focus,
.form-select:focus {
  border-color: #06b6d4;
  box-shadow: 0 0 0 3px rgba(6, 182, 212, 0.1);
}

.input-group-text {
  border-radius: 10px 0 0 10px;
}

.input-group .form-control {
  border-radius: 0 10px 10px 0;
}

/* Buttons */
.btn {
  border-radius: 10px;
  padding: 0.625rem 1.25rem;
  font-weight: 600;
  transition: all 0.3s ease;
  border: none;
}

.btn-primary {
  background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(6, 182, 212, 0.4);
}

.btn-success {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.btn-success:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(16, 185, 129, 0.4);
}

.btn-outline-primary,
.btn-outline-info,
.btn-outline-danger {
  border-width: 1.5px;
}

/* Table */
.table {
  font-size: 0.9rem;
}

.table thead th {
  font-weight: 600;
  color: #475569;
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.05em;
  border-bottom: 2px solid #e2e8f0;
  padding: 1rem 0.75rem;
}

.table tbody td {
  padding: 1rem 0.75rem;
  vertical-align: middle;
  border-bottom: 1px solid #f1f5f9;
}

.table tbody tr {
  transition: all 0.2s ease;
}

.table tbody tr:hover {
  background-color: #f8fafc;
  transform: scale(1.01);
}

/* Mobile Cards */
.mobile-cards {
  padding: 1rem;
}

.mobile-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1rem;
  transition: all 0.3s ease;
  cursor: pointer;
}

.mobile-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.mobile-card-header {
  margin-bottom: 0.75rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #f1f5f9;
}

.mobile-card-body {
  margin-bottom: 0.75rem;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
}

.info-row i {
  width: 20px;
  font-size: 1rem;
}

.mobile-card-footer {
  display: flex;
  gap: 0.5rem;
  padding-top: 0.75rem;
  border-top: 1px solid #f1f5f9;
  flex-wrap: wrap;
}

.mobile-card-footer .btn {
  flex: 1;
  min-width: fit-content;
}

.mobile-card-footer .btn-sm {
  font-size: 0.8rem;
  padding: 0.4rem 0.75rem;
}

/* Badge */
.badge {
  padding: 0.5rem 0.875rem;
  font-weight: 600;
  font-size: 0.75rem;
  border-radius: 6px;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

/* Pagination */
.pagination {
  gap: 0.25rem;
}

.page-link {
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  color: #475569;
  padding: 0.5rem 0.75rem;
  transition: all 0.2s ease;
}

.page-link:hover {
  background-color: #f8fafc;
  border-color: #cbd5e1;
}

.page-item.active .page-link {
  background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
  border-color: #06b6d4;
}

.page-item.disabled .page-link {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Modal Styling */
.modal-content {
  border-radius: 16px;
  border: none;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  border-bottom: 1px solid #f1f5f9;
  padding: 1.25rem 1.5rem;
}

.modal-title {
  font-weight: 700;
  color: #1e293b;
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  border-top: 1px solid #f1f5f9;
  padding: 1rem 1.5rem;
}

/* Detail Section */
.detail-section {
  margin-bottom: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #f1f5f9;
}

.detail-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.detail-section-title {
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 1rem;
  font-size: 1rem;
}

.detail-item {
  margin-bottom: 1rem;
}

.detail-item:last-child {
  margin-bottom: 0;
}

.detail-item label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.25rem;
  display: block;
}

.detail-item p {
  margin: 0;
  color: #1e293b;
  font-size: 0.9rem;
}

.chronology-text {
  background: #f8fafc;
  padding: 1rem;
  border-radius: 8px;
  white-space: pre-wrap;
  font-size: 0.9rem;
  line-height: 1.6;
  color: #334155;
}

/* Evidence Grid */
.evidence-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
}

.evidence-item {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  aspect-ratio: 1;
  background: #f8fafc;
}

.evidence-link {
  display: block;
  width: 100%;
  height: 100%;
  text-decoration: none;
}

.evidence-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.evidence-item:hover .evidence-image {
  transform: scale(1.1);
}

.evidence-icon-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 1rem;
  transition: transform 0.3s ease;
}

.evidence-item:hover .evidence-icon-wrapper {
  transform: scale(1.05);
}

.evidence-icon-wrapper i {
  font-size: 3rem;
}

.file-type-label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
}

.evidence-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.evidence-item:hover .evidence-overlay {
  opacity: 1;
}

.evidence-overlay i {
  color: white;
  font-size: 2rem;
}

/* Responsive */
@media (max-width: 991.98px) {
  .admin-page {
    padding: 0 0.5rem;
  }

  .stats-card {
    padding: 1rem;
  }

  .stats-icon {
    width: 50px;
    height: 50px;
    font-size: 1.5rem;
  }

  .stats-content h3 {
    font-size: 1.5rem;
  }

  .stats-content p {
    font-size: 0.8rem;
  }
}

@media (max-width: 767.98px) {
  .page-header {
    padding: 1rem 0;
  }

  .page-header h2 {
    font-size: 1.5rem;
  }

  .page-header p {
    font-size: 0.875rem;
  }

  .card-header {
    padding: 1rem;
  }

  .form-control,
  .form-select,
  .btn {
    font-size: 0.875rem;
  }

  .evidence-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 0.75rem;
  }

  .modal-body {
    padding: 1rem;
  }
}

@media (max-width: 575.98px) {
  .stats-card {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
  }

  .stats-icon {
    margin: 0 auto;
  }

  .btn-group {
    display: flex;
    flex-direction: column;
    width: 100%;
  }

  .btn-group .btn {
    border-radius: 10px !important;
    margin-bottom: 0.25rem;
  }
  
  .mobile-card-footer .btn {
    font-size: 0.75rem;
    padding: 0.35rem 0.5rem;
  }
}

/* SweetAlert2 Custom Styling */
:deep(.swal2-popup) {
  border-radius: 16px;
  padding: 2rem;
}

:deep(.swal2-title) {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
}

:deep(.swal2-html-container) {
  font-size: 0.95rem;
  color: #475569;
}

:deep(.swal2-icon) {
  border-width: 3px;
}

:deep(.swal2-confirm) {
  border-radius: 10px;
  padding: 0.625rem 2rem;
  font-weight: 600;
}

:deep(.swal2-cancel) {
  border-radius: 10px;
  padding: 0.625rem 2rem;
  font-weight: 600;
}

:deep(.swal2-timer-progress-bar) {
  background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
}
</style>
