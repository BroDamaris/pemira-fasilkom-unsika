<template>
  <div class="peserta-page">
    <!-- Page Header - International Standard -->
    <section class="page-header">
      <div class="hero-overlay"></div>
      <div class="container hero-container">
        <div class="row justify-content-center">
          <div class="col-lg-8 text-center">
            <span class="hero-eyebrow d-inline-block mb-3">
              <i class="bi bi-people me-2"></i>Data Mahasiswa
            </span>
            <h1 class="hero-title display-2 fw-bold mb-3">
              Data <span class="text-gradient">Peserta</span>
            </h1>
            <p class="hero-description lead mb-0">
              Daftar mahasiswa yang terdaftar sebagai pemilih PEMIRA 2025
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Main Content -->
    <section class="py-5">
      <div class="container">
        <!-- Search and Filter Section -->
        <div class="card mb-4 border-0 shadow-sm">
          <div class="card-body">
            <div class="row g-3">
              <!-- Search Input -->
              <div class="col-md-6 col-lg-4">
                <div class="input-group">
                  <span class="input-group-text bg-white">
                    <i class="bi bi-search"></i>
                  </span>
                  <input 
                    type="text" 
                    class="form-control" 
                    placeholder="Cari NPM atau Nama..."
                    v-model="filters.search"
                    @input="handleSearchInput"
                  >
                </div>
              </div>

              <!-- Status Filter -->
              <div class="col-md-6 col-lg-2">
                <select 
                  class="form-select" 
                  v-model="filters.status"
                  @change="applyFilters"
                >
                  <option value="">Semua Status</option>
                  <option value="dps">DPS</option>
                  <option value="tidak_mendaftar">Tidak Mendaftar</option>
                  <option value="dpt">DPT</option>
                  <option value="tidak_memilih">Tidak Memilih</option>
                  <option value="voted">Voted</option>
                  <option value="suara_tidak_sah">Suara Tidak Sah</option>
                </select>
              </div>

              <!-- Prodi Filter -->
              <div class="col-md-6 col-lg-3">
                <select 
                  class="form-select" 
                  v-model="filters.prodi"
                  @change="applyFilters"
                >
                  <option value="">Semua Prodi</option>
                  <option value="Informatika">Informatika</option>
                  <option value="Sistem Informasi">Sistem Informasi</option>
                </select>
              </div>

              <!-- Angkatan Filter -->
              <div class="col-md-6 col-lg-3">
                <select 
                  class="form-select" 
                  v-model="filters.angkatan"
                  @change="applyFilters"
                >
                  <option value="">Semua Angkatan</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                  <option value="2022">2022</option>
                  <option value="2021">2021</option>
                  <option value="2020">2020</option>
                  <option value="2019">2019</option>
                </select>
              </div>
            </div>

            <!-- Reset Filter Button -->
            <div class="row mt-3">
              <div class="col-12">
                <button 
                  class="btn btn-outline-secondary btn-sm"
                  @click="resetFilters"
                  v-if="hasActiveFilters"
                >
                  <i class="bi bi-x-circle me-2"></i>Reset Filter
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="mt-3 text-muted">Memuat data peserta...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="alert alert-danger" role="alert">
          <i class="bi bi-exclamation-triangle-fill me-2"></i>
          {{ error }}
        </div>

        <!-- Data Table -->
        <div v-else>
          <!-- Stats Info -->
          <div class="card mb-3 border-0 shadow-sm">
            <div class="card-body py-2">
              <div class="d-flex justify-content-between align-items-center flex-wrap">
                <div class="text-muted">
                  <i class="bi bi-people-fill me-2"></i>
                  Menampilkan <strong>{{ mahasiswaList.length }}</strong> dari 
                  <strong>{{ pagination.total_data }}</strong> peserta
                </div>
                <div class="text-muted small">
                  Halaman {{ pagination.page }} dari {{ pagination.total_pages }}
                </div>
              </div>
            </div>
          </div>

          <!-- Table Card -->
          <div class="card border-0 shadow-sm">
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-hover mb-0">
                  <thead class="table-light">
                    <tr>
                      <th scope="col" class="text-center" style="width: 50px;">#</th>
                      <th scope="col">NPM</th>
                      <th scope="col">Nama Lengkap</th>
                      <th scope="col">Email</th>
                      <th scope="col">Prodi</th>
                      <th scope="col" class="text-center">Angkatan</th>
                      <th scope="col" class="text-center">Status</th>
                      <th scope="col" class="text-center">Bukti Foto</th>
                    </tr>
                  </thead>
                  <tbody>
                    <!-- Empty State -->
                    <tr v-if="!mahasiswaList || mahasiswaList.length === 0">
                      <td colspan="8" class="text-center py-5 text-muted">
                        <i class="bi bi-inbox fs-1 d-block mb-3"></i>
                        <p class="mb-0">Tidak ada data peserta ditemukan</p>
                      </td>
                    </tr>

                    <!-- Data Rows -->
                    <tr v-for="(mahasiswa, index) in mahasiswaList" :key="mahasiswa.id">
                      <td class="text-center">
                        {{ (pagination.page - 1) * pagination.limit + index + 1 }}
                      </td>
                      <td>
                        <span class="font-monospace">{{ mahasiswa.npm }}</span>
                      </td>
                      <td>
                        <strong>{{ mahasiswa.full_name }}</strong>
                      </td>
                      <td>
                        <small class="text-muted">{{ mahasiswa.email }}</small>
                      </td>
                      <td>
                        <span :class="getProdiClass(mahasiswa.prodi)">
                          {{ mahasiswa.prodi }}
                        </span>
                      </td>
                      <td class="text-center">
                        <span class="badge bg-secondary">{{ mahasiswa.angkatan }}</span>
                      </td>
                      <td class="text-center">
                        <span :class="getStatusClass(mahasiswa.status)">
                          {{ formatStatus(mahasiswa.status) }}
                        </span>
                      </td>
                      <td class="text-center">
                        <button 
                          v-if="(mahasiswa.status === 'voted' || mahasiswa.status === 'suara_tidak_sah') && mahasiswa.bukti_foto" 
                          @click="showPhotoModal(mahasiswa.bukti_foto)"
                          class="btn btn-sm btn-outline-primary"
                          title="Lihat Bukti Foto"
                        >
                          <i class="bi bi-image"></i>
                        </button>
                        <span v-else class="text-muted">-</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div class="mt-4" v-if="pagination.total_pages > 1">
            <nav aria-label="Page navigation">
              <ul class="pagination justify-content-center">
                <!-- Previous Button -->
                <li class="page-item" :class="{ disabled: pagination.page === 1 }">
                  <a 
                    class="page-link" 
                    href="#" 
                    @click.prevent="changePage(pagination.page - 1)"
                    aria-label="Previous"
                  >
                    <span aria-hidden="true">&laquo;</span>
                  </a>
                </li>

                <!-- Page Numbers -->
                <li 
                  class="page-item" 
                  v-for="page in visiblePages" 
                  :key="page"
                  :class="{ active: pagination.page === page }"
                >
                  <a 
                    class="page-link" 
                    href="#" 
                    @click.prevent="changePage(page)"
                  >
                    {{ page }}
                  </a>
                </li>

                <!-- Next Button -->
                <li class="page-item" :class="{ disabled: pagination.page === pagination.total_pages }">
                  <a 
                    class="page-link" 
                    href="#" 
                    @click.prevent="changePage(pagination.page + 1)"
                    aria-label="Next"
                  >
                    <span aria-hidden="true">&raquo;</span>
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </section>

    <!-- Photo Modal -->
    <div class="modal fade" id="photoModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Bukti Foto</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body text-center p-0 bg-dark">
            <img v-if="selectedPhoto" :src="selectedPhoto" class="img-fluid" alt="Bukti Foto" style="max-height: 80vh;">
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

import { getAllMahasiswa } from '../api/mahasiswaService'
import { Modal } from 'bootstrap'

// State
const loading = ref(false)
const error = ref(null)
const mahasiswaList = ref([])
const pagination = ref({
  page: 1,
  limit: 10,
  total_data: 0,
  total_pages: 0
})

const filters = ref({
  search: '',
  status: '',
  prodi: '',
  angkatan: ''
})



const selectedPhoto = ref(null)
let photoModal = null

let searchTimeout = null

// Computed
const hasActiveFilters = computed(() => {
  return filters.value.search || filters.value.status || filters.value.prodi || filters.value.angkatan
})

const visiblePages = computed(() => {
  const pages = []
  const current = pagination.value.page
  const total = pagination.value.total_pages
  
  if (total <= 7) {
    // Show all pages if 7 or less
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    // Always show first page
    pages.push(1)
    
    if (current > 3) {
      pages.push('...')
    }
    
    // Show pages around current page
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
      pages.push(i)
    }
    
    if (current < total - 2) {
      pages.push('...')
    }
    
    // Always show last page
    pages.push(total)
  }
  
  return pages
})

// Methods
const fetchMahasiswa = async () => {
  loading.value = true
  error.value = null

  try {
    const params = {
      page: pagination.value.page,
      limit: pagination.value.limit
    }

    // Add filters if set
    if (filters.value.search) params.search = filters.value.search
    if (filters.value.status) params.status = filters.value.status
    if (filters.value.prodi) params.prodi = filters.value.prodi
    if (filters.value.angkatan) params.angkatan = filters.value.angkatan

    const response = await getAllMahasiswa(params)
    
    if (response.success) {
      mahasiswaList.value = response.data.data
      pagination.value = response.data.pagination
    } else {
      error.value = response.message || 'Gagal memuat data peserta'
    }
  } catch (err) {
    console.error('Error fetching mahasiswa:', err)
    error.value = err.message || 'Gagal memuat data peserta. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}

const handleSearchInput = () => {
  // Debounce search
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }
  
  searchTimeout = setTimeout(() => {
    pagination.value.page = 1 // Reset to first page on new search
    fetchMahasiswa()
  }, 500)
}

const applyFilters = () => {
  pagination.value.page = 1 // Reset to first page on filter change
  fetchMahasiswa()
}

const resetFilters = () => {
  filters.value = {
    search: '',
    status: '',
    prodi: '',
    angkatan: ''
  }
  pagination.value.page = 1
  fetchMahasiswa()
}

const changePage = (page) => {
  if (page < 1 || page > pagination.value.total_pages) return
  pagination.value.page = page
  fetchMahasiswa()
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const formatStatus = (status) => {
  const statusMap = {
    'dps': 'DPS',
    'tidak_mendaftar': 'Tidak Mendaftar',
    'dpt': 'DPT',
    'tidak_memilih': 'Tidak Memilih',
    'voted': 'Voted',
    'suara_tidak_sah': 'Suara Tidak Sah'
  }
  return statusMap[status] || status
}

const getStatusClass = (status) => {
  const statusClasses = {
    'dps': 'badge bg-secondary',
    'tidak_mendaftar': 'badge bg-warning text-dark',
    'dpt': 'badge bg-info text-dark',
    'tidak_memilih': 'badge bg-warning text-dark',
    'voted': 'badge bg-success',
    'suara_tidak_sah': 'badge bg-danger'
  }
  return statusClasses[status] || 'badge bg-secondary'
}

const getProdiClass = (prodi) => {
  if (prodi === 'Informatika') {
    return 'badge bg-primary'
  } else if (prodi === 'Sistem Informasi') {
    return 'badge bg-info text-dark'
  }
  return 'badge bg-secondary'
}

const showPhotoModal = (url) => {
  selectedPhoto.value = url
  const modalElement = document.getElementById('photoModal')
  if (modalElement) {
    photoModal = new Modal(modalElement)
    photoModal.show()
  }
}

// Lifecycle
onMounted(() => {
  fetchMahasiswa()
})
</script>

<style scoped>
/* Page Header - International Standard */
.page-header {
  position: relative;
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #003d82 0%, #0052a8 50%, #003d82 100%);
  background-size: cover;
  background-position: center;
  overflow: hidden;
}

.page-header::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('@/assets/images/UNSIKA.jpg') center/cover no-repeat;
  opacity: 0.15;
  z-index: 0;
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    135deg,
    rgba(0, 61, 130, 0.95) 0%,
    rgba(0, 82, 168, 0.92) 50%,
    rgba(212, 175, 55, 0.15) 100%
  );
  z-index: 1;
}

.hero-container {
  position: relative;
  z-index: 2;
  padding-top: 60px;
  padding-bottom: 60px;
}

.hero-eyebrow {
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: #d4af37;
  background: rgba(212, 175, 55, 0.1);
  padding: 8px 20px;
  border-radius: 50px;
  border: 1px solid rgba(212, 175, 55, 0.3);
  backdrop-filter: blur(10px);
}

.hero-title {
  font-size: clamp(2rem, 6vw, 3.5rem);
  font-weight: 900;
  line-height: 1.2;
  color: white;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  letter-spacing: -1px;
}

.text-gradient {
  background: linear-gradient(135deg, #d4af37 0%, #f4d03f 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-description {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1.125rem;
  max-width: 600px;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .page-header {
    min-height: 40vh;
  }
  
  .hero-container {
    padding-top: 40px;
    padding-bottom: 40px;
  }
}

.card {
  transition: all 0.3s ease;
}

.table thead th {
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.85rem;
  letter-spacing: 0.5px;
  padding: 1rem;
  border-bottom: 2px solid #dee2e6;
}

.table tbody td {
  padding: 1rem;
  vertical-align: middle;
}

.table tbody tr {
  transition: background-color 0.2s ease;
}

.table tbody tr:hover {
  background-color: rgba(0, 61, 130, 0.05);
}

.badge {
  padding: 0.4rem 0.8rem;
  font-weight: 500;
  font-size: 0.75rem;
}

.input-group-text {
  border-right: none;
}

.input-group .form-control {
  border-left: none;
}

.input-group .form-control:focus {
  border-left: none;
  box-shadow: none;
}

.pagination .page-link {
  color: #003d82;
  border: 1px solid #dee2e6;
  margin: 0 2px;
  border-radius: 4px;
}

.pagination .page-item.active .page-link {
  background-color: #003d82;
  border-color: #003d82;
  color: white;
}

.pagination .page-link:hover {
  background-color: #f8f9fa;
  color: #002957;
}

@media (max-width: 768px) {
  .table {
    font-size: 0.875rem;
  }
  
  .table thead th,
  .table tbody td {
    padding: 0.75rem 0.5rem;
  }
}
</style>
