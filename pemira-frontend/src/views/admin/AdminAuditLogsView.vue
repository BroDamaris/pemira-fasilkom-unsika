<template>
  <div class="audit-logs-view">
    <!-- Page Header -->
    <div class="page-header mb-4">
      <div class="row align-items-center">
        <div class="col">
          <h2 class="page-title mb-1">
            <i class="bi bi-clipboard-data me-2"></i>
            Audit Logs & Monitoring
          </h2>
          <p class="text-muted mb-0">Monitor aktivitas admin dan mahasiswa</p>
        </div>
        <div class="col-auto">
          <button 
            v-if="isSuperAdmin" 
            @click="showCleanupModal" 
            class="btn btn-danger"
          >
            <i class="bi bi-trash3 me-2"></i>
            Cleanup Old Logs
          </button>
        </div>
      </div>
    </div>

    <!-- Statistics Cards -->
    <div class="row g-3 mb-4" v-if="statistics">
      <div class="col-md-3 col-sm-6">
        <div class="stat-card stat-card-primary">
          <div class="stat-icon">
            <i class="bi bi-journal-text"></i>
          </div>
          <div class="stat-content">
            <h3 class="stat-value">{{ statistics.total_logs || 0 }}</h3>
            <p class="stat-label">Total Logs</p>
          </div>
        </div>
      </div>
      
      <div class="col-md-3 col-sm-6">
        <div class="stat-card stat-card-success">
          <div class="stat-icon">
            <i class="bi bi-check-circle"></i>
          </div>
          <div class="stat-content">
            <h3 class="stat-value">{{ getStatusCount('success') }}</h3>
            <p class="stat-label">Success</p>
          </div>
        </div>
      </div>
      
      <div class="col-md-3 col-sm-6">
        <div class="stat-card stat-card-danger">
          <div class="stat-icon">
            <i class="bi bi-x-circle"></i>
          </div>
          <div class="stat-content">
            <h3 class="stat-value">{{ getStatusCount('failed') }}</h3>
            <p class="stat-label">Failed</p>
          </div>
        </div>
      </div>
      
      <div class="col-md-3 col-sm-6">
        <div class="stat-card stat-card-info">
          <div class="stat-icon">
            <i class="bi bi-activity"></i>
          </div>
          <div class="stat-content">
            <h3 class="stat-value">{{ recentLogs.length }}</h3>
            <p class="stat-label">Recent Activities</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="card shadow-sm mb-4">
      <div class="card-body">
        <div class="row g-3">
          <!-- Actor Type -->
          <div class="col-md-3 col-sm-6">
            <label class="form-label">Tipe Actor</label>
            <select v-model="filters.actor_type" class="form-select" @change="applyFilters">
              <option value="">Semua</option>
              <option value="admin">Admin</option>
              <option value="mahasiswa">Mahasiswa</option>
            </select>
          </div>

          <!-- Role -->
          <div class="col-md-3 col-sm-6">
            <label class="form-label">Role</label>
            <select v-model="filters.actor_role" class="form-select" @change="applyFilters">
              <option value="">Semua</option>
              <!-- <option value="superadmin">Superadmin</option> -->
              <option value="kpum">KPUM</option>
              <option value="panwas">Panwas</option>
            </select>
          </div>

          <!-- Action -->
          <div class="col-md-3 col-sm-6">
            <label class="form-label">Action</label>
            <select v-model="filters.action" class="form-select" @change="applyFilters">
              <option value="">Semua</option>
              
              <!-- Authentication Actions -->
              <optgroup label="Autentikasi">
                <option value="login">Login</option>
                <option value="login_failed">Login Gagal</option>
                <option value="logout">Logout</option>
              </optgroup>
              
              <!-- Registration Actions -->
              <optgroup label="Registrasi Mahasiswa">
                <option value="request_otp_registration">Request OTP Registrasi</option>
                <option value="request_otp_registration_failed">Request OTP Gagal</option>
                <option value="verify_otp_registration">Verifikasi OTP</option>
                <option value="complete_registration">Selesai Registrasi</option>
                <option value="complete_registration_failed">Registrasi Gagal</option>
              </optgroup>
              
              <!-- Reset Password Actions -->
              <optgroup label="Reset Password">
                <option value="admin_reset_password">Admin Reset Password</option>
                <option value="check_reset_status">Cek Status Reset</option>
                <option value="set_new_password">Set Password Baru</option>
              </optgroup>
              
              <!-- Voting Actions -->
              <optgroup label="Voting">
                <option value="vote">Voting</option>
                <option value="vote_failed">Voting Gagal</option>
              </optgroup>
              
              <!-- Report Actions -->
              <optgroup label="Laporan">
                <option value="create_report">Buat Laporan</option>
                <option value="create_report_failed">Buat Laporan Gagal</option>
                <option value="update_report_status">Update Status Laporan</option>
                <option value="delete_report">Hapus Laporan</option>
              </optgroup>
              
              <!-- Candidate BEM Actions -->
              <optgroup label="Kelola Kandidat BEM">
                <option value="create_candidate_bem">Tambah Kandidat BEM</option>
                <option value="update_candidate_bem">Update Kandidat BEM</option>
                <option value="delete_candidate_bem">Hapus Kandidat BEM</option>
              </optgroup>
              
              <!-- Candidate BLM Actions -->
              <optgroup label="Kelola Kandidat BLM">
                <option value="create_candidate_blm">Tambah Kandidat BLM</option>
                <option value="update_candidate_blm">Update Kandidat BLM</option>
                <option value="delete_candidate_blm">Hapus Kandidat BLM</option>
              </optgroup>
              
              <!-- Mahasiswa Actions -->
              <optgroup label="Kelola Mahasiswa">
                <option value="create_mahasiswa">Tambah Mahasiswa</option>
                <option value="bulk_create_mahasiswa">Import Mahasiswa Excel</option>
                <option value="update_mahasiswa">Update Mahasiswa</option>
                <option value="delete_mahasiswa">Hapus Mahasiswa</option>
              </optgroup>
              
              <!-- Schedule Actions -->
              <optgroup label="Kelola Jadwal">
                <option value="create_schedule">Tambah Jadwal</option>
                <option value="update_schedule">Update Jadwal</option>
                <option value="delete_schedule">Hapus Jadwal</option>
              </optgroup>
            </select>
          </div>

          <!-- Status -->
          <div class="col-md-3 col-sm-6">
            <label class="form-label">Status</label>
            <select v-model="filters.status" class="form-select" @change="applyFilters">
              <option value="">Semua</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          <!-- Date From -->
          <div class="col-md-3 col-sm-6">
            <label class="form-label">Dari Tanggal</label>
            <input 
              v-model="filters.date_from" 
              type="date" 
              class="form-control"
              @change="applyFilters"
            >
          </div>

          <!-- Date To -->
          <div class="col-md-3 col-sm-6">
            <label class="form-label">Sampai Tanggal</label>
            <input 
              v-model="filters.date_to" 
              type="date" 
              class="form-control"
              @change="applyFilters"
            >
          </div>

          <!-- Search -->
          <div class="col-md-4 col-sm-6">
            <label class="form-label">Search</label>
            <input 
              v-model="filters.search" 
              type="text" 
              class="form-control" 
              placeholder="Cari nama, NPM, atau deskripsi..."
              @input="debounceSearch"
            >
          </div>

          <!-- Actions -->
          <div class="col-md-2 col-sm-6 d-flex align-items-end">
            <button @click="resetFilters" class="btn btn-secondary w-100">
              <i class="bi bi-arrow-clockwise me-2"></i>
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Audit Logs Table -->
    <div class="card shadow-sm">
      <div class="card-header bg-white">
        <h5 class="mb-0">
          <i class="bi bi-list-ul me-2"></i>
          Audit Logs
          <span v-if="pagination.total" class="badge bg-primary ms-2">
            {{ pagination.total }} total
          </span>
        </h5>
      </div>
      <div class="card-body p-0">
        <!-- Loading State -->
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="text-muted mt-2">Memuat data...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="logs.length === 0" class="text-center py-5">
          <i class="bi bi-inbox text-muted" style="font-size: 3rem;"></i>
          <p class="text-muted mt-3">Tidak ada audit log ditemukan</p>
        </div>

        <!-- Table -->
        <div v-else class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th style="width: 180px;">Waktu</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Deskripsi</th>
                <th style="width: 100px;">Status</th>
                <th style="width: 120px;">IP Address</th>
                <th style="width: 80px;">Detail</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in logs" :key="log.id">
                <!-- Time -->
                <td>
                  <small class="text-muted">
                    {{ formatDateTime(log.created_at) }}
                  </small>
                </td>

                <!-- Actor -->
                <td>
                  <div class="d-flex align-items-center">
                    <div 
                      class="actor-avatar me-2" 
                      :class="log.actor_type === 'admin' ? 'bg-primary' : 'bg-success'"
                    >
                      <i :class="log.actor_type === 'admin' ? 'bi bi-shield-check' : 'bi bi-person'"></i>
                    </div>
                    <div>
                      <div class="fw-semibold">{{ log.actor_name }}</div>
                      <small class="text-muted">
                        {{ log.actor_npm }}
                        <span v-if="log.actor_role" class="badge badge-sm bg-secondary ms-1">
                          {{ getRoleLabel(log.actor_role) }}
                        </span>
                      </small>
                    </div>
                  </div>
                </td>

                <!-- Action -->
                <td>
                  <span class="badge badge-action">
                    {{ getActionLabel(log.action) }}
                  </span>
                </td>

                <!-- Description -->
                <td>
                  <div class="text-truncate" style="max-width: 300px;" :title="log.description">
                    {{ log.description }}
                  </div>
                </td>

                <!-- Status -->
                <td>
                  <span 
                    class="badge" 
                    :class="log.status === 'success' ? 'bg-success' : 'bg-danger'"
                  >
                    <i :class="log.status === 'success' ? 'bi bi-check-circle' : 'bi bi-x-circle'"></i>
                    {{ log.status === 'success' ? 'Success' : 'Failed' }}
                  </span>
                </td>

                <!-- IP Address -->
                <td>
                  <small class="text-muted font-monospace">
                    {{ log.ip_address || '-' }}
                  </small>
                </td>

                <!-- Actions -->
                <td>
                  <button 
                    @click="showLogDetail(log)" 
                    class="btn btn-sm btn-outline-primary"
                    title="Lihat Detail"
                  >
                    <i class="bi bi-eye"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="pagination.total_pages > 1" class="card-footer bg-white">
        <div class="d-flex justify-content-between align-items-center">
          <div class="text-muted">
            Showing {{ ((pagination.page - 1) * pagination.limit) + 1 }} 
            to {{ Math.min(pagination.page * pagination.limit, pagination.total) }} 
            of {{ pagination.total }} entries
          </div>
          <nav>
            <ul class="pagination pagination-sm mb-0">
              <li class="page-item" :class="{ disabled: pagination.page === 1 }">
                <button 
                  class="page-link" 
                  @click="changePage(pagination.page - 1)"
                  :disabled="pagination.page === 1"
                >
                  Previous
                </button>
              </li>
              <li 
                v-for="page in visiblePages" 
                :key="page"
                class="page-item" 
                :class="{ active: page === pagination.page }"
              >
                <button class="page-link" @click="changePage(page)">
                  {{ page }}
                </button>
              </li>
              <li 
                class="page-item" 
                :class="{ disabled: pagination.page === pagination.total_pages }"
              >
                <button 
                  class="page-link" 
                  @click="changePage(pagination.page + 1)"
                  :disabled="pagination.page === pagination.total_pages"
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>

    <!-- Detail Modal -->
    <div 
      class="modal fade" 
      id="detailModal" 
      tabindex="-1" 
      ref="detailModal"
    >
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content" v-if="selectedLog">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-info-circle me-2"></i>
              Detail Audit Log
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label fw-semibold">Actor Name</label>
                <p class="form-control-plaintext">{{ selectedLog.actor_name }}</p>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">NPM</label>
                <p class="form-control-plaintext">{{ selectedLog.actor_npm }}</p>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Actor Type</label>
                <p class="form-control-plaintext">
                  <span class="badge" :class="selectedLog.actor_type === 'admin' ? 'bg-primary' : 'bg-success'">
                    {{ getActorTypeLabel(selectedLog.actor_type) }}
                  </span>
                </p>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Role</label>
                <p class="form-control-plaintext">
                  {{ getRoleLabel(selectedLog.actor_role) || '-' }}
                </p>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Action</label>
                <p class="form-control-plaintext">
                  <span class="badge badge-action">{{ getActionLabel(selectedLog.action) }}</span>
                </p>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Status</label>
                <p class="form-control-plaintext">
                  <span 
                    class="badge" 
                    :class="selectedLog.status === 'success' ? 'bg-success' : 'bg-danger'"
                  >
                    {{ selectedLog.status === 'success' ? 'Success' : 'Failed' }}
                  </span>
                </p>
              </div>
              <div class="col-12">
                <label class="form-label fw-semibold">Description</label>
                <p class="form-control-plaintext">{{ selectedLog.description }}</p>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Resource Type</label>
                <p class="form-control-plaintext">{{ selectedLog.resource_type || '-' }}</p>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Resource ID</label>
                <p class="form-control-plaintext font-monospace">{{ selectedLog.resource_id || '-' }}</p>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">IP Address</label>
                <p class="form-control-plaintext font-monospace">{{ selectedLog.ip_address || '-' }}</p>
              </div>
              <div class="col-md-6">
                <label class="form-label fw-semibold">Created At</label>
                <p class="form-control-plaintext">{{ formatDateTime(selectedLog.created_at) }}</p>
              </div>
              <div class="col-12" v-if="selectedLog.user_agent">
                <label class="form-label fw-semibold">User Agent</label>
                <p class="form-control-plaintext small">{{ selectedLog.user_agent }}</p>
              </div>
              <div class="col-12" v-if="selectedLog.metadata">
                <label class="form-label fw-semibold">Metadata</label>
                <pre class="bg-light p-3 rounded"><code>{{ JSON.stringify(selectedLog.metadata, null, 2) }}</code></pre>
              </div>
              <div class="col-12" v-if="selectedLog.error_message">
                <label class="form-label fw-semibold text-danger">Error Message</label>
                <div class="alert alert-danger mb-0">{{ selectedLog.error_message }}</div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Modal } from 'bootstrap'
import Swal from 'sweetalert2'
import {
  getAllAuditLogs,
  getAuditStatistics,
  cleanupOldLogs,
  getActionLabel,
  getActorTypeLabel,
  getRoleLabel
} from '@/api/auditLogs'
import { getStoredUser } from '@/api/authService'

const router = useRouter()

// State
const logs = ref([])
const statistics = ref(null)
const recentLogs = ref([])
const loading = ref(false)
const selectedLog = ref(null)
const detailModal = ref(null)
const detailModalInstance = ref(null)

// User
const user = ref(null)
const isSuperAdmin = computed(() => user.value?.role === 'superadmin')

// Filters
const filters = ref({
  actor_type: '',
  actor_role: '',
  action: '',
  status: '',
  date_from: '',
  date_to: '',
  search: '',
  page: 1,
  limit: 20
})

// Pagination
const pagination = ref({
  page: 1,
  limit: 20,
  total: 0,
  total_pages: 1
})

// Computed
const visiblePages = computed(() => {
  const pages = []
  const current = pagination.value.page
  const total = pagination.value.total_pages
  
  // Show max 5 pages
  let start = Math.max(1, current - 2)
  let end = Math.min(total, current + 2)
  
  // Adjust if at start or end
  if (current <= 3) {
    end = Math.min(5, total)
  }
  if (current >= total - 2) {
    start = Math.max(1, total - 4)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// Methods
const fetchLogs = async () => {
  loading.value = true
  try {
    const params = { ...filters.value }
    
    // Remove empty filters
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null) {
        delete params[key]
      }
    })
    
    const response = await getAllAuditLogs(params)
    
    if (response.success) {
      logs.value = response.data.logs
      pagination.value = response.data.pagination
    }
  } catch (error) {
    console.error('Fetch logs error:', error)
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: error.response?.data?.message || 'Gagal memuat audit logs'
    })
  } finally {
    loading.value = false
  }
}

const fetchStatistics = async () => {
  try {
    const params = {}
    if (filters.value.date_from) params.date_from = filters.value.date_from
    if (filters.value.date_to) params.date_to = filters.value.date_to
    
    const response = await getAuditStatistics(params)
    
    if (response.success) {
      statistics.value = response.data
      recentLogs.value = response.data.recent_failures || []
    }
  } catch (error) {
    console.error('Fetch statistics error:', error)
  }
}

const applyFilters = () => {
  filters.value.page = 1
  pagination.value.page = 1
  fetchLogs()
}

const resetFilters = () => {
  filters.value = {
    actor_type: '',
    actor_role: '',
    action: '',
    status: '',
    date_from: '',
    date_to: '',
    search: '',
    page: 1,
    limit: 20
  }
  fetchLogs()
  fetchStatistics()
}

let searchTimeout = null
const debounceSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    applyFilters()
  }, 500)
}

const changePage = (page) => {
  if (page < 1 || page > pagination.value.total_pages) return
  filters.value.page = page
  pagination.value.page = page
  fetchLogs()
}

const showLogDetail = (log) => {
  selectedLog.value = log
  if (!detailModalInstance.value) {
    detailModalInstance.value = new Modal(detailModal.value)
  }
  detailModalInstance.value.show()
}

const showCleanupModal = () => {
  Swal.fire({
    title: 'Cleanup Old Logs',
    html: `
      <p>Hapus audit logs yang lebih lama dari berapa hari?</p>
      <input type="number" id="daysOld" class="swal2-input" placeholder="90" value="90" min="1">
      <p class="text-muted small mt-2">Recommended: 90 hari</p>
    `,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Ya, Hapus',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#dc3545',
    preConfirm: () => {
      const daysOld = document.getElementById('daysOld').value
      if (!daysOld || daysOld < 1) {
        Swal.showValidationMessage('Masukkan jumlah hari yang valid')
        return false
      }
      return parseInt(daysOld)
    }
  }).then(async (result) => {
    if (result.isConfirmed) {
      await handleCleanup(result.value)
    }
  })
}

const handleCleanup = async (daysOld) => {
  try {
    const response = await cleanupOldLogs(daysOld)
    
    if (response.success) {
      Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: response.message
      })
      
      // Refresh data
      fetchLogs()
      fetchStatistics()
    }
  } catch (error) {
    console.error('Cleanup error:', error)
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: error.response?.data?.message || 'Gagal cleanup logs'
    })
  }
}

const getStatusCount = (status) => {
  if (!statistics.value || !statistics.value.by_status) return 0
  const stat = statistics.value.by_status.find(s => s.status === status)
  return stat ? stat.count : 0
}

const formatDateTime = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

// Lifecycle
onMounted(async () => {
  user.value = getStoredUser()
  
  // Check access
  if (!user.value || !['superadmin', 'panwas'].includes(user.value.role)) {
    await Swal.fire({
      icon: 'error',
      title: 'Akses Ditolak',
      text: 'Anda tidak memiliki akses ke halaman ini'
    })
    router.push('/admin/dashboard')
    return
  }
  
  fetchLogs()
  fetchStatistics()
})
</script>

<style scoped>
/* Page Header */
.page-header {
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 1.75rem;
  font-weight: 600;
  color: #2c3e50;
}

/* Statistics Cards */
.stat-card {
  padding: 1.5rem;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
}

.stat-card-primary .stat-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-card-success .stat-icon {
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
}

.stat-card-danger .stat-icon {
  background: linear-gradient(135deg, #f56565 0%, #e53e3e 100%);
}

.stat-card-info .stat-icon {
  background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
  color: #2c3e50;
}

.stat-label {
  margin: 0;
  color: #718096;
  font-size: 0.875rem;
}

/* Actor Avatar */
.actor-avatar {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1rem;
}

/* Badge */
.badge-action {
  background: #e0e7ff;
  color: #4338ca;
  padding: 0.25rem 0.75rem;
  border-radius: 6px;
  font-weight: 500;
}

.badge-sm {
  font-size: 0.7rem;
  padding: 0.15rem 0.4rem;
}

/* Table */
.table {
  font-size: 0.9rem;
}

.table th {
  font-weight: 600;
  color: #4a5568;
  border-bottom: 2px solid #e2e8f0;
  padding: 0.75rem;
}

.table td {
  vertical-align: middle;
  padding: 0.75rem;
}

.table-hover tbody tr:hover {
  background-color: #f7fafc;
}

/* Pagination */
.pagination {
  margin: 0;
}

.page-link {
  color: #667eea;
  border-color: #e2e8f0;
}

.page-link:hover {
  color: #764ba2;
  background-color: #f7fafc;
  border-color: #e2e8f0;
}

.page-item.active .page-link {
  background-color: #667eea;
  border-color: #667eea;
}

/* Font */
.font-monospace {
  font-family: 'Courier New', Courier, monospace;
}

/* Modal */
.form-control-plaintext {
  padding: 0.375rem 0;
  margin-bottom: 0;
}

pre code {
  font-size: 0.85rem;
}

/* Responsive */
@media (max-width: 768px) {
  .stat-card {
    padding: 1rem;
  }
  
  .stat-icon {
    width: 50px;
    height: 50px;
    font-size: 1.25rem;
  }
  
  .stat-value {
    font-size: 1.5rem;
  }
}
</style>
