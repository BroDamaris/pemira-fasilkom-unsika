<template>
  <div class="login-page min-vh-100 d-flex align-items-center py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-lg-10">
          <div class="card border-0 shadow-lg overflow-hidden">
            <div class="row g-0">
              <!-- Left Side - Info -->
              <div class="col-lg-5 bg-primary text-white p-5 d-flex flex-column justify-content-center">
                <div class="text-center mb-4">
                  <i class="bi bi-shield-check" style="font-size: 4rem;"></i>
                </div>
                <h2 class="fw-bold mb-3 text-center">PEMIRA FASILKOM UNSIKA 2025</h2>
                <p class="text-center mb-4 opacity-75">
                  Sistem E-Voting Pemilihan Umum Raya Fakultas Ilmu Komputer
                </p>
                
                <div class="mt-4">
                  <div class="d-flex align-items-start mb-3">
                    <i class="bi bi-check-circle-fill fs-4 me-3"></i>
                    <div>
                      <h6 class="fw-bold mb-1">Aman & Terenkripsi</h6>
                      <small class="opacity-75">Suara Anda dilindungi dengan enkripsi tingkat tinggi</small>
                    </div>
                  </div>
                  <div class="d-flex align-items-start mb-3">
                    <i class="bi bi-check-circle-fill fs-4 me-3"></i>
                    <div>
                      <h6 class="fw-bold mb-1">Rahasia Terjamin</h6>
                      <small class="opacity-75">Tidak ada yang tahu pilihan Anda, termasuk panitia</small>
                    </div>
                  </div>
                  <div class="d-flex align-items-start">
                    <i class="bi bi-check-circle-fill fs-4 me-3"></i>
                    <div>
                      <h6 class="fw-bold mb-1">E-Receipt</h6>
                      <small class="opacity-75">Dapatkan bukti voting yang dapat diverifikasi</small>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right Side - Login Form -->
              <div class="col-lg-7 p-5">
                <div class="mb-4">
                  <h3 class="fw-bold mb-2">Login Mahasiswa</h3>
                  <p class="text-muted">Gunakan email mahasiswa untuk login</p>
                </div>

                <form @submit.prevent="handleLogin">
                  <!-- Email -->
                  <div class="mb-3">
                    <label for="email" class="form-label fw-bold">
                      Email Mahasiswa <span class="text-danger">*</span>
                    </label>
                    <div class="input-group">
                      <span class="input-group-text">
                        <i class="bi bi-envelope"></i>
                      </span>
                      <input 
                        type="email" 
                        class="form-control" 
                        id="email"
                        v-model="email"
                        placeholder="npm@student.unsika.ac.id"
                        required
                      >
                    </div>
                    <small class="text-muted">Gunakan email @student.unsika.ac.id</small>
                  </div>

                  <!-- Password -->
                  <div class="mb-3">
                    <label for="password" class="form-label fw-bold">
                      Password <span class="text-danger">*</span>
                    </label>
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
                      >
                      <button 
                        class="btn btn-outline-secondary" 
                        type="button"
                        @click="showPassword = !showPassword"
                      >
                        <i :class="['bi', showPassword ? 'bi-eye-slash' : 'bi-eye']"></i>
                      </button>
                    </div>
                  </div>

                  <!-- Remember Me & Forgot Password -->
                  <div class="d-flex justify-content-between align-items-center mb-4">
                    <div class="form-check">
                      <input class="form-check-input" type="checkbox" id="remember" v-model="rememberMe">
                      <label class="form-check-label" for="remember">
                        Ingat saya
                      </label>
                    </div>
                    <router-link to="/forgot-password" class="text-primary text-decoration-none">
                      Lupa password?
                    </router-link>
                  </div>

                  <!-- Error Message -->
                  <div v-if="errorMessage" class="alert alert-danger" role="alert">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ errorMessage }}
                  </div>

                  <!-- Login Button -->
                  <div class="d-grid gap-2 mb-3">
                    <button type="submit" class="btn btn-primary btn-lg" :disabled="loading">
                      <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                      {{ loading ? 'Memproses...' : 'Masuk' }}
                    </button>
                  </div>

                  <!-- Divider -->
                  <div class="position-relative my-4">
                    <hr>
                    <span class="position-absolute top-50 start-50 translate-middle bg-white px-3 text-muted small">
                      atau
                    </span>
                  </div>

                  <!-- SSO Login (Optional) -->
                  <!-- <div class="d-grid gap-2 mb-3">
                    <button type="button" class="btn btn-outline-dark" disabled>
                      <i class="bi bi-google me-2"></i>Login dengan Google (Coming Soon)
                    </button>
                  </div> -->

                  <!-- Register Link -->
                  <div class="text-center mt-4">
                    <p class="text-muted mb-0">
                      Belum punya akun? 
                      <router-link to="/register" class="text-primary text-decoration-none fw-bold">Daftar sekarang</router-link>
                    </p>
                  </div>
                </form>

                <!-- Info Alert -->
                <!-- <div class="alert alert-info mt-4 mb-0" role="alert">
                  <i class="bi bi-info-circle me-2"></i>
                  <strong>Info:</strong> Untuk admin, silakan gunakan <router-link to="/admin" class="alert-link">halaman login admin</router-link>.
                </div> -->
              </div>
            </div>
          </div>

          <!-- Back to Home -->
          <div class="text-center mt-4">
            <router-link to="/" class="btn btn-outline-secondary">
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
import { loginMahasiswa, isAuthenticated } from '@/api/mahasiswaAuthService'

const router = useRouter()
const email = ref('')
const password = ref('')
const rememberMe = ref(false)
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')

// Check if already logged in
onMounted(() => {
  if (isAuthenticated()) {
    router.push('/mahasiswa/dashboard')
  }
})

const handleLogin = async () => {
  errorMessage.value = ''
  loading.value = true

  try {
    const response = await loginMahasiswa(
      {
        email: email.value,
        password: password.value,
      },
      rememberMe.value
    )

    if (response.success) {
      // Redirect ke halaman dashboard mahasiswa
      router.push('/mahasiswa/dashboard')
    } else {
      throw new Error(response.message || 'Email atau password salah')
    }
  } catch (error) {
    errorMessage.value = error.message || 'Terjadi kesalahan. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  background: linear-gradient(135deg, rgba(0, 61, 130, 0.1) 0%, rgba(212, 175, 55, 0.1) 100%);
}

.bg-primary {
  background: linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('@/assets/images/UNSIKA.jpg') !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}
</style>
