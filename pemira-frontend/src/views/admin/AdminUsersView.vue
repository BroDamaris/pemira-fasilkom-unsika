<template>
  <div class="admin-page">
    <div class="page-header mb-4">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h2 class="mb-2">
            <i class="bi bi-person-gear me-2"></i>
            Kelola Admin
          </h2>
          <p class="text-muted mb-0">Manajemen user admin (KPUM & Panwas)</p>
        </div>
        <button class="btn btn-primary btn-hover" @click="showCreateModal = true">
          <i class="bi bi-plus-circle me-2"></i>
          Tambah Admin
        </button>
      </div>
    </div>

    <!-- Alert Messages -->
    <div v-if="alertMessage" :class="`alert alert-${alertType} border-0 shadow-sm mb-4`" role="alert">
      <div class="d-flex align-items-center">
        <i :class="`bi ${alertIcon} me-2 fs-5`"></i>
        <div>{{ alertMessage }}</div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="card border-0 shadow-sm">
      <div class="card-body text-center py-5">
        <div class="spinner-border text-primary mb-3" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="text-muted mb-0">Memuat data users...</p>
      </div>
    </div>

    <!-- Users Table -->
    <div v-else class="card border-0 shadow-sm">
      <div class="card-header bg-white border-0 py-3">
        <div class="row align-items-center">
          <div class="col-md-6">
            <h5 class="mb-0">
              <i class="bi bi-list-ul me-2 text-primary"></i>
              Daftar Admin Users
            </h5>
          </div>
          <div class="col-md-6">
            <div class="input-group">
              <span class="input-group-text bg-light border-end-0">
                <i class="bi bi-search"></i>
              </span>
              <input 
                type="text" 
                class="form-control border-start-0" 
                placeholder="Cari NPM, nama, atau email..."
                v-model="searchQuery"
              >
            </div>
          </div>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th class="px-4">NPM</th>
                <th>Nama Lengkap</th>
                <th>Email</th>
                <th>Prodi</th>
                <th>Angkatan</th>
                <th>Role</th>
                <th class="text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="filteredUsers.length === 0">
                <td colspan="7" class="text-center py-5">
                  <i class="bi bi-inbox display-4 text-muted d-block mb-3"></i>
                  <p class="text-muted mb-0">
                    {{ searchQuery ? 'Tidak ada data yang cocok' : 'Belum ada data users' }}
                  </p>
                </td>
              </tr>
              <tr v-for="user in filteredUsers" :key="user.id">
                <td class="px-4">
                  <span class="badge bg-light text-dark">{{ user.npm }}</span>
                </td>
                <td>
                  <strong>{{ user.full_name }}</strong>
                </td>
                <td>
                  <small class="text-muted">{{ user.email }}</small>
                </td>
                <td>
                  <span class="badge" :class="getProdiClass(user.prodi)">
                    {{ user.prodi }}
                  </span>
                </td>
                <td>{{ user.angkatan }}</td>
                <td>
                  <span class="badge" :class="getRoleBadgeClass(user.role)">
                    <i :class="getRoleIcon(user.role)" class="me-1"></i>
                    {{ getRoleLabel(user.role) }}
                  </span>
                </td>
                <td class="text-center">
                  <div class="btn-group btn-group-sm" role="group">
                    <button 
                      class="btn btn-outline-primary" 
                      @click="viewUser(user)"
                      title="Lihat Detail"
                    >
                      <i class="bi bi-eye"></i>
                    </button>
                    <button 
                      class="btn btn-outline-warning" 
                      @click="editUser(user)"
                      title="Edit"
                    >
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button 
                      class="btn btn-outline-danger" 
                      @click="confirmDelete(user)"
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
      <div class="card-footer bg-light border-0 py-3">
        <div class="d-flex justify-content-between align-items-center">
          <small class="text-muted">
            Menampilkan {{ filteredUsers.length }} dari {{ users.length }} users
          </small>
          <button class="btn btn-sm btn-outline-primary" @click="fetchUsers">
            <i class="bi bi-arrow-clockwise me-1"></i>
            Refresh
          </button>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div class="modal fade" :class="{ show: showCreateModal || showEditModal }" :style="{ display: (showCreateModal || showEditModal) ? 'block' : 'none' }" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i :class="`bi ${showCreateModal ? 'bi-plus-circle' : 'bi-pencil'} me-2`"></i>
              {{ showCreateModal ? 'Tambah Admin Baru' : 'Edit Admin' }}
            </h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="showCreateModal ? handleCreate() : handleUpdate()">
              <div class="mb-3">
                <label class="form-label">NPM <span class="text-danger">*</span></label>
                <input 
                  type="text" 
                  class="form-control" 
                  v-model="formData.npm"
                  :disabled="showEditModal"
                  placeholder="Contoh: 2108107010099"
                  required
                >
                <small class="text-muted">Format: 13 digit NPM</small>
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
              <div class="mb-3">
                <label class="form-label">Password <span v-if="showCreateModal" class="text-danger">*</span></label>
                <input 
                  type="password" 
                  class="form-control" 
                  v-model="formData.password"
                  placeholder="Masukkan password"
                  :required="showCreateModal"
                >
                <small class="text-muted">{{ showEditModal ? 'Kosongkan jika tidak ingin mengubah password' : 'Minimal 8 karakter dengan minimal 1 angka, 1 kapital dan 1 simbol' }}</small>
              </div>
              <div class="mb-3">
                <label class="form-label">Role <span class="text-danger">*</span></label>
                <select class="form-select" v-model="formData.role" required>
                  <option value="">Pilih Role</option>
                  <option value="superadmin">Superadmin</option>
                  <option value="kpum">KPUM</option>
                  <option value="panwas">Panwas</option>
                </select>
              </div>
              <div class="d-grid gap-2">
                <button type="submit" class="btn btn-primary" :disabled="submitting">
                  <span v-if="submitting">
                    <span class="spinner-border spinner-border-sm me-2"></span>
                    Menyimpan...
                  </span>
                  <span v-else>
                    <i :class="`bi ${showCreateModal ? 'bi-check-circle' : 'bi-save'} me-2`"></i>
                    {{ showCreateModal ? 'Tambah Admin' : 'Simpan Perubahan' }}
                  </span>
                </button>
                <button type="button" class="btn btn-secondary" @click="closeModal">
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- View Modal -->
    <div class="modal fade" :class="{ show: showViewModal }" :style="{ display: showViewModal ? 'block' : 'none' }" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-person-circle me-2"></i>
              Detail Admin
            </h5>
            <button type="button" class="btn-close" @click="showViewModal = false"></button>
          </div>
          <div class="modal-body" v-if="selectedUser">
            <div class="row g-3">
              <div class="col-12">
                <label class="form-label text-muted small">NPM</label>
                <p class="fw-bold">{{ selectedUser.npm }}</p>
              </div>
              <div class="col-12">
                <label class="form-label text-muted small">Nama Lengkap</label>
                <p class="fw-bold">{{ selectedUser.full_name }}</p>
              </div>
              <div class="col-12">
                <label class="form-label text-muted small">Email</label>
                <p>{{ selectedUser.email }}</p>
              </div>
              <div class="col-6">
                <label class="form-label text-muted small">Prodi</label>
                <p>
                  <span class="badge" :class="getProdiClass(selectedUser.prodi)">
                    {{ selectedUser.prodi }}
                  </span>
                </p>
              </div>
              <div class="col-6">
                <label class="form-label text-muted small">Angkatan</label>
                <p>{{ selectedUser.angkatan }}</p>
              </div>
              <div class="col-12">
                <label class="form-label text-muted small">Role</label>
                <p>
                  <span class="badge" :class="getRoleBadgeClass(selectedUser.role)">
                    <i :class="getRoleIcon(selectedUser.role)" class="me-1"></i>
                    {{ getRoleLabel(selectedUser.role) }}
                  </span>
                </p>
              </div>
              <div class="col-12">
                <label class="form-label text-muted small">Dibuat Pada</label>
                <p>{{ formatDate(selectedUser.created_at) }}</p>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showViewModal = false">
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div class="modal fade" :class="{ show: showDeleteModal }" :style="{ display: showDeleteModal ? 'block' : 'none' }" tabindex="-1">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header bg-danger text-white">
            <h5 class="modal-title">
              <i class="bi bi-exclamation-triangle me-2"></i>
              Konfirmasi Hapus
            </h5>
            <button type="button" class="btn-close btn-close-white" @click="showDeleteModal = false"></button>
          </div>
          <div class="modal-body" v-if="userToDelete">
            <p>Apakah Anda yakin ingin menghapus admin berikut?</p>
            <div class="alert alert-warning">
              <strong>{{ userToDelete.full_name }}</strong><br>
              <small>NPM: {{ userToDelete.npm }} | Role: {{ getRoleLabel(userToDelete.role) }}</small>
            </div>
            <p class="text-danger mb-0">
              <i class="bi bi-info-circle me-1"></i>
              <small>Tindakan ini tidak dapat dibatalkan!</small>
            </p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showDeleteModal = false">
              Batal
            </button>
            <button type="button" class="btn btn-danger" @click="handleDelete" :disabled="submitting">
              <span v-if="submitting">
                <span class="spinner-border spinner-border-sm me-2"></span>
                Menghapus...
              </span>
              <span v-else>
                <i class="bi bi-trash me-2"></i>
                Hapus
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Backdrop -->
    <div v-if="showCreateModal || showEditModal || showViewModal || showDeleteModal" class="modal-backdrop fade show"></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getAllUsers, createUser, updateUser, deleteUser } from '@/api/usersService'

// State
const users = ref([])
const loading = ref(false)
const submitting = ref(false)
const searchQuery = ref('')

// Alert
const alertMessage = ref('')
const alertType = ref('success')

// Modals
const showCreateModal = ref(false)
const showEditModal = ref(false)
const showViewModal = ref(false)
const showDeleteModal = ref(false)

// Selected data
const selectedUser = ref(null)
const userToDelete = ref(null)

// Form data
const formData = ref({
  npm: '',
  full_name: '',
  password: '',
  role: ''
})

// Computed
const filteredUsers = computed(() => {
  if (!searchQuery.value) return users.value
  
  const query = searchQuery.value.toLowerCase()
  return users.value.filter(user => 
    user.npm.toLowerCase().includes(query) ||
    user.full_name.toLowerCase().includes(query) ||
    user.email.toLowerCase().includes(query) ||
    user.role.toLowerCase().includes(query)
  )
})

const alertIcon = computed(() => {
  switch (alertType.value) {
    case 'success': return 'bi-check-circle-fill'
    case 'danger': return 'bi-x-circle-fill'
    case 'warning': return 'bi-exclamation-triangle-fill'
    default: return 'bi-info-circle-fill'
  }
})

// Methods
const fetchUsers = async () => {
  loading.value = true
  try {
    const response = await getAllUsers()
    users.value = response.users || []
    showAlert('Data users berhasil dimuat', 'success')
  } catch (error) {
    console.error('Error fetching users:', error)
    showAlert(error.message || 'Gagal memuat data users', 'danger')
  } finally {
    loading.value = false
  }
}

const viewUser = (user) => {
  selectedUser.value = user
  showViewModal.value = true
}

const editUser = (user) => {
  selectedUser.value = user
  formData.value = {
    npm: user.npm,
    full_name: user.full_name,
    password: '',
    role: user.role
  }
  showEditModal.value = true
}

const confirmDelete = (user) => {
  userToDelete.value = user
  showDeleteModal.value = true
}

const handleCreate = async () => {
  submitting.value = true
  try {
    await createUser(formData.value)
    showAlert('Admin berhasil ditambahkan', 'success')
    closeModal()
    await fetchUsers()
  } catch (error) {
    console.error('Error creating user:', error)
    showAlert(error.message || 'Gagal menambahkan admin', 'danger')
  } finally {
    submitting.value = false
  }
}

const handleUpdate = async () => {
  submitting.value = true
  try {
    const updateData = { ...formData.value }
    // Hapus password jika kosong
    if (!updateData.password) {
      delete updateData.password
    }
    await updateUser(selectedUser.value.id, updateData)
    showAlert('Admin berhasil diupdate', 'success')
    closeModal()
    await fetchUsers()
  } catch (error) {
    console.error('Error updating user:', error)
    showAlert(error.message || 'Gagal mengupdate admin', 'danger')
  } finally {
    submitting.value = false
  }
}

const handleDelete = async () => {
  submitting.value = true
  try {
    await deleteUser(userToDelete.value.id)
    showAlert('Admin berhasil dihapus', 'success')
    showDeleteModal.value = false
    userToDelete.value = null
    await fetchUsers()
  } catch (error) {
    console.error('Error deleting user:', error)
    showAlert(error.message || 'Gagal menghapus admin', 'danger')
  } finally {
    submitting.value = false
  }
}

const closeModal = () => {
  showCreateModal.value = false
  showEditModal.value = false
  selectedUser.value = null
  formData.value = {
    npm: '',
    full_name: '',
    password: '',
    role: ''
  }
}

const showAlert = (message, type = 'success') => {
  alertMessage.value = message
  alertType.value = type
  setTimeout(() => {
    alertMessage.value = ''
  }, 5000)
}

// Helper functions
const getRoleLabel = (role) => {
  const labels = {
    superadmin: 'Superadmin',
    kpum: 'KPUM',
    panwas: 'Panwas'
  }
  return labels[role] || role
}

const getRoleBadgeClass = (role) => {
  const classes = {
    superadmin: 'bg-danger',
    kpum: 'bg-primary',
    panwas: 'bg-success'
  }
  return classes[role] || 'bg-secondary'
}

const getRoleIcon = (role) => {
  const icons = {
    superadmin: 'bi-shield-fill-exclamation',
    kpum: 'bi-shield-check',
    panwas: 'bi-shield'
  }
  return icons[role] || 'bi-person'
}

const getProdiClass = (prodi) => {
  return prodi === 'Informatika' ? 'bg-info text-dark' : 'bg-warning text-dark'
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  
  try {
    // Backend mengirim ISO string format: "2025-10-07T13:45:16.000Z"
    const date = new Date(dateString)
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return '-'
    }
    
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    console.error('Error formatting date:', error)
    return '-'
  }
}

// Lifecycle
onMounted(() => {
  fetchUsers()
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
  background: linear-gradient(135deg, #1e293b 0%, #475569 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  font-size: 1rem;
  color: #64748b;
}

.alert {
  border-radius: 12px;
  padding: 1rem 1.25rem;
  animation: slideDown 0.3s ease-out;
}

.alert-success {
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  color: #065f46;
}

.alert-danger {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #991b1b;
}

.alert-warning {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  color: #92400e;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card {
  border-radius: 16px;
  overflow: hidden;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.card-header {
  border-bottom: 1px solid #e2e8f0;
  padding: 1.25rem 1.5rem;
}

.input-group-text {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.form-control:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
}

.table {
  font-size: 0.95rem;
}

.table thead th {
  font-weight: 600;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
  border-bottom: 2px solid #e2e8f0;
}

.table tbody tr {
  transition: all 0.2s ease;
}

.table tbody tr:hover {
  background-color: #f8fafc;
  transform: scale(1.01);
}

.badge {
  padding: 0.35em 0.65em;
  font-weight: 600;
  font-size: 0.75rem;
}

.btn-hover {
  border-radius: 10px;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.btn-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.btn-group-sm .btn {
  padding: 0.25rem 0.5rem;
  font-size: 0.875rem;
}

.modal.show {
  display: block;
  background: rgba(0, 0, 0, 0.5);
}

.modal-content {
  border-radius: 16px;
  border: none;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
}

.modal-header {
  border-bottom: 1px solid #e2e8f0;
  padding: 1.25rem 1.5rem;
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  border-top: 1px solid #e2e8f0;
  padding: 1rem 1.5rem;
}

.modal-backdrop.show {
  opacity: 0.5;
}

.spinner-border-sm {
  width: 1rem;
  height: 1rem;
  border-width: 0.15em;
}

/* Responsive */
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

  .page-header .d-flex {
    flex-direction: column;
    align-items: flex-start !important;
    gap: 1rem;
  }

  .page-header .btn-hover {
    width: 100%;
  }

  .alert {
    padding: 0.875rem 1rem;
    font-size: 0.875rem;
  }

  .card-header .row {
    flex-direction: column;
    gap: 1rem;
  }

  .table {
    font-size: 0.875rem;
  }

  .table thead th {
    font-size: 0.75rem;
    padding: 0.5rem;
  }

  .table tbody td {
    padding: 0.5rem;
  }

  .btn-group-sm .btn {
    padding: 0.2rem 0.4rem;
    font-size: 0.75rem;
  }

  .modal-dialog {
    margin: 0.5rem;
  }
}

@media (max-width: 575.98px) {
  .admin-page {
    padding: 0 0.5rem;
  }

  .table-responsive {
    font-size: 0.8rem;
  }

  .badge {
    font-size: 0.65rem;
    padding: 0.25em 0.5em;
  }
}
</style>
