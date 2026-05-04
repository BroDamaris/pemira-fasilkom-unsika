<template>
  <div class="admin-page">
    <div class="page-header mb-4">
      <h2 class="mb-2">
        <i class="bi bi-person-badge me-2"></i>
        Data Mahasiswa
      </h2>
      <p class="text-muted mb-0">Manajemen data mahasiswa dan pemilih</p>
    </div>

    <!-- Stats Cards -->
    <div class="row g-3 mb-4">
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-primary">
          <div class="stats-icon">
            <i class="bi bi-people-fill"></i>
          </div>
          <div class="stats-content">
            <h3>{{ stats.total }}</h3>
            <p>Total Mahasiswa</p>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-success">
          <div class="stats-icon">
            <i class="bi bi-check-circle-fill"></i>
          </div>
          <div class="stats-content">
            <h3>{{ stats.dpt }}</h3>
            <p>DPT</p>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-info">
          <div class="stats-icon">
            <i class="bi bi-hourglass-split"></i>
          </div>
          <div class="stats-content">
            <h3>{{ stats.dps }}</h3>
            <p>DPS</p>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-primary">
          <div class="stats-icon">
            <i class="bi bi-check2-circle"></i>
          </div>
          <div class="stats-content">
            <h3>{{ stats.voted }}</h3>
            <p>Sudah Memilih</p>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-warning">
          <div class="stats-icon">
            <i class="bi bi-person-x"></i>
          </div>
          <div class="stats-content">
            <h3>{{ stats.tidak_mendaftar }}</h3>
            <p>Tidak Mendaftar</p>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-dark">
          <div class="stats-icon">
            <i class="bi bi-slash-circle"></i>
          </div>
          <div class="stats-content">
            <h3>{{ stats.tidak_memilih }}</h3>
            <p>Tidak Memilih</p>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-info">
          <div class="stats-icon">
            <i class="bi bi-exclamation-triangle"></i>
          </div>
          <div class="stats-content">
            <h3>{{ stats.suara_tidak_sah }}</h3>
            <p>Suara Tidak Sah</p>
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
                placeholder="Cari NPM atau Nama..."
                v-model="searchQuery"
                @input="debouncedSearch"
              >
            </div>
          </div>
          <div class="col-lg-8">
            <div class="d-flex flex-wrap gap-2 justify-content-lg-end">
              <!-- Filter Status -->
              <select class="form-select" style="width: auto;" v-model="filters.status" @change="loadMahasiswa">
                <option value="">Semua Status</option>
                <option value="dps">DPS</option>
                <option value="tidak_mendaftar">Tidak Mendaftar</option>
                <option value="dpt">DPT</option>
                <option value="tidak_memilih">Tidak Memilih</option>
                <option value="voted">Sudah Memilih</option>
                <option value="suara_tidak_sah">Suara Tidak Sah</option>
              </select>
              
              <!-- Filter Prodi -->
              <select class="form-select" style="width: auto;" v-model="filters.prodi" @change="loadMahasiswa">
                <option value="">Semua Prodi</option>
                <option value="Informatika">Informatika</option>
                <option value="Sistem Informasi">Sistem Informasi</option>
              </select>
              
              <!-- Filter Angkatan -->
              <select class="form-select" style="width: auto;" v-model="filters.angkatan" @change="loadMahasiswa">
                <option value="">Semua Angkatan</option>
                <option v-for="year in angkatanYears" :key="year" :value="year">{{ year }}</option>
              </select>
              
              <!-- Action Buttons -->
              <button class="btn btn-success" @click="showAddModal" v-if="canManage">
                <i class="bi bi-plus-circle me-2"></i>
                Tambah
              </button>
              <button class="btn btn-primary" @click="showBulkUploadModal" v-if="canManage">
                <i class="bi bi-cloud-upload me-2"></i>
                Upload Excel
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
          <p class="text-muted mt-3">Memuat data mahasiswa...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="mahasiswa.length === 0" class="text-center py-5">
          <i class="bi bi-inbox display-1 text-muted"></i>
          <p class="text-muted mt-3">Tidak ada data mahasiswa</p>
        </div>

        <!-- Table -->
        <div v-else class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th style="width: 50px;">#</th>
                <th>NPM</th>
                <th>Nama Lengkap</th>
                <th>Email</th>
                <th>Prodi</th>
                <th>Angkatan</th>
                <th>Status</th>
                <th style="width: 150px;">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(mhs, index) in mahasiswa" :key="mhs.id">
                <td>{{ (pagination.page - 1) * pagination.limit + index + 1 }}</td>
                <td><strong>{{ mhs.npm }}</strong></td>
                <td>{{ mhs.full_name }}</td>
                <td><small>{{ mhs.email }}</small></td>
                <td>{{ mhs.prodi }}</td>
                <td>{{ mhs.angkatan }}</td>
                <td>
                  <span class="badge" :class="getStatusBadgeClass(mhs.status)">
                    {{ getStatusLabel(mhs.status) }}
                  </span>
                </td>
                <td>
                  <div class="btn-group btn-group-sm">
                    <button 
                      class="btn btn-outline-primary" 
                      @click="showEditModal(mhs)"
                      v-if="canManage"
                      title="Edit"
                    >
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button 
                      class="btn btn-outline-warning" 
                      @click="confirmResetPassword(mhs)"
                      v-if="canManage"
                      title="Reset Password"
                    >
                      <i class="bi bi-key"></i>
                    </button>
                    <button 
                      class="btn btn-outline-danger" 
                      @click="confirmDelete(mhs)"
                      v-if="canManage"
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
      </div>

      <!-- Pagination -->
      <div class="card-footer bg-white" v-if="pagination.totalPages > 1">
        <div class="d-flex justify-content-between align-items-center">
          <div class="text-muted">
            Menampilkan {{ (pagination.page - 1) * pagination.limit + 1 }} - 
            {{ Math.min(pagination.page * pagination.limit, pagination.totalItems) }} 
            dari {{ pagination.totalItems }} data
          </div>
          <nav>
            <ul class="pagination pagination-sm mb-0">
              <li class="page-item" :class="{ disabled: pagination.page === 1 }">
                <a class="page-link" href="#" @click.prevent="changePage(pagination.page - 1)">
                  <i class="bi bi-chevron-left"></i>
                </a>
              </li>
              <li 
                class="page-item" 
                v-for="page in visiblePages" 
                :key="page"
                :class="{ active: page === pagination.page }"
              >
                <a class="page-link" href="#" @click.prevent="changePage(page)">{{ page }}</a>
              </li>
              <li class="page-item" :class="{ disabled: pagination.page === pagination.totalPages }">
                <a class="page-link" href="#" @click.prevent="changePage(pagination.page + 1)">
                  <i class="bi bi-chevron-right"></i>
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div class="modal fade" id="mahasiswaModal" tabindex="-1" ref="mahasiswaModal">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-person-plus me-2"></i>
              {{ editMode ? 'Edit Mahasiswa' : 'Tambah Mahasiswa' }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <form @submit.prevent="saveMahasiswa">
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label">NPM <span class="text-danger">*</span></label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="formData.npm"
                  :disabled="editMode"
                  placeholder="Contoh: 2210631170056"
                  required
                >
                <small class="text-muted">Format: 13 digit angka</small>
              </div>
              <div class="mb-3">
                <label class="form-label">Nama Lengkap <span class="text-danger">*</span></label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="formData.full_name"
                  placeholder="Masukkan nama lengkap"
                  required
                >
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
              <button type="submit" class="btn btn-primary" :disabled="saving">
                <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
                {{ saving ? 'Menyimpan...' : 'Simpan' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Bulk Upload Modal -->
    <div class="modal fade" id="bulkUploadModal" tabindex="-1" ref="bulkUploadModal">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-cloud-upload me-2"></i>
              Upload Data Mahasiswa (Excel)
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <form @submit.prevent="uploadBulk">
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label">File Excel <span class="text-danger">*</span></label>
                <input 
                  type="file" 
                  class="form-control" 
                  @change="handleFileSelect"
                  accept=".xlsx,.xls"
                  required
                >
                <small class="text-muted">Format: .xlsx atau .xls</small>
              </div>
              <div class="alert alert-info">
                <i class="bi bi-info-circle me-2"></i>
                <strong>Format Excel yang dibutuhkan:</strong>
                <ul class="mb-0 mt-2">
                  <li>Kolom 1: <strong>npm</strong> (wajib)</li>
                  <li>Kolom 2: <strong>nama_lengkap</strong> atau <strong>full_name</strong> (wajib)</li>
                </ul>
              </div>
              <div class="alert alert-success">
                <i class="bi bi-download me-2"></i>
                <button type="button" class="btn btn-sm btn-success" @click="downloadTemplate">
                  <i class="bi bi-file-earmark-excel me-1"></i>
                  Download Template Excel
                </button>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
              <button type="submit" class="btn btn-primary" :disabled="uploading">
                <span v-if="uploading" class="spinner-border spinner-border-sm me-2"></span>
                {{ uploading ? 'Mengupload...' : 'Upload' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Modal } from 'bootstrap'
import Swal from 'sweetalert2'
import * as XLSX from 'xlsx'
import { 
  getAllMahasiswa, 
  createMahasiswa, 
  updateMahasiswa, 
  deleteMahasiswa,
  createMahasiswaBulk,
  adminResetPassword
} from '@/api/mahasiswaService'

// State
const mahasiswa = ref([])
const loading = ref(false)
const saving = ref(false)
const uploading = ref(false)
const searchQuery = ref('')
const filters = ref({
  status: '',
  prodi: '',
  angkatan: ''
})

// Stats
const stats = ref({
  total: 0,
  dpt: 0,
  dps: 0,
  voted: 0,
  tidak_mendaftar: 0,
  tidak_memilih: 0,
  suara_tidak_sah: 0
})

// Pagination
const pagination = ref({
  page: 1,
  limit: 10,
  totalItems: 0,
  totalPages: 0
})

// Form
const editMode = ref(false)
const formData = ref({
  npm: '',
  full_name: ''
})
const selectedFile = ref(null)

// Modals
const mahasiswaModal = ref(null)
const bulkUploadModal = ref(null)
let modalInstance = null
let bulkModalInstance = null

// Computed
const angkatanYears = computed(() => {
  // Fixed allowed angkatan: 2025 down to 2019
  return ['2025', '2024', '2023', '2022', '2021', '2020', '2019']
})

const visiblePages = computed(() => {
  const pages = []
  const total = pagination.value.totalPages
  const current = pagination.value.page
  
  if (total <= 7) {
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    if (current <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i)
      pages.push('...')
      pages.push(total)
    } else if (current >= total - 3) {
      pages.push(1)
      pages.push('...')
      for (let i = total - 4; i <= total; i++) pages.push(i)
    } else {
      pages.push(1)
      pages.push('...')
      for (let i = current - 1; i <= current + 1; i++) pages.push(i)
      pages.push('...')
      pages.push(total)
    }
  }
  
  return pages
})

const canManage = computed(() => {
  const user = JSON.parse(localStorage.getItem('admin_user') || sessionStorage.getItem('admin_user') || '{}')
  return ['superadmin', 'kpum'].includes(user.role)
})

// Methods
const loadMahasiswa = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.value.page,
      limit: pagination.value.limit,
      search: searchQuery.value,
      ...filters.value
    }
    
    const response = await getAllMahasiswa(params)
    
    if (response.success) {
      // Backend structure: response.data.data contains the mahasiswa array
      // and response.data.pagination contains pagination info
      const responseData = response.data
      mahasiswa.value = responseData.data || []
      
      if (responseData.pagination) {
        pagination.value = {
          page: responseData.pagination.page || 1,
          limit: responseData.pagination.limit || 10,
          totalItems: responseData.pagination.total_data || 0,
          totalPages: responseData.pagination.total_pages || 0
        }
      }
    }
  } catch (error) {
    console.error('Error loading mahasiswa:', error)
    await Swal.fire({
      icon: 'error',
      title: 'Gagal Memuat Data',
      text: error.message || 'Gagal memuat data mahasiswa',
    })
  } finally {
    loading.value = false
  }
}

const updateStats = async () => {
  try {
    // Load stats for each status separately
    // Fetch counts for all relevant statuses
    const [allResponse, dptResponse, dpsResponse, votedResponse, tidakMendaftarResponse, tidakMemilihResponse, suaraTidakSahResponse] = await Promise.all([
      getAllMahasiswa({ page: 1, limit: 1 }), // total
      getAllMahasiswa({ status: 'dpt', page: 1, limit: 1 }),
      getAllMahasiswa({ status: 'dps', page: 1, limit: 1 }),
      getAllMahasiswa({ status: 'voted', page: 1, limit: 1 }),
      getAllMahasiswa({ status: 'tidak_mendaftar', page: 1, limit: 1 }),
      getAllMahasiswa({ status: 'tidak_memilih', page: 1, limit: 1 }),
      getAllMahasiswa({ status: 'suara_tidak_sah', page: 1, limit: 1 })
    ])

    stats.value = {
      total: allResponse.data?.pagination?.total_data || 0,
      dpt: dptResponse.data?.pagination?.total_data || 0,
      dps: dpsResponse.data?.pagination?.total_data || 0,
      voted: votedResponse.data?.pagination?.total_data || 0,
      tidak_mendaftar: tidakMendaftarResponse.data?.pagination?.total_data || 0,
      tidak_memilih: tidakMemilihResponse.data?.pagination?.total_data || 0,
      suara_tidak_sah: suaraTidakSahResponse.data?.pagination?.total_data || 0
    }
  } catch (error) {
    console.error('Error loading stats:', error)
    // Set default stats if error
    stats.value = {
      total: pagination.value.totalItems || 0,
      dpt: 0,
      dps: 0,
      voted: 0,
      tidak_mendaftar: 0,
      tidak_memilih: 0,
      suara_tidak_sah: 0
    }
  }
}

let debounceTimer = null
const debouncedSearch = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    pagination.value.page = 1
    loadMahasiswa()
  }, 500)
}

const changePage = (page) => {
  if (page >= 1 && page <= pagination.value.totalPages) {
    pagination.value.page = page
    loadMahasiswa()
  }
}

const showAddModal = () => {
  editMode.value = false
  formData.value = {
    npm: '',
    full_name: ''
  }
  modalInstance.show()
}

const showEditModal = (mhs) => {
  editMode.value = true
  formData.value = {
    id: mhs.id,
    npm: mhs.npm,
    full_name: mhs.full_name
  }
  modalInstance.show()
}

const saveMahasiswa = async () => {
  saving.value = true
  try {
    let response
    if (editMode.value) {
      response = await updateMahasiswa(formData.value.id, {
        npm: formData.value.npm,
        full_name: formData.value.full_name
      })
    } else {
      response = await createMahasiswa({
        npm: formData.value.npm,
        full_name: formData.value.full_name
      })
    }
    
    if (response.success) {
      await Swal.fire({
        icon: 'success',
        title: 'Berhasil!',
        text: response.message,
        timer: 2000,
        showConfirmButton: false
      })
      
      modalInstance.hide()
      loadMahasiswa()
      updateStats()
    }
  } catch (error) {
    console.error('Error saving mahasiswa:', error)
    await Swal.fire({
      icon: 'error',
      title: 'Gagal!',
      text: error.message || 'Gagal menyimpan data mahasiswa',
    })
  } finally {
    saving.value = false
  }
}

const confirmDelete = async (mhs) => {
  const result = await Swal.fire({
    title: 'Hapus Mahasiswa?',
    text: `Apakah Anda yakin ingin menghapus mahasiswa ${mhs.full_name} (${mhs.npm})?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Ya, Hapus!',
    cancelButtonText: 'Batal'
  })

  if (result.isConfirmed) {
    try {
      const response = await deleteMahasiswa(mhs.id)
      if (response.success) {
        await Swal.fire({
          icon: 'success',
          title: 'Terhapus!',
          text: response.message,
          timer: 2000,
          showConfirmButton: false
        })
        loadMahasiswa()
        updateStats()
      }
    } catch (error) {
      console.error('Error deleting mahasiswa:', error)
      await Swal.fire({
        icon: 'error',
        title: 'Gagal!',
        text: error.message || 'Gagal menghapus data mahasiswa',
      })
    }
  }
}

const confirmResetPassword = async (mhs) => {
  const result = await Swal.fire({
    title: 'Reset Password?',
    text: `Reset password untuk ${mhs.full_name} (${mhs.npm})?\n\nPassword akan di-reset dan mahasiswa harus set password baru.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#f59e0b',
    cancelButtonColor: '#6b7280',
    confirmButtonText: 'Ya, Reset!',
    cancelButtonText: 'Batal'
  })

  if (result.isConfirmed) {
    try {
      const response = await adminResetPassword(mhs.id)
      if (response.success) {
        await Swal.fire({
          icon: 'success',
          title: 'Berhasil!',
          text: response.message,
          timer: 2500,
          showConfirmButton: false
        })
      }
    } catch (error) {
      console.error('Error resetting password:', error)
      await Swal.fire({
        icon: 'error',
        title: 'Gagal!',
        text: error.message || 'Gagal reset password',
      })
    }
  }
}

const showBulkUploadModal = () => {
  selectedFile.value = null
  bulkModalInstance.show()
}

const handleFileSelect = (event) => {
  selectedFile.value = event.target.files[0]
}

const downloadTemplate = () => {
  // Create a new workbook
  const wb = XLSX.utils.book_new()
  
  // Create worksheet data with headers in row 1
  const wsData = [
    ['npm', 'nama_lengkap'], // A1 = npm, B1 = nama_lengkap
    ['2210631170056', 'ANUGRAH DAMARIS HAKIM'],
    ['2210631170058', 'BENEDICT RADITYA PRADIPTA GINTING'],
    ['2210631250056', 'ISA AL GHIFARY AHMAD'],
  ]
  
  // Convert array to worksheet
  const ws = XLSX.utils.aoa_to_sheet(wsData)
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'Template Mahasiswa')
  
  // Generate Excel file and trigger download
  XLSX.writeFile(wb, 'template_mahasiswa.xlsx')
  
  Swal.fire({
    icon: 'success',
    title: 'Template Berhasil Diunduh',
    text: 'Silakan isi data mahasiswa sesuai format template',
    timer: 2000,
    showConfirmButton: false
  })
}

const uploadBulk = async () => {
  if (!selectedFile.value) {
    await Swal.fire({
      icon: 'warning',
      title: 'File Tidak Dipilih',
      text: 'Pilih file Excel terlebih dahulu',
    })
    return
  }
  
  uploading.value = true
  try {
    const response = await createMahasiswaBulk(selectedFile.value)
    if (response.success) {
      const summary = response.data.summary
      const details = response.data.details
      
      // Build detailed HTML message
      let htmlContent = `
        <div style="text-align: left;">
          <h5 style="margin-bottom: 15px; color: #1e293b;">📊 Ringkasan Upload</h5>
          <table style="width: 100%; margin-bottom: 20px; border-collapse: collapse;">
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 8px 0;"><strong>Total Baris:</strong></td>
              <td style="text-align: right;">${summary.total_rows}</td>
            </tr>
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 8px 0; color: #10b981;"><strong>✅ Berhasil:</strong></td>
              <td style="text-align: right; color: #10b981;"><strong>${summary.success_count}</strong></td>
            </tr>
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 8px 0; color: #f59e0b;"><strong>⚠️ Duplikat:</strong></td>
              <td style="text-align: right; color: #f59e0b;"><strong>${summary.duplicate_count}</strong></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #ef4444;"><strong>❌ Gagal:</strong></td>
              <td style="text-align: right; color: #ef4444;"><strong>${summary.failed_count}</strong></td>
            </tr>
          </table>
      `
      
      // Add failed/duplicate details if exists
      if (details.failed.length > 0 || details.duplicate.length > 0) {
        htmlContent += '<div style="max-height: 300px; overflow-y: auto; text-align: left;">'
        
        // Duplicate details
        if (details.duplicate.length > 0) {
          htmlContent += '<h6 style="color: #f59e0b; margin-top: 15px;">⚠️ Data Duplikat:</h6>'
          htmlContent += '<ul style="margin: 10px 0; padding-left: 20px; font-size: 0.9em;">'
          details.duplicate.forEach(item => {
            htmlContent += `
              <li style="margin-bottom: 8px;">
                <strong>Baris ${item.row}:</strong> ${item.npm} - ${item.full_name}
                <br><span style="color: #64748b; font-size: 0.85em;">${item.error}</span>
              </li>
            `
          })
          htmlContent += '</ul>'
        }
        
        // Failed details
        if (details.failed.length > 0) {
          htmlContent += '<h6 style="color: #ef4444; margin-top: 15px;">❌ Data Gagal:</h6>'
          htmlContent += '<ul style="margin: 10px 0; padding-left: 20px; font-size: 0.9em;">'
          details.failed.forEach(item => {
            htmlContent += `
              <li style="margin-bottom: 8px;">
                <strong>Baris ${item.row}:</strong> ${item.npm} - ${item.full_name}
                <br><span style="color: #64748b; font-size: 0.85em;">${item.error}</span>
              </li>
            `
          })
          htmlContent += '</ul>'
        }
        
        htmlContent += '</div>'
      }
      
      htmlContent += '</div>'
      
      // Show result with appropriate icon
      const icon = summary.failed_count === 0 && summary.duplicate_count === 0 ? 'success' : 'info'
      const title = summary.failed_count === 0 && summary.duplicate_count === 0 
        ? 'Upload Berhasil!' 
        : 'Upload Selesai'
      
      await Swal.fire({
        icon: icon,
        title: title,
        html: htmlContent,
        width: '600px',
        confirmButtonText: 'OK',
        customClass: {
          popup: 'bulk-upload-result'
        }
      })
      
      bulkModalInstance.hide()
      loadMahasiswa()
      updateStats()
    }
  } catch (error) {
    console.error('Error uploading bulk:', error)
    await Swal.fire({
      icon: 'error',
      title: 'Gagal Upload',
      text: error.message || 'Gagal upload data mahasiswa',
    })
  } finally {
    uploading.value = false
  }
}

const getStatusBadgeClass = (status) => {
  const classes = {
    dps: 'bg-secondary',
    dpt: 'bg-success',
    voted: 'bg-primary',
    tidak_mendaftar: 'bg-warning text-dark',
    tidak_memilih: 'bg-info',
    suara_tidak_sah: 'bg-dark'
  }
  return classes[status] || 'bg-secondary'
}

const getStatusLabel = (status) => {
  const labels = {
    dps: 'DPS',
    dpt: 'DPT',
    voted: 'Sudah Memilih',
    tidak_mendaftar: 'Tidak Mendaftar',
    tidak_memilih: 'Tidak Memilih',
    suara_tidak_sah: 'Suara Tidak Sah'
  }
  return labels[status] || status
}

// Lifecycle
onMounted(() => {
  loadMahasiswa()
  updateStats()
  
  // Initialize modals
  modalInstance = new Modal(mahasiswaModal.value)
  bulkModalInstance = new Modal(bulkUploadModal.value)
})
</script>

<style scoped>
.admin-page {
  animation: fadeIn 0.5s ease-out;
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
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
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
  display: flex;
  align-items: center;
  gap: 1rem;
  color: white;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stats-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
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

.bg-gradient-danger {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

/* Additional gradients for new status cards */
.bg-gradient-warning {
  background: linear-gradient(135deg, #f59e0b 0%, #f97316 100%);
}

.bg-gradient-dark {
  background: linear-gradient(135deg, #374151 0%, #111827 100%);
}

.stats-icon {
  font-size: 2.5rem;
  opacity: 0.9;
  flex-shrink: 0;
}

.stats-content h3 {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
  line-height: 1;
}

.stats-content p {
  font-size: 0.875rem;
  margin: 0.25rem 0 0;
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
  border-bottom: 1px solid #e5e7eb;
}

.card-footer {
  border-top: 1px solid #e5e7eb;
}

/* Form Controls */
.form-control,
.form-select {
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
}

.form-control:focus,
.form-select:focus {
  border-color: #10b981;
  box-shadow: 0 0 0 0.2rem rgba(16, 185, 129, 0.15);
}

.input-group-text {
  border-radius: 10px 0 0 10px;
}

/* Buttons */
.btn {
  border-radius: 10px;
  padding: 0.5rem 1rem;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-group-sm > .btn {
  padding: 0.25rem 0.5rem;
}

/* Table */
.table {
  font-size: 0.9rem;
}

.table thead th {
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.5px;
  color: #64748b;
  border-bottom: 2px solid #e5e7eb;
}

.table tbody tr {
  transition: all 0.3s ease;
}

.table tbody tr:hover {
  background-color: #f8fafc;
  transform: scale(1.01);
}

/* Badges */
.badge {
  padding: 0.35rem 0.65rem;
  font-weight: 500;
  border-radius: 6px;
  font-size: 0.75rem;
}

/* Pagination */
.pagination {
  gap: 0.25rem;
}

.page-link {
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  color: #64748b;
  padding: 0.5rem 0.75rem;
  transition: all 0.3s ease;
}

.page-link:hover {
  background-color: #f8fafc;
  border-color: #10b981;
  color: #10b981;
}

.page-item.active .page-link {
  background-color: #10b981;
  border-color: #10b981;
  color: white;
}

.page-item.disabled .page-link {
  opacity: 0.5;
  pointer-events: none;
}

/* Modal */
.modal-content {
  border-radius: 16px;
  border: none;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  border-bottom: 1px solid #e5e7eb;
  padding: 1.25rem 1.5rem;
}

.modal-title {
  font-weight: 600;
  color: #1e293b;
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  border-top: 1px solid #e5e7eb;
  padding: 1rem 1.5rem;
}

/* Alert */
.alert {
  border-radius: 10px;
  border: none;
}

/* SweetAlert Custom Styles */
:deep(.bulk-upload-result) {
  font-family: inherit;
}

:deep(.bulk-upload-result .swal2-html-container) {
  max-height: 500px;
  overflow-y: auto;
  text-align: left;
}

:deep(.bulk-upload-result h5) {
  font-size: 1.1rem;
  font-weight: 600;
}

:deep(.bulk-upload-result h6) {
  font-size: 1rem;
  font-weight: 600;
  margin-top: 1rem;
}

:deep(.bulk-upload-result table) {
  font-size: 0.95rem;
}

:deep(.bulk-upload-result ul) {
  list-style: none;
  padding-left: 0;
}

:deep(.bulk-upload-result ul li) {
  padding: 8px 12px;
  margin-bottom: 8px;
  background: #f8fafc;
  border-radius: 6px;
  border-left: 3px solid #cbd5e1;
}

/* Responsive */
@media (max-width: 991.98px) {
  .stats-card {
    padding: 1.25rem;
  }
  
  .stats-icon {
    font-size: 2rem;
  }
  
  .stats-content h3 {
    font-size: 1.5rem;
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
  
  .stats-card {
    padding: 1rem;
  }
  
  .card-header .row {
    gap: 0.75rem;
  }
  
  .card-header .col-lg-4,
  .card-header .col-lg-8 {
    width: 100%;
  }
  
  .table-responsive {
    font-size: 0.8rem;
  }
  
  .btn-group-sm > .btn {
    padding: 0.2rem 0.4rem;
    font-size: 0.75rem;
  }
}

@media (max-width: 575.98px) {
  .admin-page {
    padding: 0 0.5rem;
  }
  
  .stats-content h3 {
    font-size: 1.25rem;
  }
  
  .stats-content p {
    font-size: 0.75rem;
  }
  
  .card-header,
  .card-body,
  .card-footer {
    padding: 1rem;
  }
}
</style>
