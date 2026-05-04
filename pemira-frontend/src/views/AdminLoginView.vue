<template>
  <div class="admin-login-page min-vh-100 d-flex align-items-center py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-lg-10">
          <div class="card border-0 shadow-lg overflow-hidden">
            <div class="row g-0">
              <!-- Left Side - Info -->
              <div class="col-lg-5 bg-gradient-admin text-white p-5 d-flex flex-column justify-content-center">
                <div class="text-center mb-4">
                  <i class="bi bi-shield-lock-fill" style="font-size: 4rem;"></i>
                </div>
                <h2 class="fw-bold mb-3 text-center">Admin PEMIRA</h2>
                <p class="text-center mb-4 opacity-75">
                  Panel Administrasi PEMIRA FASILKOM UNSIKA 2025
                </p>
                
                <div class="mt-4">
                  <div class="d-flex align-items-start mb-3">
                    <i class="bi bi-person-badge me-3 mt-1" style="font-size: 1.5rem;"></i>
                    <div>
                      <strong>Akses Khusus</strong>
                      <p class="mb-0 small opacity-75">Hanya untuk Superadmin, KPUM, dan Panwas</p>
                    </div>
                  </div>
                  <div class="d-flex align-items-start mb-3">
                    <i class="bi bi-shield-check me-3 mt-1" style="font-size: 1.5rem;"></i>
                    <div>
                      <strong>Aman & Terpercaya</strong>
                      <p class="mb-0 small opacity-75">Sistem keamanan berlapis</p>
                    </div>
                  </div>
                  <div class="d-flex align-items-start">
                    <i class="bi bi-gear-fill me-3 mt-1" style="font-size: 1.5rem;"></i>
                    <div>
                      <strong>Manajemen Lengkap</strong>
                      <p class="mb-0 small opacity-75">Kelola seluruh aspek PEMIRA</p>
                    </div>
                  </div>
                </div>

                <div class="alert alert-warning bg-white bg-opacity-10 border-0 mt-4 text-warning">
                  <small>
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>
                    <strong>Perhatian:</strong> Gunakan kredensial admin yang telah diberikan. Jangan bagikan password Anda kepada siapapun.
                  </small>
                </div>
              </div>

              <!-- Right Side - Login Form -->
              <div class="col-lg-7 p-5">
                <div class="mb-4">
                  <h3 class="fw-bold">Login Admin</h3>
                  <p class="text-muted">Masukkan kredensial admin Anda</p>
                </div>

                <form @submit.prevent="handleLogin">
                  <div class="mb-3">
                    <label for="email" class="form-label">Email Admin</label>
                    <div class="input-group">
                      <span class="input-group-text">
                        <i class="bi bi-envelope"></i>
                      </span>
                      <input
                        type="email"
                        class="form-control"
                        id="email"
                        v-model="email"
                        placeholder="admin@example.com"
                        required
                        autocomplete="email"
                      />
                    </div>
                  </div>

                  <div class="mb-3">
                    <label for="password" class="form-label">Password</label>
                    <div class="input-group">
                      <span class="input-group-text">
                        <i class="bi bi-lock"></i>
                      </span>
                      <input
                        :type="showPassword ? 'text' : 'password'"
                        class="form-control"
                        id="password"
                        v-model="password"
                        placeholder="Masukkan password"
                        required
                        autocomplete="current-password"
                      />
                      <button
                        class="btn btn-outline-secondary"
                        type="button"
                        @click="showPassword = !showPassword"
                        tabindex="-1"
                      >
                        <i :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                      </button>
                    </div>
                  </div>

                  <div class="mb-3 form-check">
                    <input
                      type="checkbox"
                      class="form-check-input"
                      id="rememberMe"
                      v-model="rememberMe"
                    />
                    <label class="form-check-label" for="rememberMe">
                      Ingat saya
                    </label>
                  </div>

                  <div v-if="errorMessage" class="alert alert-danger" role="alert">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ errorMessage }}
                  </div>

                  <button type="submit" class="btn btn-admin w-100 mb-3" :disabled="loading">
                    <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                    {{ loading ? 'Memproses...' : 'Login' }}
                  </button>

                  <div class="text-center">
                    <a href="#" class="text-decoration-none small text-muted">Lupa password? Chat Developer</a>
                  </div>
                </form>

                <!-- Info Alert -->
                <div class="alert alert-info mt-4 mb-0" role="alert">
                  <i class="bi bi-info-circle-fill me-2"></i>
                  <strong>Info:</strong> Untuk mahasiswa, silakan gunakan <router-link to="/login" class="alert-link">halaman login mahasiswa</router-link>.
                </div>
              </div>
            </div>
          </div>

          <!-- Back to Home -->
          <div class="text-center mt-4">
            <router-link to="/" class="btn btn-outline-light">
              <i class="bi bi-arrow-left me-2"></i>Kembali ke Beranda
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { loginAdmin, isAuthenticated } from '@/api/authService'

const router = useRouter()
const email = ref('')
const password = ref('')
const rememberMe = ref(false)
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')

// Redirect if already logged in
onMounted(() => {
  if (isAuthenticated()) {
    router.push('/admin/dashboard')
  }
})

const handleLogin = async () => {
  errorMessage.value = ''
  loading.value = true

  try {
    // Validate inputs
    if (!email.value || !password.value) {
      throw new Error('Email dan password harus diisi')
    }

    console.log('Attempting login with:', { email: email.value })

    // Call login API
    const userData = await loginAdmin(
      {
        email: email.value,
        password: password.value,
      },
      rememberMe.value
    )

    console.log('Login successful:', userData)

    // Check if user has admin role
    if (!['superadmin', 'kpum', 'panwas'].includes(userData.user.role)) {
      throw new Error('Akses ditolak. Anda tidak memiliki hak akses sebagai admin.')
    }

    // Redirect to admin dashboard
    console.log('Redirecting to dashboard...')
    router.push('/admin/dashboard')
  } catch (error) {
    console.error('Login error:', error)
    errorMessage.value = error.message || 'Terjadi kesalahan. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.admin-login-page {
  background: linear-gradient(135deg, rgba(0, 61, 130, 0.95) 0%, rgba(0, 0, 0, 0.95) 100%);
}

.bg-gradient-admin {
  background: linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url('@/assets/images/UNSIKA.jpg') !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}

.btn-admin {
  background: linear-gradient(135deg, #003d82 0%, #002957 100%);
  color: white;
  border: none;
  font-weight: 600;
  padding: 12px;
  transition: all 0.3s ease;
}

.btn-admin:hover:not(:disabled) {
  background: linear-gradient(135deg, #002957 0%, #003d82 100%);
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 61, 130, 0.4);
}

.btn-admin:disabled {
  opacity: 0.6;
}
</style>
