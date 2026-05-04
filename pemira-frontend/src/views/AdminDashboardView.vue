<template>
  <div class="admin-dashboard">
    <!-- Page Header -->
    <div class="page-header mb-4">
      <h2 class="mb-1">
        <i class="bi bi-speedometer2 me-2"></i>
        Dashboard Admin
      </h2>
      <p class="text-muted mb-0">Selamat datang di Panel Admin PEMIRA Fasilkom Unsika</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-3 text-muted">Memuat data...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="alert alert-danger" role="alert">
      <i class="bi bi-exclamation-triangle me-2"></i>
      {{ error }}
    </div>

    <!-- Dashboard Content -->
    <div v-else-if="currentUser">
      <!-- User Info Card -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="card border-0 shadow-sm">
            <div class="card-body p-3 p-md-4">
              <div class="row align-items-center g-3">
                <div class="col-auto">
                  <div class="user-avatar-large">
                    <i class="bi bi-person-circle"></i>
                  </div>
                </div>
                <div class="col">
                  <h4 class="mb-2 fs-5 fs-md-4">{{ currentUser.full_name }}</h4>
                  <div class="d-flex flex-column flex-sm-row flex-wrap gap-2 gap-sm-3 align-items-start align-items-sm-center">
                    <span class="badge" :class="getRoleBadgeClass(currentUser.role)">
                      <i class="bi bi-shield-check me-1"></i>
                      {{ getRoleLabel(currentUser.role) }}
                    </span>
                    <span class="text-muted small">
                      <i class="bi bi-envelope me-1"></i>
                      <span class="d-inline d-sm-inline user-email">{{ currentUser.email }}</span>
                    </span>
                    <span class="text-muted small">
                      <i class="bi bi-person-badge me-1"></i>
                      NPM: {{ currentUser.npm }}
                    </span>
                  </div>
                </div>
                <div class="col-12 col-md-auto mt-3 mt-md-0">
                  <button class="btn btn-outline-primary w-100 w-md-auto" @click="refreshUserData">
                    <i class="bi bi-arrow-clockwise me-2"></i>
                    <span class="d-none d-sm-inline">Refresh Data</span>
                    <span class="d-inline d-sm-none">Refresh</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Info Details -->
      <div class="row mb-4">
        <div class="col-lg-6 mb-3 mb-lg-0">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-header bg-transparent border-0 pt-3 pt-md-4 px-3 px-md-4">
              <h5 class="mb-0 fs-6 fs-md-5">
                <i class="bi bi-info-circle me-2 text-primary"></i>
                Informasi Akun
              </h5>
            </div>
            <div class="card-body px-3 px-md-4 pb-3 pb-md-4">
              <div class="table-responsive">
                <table class="table table-borderless mb-0">
                  <tbody>
                    <tr>
                      <td class="text-muted small" width="40%">ID User</td>
                      <td>
                        <code class="bg-light px-2 py-1 rounded small">{{ currentUser.id }}</code>
                      </td>
                    </tr>
                    <tr>
                      <td class="text-muted small">NPM</td>
                      <td class="small"><strong>{{ currentUser.npm }}</strong></td>
                    </tr>
                    <tr>
                      <td class="text-muted small">Nama Lengkap</td>
                      <td class="small"><strong>{{ currentUser.full_name }}</strong></td>
                    </tr>
                    <tr>
                      <td class="text-muted small">Email</td>
                      <td class="small text-break">{{ currentUser.email }}</td>
                    </tr>
                    <tr>
                      <td class="text-muted small">Program Studi</td>
                      <td class="small">{{ currentUser.prodi }}</td>
                    </tr>
                    <tr>
                      <td class="text-muted small">Angkatan</td>
                      <td class="small">{{ currentUser.angkatan }}</td>
                    </tr>
                    <tr>
                      <td class="text-muted small">Role</td>
                      <td>
                        <span class="badge small" :class="getRoleBadgeClass(currentUser.role)">
                          {{ getRoleLabel(currentUser.role) }}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-header bg-transparent border-0 pt-3 pt-md-4 px-3 px-md-4">
              <h5 class="mb-0 fs-6 fs-md-5">
                <i class="bi bi-clock-history me-2 text-success"></i>
                Aktivitas Akun
              </h5>
            </div>
            <div class="card-body px-3 px-md-4 pb-3 pb-md-4">
              <div class="table-responsive">
                <table class="table table-borderless mb-0">
                  <tbody>
                    <tr>
                      <td class="text-muted small" width="40%">Dibuat Pada</td>
                      <td class="small">{{ formatDate(currentUser.created_at) }}</td>
                    </tr>
                    <!-- <tr>
                      <td class="text-muted small">Terakhir Diperbarui</td>
                      <td class="small">{{ formatDate(currentUser.updated_at) }}</td>
                    </tr> -->
                    <tr>
                      <td class="text-muted small">Status Login</td>
                      <td>
                        <span class="badge bg-success small">
                          <i class="bi bi-check-circle me-1"></i>
                          Aktif
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td class="text-muted small">Sesi Login</td>
                      <td class="small">{{ loginTime }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="alert alert-info mt-3 mb-0">
                <i class="bi bi-info-circle me-2"></i>
                <small>Jangan lupa logout setelah selesai menggunakan sistem admin.</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Access Cards -->
      <div class="row mb-4">
        <div class="col-12 mb-3">
          <h5 class="mb-3 fs-6 fs-md-5">
            <i class="bi bi-lightning-charge me-2"></i>
            Akses Cepat
          </h5>
        </div>

        <!-- Kandidat: superadmin, kpum -->
        <div class="col-6 col-md-4 col-lg-4 mb-3" v-if="hasAccess(['superadmin', 'kpum'])">
          <router-link to="/admin/candidates" class="card border-0 shadow-sm quick-card">
            <div class="card-body text-center py-3 py-md-4">
              <div class="quick-icon bg-primary bg-opacity-10 text-primary">
                <i class="bi bi-people"></i>
              </div>
              <h6 class="mt-2 mt-md-3 mb-1 fs-7 fs-md-6">Kelola Kandidat</h6>
              <p class="text-muted small mb-0 d-none d-md-block">Tambah & edit data kandidat</p>
            </div>
          </router-link>
        </div>

        <!-- Data Mahasiswa: superadmin, kpum -->
        <div class="col-6 col-md-4 col-lg-4 mb-3" v-if="hasAccess(['superadmin', 'kpum'])">
          <router-link to="/admin/mahasiswa" class="card border-0 shadow-sm quick-card">
            <div class="card-body text-center py-3 py-md-4">
              <div class="quick-icon bg-success bg-opacity-10 text-success">
                <i class="bi bi-person-badge"></i>
              </div>
              <h6 class="mt-2 mt-md-3 mb-1 fs-7 fs-md-6">Data Mahasiswa</h6>
              <p class="text-muted small mb-0 d-none d-md-block">Kelola data pemilih</p>
            </div>
          </router-link>
        </div>

        <!-- Jadwal: superadmin, kpum -->
        <div class="col-6 col-md-4 col-lg-4 mb-3" v-if="hasAccess(['superadmin', 'kpum'])">
          <router-link to="/admin/schedules" class="card border-0 shadow-sm quick-card">
            <div class="card-body text-center py-3 py-md-4">
              <div class="quick-icon bg-warning bg-opacity-10 text-warning">
                <i class="bi bi-calendar-event"></i>
              </div>
              <h6 class="mt-2 mt-md-3 mb-1 fs-7 fs-md-6">Jadwal Pemira</h6>
              <p class="text-muted small mb-0 d-none d-md-block">Atur timeline kegiatan</p>
            </div>
          </router-link>
        </div>

        <!-- Voting: superadmin, kpum -->
        <div class="col-6 col-md-4 col-lg-4 mb-3" v-if="hasAccess(['superadmin', 'kpum'])">
          <router-link to="/admin/voting" class="card border-0 shadow-sm quick-card">
            <div class="card-body text-center py-3 py-md-4">
              <div class="quick-icon bg-danger bg-opacity-10 text-danger">
                <i class="bi bi-box-seam"></i>
              </div>
              <h6 class="mt-2 mt-md-3 mb-1 fs-7 fs-md-6">Voting</h6>
              <p class="text-muted small mb-0 d-none d-md-block">Verifikasi Hasil voting</p>
            </div>
          </router-link>
        </div>

        <!-- Laporan: superadmin, panwas -->
        <div class="col-6 col-md-4 col-lg-4 mb-3" v-if="hasAccess(['superadmin', 'panwas'])">
          <router-link to="/admin/reports" class="card border-0 shadow-sm quick-card">
            <div class="card-body text-center py-3 py-md-4">
              <div class="quick-icon bg-info bg-opacity-10 text-info">
                <i class="bi bi-file-earmark-bar-graph"></i>
              </div>
              <h6 class="mt-2 mt-md-3 mb-1 fs-7 fs-md-6">Laporan</h6>
              <p class="text-muted small mb-0 d-none d-md-block">Kelola laporan Pelanggaran</p>
            </div>
          </router-link>
        </div>
        
        <!-- Laporan: superadmin, panwas -->
        <div class="col-6 col-md-4 col-lg-4 mb-3" v-if="hasAccess(['superadmin', 'panwas'])">
          <router-link to="/admin/audit-logs" class="card border-0 shadow-sm quick-card">
            <div class="card-body text-center py-3 py-md-4">
              <div class="quick-icon bg-info bg-opacity-10 text-warning">
                <i class="bi bi-display"></i>
              </div>
              <h6 class="mt-2 mt-md-3 mb-1 fs-7 fs-md-6">Audit Logs</h6>
              <p class="text-muted small mb-0 d-none d-md-block">Monitor aktivitas admin dan mahasiswa</p>
            </div>
          </router-link>
        </div>

        <!-- Kelola Admin: superadmin only -->
        <div class="col-6 col-md-4 col-lg-4 mb-3" v-if="hasAccess(['superadmin'])">
          <router-link to="/admin/users" class="card border-0 shadow-sm quick-card">
            <div class="card-body text-center py-3 py-md-4">
              <div class="quick-icon bg-dark bg-opacity-10 text-dark">
                <i class="bi bi-person-gear"></i>
              </div>
              <h6 class="mt-2 mt-md-3 mb-1 fs-7 fs-md-6">Kelola Admin</h6>
              <p class="text-muted small mb-0 d-none d-md-block">Manajemen user admin</p>
            </div>
          </router-link>
        </div>
      </div>

      <!-- Role Info -->
      <div class="row">
        <div class="col-12">
          <div class="card border-0 shadow-sm" :class="getRoleCardClass(currentUser.role)">
            <div class="card-body p-3 p-md-4">
              <h6 class="mb-3 fs-6">
                <i class="bi bi-info-circle me-2"></i>
                Hak Akses {{ getRoleLabel(currentUser.role) }}
              </h6>
              <div class="role-permissions">
                <div v-for="permission in getRolePermissions(currentUser.role)" :key="permission" class="permission-item">
                  <i class="bi bi-check-circle text-success me-2"></i>
                  <span class="small">{{ permission }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getCurrentAdmin } from '@/api/authService'

const loading = ref(true)
const error = ref(null)
const currentUser = ref(null)
const loginTime = ref('')

onMounted(async () => {
  await fetchUserData()
  loginTime.value = new Date().toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  })
})

const fetchUserData = async () => {
  loading.value = true
  error.value = null
  
  try {
    console.log('Fetching current user data...')
    currentUser.value = await getCurrentAdmin()
    console.log('User data loaded:', currentUser.value)
  } catch (err) {
    console.error('Error fetching user data:', err)
    error.value = err.message || 'Gagal memuat data user'
    
    // If error is auth related, redirect to login
    if (err.message.includes('expired') || err.message.includes('token')) {
      setTimeout(() => {
        window.location.href = '/admin'
      }, 2000)
    }
  } finally {
    loading.value = false
  }
}

const refreshUserData = async () => {
  await fetchUserData()
}

const isSuperAdmin = computed(() => {
  return currentUser.value?.role === 'superadmin'
})

/**
 * Check if current user has access to specific roles
 * @param {Array} roles - Array of allowed roles
 * @returns {boolean}
 */
const hasAccess = (roles) => {
  if (!currentUser.value || !currentUser.value.role) {
    return false
  }
  return roles.includes(currentUser.value.role)
}

const getRoleLabel = (role) => {
  const labels = {
    superadmin: 'Super Admin',
    kpum: 'KPUM',
    panwas: 'Panwas'
  }
  return labels[role] || role
}

const getRoleBadgeClass = (role) => {
  const classes = {
    superadmin: 'bg-danger',
    kpum: 'bg-primary',
    panwas: 'bg-warning text-dark'
  }
  return classes[role] || 'bg-secondary'
}

const getRoleCardClass = (role) => {
  const classes = {
    superadmin: 'border-danger border-2',
    kpum: 'border-primary border-2',
    panwas: 'border-warning border-2'
  }
  return classes[role] || ''
}

const getRolePermissions = (role) => {
  const permissions = {
    superadmin: [
      'Akses penuh ke seluruh sistem',
      'Kelola semua data admin (KPUM & Panwas)',
      'Kelola kandidat dan mahasiswa',
      'Kelola jadwal',
      'Konfigurasi sistem'
    ],
    kpum: [
      'Kelola data kandidat dan mahasiswa',
      'Kelola jadwal pemira',
      'Verifikasi hasil voting'
    ],
    panwas: [
      'Kelola laporan Pelanggaran',
      'Pengawasan kegiatan pemira'
    ]
  }
  return permissions[role] || []
}

const formatDate = (timestamp) => {
  if (!timestamp) return '-'
  
  // Handle both Unix timestamp (seconds) and JavaScript timestamp (milliseconds)
  const date = new Date(typeof timestamp === 'number' && timestamp < 10000000000 
    ? timestamp * 1000 
    : timestamp)
  
  return date.toLocaleString('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short'
  })
}
</script>

<style scoped>
.admin-dashboard {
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  font-size: 1rem;
  color: #64748b;
}

.user-avatar-large {
  font-size: 3.5rem;
  width: 90px;
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  color: white;
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
  transition: all 0.3s ease;
}

.user-avatar-large:hover {
  transform: scale(1.05) rotate(5deg);
  box-shadow: 0 15px 35px rgba(102, 126, 234, 0.4);
}

.card {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 16px;
  overflow: hidden;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1) !important;
}

.card-header {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 2px solid #e2e8f0 !important;
}

.card-header h5 {
  font-weight: 600;
  color: #1e293b;
}

.quick-card {
  text-decoration: none;
  color: inherit;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border: 2px solid transparent;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(249, 250, 251, 0.9) 100%);
  position: relative;
  overflow: hidden;
}

.quick-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(102, 126, 234, 0.1), transparent);
  transition: left 0.5s ease;
}

.quick-card:hover::before {
  left: 100%;
}

.quick-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 25px 50px rgba(102, 126, 234, 0.15) !important;
  border-color: #667eea;
}

.quick-card h6 {
  font-weight: 600;
  color: #1e293b;
  transition: color 0.3s ease;
}

.quick-card:hover h6 {
  color: #667eea;
}

.quick-icon {
  width: 70px;
  height: 70px;
  border-radius: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  transition: all 0.3s ease;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
}

.quick-card:hover .quick-icon {
  transform: scale(1.1) rotate(5deg);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
}

.role-permissions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
}

.permission-item {
  font-size: 0.95rem;
  padding: 0.75rem 1rem;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 10px;
  border-left: 3px solid #10b981;
  transition: all 0.3s ease;
}

.permission-item:hover {
  transform: translateX(5px);
  box-shadow: 0 5px 15px rgba(16, 185, 129, 0.1);
  background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
}

code {
  font-size: 0.85rem;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  padding: 0.4rem 0.6rem;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  font-family: 'Courier New', monospace;
}

.badge {
  font-weight: 600;
  padding: 0.5em 1em;
  font-size: 0.85rem;
  border-radius: 8px;
  letter-spacing: 0.02em;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.alert {
  border-radius: 12px;
  border: none;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.alert-info {
  background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
  color: #075985;
}

.alert-danger {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #991b1b;
}

.btn-outline-primary {
  border-width: 2px;
  font-weight: 600;
  transition: all 0.3s ease;
  border-radius: 10px;
}

.btn-outline-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
}

.spinner-border {
  width: 3rem;
  height: 3rem;
  border-width: 0.3em;
}

.table td {
  padding: 1rem 0;
  border-bottom: 1px solid #f1f5f9;
}

.table tbody tr:last-child td {
  border-bottom: none;
}

.table tbody tr {
  transition: background-color 0.2s ease;
}

.table tbody tr:hover {
  background-color: #f8fafc;
}

@media (max-width: 767.98px) {
  .user-avatar-large {
    font-size: 2.5rem;
    width: 60px;
    height: 60px;
    border-radius: 12px;
  }

  .page-header {
    padding: 1rem 0;
  }

  .page-header h2 {
    font-size: 1.5rem;
  }

  .page-header p {
    font-size: 0.875rem;
  }

  .role-permissions {
    grid-template-columns: 1fr;
  }

  .quick-icon {
    width: 50px;
    height: 50px;
    font-size: 1.5rem;
    border-radius: 12px;
  }

  .quick-card h6 {
    font-size: 0.8rem;
    line-height: 1.3;
  }

  .card-body {
    padding: 1rem !important;
  }

  .permission-item {
    padding: 0.5rem 0.75rem;
    font-size: 0.85rem;
  }

  .badge {
    font-size: 0.75rem;
    padding: 0.35em 0.65em;
  }

  .user-email {
    word-break: break-all;
  }

  .table-responsive {
    font-size: 0.9rem;
  }

  .btn {
    font-size: 0.875rem;
  }
}

@media (min-width: 768px) and (max-width: 991.98px) {
  .quick-icon {
    width: 60px;
    height: 60px;
    font-size: 1.75rem;
  }

  .page-header h2 {
    font-size: 1.75rem;
  }
}

/* Extra small devices */
@media (max-width: 575.98px) {
  .admin-dashboard {
    padding: 0 0.5rem;
  }

  .card {
    margin-bottom: 1rem;
  }

  .quick-card:hover {
    transform: translateY(-3px) scale(1.01);
  }

  .alert {
    font-size: 0.85rem;
    padding: 0.75rem;
  }

  .spinner-border {
    width: 2rem;
    height: 2rem;
  }
}

/* Landscape mobile */
@media (max-width: 767.98px) and (orientation: landscape) {
  .user-avatar-large {
    width: 50px;
    height: 50px;
    font-size: 2rem;
  }

  .page-header {
    padding: 0.5rem 0;
  }
}

/* Touch device optimizations */
@media (hover: none) and (pointer: coarse) {
  .quick-card:hover {
    transform: translateY(-4px) scale(1.01);
  }

  .card:hover {
    transform: translateY(-2px);
  }

  .btn {
    min-height: 44px; /* Better touch targets */
  }
}

/* Font size utilities for responsive text */
.fs-7 {
  font-size: 0.875rem !important;
}

@media (min-width: 768px) {
  .fs-md-6 {
    font-size: 1rem !important;
  }

  .fs-md-5 {
    font-size: 1.25rem !important;
  }

  .fs-md-4 {
    font-size: 1.5rem !important;
  }
}

/* Smooth scroll behavior */
* {
  scroll-behavior: smooth;
}

/* Enhanced focus states */
*:focus {
  outline: 2px solid #667eea;
  outline-offset: 2px;
}

/* Loading animation */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
