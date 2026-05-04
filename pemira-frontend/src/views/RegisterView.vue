<template>
  <div class="register-page min-vh-100 d-flex align-items-center py-5">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-lg-10">
          <div class="card border-0 shadow-lg overflow-hidden">
            <div class="row g-0">
              <!-- Left Side - Info -->
              <div class="col-lg-5 bg-primary text-white p-5 d-flex flex-column justify-content-center">
                <div class="text-center mb-4">
                  <i class="bi bi-person-plus-fill" style="font-size: 4rem;"></i>
                </div>
                <h2 class="fw-bold mb-3 text-center">Registrasi Mahasiswa</h2>
                <p class="text-center mb-4 opacity-75">
                  Daftarkan diri Anda untuk dapat mengikuti PEMIRA FASILKOM UNSIKA 2025
                </p>
                
                <div class="mt-4">
                  <div class="d-flex align-items-start mb-3">
                    <i class="bi bi-check-circle-fill me-3 mt-1" style="font-size: 1.5rem;"></i>
                    <div>
                      <strong>Gunakan Email Kampus</strong>
                      <p class="mb-0 small opacity-75">Email dengan domain @student.unsika.ac.id</p>
                    </div>
                  </div>
                  <div class="d-flex align-items-start mb-3">
                    <i class="bi bi-shield-check me-3 mt-1" style="font-size: 1.5rem;"></i>
                    <div>
                      <strong>Verifikasi OTP</strong>
                      <p class="mb-0 small opacity-75">Kode akan dikirim ke email Anda</p>
                    </div>
                  </div>
                  <div class="d-flex align-items-start">
                    <i class="bi bi-lock-fill me-3 mt-1" style="font-size: 1.5rem;"></i>
                    <div>
                      <strong>Buat Password</strong>
                      <p class="mb-0 small opacity-75">Password aman untuk login</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Right Side - Registration Form -->
              <div class="col-lg-7 p-5">
                <!-- Step Indicator -->
                <div class="mb-4">
                  <div class="d-flex justify-content-between align-items-center mb-3">
                    <div class="text-center flex-fill">
                      <div :class="['step-circle', currentStep >= 1 ? 'active' : '']">1</div>
                      <small class="d-block mt-1">Email</small>
                    </div>
                    <div class="step-line" :class="currentStep >= 2 ? 'active' : ''"></div>
                    <div class="text-center flex-fill">
                      <div :class="['step-circle', currentStep >= 2 ? 'active' : '']">2</div>
                      <small class="d-block mt-1">Verifikasi</small>
                    </div>
                    <div class="step-line" :class="currentStep >= 3 ? 'active' : ''"></div>
                    <div class="text-center flex-fill">
                      <div :class="['step-circle', currentStep >= 3 ? 'active' : '']">3</div>
                      <small class="d-block mt-1">Password</small>
                    </div>
                  </div>
                </div>

                <!-- Step 1: Email Input -->
                <div v-if="currentStep === 1">
                  <h3 class="fw-bold mb-3">Masukkan Email Kampus</h3>
                  <p class="text-muted mb-4">Gunakan email kampus Anda untuk registrasi</p>

                  <form @submit.prevent="handleRequestOTP">
                    <div class="mb-3">
                      <label for="email" class="form-label">Email Kampus</label>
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
                          :disabled="loading"
                          required
                        />
                      </div>
                      <small class="text-muted">Pastikan email aktif dan dapat menerima kode OTP</small>
                    </div>

                    <div v-if="errorMessage" class="alert alert-danger" role="alert">
                      <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ errorMessage }}
                    </div>

                    <button type="submit" class="btn btn-primary w-100" :disabled="loading">
                      <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                      {{ loading ? 'Mengirim...' : 'Kirim Kode OTP' }}
                    </button>
                  </form>
                </div>

                <!-- Step 2: OTP Verification -->
                <div v-if="currentStep === 2">
                  <h3 class="fw-bold mb-3">Verifikasi Kode OTP</h3>
                  <p class="text-muted mb-4">
                    Kode OTP telah dikirim ke <strong>{{ email }}</strong>
                  </p>

                  <form @submit.prevent="handleVerifyOTP">
                    <div class="mb-3">
                      <label for="otp" class="form-label">Kode OTP (6 digit)</label>
                      <div class="input-group">
                        <span class="input-group-text">
                          <i class="bi bi-key"></i>
                        </span>
                        <input
                          type="text"
                          inputmode="numeric"
                          class="form-control"
                          id="otp"
                          v-model="otpCode"
                          @input="handleOTPInput"
                          placeholder="000000"
                          maxlength="6"
                          :disabled="loading"
                          required
                        />
                      </div>
                      <small class="text-muted">Cek email Anda untuk mendapatkan kode OTP (hanya angka)</small>
                    </div>

                    <div v-if="errorMessage" class="alert alert-danger" role="alert">
                      <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ errorMessage }}
                    </div>

                    <div v-if="successMessage" class="alert alert-success" role="alert">
                      <i class="bi bi-check-circle-fill me-2"></i>{{ successMessage }}
                    </div>

                    <button type="submit" class="btn btn-primary w-100 mb-2" :disabled="loading">
                      <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                      {{ loading ? 'Memverifikasi...' : 'Verifikasi OTP' }}
                    </button>

                    <button type="button" class="btn btn-outline-secondary w-100" @click="resetForm" :disabled="loading">
                      <i class="bi bi-arrow-left me-2"></i>Kembali ke Awal
                    </button>
                  </form>
                </div>

                <!-- Step 3: Set Password -->
                <div v-if="currentStep === 3">
                  <h3 class="fw-bold mb-3">Buat Password</h3>
                  <p class="text-muted mb-4">Buat password yang aman untuk akun Anda</p>

                  <form @submit.prevent="handleCompleteRegistration">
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
                          :disabled="loading"
                          required
                        />
                        <button
                          class="btn btn-outline-secondary"
                          type="button"
                          @click="showPassword = !showPassword"
                          :disabled="loading"
                        >
                          <i :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                        </button>
                      </div>
                      <small class="text-muted d-block mb-2">Min. 8 karakter, 1 huruf besar, 1 angka, 1 simbol (!@#$%^&*)</small>
                      
                      <!-- Password Requirements Checklist -->
                      <div v-if="password" class="password-requirements mt-2">
                        <small :class="password.length >= 8 ? 'text-success' : 'text-muted'">
                          <i :class="password.length >= 8 ? 'bi bi-check-circle-fill' : 'bi bi-circle'"></i>
                          Min. 8 karakter
                        </small>
                        <br>
                        <small :class="/[A-Z]/.test(password) ? 'text-success' : 'text-muted'">
                          <i :class="/[A-Z]/.test(password) ? 'bi bi-check-circle-fill' : 'bi bi-circle'"></i>
                          1 huruf besar (A-Z)
                        </small>
                        <br>
                        <small :class="/[0-9]/.test(password) ? 'text-success' : 'text-muted'">
                          <i :class="/[0-9]/.test(password) ? 'bi bi-check-circle-fill' : 'bi bi-circle'"></i>
                          1 angka (0-9)
                        </small>
                        <br>
                        <small :class="/[!@#$%^&*]/.test(password) ? 'text-success' : 'text-muted'">
                          <i :class="/[!@#$%^&*]/.test(password) ? 'bi bi-check-circle-fill' : 'bi bi-circle'"></i>
                          1 simbol (!@#$%^&*)
                        </small>
                      </div>
                    </div>

                    <div class="mb-3">
                      <label for="confirmPassword" class="form-label">Konfirmasi Password</label>
                      <div class="input-group">
                        <span class="input-group-text">
                          <i class="bi bi-lock-fill"></i>
                        </span>
                        <input
                          :type="showConfirmPassword ? 'text' : 'password'"
                          class="form-control"
                          id="confirmPassword"
                          v-model="confirmPassword"
                          placeholder="Ulangi password"
                          :disabled="loading"
                          required
                        />
                        <button
                          class="btn btn-outline-secondary"
                          type="button"
                          @click="showConfirmPassword = !showConfirmPassword"
                          :disabled="loading"
                        >
                          <i :class="showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
                        </button>
                      </div>
                    </div>

                    <div v-if="errorMessage" class="alert alert-danger" role="alert">
                      <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ errorMessage }}
                    </div>

                    <button type="submit" class="btn btn-primary w-100" :disabled="loading">
                      <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                      {{ loading ? 'Mendaftar...' : 'Selesaikan Registrasi' }}
                    </button>
                    
                    <button type="button" class="btn btn-outline-secondary w-100 mt-2" @click="resetForm" :disabled="loading">
                      <i class="bi bi-arrow-left me-2"></i>Mulai Ulang
                    </button>
                  </form>
                </div>

                <!-- Already have account -->
                <div v-if="!registrationComplete" class="text-center mt-4">
                  <p class="mb-0">
                    Sudah punya akun? 
                    <router-link to="/login" class="text-decoration-none fw-bold">Login di sini</router-link>
                  </p>
                </div>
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
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { requestOTP, verifyOTP, completeRegistration } from '@/api/mahasiswaService'
import Swal from 'sweetalert2'

const router = useRouter()
const currentStep = ref(1)
const email = ref('')
const otpCode = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const registrationComplete = ref(false)

// Handle OTP input - hanya terima angka
const handleOTPInput = (event) => {
  // Hanya izinkan angka 0-9
  const value = event.target.value.replace(/[^0-9]/g, '')
  otpCode.value = value
}

const resetForm = () => {
  currentStep.value = 1
  email.value = ''
  otpCode.value = ''
  password.value = ''
  confirmPassword.value = ''
  errorMessage.value = ''
  successMessage.value = ''
  loading.value = false
}

const handleRequestOTP = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  loading.value = true

  try {
    const data = await requestOTP(email.value)
    
    // Backend mengembalikan format: { success: true, message: '...', data: {...} }
    successMessage.value = data.message || 'Kode OTP berhasil dikirim ke email Anda'
    
    // Pindah ke step 2 setelah 1.5 detik
    setTimeout(() => {
      currentStep.value = 2
      successMessage.value = ''
    }, 1500)
  } catch (error) {
    // Error dari backend: { success: false, message: '...', errors: {...} }
    errorMessage.value = error.message || 'Terjadi kesalahan. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}

const handleVerifyOTP = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  loading.value = true

  try {
    const data = await verifyOTP(email.value, otpCode.value)
    
    // Backend mengembalikan format: { success: true, message: '...', data: {...} }
    successMessage.value = data.message || 'OTP berhasil diverifikasi'
    
    // Pindah ke step 3 setelah 1.5 detik
    setTimeout(() => {
      currentStep.value = 3
      successMessage.value = ''
    }, 1500)
  } catch (error) {
    // Error dari backend: { success: false, message: '...', errors: {...} }
    errorMessage.value = error.message || 'Terjadi kesalahan. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}

const handleCompleteRegistration = async () => {
  errorMessage.value = ''
  loading.value = true

  // Validasi password match
  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Password dan konfirmasi password tidak cocok'
    loading.value = false
    return
  }

  // Validasi password strength (client-side)
  const passwordRegex = {
    minLength: /.{8,}/,
    hasUppercase: /[A-Z]/,
    hasNumber: /[0-9]/,
    hasSymbol: /[!@#$%^&*]/
  }

  const errors = []
  if (!passwordRegex.minLength.test(password.value)) {
    errors.push('minimal 8 karakter')
  }
  if (!passwordRegex.hasUppercase.test(password.value)) {
    errors.push('1 huruf besar')
  }
  if (!passwordRegex.hasNumber.test(password.value)) {
    errors.push('1 angka')
  }
  if (!passwordRegex.hasSymbol.test(password.value)) {
    errors.push('1 simbol (!@#$%^&*)')
  }

  if (errors.length > 0) {
    errorMessage.value = `Password harus mengandung: ${errors.join(', ')}`
    loading.value = false
    return
  }

  try {
    const data = await completeRegistration(
      email.value,
      otpCode.value,
      password.value,
      confirmPassword.value
    )
    
    // Tampilkan SweetAlert2 untuk registrasi berhasil
    Swal.fire({
      icon: 'success',
      title: 'Registrasi Berhasil!',
      text: 'Akun Anda telah berhasil dibuat. Silakan login untuk melanjutkan.',
      confirmButtonText: 'Login Sekarang',
      confirmButtonColor: '#003d82',
      allowOutsideClick: false,
      allowEscapeKey: false
    }).then((result) => {
      if (result.isConfirmed) {
        // Redirect ke halaman login
        router.push('/login')
      }
    })
    
    registrationComplete.value = true
  } catch (error) {
    console.error('Registration error:', error)
    
    // Error dari backend: { success: false, message: '...', errors: {...} }
    // Jika ada validation errors, tampilkan sebagai list
    if (error.errors && typeof error.errors === 'object') {
      const errorMessages = Object.values(error.errors).flat().join(', ')
      errorMessage.value = errorMessages || error.message || 'Gagal menyelesaikan registrasi'
    } else if (error.message) {
      // Deteksi error password dari backend
      if (error.message.includes('Cannot read properties of undefined') || 
          error.message.includes('Password') ||
          error.message.includes('password')) {
        errorMessage.value = 'Password tidak memenuhi persyaratan: Min. 8 karakter, 1 huruf besar, 1 angka, 1 simbol (!@#$%^&*)'
      } else {
        errorMessage.value = error.message
      }
    } else {
      errorMessage.value = 'Terjadi kesalahan. Silakan coba lagi.'
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-page {
  background: linear-gradient(135deg, rgba(0, 61, 130, 0.1) 0%, rgba(212, 175, 55, 0.1) 100%);
}

.bg-primary {
  background: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('@/assets/images/UNSIKA.jpg') !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}

.step-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #e9ecef;
  color: #6c757d;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  transition: all 0.3s ease;
}

.step-circle.active {
  background: #003d82;
  color: white;
}

.step-line {
  height: 2px;
  background-color: #e9ecef;
  flex: 1;
  margin: 0 10px;
  transition: all 0.3s ease;
}

.step-line.active {
  background: #d4af37;
}

.password-requirements {
  padding: 8px 12px;
  background-color: #f8f9fa;
  border-radius: 4px;
  border-left: 3px solid #003d82;
}

.password-requirements small {
  display: block;
  line-height: 1.8;
  font-size: 0.875rem;
}

.password-requirements .text-success {
  font-weight: 500;
}
</style>
