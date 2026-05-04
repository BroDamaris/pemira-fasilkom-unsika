<template>
  <div class="admin-page">
    <div class="page-header mb-4">
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <h2 class="mb-2">
            <i class="bi bi-calendar-event me-2"></i>
            Jadwal PEMIRA
          </h2>
          <p class="text-muted mb-0">Manajemen jadwal dan timeline kegiatan PEMIRA</p>
        </div>
        <button class="btn btn-primary btn-hover" @click="openCreateModal">
          <i class="bi bi-plus-circle me-2"></i>
          Tambah Jadwal
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="card border-0 shadow-sm">
      <div class="card-body text-center py-5">
        <div class="spinner-border text-primary mb-3" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="text-muted mb-0">Memuat data jadwal...</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="alert alert-danger">
      <i class="bi bi-exclamation-triangle me-2"></i>
      {{ error }}
    </div>

    <!-- Schedules Table -->
    <div v-else class="card border-0 shadow-sm">
      <div class="card-body">
        <!-- Empty State -->
        <div v-if="schedules.length === 0" class="text-center py-5">
          <div class="empty-icon-wrapper mb-4">
            <i class="bi bi-calendar-x display-1 text-muted"></i>
          </div>
          <h5 class="mb-3">Belum Ada Jadwal</h5>
          <p class="text-muted mb-4">Mulai dengan menambahkan jadwal PEMIRA pertama Anda.</p>
          <button class="btn btn-primary btn-hover" @click="openCreateModal">
            <i class="bi bi-plus-circle me-2"></i>
            Tambah Jadwal
          </button>
        </div>

        <!-- DataTable Controls -->
        <div v-else>
          <div class="datatable-controls mb-3">
            <div class="row g-3 align-items-center">
              <div class="col-md-3 col-sm-6">
                <label class="form-label small mb-1">Tampilkan</label>
                <select v-model="perPage" class="form-select form-select-sm" @change="currentPage = 1">
                  <option :value="10">10</option>
                  <option :value="25">25</option>
                  <option :value="50">50</option>
                  <option :value="100">100</option>
                </select>
              </div>
              <div class="col-md-9 col-sm-6">
                <label class="form-label small mb-1">Cari</label>
                <input 
                  v-model="searchQuery" 
                  type="text" 
                  class="form-control form-control-sm" 
                  placeholder="Cari berdasarkan judul, tipe, atau catatan..."
                  @input="currentPage = 1"
                >
              </div>
            </div>
          </div>

          <!-- Desktop Table View -->
          <div class="table-responsive d-none d-lg-block">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th 
                    class="sortable" 
                    @click="sortBy('title')"
                    :class="{ 'sorted-asc': sortColumn === 'title' && sortDirection === 'asc', 'sorted-desc': sortColumn === 'title' && sortDirection === 'desc' }"
                  >
                    Judul
                    <i class="bi bi-chevron-expand ms-1 sort-icon"></i>
                  </th>
                  <th 
                    class="sortable" 
                    @click="sortBy('type')"
                    :class="{ 'sorted-asc': sortColumn === 'type' && sortDirection === 'asc', 'sorted-desc': sortColumn === 'type' && sortDirection === 'desc' }"
                  >
                    Tipe
                    <i class="bi bi-chevron-expand ms-1 sort-icon"></i>
                  </th>
                  <th 
                    class="sortable" 
                    @click="sortBy('startTime')"
                    :class="{ 'sorted-asc': sortColumn === 'startTime' && sortDirection === 'asc', 'sorted-desc': sortColumn === 'startTime' && sortDirection === 'desc' }"
                  >
                    Waktu Mulai
                    <i class="bi bi-chevron-expand ms-1 sort-icon"></i>
                  </th>
                  <th 
                    class="sortable" 
                    @click="sortBy('endTime')"
                    :class="{ 'sorted-asc': sortColumn === 'endTime' && sortDirection === 'asc', 'sorted-desc': sortColumn === 'endTime' && sortDirection === 'desc' }"
                  >
                    Waktu Selesai
                    <i class="bi bi-chevron-expand ms-1 sort-icon"></i>
                  </th>
                  <th 
                    class="sortable" 
                    @click="sortBy('status')"
                    :class="{ 'sorted-asc': sortColumn === 'status' && sortDirection === 'asc', 'sorted-desc': sortColumn === 'status' && sortDirection === 'desc' }"
                  >
                    Status
                    <i class="bi bi-chevron-expand ms-1 sort-icon"></i>
                  </th>
                  <th>Catatan</th>
                  <th class="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="schedule in paginatedSchedules" :key="schedule.id">
                  <td>
                    <strong>{{ schedule.title }}</strong>
                  </td>
                  <td>
                    <span class="badge bg-info">{{ schedule.type }}</span>
                  </td>
                  <td>{{ formatDateTime(schedule.startTime) }}</td>
                  <td>{{ formatDateTime(schedule.endTime) }}</td>
                  <td>
                    <span 
                      class="badge" 
                      :class="getStatusBadgeClass(schedule.status)"
                    >
                      {{ getStatusText(schedule.status) }}
                    </span>
                  </td>
                  <td>
                    <span v-if="schedule.notes" class="text-muted">
                      {{ truncateText(schedule.notes, 50) }}
                    </span>
                    <span v-else class="text-muted fst-italic">-</span>
                  </td>
                  <td class="text-center">
                    <div class="btn-group" role="group">
                      <button 
                        class="btn btn-sm btn-outline-primary"
                        @click="viewSchedule(schedule)"
                        title="Lihat Detail"
                      >
                        <i class="bi bi-eye"></i>
                      </button>
                      <button 
                        class="btn btn-sm btn-outline-warning"
                        @click="openEditModal(schedule)"
                        title="Edit"
                      >
                        <i class="bi bi-pencil"></i>
                      </button>
                      <button 
                        class="btn btn-sm btn-outline-danger"
                        @click="confirmDelete(schedule)"
                        title="Hapus"
                      >
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Mobile Card View -->
          <div class="mobile-cards d-lg-none">
            <div v-for="schedule in paginatedSchedules" :key="schedule.id" class="schedule-card mb-3">
              <div class="card-header-mobile">
                <h6 class="mb-1">{{ schedule.title }}</h6>
                <div class="d-flex gap-2 mt-2">
                  <span class="badge bg-info">{{ schedule.type }}</span>
                  <span 
                    class="badge" 
                    :class="getStatusBadgeClass(schedule.status)"
                  >
                    {{ getStatusText(schedule.status) }}
                  </span>
                </div>
              </div>
              <div class="card-body-mobile">
                <div class="info-row">
                  <i class="bi bi-calendar-check text-success"></i>
                  <div>
                    <small class="text-muted">Mulai</small>
                    <div>{{ formatDateTime(schedule.startTime) }}</div>
                  </div>
                </div>
                <div class="info-row">
                  <i class="bi bi-calendar-x text-danger"></i>
                  <div>
                    <small class="text-muted">Selesai</small>
                    <div>{{ formatDateTime(schedule.endTime) }}</div>
                  </div>
                </div>
                <div class="info-row" v-if="schedule.notes">
                  <i class="bi bi-journal-text text-info"></i>
                  <div>
                    <small class="text-muted">Catatan</small>
                    <div>{{ truncateText(schedule.notes, 50) }}</div>
                  </div>
                </div>
              </div>
              <div class="card-actions-mobile">
                <button 
                  class="btn btn-sm btn-outline-primary"
                  @click="viewSchedule(schedule)"
                >
                  <i class="bi bi-eye me-1"></i> Detail
                </button>
                <button 
                  class="btn btn-sm btn-outline-warning"
                  @click="openEditModal(schedule)"
                >
                  <i class="bi bi-pencil me-1"></i> Edit
                </button>
                <button 
                  class="btn btn-sm btn-outline-danger"
                  @click="confirmDelete(schedule)"
                >
                  <i class="bi bi-trash me-1"></i> Hapus
                </button>
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div class="datatable-footer mt-4">
            <div class="row align-items-center">
              <div class="col-md-6 col-12 mb-3 mb-md-0">
                <p class="mb-0 text-muted small">
                  Menampilkan {{ startIndex + 1 }} - {{ endIndex }} dari {{ filteredSchedules.length }} data
                </p>
              </div>
              <div class="col-md-6 col-12">
                <nav>
                  <ul class="pagination pagination-sm justify-content-md-end justify-content-center mb-0">
                    <li class="page-item" :class="{ disabled: currentPage === 1 }">
                      <a class="page-link" href="#" @click.prevent="currentPage = 1">
                        <i class="bi bi-chevron-double-left"></i>
                      </a>
                    </li>
                    <li class="page-item" :class="{ disabled: currentPage === 1 }">
                      <a class="page-link" href="#" @click.prevent="currentPage--">
                        <i class="bi bi-chevron-left"></i>
                      </a>
                    </li>
                    
                    <li 
                      v-for="page in visiblePages" 
                      :key="page" 
                      class="page-item" 
                      :class="{ active: currentPage === page }"
                    >
                      <a class="page-link" href="#" @click.prevent="currentPage = page">
                        {{ page }}
                      </a>
                    </li>
                    
                    <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                      <a class="page-link" href="#" @click.prevent="currentPage++">
                        <i class="bi bi-chevron-right"></i>
                      </a>
                    </li>
                    <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                      <a class="page-link" href="#" @click.prevent="currentPage = totalPages">
                        <i class="bi bi-chevron-double-right"></i>
                      </a>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div 
      class="modal fade" 
      id="scheduleModal" 
      tabindex="-1" 
      ref="scheduleModal"
    >
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-calendar-plus me-2"></i>
              {{ isEditMode ? 'Edit Jadwal' : 'Tambah Jadwal Baru' }}
            </h5>
            <button 
              type="button" 
              class="btn-close" 
              data-bs-dismiss="modal"
            ></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleSubmit">
              <div class="mb-3">
                <label class="form-label">Judul <span class="text-danger">*</span></label>
                <input 
                  v-model="formData.title" 
                  type="text" 
                  class="form-control"
                  :class="{ 'is-invalid': formErrors.title }"
                  placeholder="Contoh: Pemungutan Suara BEM"
                  required
                >
                <div v-if="formErrors.title" class="invalid-feedback">
                  {{ formErrors.title }}
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">Tipe <span class="text-danger">*</span></label>
                <input 
                  v-model="formData.type" 
                  type="text" 
                  class="form-control"
                  :class="{ 'is-invalid': formErrors.type }"
                  placeholder="Contoh: voting_bem, registration, sosialisasi"
                  required
                >
                <div v-if="formErrors.type" class="invalid-feedback">
                  {{ formErrors.type }}
                </div>
                <small class="form-text text-muted">
                  Tipe harus unik. Contoh: voting_bem, voting_blm, registration, dll.
                </small>
              </div>

              <div class="row">
                <div class="col-md-6 mb-3">
                  <label class="form-label">Waktu Mulai <span class="text-danger">*</span></label>
                  <input 
                    v-model="formData.startTime" 
                    type="datetime-local" 
                    class="form-control"
                    :class="{ 'is-invalid': formErrors.startTime }"
                    required
                  >
                  <div v-if="formErrors.startTime" class="invalid-feedback">
                    {{ formErrors.startTime }}
                  </div>
                </div>

                <div class="col-md-6 mb-3">
                  <label class="form-label">Waktu Selesai <span class="text-danger">*</span></label>
                  <input 
                    v-model="formData.endTime" 
                    type="datetime-local" 
                    class="form-control"
                    :class="{ 'is-invalid': formErrors.endTime }"
                    required
                  >
                  <div v-if="formErrors.endTime" class="invalid-feedback">
                    {{ formErrors.endTime }}
                  </div>
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label">Status</label>
                <select v-model="formData.status" class="form-select">
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="finished">Finished</option>
                </select>
                <small class="form-text text-muted">
                  Status akan otomatis diperbarui oleh sistem sesuai waktu.
                </small>
              </div>

              <div class="mb-3">
                <label class="form-label">Catatan</label>
                <textarea 
                  v-model="formData.notes" 
                  class="form-control" 
                  rows="3"
                  placeholder="Catatan tambahan (opsional)"
                ></textarea>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button 
              type="button" 
              class="btn btn-secondary" 
              data-bs-dismiss="modal"
            >
              Batal
            </button>
            <button 
              type="button" 
              class="btn btn-primary"
              @click="handleSubmit"
              :disabled="submitting"
            >
              <span v-if="submitting">
                <span class="spinner-border spinner-border-sm me-2"></span>
                Menyimpan...
              </span>
              <span v-else>
                <i class="bi bi-check-circle me-2"></i>
                {{ isEditMode ? 'Update' : 'Simpan' }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- View Detail Modal -->
    <div 
      class="modal fade" 
      id="viewModal" 
      tabindex="-1" 
      ref="viewModal"
    >
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-calendar-event me-2"></i>
              Detail Jadwal
            </h5>
            <button 
              type="button" 
              class="btn-close" 
              data-bs-dismiss="modal"
            ></button>
          </div>
          <div class="modal-body" v-if="viewingSchedule">
            <div class="row g-3">
              <div class="col-12">
                <h4 class="mb-3">{{ viewingSchedule.title }}</h4>
              </div>
              
              <div class="col-md-6">
                <label class="text-muted small">Tipe</label>
                <p class="mb-0">
                  <span class="badge bg-info">{{ viewingSchedule.type }}</span>
                </p>
              </div>

              <div class="col-md-6">
                <label class="text-muted small">Status</label>
                <p class="mb-0">
                  <span 
                    class="badge" 
                    :class="getStatusBadgeClass(viewingSchedule.status)"
                  >
                    {{ getStatusText(viewingSchedule.status) }}
                  </span>
                </p>
              </div>

              <div class="col-md-6">
                <label class="text-muted small">Waktu Mulai</label>
                <p class="mb-0">{{ formatDateTime(viewingSchedule.startTime) }}</p>
              </div>

              <div class="col-md-6">
                <label class="text-muted small">Waktu Selesai</label>
                <p class="mb-0">{{ formatDateTime(viewingSchedule.endTime) }}</p>
              </div>

              <div class="col-12" v-if="viewingSchedule.notes">
                <label class="text-muted small">Catatan</label>
                <p class="mb-0">{{ viewingSchedule.notes }}</p>
              </div>

              <div class="col-md-6">
                <label class="text-muted small">Dibuat</label>
                <p class="mb-0">{{ formatDateTime(viewingSchedule.createdAt) }}</p>
              </div>

              <div class="col-md-6">
                <label class="text-muted small">Diperbarui</label>
                <p class="mb-0">{{ formatDateTime(viewingSchedule.updatedAt) }}</p>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button 
              type="button" 
              class="btn btn-secondary" 
              data-bs-dismiss="modal"
            >
              Tutup
            </button>
            <button 
              type="button" 
              class="btn btn-warning"
              @click="editFromView"
            >
              <i class="bi bi-pencil me-2"></i>
              Edit
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { Modal } from 'bootstrap'
import schedulesAPI from '@/api/schedules'
import apiClient from '@/api/axios'
import Swal from 'sweetalert2'

// State
const schedules = ref([])
const loading = ref(false)
const error = ref(null)
const submitting = ref(false)

// DataTable State
const searchQuery = ref('')
const sortColumn = ref('startTime')
const sortDirection = ref('desc')
const currentPage = ref(1)
const perPage = ref(10)

// Modal refs
const scheduleModal = ref(null)
const viewModal = ref(null)
let scheduleModalInstance = null
let viewModalInstance = null

// Form state
const isEditMode = ref(false)
const editingId = ref(null)
const viewingSchedule = ref(null)

const formData = ref({
  title: '',
  type: '',
  startTime: '',
  endTime: '',
  status: 'pending',
  notes: ''
})

const formErrors = ref({})

// Computed Properties for DataTable
const filteredSchedules = computed(() => {
  let filtered = [...schedules.value]
  
  // Apply search filter
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(schedule => {
      return (
        schedule.title?.toLowerCase().includes(query) ||
        schedule.type?.toLowerCase().includes(query) ||
        schedule.notes?.toLowerCase().includes(query) ||
        getStatusText(schedule.status).toLowerCase().includes(query)
      )
    })
  }
  
  // Apply sorting
  if (sortColumn.value) {
    filtered.sort((a, b) => {
      let aVal = a[sortColumn.value]
      let bVal = b[sortColumn.value]
      
      // Handle timestamps
      if (sortColumn.value === 'startTime' || sortColumn.value === 'endTime') {
        aVal = new Date(typeof aVal === 'string' ? aVal : aVal * 1000).getTime()
        bVal = new Date(typeof bVal === 'string' ? bVal : bVal * 1000).getTime()
      }
      
      // Handle strings
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        aVal = aVal.toLowerCase()
        bVal = bVal.toLowerCase()
      }
      
      if (aVal < bVal) return sortDirection.value === 'asc' ? -1 : 1
      if (aVal > bVal) return sortDirection.value === 'asc' ? 1 : -1
      return 0
    })
  }
  
  return filtered
})

const totalPages = computed(() => {
  return Math.ceil(filteredSchedules.value.length / perPage.value)
})

const startIndex = computed(() => {
  return (currentPage.value - 1) * perPage.value
})

const endIndex = computed(() => {
  const end = startIndex.value + perPage.value
  return end > filteredSchedules.value.length ? filteredSchedules.value.length : end
})

const paginatedSchedules = computed(() => {
  return filteredSchedules.value.slice(startIndex.value, endIndex.value)
})

const visiblePages = computed(() => {
  const pages = []
  const maxVisible = 5
  let start = Math.max(1, currentPage.value - Math.floor(maxVisible / 2))
  let end = Math.min(totalPages.value, start + maxVisible - 1)
  
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
})

// Sort function
const sortBy = (column) => {
  if (sortColumn.value === column) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortColumn.value = column
    sortDirection.value = 'asc'
  }
  currentPage.value = 1
}

// Fetch all schedules
const fetchSchedules = async () => {
  loading.value = true
  error.value = null
  try {
    const response = await schedulesAPI.getAll()
    if (response.data.success) {
      schedules.value = response.data.data
    } else {
      error.value = response.data.message || 'Gagal memuat jadwal'
    }
  } catch (err) {
    console.error('Error fetching schedules:', err)
    error.value = err.response?.data?.message || 'Gagal memuat jadwal'
    Swal.fire({
      icon: 'error',
      title: 'Gagal Memuat Data',
      text: err.response?.data?.message || 'Terjadi kesalahan saat memuat jadwal',
    })
  } finally {
    loading.value = false
  }
}

// Format datetime - Handle both ISO string and Unix timestamp
const formatDateTime = (timestamp) => {
  if (!timestamp) return '-'
  
  // Create date object (handles both ISO string and Unix timestamp)
  let date
  if (typeof timestamp === 'string') {
    date = new Date(timestamp)
  } else {
    date = new Date(timestamp * 1000)
  }
  
  // Check if date is valid
  if (isNaN(date.getTime())) return '-'
  
  return date.toLocaleString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta'
  })
}

// Format date only (without time)
const formatDateOnly = (timestamp) => {
  if (!timestamp) return '-'
  
  let date
  if (typeof timestamp === 'string') {
    date = new Date(timestamp)
  } else {
    date = new Date(timestamp * 1000)
  }
  
  if (isNaN(date.getTime())) return '-'
  
  return date.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Jakarta'
  })
}

// Format time only
const formatTimeOnly = (timestamp) => {
  if (!timestamp) return '-'
  
  let date
  if (typeof timestamp === 'string') {
    date = new Date(timestamp)
  } else {
    date = new Date(timestamp * 1000)
  }
  
  if (isNaN(date.getTime())) return '-'
  
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta'
  })
}

// Convert datetime-local to ISO string format
const toISOString = (dateTimeString) => {
  if (!dateTimeString) return null
  const date = new Date(dateTimeString)
  return date.toISOString()
}

// Convert ISO string or Unix timestamp to datetime-local format
const toDateTimeLocal = (timestamp) => {
  if (!timestamp) return ''
  
  // Create date object (handles both ISO string and Unix timestamp)
  let date
  if (typeof timestamp === 'string') {
    date = new Date(timestamp)
  } else {
    date = new Date(timestamp * 1000)
  }
  
  // Check if date is valid
  if (isNaN(date.getTime())) return ''
  
  // Format to datetime-local (YYYY-MM-DDTHH:mm)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day}T${hours}:${minutes}`
}

// Get status badge class
const getStatusBadgeClass = (status) => {
  const classes = {
    pending: 'bg-secondary',
    active: 'bg-success',
    finished: 'bg-dark'
  }
  return classes[status] || 'bg-secondary'
}

// Get status text
const getStatusText = (status) => {
  const texts = {
    pending: 'Pending',
    active: 'Aktif',
    finished: 'Selesai'
  }
  return texts[status] || status
}

// Truncate text
const truncateText = (text, maxLength) => {
  if (!text) return ''
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
}

// Open create modal
const openCreateModal = () => {
  isEditMode.value = false
  editingId.value = null
  resetForm()
  scheduleModalInstance?.show()
}

// Open edit modal
const openEditModal = (schedule) => {
  isEditMode.value = true
  editingId.value = schedule.id
  formData.value = {
    title: schedule.title,
    type: schedule.type,
    startTime: toDateTimeLocal(schedule.startTime),
    endTime: toDateTimeLocal(schedule.endTime),
    status: schedule.status,
    notes: schedule.notes || ''
  }
  formErrors.value = {}
  scheduleModalInstance?.show()
}

// View schedule
const viewSchedule = (schedule) => {
  viewingSchedule.value = schedule
  viewModalInstance?.show()
}

// Edit from view modal
const editFromView = () => {
  viewModalInstance?.hide()
  openEditModal(viewingSchedule.value)
}

// Reset form
const resetForm = () => {
  formData.value = {
    title: '',
    type: '',
    startTime: '',
    endTime: '',
    status: 'pending',
    notes: ''
  }
  formErrors.value = {}
}

// Validate form
const validateForm = () => {
  formErrors.value = {}
  let isValid = true
  const errors = []

  if (!formData.value.title.trim()) {
    formErrors.value.title = 'Judul harus diisi'
    errors.push('Judul harus diisi')
    isValid = false
  }

  if (!formData.value.type.trim()) {
    formErrors.value.type = 'Tipe harus diisi'
    errors.push('Tipe harus diisi')
    isValid = false
  }

  if (!formData.value.startTime) {
    formErrors.value.startTime = 'Waktu mulai harus diisi'
    errors.push('Waktu mulai harus diisi')
    isValid = false
  }

  if (!formData.value.endTime) {
    formErrors.value.endTime = 'Waktu selesai harus diisi'
    errors.push('Waktu selesai harus diisi')
    isValid = false
  }

  if (formData.value.startTime && formData.value.endTime) {
    const start = new Date(formData.value.startTime)
    const end = new Date(formData.value.endTime)
    if (end <= start) {
      formErrors.value.endTime = 'Waktu selesai harus setelah waktu mulai'
      errors.push('Waktu selesai harus setelah waktu mulai')
      isValid = false
    }
  }

  // Show validation error with SweetAlert2
  if (!isValid) {
    Swal.fire({
      icon: 'error',
      title: 'Validasi Gagal',
      html: errors.join('<br>'),
    })
  }

  return isValid
}

// Handle submit
const handleSubmit = async () => {
  if (!validateForm()) return

  submitting.value = true
  try {
    const payload = {
      title: formData.value.title,
      type: formData.value.type,
      startTime: toISOString(formData.value.startTime),
      endTime: toISOString(formData.value.endTime),
      status: formData.value.status,
      notes: formData.value.notes || null
    }

    let response
    if (isEditMode.value) {
      response = await apiClient.put(`/schedules/${editingId.value}`, payload)
    } else {
      response = await apiClient.post('/schedules', payload)
    }

    if (response.data.success) {
      Swal.fire({
        icon: 'success',
        title: 'Berhasil!',
        text: isEditMode.value ? 'Jadwal berhasil diupdate' : 'Jadwal berhasil ditambahkan',
        timer: 2000,
        showConfirmButton: false
      })
      
      scheduleModalInstance?.hide()
      resetForm()
      await fetchSchedules()
    } else {
      throw new Error(response.data.message || 'Gagal menyimpan jadwal')
    }
  } catch (err) {
    console.error('Error saving schedule:', err)
    const errorMsg = err.response?.data?.message || err.message || 'Gagal menyimpan jadwal'
    
    Swal.fire({
      icon: 'error',
      title: 'Gagal!',
      text: errorMsg,
    })
    
    // Handle validation errors from backend
    if (err.response?.data?.errors) {
      formErrors.value = err.response.data.errors
    }
  } finally {
    submitting.value = false
  }
}

// Confirm delete
const confirmDelete = async (schedule) => {
  const result = await Swal.fire({
    title: 'Hapus Jadwal?',
    text: `Apakah Anda yakin ingin menghapus jadwal "${schedule.title}"?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Ya, Hapus!',
    cancelButtonText: 'Batal'
  })

  if (result.isConfirmed) {
    await deleteSchedule(schedule.id)
  }
}

// Delete schedule
const deleteSchedule = async (id) => {
  try {
    const response = await apiClient.delete(`/schedules/${id}`)
    if (response.data.success) {
      Swal.fire({
        icon: 'success',
        title: 'Berhasil!',
        text: 'Jadwal berhasil dihapus',
        timer: 2000,
        showConfirmButton: false
      })
      
      await fetchSchedules()
    } else {
      throw new Error(response.data.message || 'Gagal menghapus jadwal')
    }
  } catch (err) {
    console.error('Error deleting schedule:', err)
    Swal.fire({
      icon: 'error',
      title: 'Gagal!',
      text: err.response?.data?.message || 'Terjadi kesalahan saat menghapus jadwal',
    })
  }
}

// Initialize modals on mount
onMounted(() => {
  scheduleModalInstance = new Modal(scheduleModal.value)
  viewModalInstance = new Modal(viewModal.value)
  fetchSchedules()
})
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
  background: linear-gradient(135deg, #eab308 0%, #ca8a04 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  font-size: 1rem;
  color: #64748b;
}

.card {
  border-radius: 16px;
  overflow: hidden;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.empty-icon-wrapper {
  width: 120px;
  height: 120px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 50%;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
}

.btn-hover {
  border-radius: 10px;
  padding: 0.75rem 2rem;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.btn-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

/* Table Styles */
.table-responsive {
  border-radius: 12px;
}

.table {
  margin-bottom: 0;
}

.table thead th {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  color: #1e293b;
  font-weight: 600;
  border-bottom: 2px solid #e2e8f0;
  padding: 1rem;
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.05em;
}

.table thead th.sortable {
  cursor: pointer;
  user-select: none;
  position: relative;
  transition: all 0.2s ease;
}

.table thead th.sortable:hover {
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
}

.table thead th .sort-icon {
  font-size: 0.7rem;
  opacity: 0.4;
  transition: all 0.2s ease;
}

.table thead th.sortable:hover .sort-icon {
  opacity: 0.7;
}

.table thead th.sorted-asc .sort-icon::before {
  content: "\F282";
  opacity: 1;
  color: #eab308;
}

.table thead th.sorted-desc .sort-icon::before {
  content: "\F286";
  opacity: 1;
  color: #eab308;
}

.table tbody tr {
  transition: all 0.2s ease;
}

.table tbody tr:hover {
  background-color: #f8fafc;
  transform: scale(1.01);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.table tbody td {
  padding: 1rem;
  vertical-align: middle;
}

/* DataTable Controls */
.datatable-controls {
  background: #f8fafc;
  padding: 1rem;
  border-radius: 12px;
  margin-bottom: 1rem;
}

.datatable-footer {
  background: #f8fafc;
  padding: 1rem;
  border-radius: 12px;
}

/* Pagination */
.pagination {
  margin: 0;
}

.page-item .page-link {
  border: none;
  color: #64748b;
  background: white;
  margin: 0 0.15rem;
  border-radius: 8px;
  transition: all 0.2s ease;
  min-width: 38px;
  text-align: center;
}

.page-item .page-link:hover {
  color: #eab308;
  background: #fef3c7;
  transform: translateY(-2px);
}

.page-item.active .page-link {
  background: linear-gradient(135deg, #eab308 0%, #ca8a04 100%);
  color: white;
  font-weight: 600;
  box-shadow: 0 4px 8px rgba(234, 179, 8, 0.3);
}

.page-item.disabled .page-link {
  opacity: 0.4;
  pointer-events: none;
}

/* Mobile Cards */
.mobile-cards {
  display: none;
}

.schedule-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.schedule-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.card-header-mobile {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.card-header-mobile h6 {
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.card-body-mobile {
  padding: 1rem;
}

.info-row {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-row i {
  font-size: 1.25rem;
  margin-top: 0.25rem;
}

.info-row > div {
  flex: 1;
}

.info-row small {
  display: block;
  font-size: 0.75rem;
  margin-bottom: 0.25rem;
}

.card-actions-mobile {
  display: flex;
  gap: 0.5rem;
  padding: 1rem;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
}

.card-actions-mobile .btn {
  flex: 1;
  border-radius: 8px;
  font-size: 0.875rem;
  padding: 0.5rem 0.75rem;
}

/* Button Group */
.btn-group .btn {
  border-radius: 8px;
  transition: all 0.2s ease;
}

.btn-group .btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

/* Badge Styles */
.badge {
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.75rem;
  letter-spacing: 0.025em;
}

/* Modal Styles */
.modal-content {
  border-radius: 16px;
  border: none;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.modal-header {
  background: linear-gradient(135deg, #eab308 0%, #ca8a04 100%);
  color: white;
  border-radius: 16px 16px 0 0;
  padding: 1.5rem;
}

.modal-header .modal-title {
  font-weight: 700;
  font-size: 1.25rem;
}

.modal-header .btn-close {
  filter: brightness(0) invert(1);
}

.modal-body {
  padding: 2rem;
}

.modal-footer {
  padding: 1.5rem;
  background-color: #f8fafc;
  border-radius: 0 0 16px 16px;
}

/* Form Styles */
.form-label {
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.5rem;
}

.form-control,
.form-select {
  border-radius: 10px;
  border: 2px solid #e2e8f0;
  padding: 0.75rem 1rem;
  transition: all 0.2s ease;
}

.form-control:focus,
.form-select:focus {
  border-color: #eab308;
  box-shadow: 0 0 0 0.2rem rgba(234, 179, 8, 0.25);
}

.form-control.is-invalid {
  border-color: #dc3545;
}

.invalid-feedback {
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

/* Alert Styles */
.alert {
  border-radius: 12px;
  border: none;
  padding: 1rem 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* Loading State */
.spinner-border {
  width: 3rem;
  height: 3rem;
}

/* Responsive */
@media (max-width: 991.98px) {
  /* Show mobile cards, hide desktop table */
  .table-responsive.d-none.d-lg-block {
    display: none !important;
  }
  
  .mobile-cards.d-lg-none {
    display: block !important;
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

  .card-body {
    padding: 1.5rem 1rem !important;
  }

  .empty-icon-wrapper {
    width: 100px;
    height: 100px;
  }

  .empty-icon-wrapper i {
    font-size: 3rem !important;
  }

  h4 {
    font-size: 1.25rem;
  }

  .btn-hover {
    padding: 0.65rem 1.5rem;
    font-size: 0.875rem;
  }

  .datatable-controls {
    padding: 0.75rem;
  }

  .datatable-controls .row {
    row-gap: 0.75rem !important;
  }

  .datatable-footer {
    padding: 0.75rem;
  }

  .datatable-footer .row {
    text-align: center;
  }

  .datatable-footer p {
    font-size: 0.875rem;
  }

  /* Smaller pagination on mobile */
  .pagination {
    flex-wrap: wrap;
  }

  .page-item .page-link {
    font-size: 0.875rem;
    min-width: 32px;
    padding: 0.375rem 0.5rem;
  }

  .modal-dialog {
    margin: 0.5rem;
  }

  .modal-body {
    padding: 1.5rem;
  }
}

@media (max-width: 575.98px) {
  .admin-page {
    padding: 0 0.5rem;
  }

  .page-header .d-flex {
    flex-direction: column;
    align-items: flex-start !important;
  }

  .page-header .btn-hover {
    width: 100%;
    margin-top: 1rem;
  }

  .datatable-controls .col-md-3,
  .datatable-controls .col-md-9 {
    width: 100%;
  }

  .card-actions-mobile {
    flex-direction: column;
  }

  .card-actions-mobile .btn {
    width: 100%;
  }

  /* Hide double chevron on very small screens */
  .pagination .page-item:first-child,
  .pagination .page-item:last-child {
    display: none;
  }
}
</style>
