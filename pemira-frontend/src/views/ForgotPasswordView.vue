<template>
  <div class="forgot-password-page min-vh-100 d-flex align-items-center py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-lg-6">
          <div class="card border-0 shadow-lg">
            <div class="card-body p-5">
              <!-- Header -->
              <div class="text-center mb-4">
                <div class="mb-3">
                  <i class="bi bi-key-fill text-primary" style="font-size: 3rem;"></i>
                </div>
                <h3 class="fw-bold mb-2">Lupa Password</h3>
                <p class="text-muted">
                  {{ currentStep === 1 ? 'Masukkan email dan NPM Anda untuk mengecek status reset password' : 'Buat password baru Anda' }}
                </p>
              </div>

              <!-- Step 1: Check Reset Status -->
              <form v-if="currentStep === 1" @submit.prevent="handleCheckResetStatus">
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
                      placeholder="nama@student.unsika.ac.id"
                      required
                    >
                  </div>
                </div>

                <!-- NPM -->
                <div class="mb-3">
                  <label for="npm" class="form-label fw-bold">
                    NPM <span class="text-danger">*</span>
                  </label>
                  <div class="input-group">
                    <span class="input-group-text">
                      <i class="bi bi-person-badge"></i>
                    </span>
                    <input 
                      type="text" 
                      class="form-control" 
                      id="npm"
                      v-model="npm"
                      placeholder="Contoh: 2110631170001"
                      required
                      pattern="[0-9]{13}"
                      title="NPM harus 13 digit angka"
                    >
                  </div>
                  <small class="text-muted">NPM terdiri dari 13 digit angka</small>
                </div>

                <!-- Error Message -->
                <div v-if="errorMessage" class="alert alert-danger" role="alert">
                  <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ errorMessage }}
                </div>

                <!-- Info Message -->
                <div v-if="infoMessage" class="alert alert-info" role="alert">
                  <i class="bi bi-info-circle-fill me-2"></i>{{ infoMessage }}
                </div>

                <!-- Submit Button -->
                <div class="d-grid gap-2 mb-3">
                  <button type="submit" class="btn btn-primary btn-lg" :disabled="loading">
                    <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                    {{ loading ? 'Memeriksa...' : 'Cek Status Reset' }}
                  </button>
                </div>
              </form>

              <!-- Step 2: Set New Password -->
              <form v-if="currentStep === 2" @submit.prevent="handleSetNewPassword">
                <!-- Success Info -->
                <div class="alert alert-success mb-4" role="alert">
                  <i class="bi bi-check-circle-fill me-2"></i>
                  <strong>Status Reset: Berhasil!</strong><br>
                  Password Anda sudah direset oleh admin. Silakan buat password baru Anda.
                </div>

                <!-- Mahasiswa Info -->
                <div class="mb-4 p-3 bg-light rounded">
                  <div class="row">
                    <div class="col-4 text-muted">Nama:</div>
                    <div class="col-8 fw-bold">{{ mahasiswaData.full_name }}</div>
                  </div>
                  <div class="row mt-2">
                    <div class="col-4 text-muted">NPM:</div>
                    <div class="col-8 fw-bold">{{ mahasiswaData.npm }}</div>
                  </div>
                  <div class="row mt-2">
                    <div class="col-4 text-muted">Email:</div>
                    <div class="col-8 fw-bold">{{ mahasiswaData.email }}</div>
                  </div>
                </div>

                <!-- Password -->
                <div class="mb-3">
                  <label for="password" class="form-label fw-bold">
                    Password Baru <span class="text-danger">*</span>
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
                      placeholder="Minimal 8 karakter"
                      required
                      minlength="8"
                      @input="validatePassword"
                    >
                    <button 
                      class="btn btn-outline-secondary" 
                      type="button"
                      @click="showPassword = !showPassword"
                    >
                      <i :class="['bi', showPassword ? 'bi-eye-slash' : 'bi-eye']"></i>
                    </button>
                  </div>
                  
                  <!-- Password Requirements -->
                  <div class="password-requirements mt-2">
                    <small class="d-block mb-1 fw-bold text-muted">Password harus memenuhi:</small>
                    <small class="d-block" :class="passwordValidation.minLength ? 'text-success' : 'text-muted'">
                      <i :class="['bi', passwordValidation.minLength ? 'bi-check-circle-fill' : 'bi-circle']"></i>
                      Minimal 8 karakter
                    </small>
                    <small class="d-block" :class="passwordValidation.hasUpperCase ? 'text-success' : 'text-muted'">
                      <i :class="['bi', passwordValidation.hasUpperCase ? 'bi-check-circle-fill' : 'bi-circle']"></i>
                      1 huruf kapital (A-Z)
                    </small>
                    <small class="d-block" :class="passwordValidation.hasNumber ? 'text-success' : 'text-muted'">
                      <i :class="['bi', passwordValidation.hasNumber ? 'bi-check-circle-fill' : 'bi-circle']"></i>
                      1 angka (0-9)
                    </small>
                    <small class="d-block" :class="passwordValidation.hasSymbol ? 'text-success' : 'text-muted'">
                      <i :class="['bi', passwordValidation.hasSymbol ? 'bi-check-circle-fill' : 'bi-circle']"></i>
                      1 simbol (!@#$%^&*)
                    </small>
                  </div>
                </div>

                <!-- Confirm Password -->
                <div class="mb-3">
                  <label for="confirmPassword" class="form-label fw-bold">
                    Konfirmasi Password <span class="text-danger">*</span>
                  </label>
                  <div class="input-group">
                    <span class="input-group-text">
                      <i class="bi bi-lock-fill"></i>
                    </span>
                    <input 
                      :type="showConfirmPassword ? 'text' : 'password'" 
                      class="form-control" 
                      id="confirmPassword"
                      v-model="confirmPassword"
                      placeholder="Ulangi password baru"
                      required
                    >
                    <button 
                      class="btn btn-outline-secondary" 
                      type="button"
                      @click="showConfirmPassword = !showConfirmPassword"
                    >
                      <i :class="['bi', showConfirmPassword ? 'bi-eye-slash' : 'bi-eye']"></i>
                    </button>
                  </div>
                </div>

                <!-- Password Match Indicator -->
                <div v-if="password && confirmPassword" class="mb-3">
                  <div v-if="password === confirmPassword" class="text-success">
                    <i class="bi bi-check-circle-fill me-1"></i> Password cocok
                  </div>
                  <div v-else class="text-danger">
                    <i class="bi bi-x-circle-fill me-1"></i> Password tidak cocok
                  </div>
                </div>

                <!-- Error Message -->
                <div v-if="errorMessage" class="alert alert-danger" role="alert">
                  <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ errorMessage }}
                </div>

                <!-- Submit Button -->
                <div class="d-grid gap-2 mb-3">
                  <button 
                    type="submit" 
                    class="btn btn-success btn-lg" 
                    :disabled="loading || password !== confirmPassword || !isPasswordValid"
                  >
                    <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                    {{ loading ? 'Menyimpan...' : 'Simpan Password Baru' }}
                  </button>
                </div>

                <!-- Back Button -->
                <div class="d-grid">
                  <button type="button" class="btn btn-outline-secondary" @click="resetForm">
                    <i class="bi bi-arrow-left me-2"></i>Kembali
                  </button>
                </div>
              </form>

              <!-- Back to Login -->
              <div class="text-center mt-4">
                <p class="text-muted mb-0">
                  Sudah ingat password? 
                  <router-link to="/login" class="text-primary text-decoration-none fw-bold">Login di sini</router-link>
                </p>
              </div>

              <!-- Contact Admin Info -->
              <div class="alert alert-warning mt-4 mb-0" role="alert">
                <i class="bi bi-info-circle me-2"></i>
                <strong>Catatan:</strong> Jika password Anda belum direset oleh admin, silakan hubungi KPUM untuk mereset password Anda terlebih dahulu.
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
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import Swal from 'sweetalert2'
import { checkResetStatus, setNewPassword } from '@/api/mahasiswaService'

const router = useRouter()

// Form data
const email = ref('')
const npm = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)

// State
const currentStep = ref(1) // 1: Check Status, 2: Set New Password
const loading = ref(false)
const errorMessage = ref('')
const infoMessage = ref('')
const mahasiswaData = ref({})

// Password validation
const passwordValidation = ref({
  minLength: false,
  hasUpperCase: false,
  hasNumber: false,
  hasSymbol: false
})

const isPasswordValid = computed(() => {
  return passwordValidation.value.minLength &&
         passwordValidation.value.hasUpperCase &&
         passwordValidation.value.hasNumber &&
         passwordValidation.value.hasSymbol
})

const validatePassword = () => {
  const pwd = password.value
  
  passwordValidation.value = {
    minLength: pwd.length >= 8,
    hasUpperCase: /[A-Z]/.test(pwd),
    hasNumber: /[0-9]/.test(pwd),
    hasSymbol: /[!@#$%^&*]/.test(pwd)
  }
}

const handleCheckResetStatus = async () => {
  errorMessage.value = ''
  infoMessage.value = ''
  loading.value = true

  try {
    const response = await checkResetStatus(email.value, npm.value)
    
    console.log('Response from checkResetStatus:', response)

    // Check if success and can_reset from response.data
    if (response.success && response.data && response.data.can_reset) {
      // Password sudah direset, bisa lanjut ke step 2
      mahasiswaData.value = response.data
      currentStep.value = 2
      console.log('Moving to step 2, currentStep:', currentStep.value)
      console.log('Mahasiswa data:', mahasiswaData.value)
    } else {
      // Password belum direset
      errorMessage.value = response.message || 'Password belum direset oleh admin'
    }
  } catch (error) {
    console.error('Error in handleCheckResetStatus:', error)
    errorMessage.value = error.message || 'Password Anda belum direset oleh admin. Silakan hubungi admin (KPUM) untuk mereset password Anda terlebih dahulu.'
  } finally {
    loading.value = false
  }
}

const handleSetNewPassword = async () => {
  errorMessage.value = ''
  
  // Validasi password match
  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Password dan konfirmasi password tidak cocok'
    return
  }

  // Validasi password requirements
  if (!isPasswordValid.value) {
    errorMessage.value = 'Password harus memenuhi semua ketentuan: minimal 8 karakter, 1 huruf kapital, 1 angka, dan 1 simbol (!@#$%^&*)'
    return
  }

  loading.value = true

  try {
    const response = await setNewPassword(
      email.value,
      npm.value,
      password.value,
      confirmPassword.value
    )

    if (response.success) {
      await Swal.fire({
        icon: 'success',
        title: 'Berhasil!',
        html: `
          <p class="mb-2"><strong>Password baru berhasil dibuat!</strong></p>
          <p class="mb-0">Anda akan diarahkan ke halaman login.</p>
        `,
        confirmButtonText: 'OK',
        confirmButtonColor: '#10b981'
      })

      // Redirect ke login
      router.push('/login')
    } else {
      throw new Error(response.message || 'Gagal set password baru')
    }
  } catch (error) {
    errorMessage.value = error.message || 'Terjadi kesalahan. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  currentStep.value = 1
  password.value = ''
  confirmPassword.value = ''
  errorMessage.value = ''
  infoMessage.value = ''
  mahasiswaData.value = {}
  passwordValidation.value = {
    minLength: false,
    hasUpperCase: false,
    hasNumber: false,
    hasSymbol: false
  }
}
</script>

<style scoped>
.forgot-password-page {
  background: linear-gradient(135deg, rgba(0, 61, 130, 0.1) 0%, rgba(212, 175, 55, 0.1) 100%);
}

.card {
  border-radius: 16px;
}

.form-control:focus,
.btn:focus {
  box-shadow: 0 0 0 0.25rem rgba(0, 61, 130, 0.25);
}

.alert {
  border-radius: 12px;
}

.password-requirements {
  padding: 0.75rem;
  background-color: #f8f9fa;
  border-radius: 8px;
  border-left: 3px solid #003d82;
}

.password-requirements small {
  transition: all 0.3s ease;
}

.password-requirements .text-success {
  font-weight: 600;
}
</style>
