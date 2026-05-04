<template>
  <div class="verifikasi-page">
    <!-- Page Header - International Standard -->
    <section class="page-header">
      <div class="hero-overlay"></div>
      <div class="container hero-container">
        <div class="row justify-content-center">
          <div class="col-lg-8 text-center">
            <span class="hero-eyebrow d-inline-block mb-3">
              <i class="bi bi-shield-check me-2"></i>Verifikasi Voting
            </span>
            <h1 class="hero-title display-2 fw-bold mb-3">
              Verifikasi <span class="text-gradient">E-Receipt</span>
            </h1>
            <p class="hero-description lead mb-0">
              Cek keabsahan bukti voting Anda dengan memasukkan kode E-Receipt
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Content -->
    <section class="py-5">
      <div class="container">
        <div class="row">
          <div class="col-lg-8 mx-auto">
            <!-- Info Card -->
            <div class="card border-0 shadow-sm mb-4">
              <div class="card-body p-4">
                <h5 class="fw-bold mb-3">
                  <i class="bi bi-info-circle text-primary me-2"></i>
                  Apa itu E-Receipt?
                </h5>
                <p class="text-muted mb-3">
                  E-Receipt adalah bukti elektronik yang Anda terima setelah melakukan voting dalam sistem PEMIRA. 
                  Setiap mahasiswa yang sudah voting akan menerima <strong>2 E-Receipt</strong>:
                </p>
                <div class="row g-3">
                  <div class="col-md-6">
                    <div class="d-flex align-items-center p-3 bg-primary bg-opacity-10 rounded">
                      <i class="bi bi-1-circle-fill text-primary fs-3 me-3"></i>
                      <div>
                        <strong class="d-block">E-Receipt BEM</strong>
                        <small class="text-muted">Bukti voting kandidat BEM</small>
                      </div>
                    </div>
                  </div>
                  <div class="col-md-6">
                    <div class="d-flex align-items-center p-3 bg-primary bg-opacity-10 rounded">
                      <i class="bi bi-2-circle-fill text-primary fs-3 me-3"></i>
                      <div>
                        <strong class="d-block">E-Receipt BLM</strong>
                        <small class="text-muted">Bukti voting kandidat BLM Prodi</small>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="alert alert-warning mt-3 mb-0">
                  <i class="bi bi-exclamation-triangle me-2"></i>
                  <strong>Penting:</strong> Simpan kedua E-Receipt Anda dengan baik sebagai bukti keikutsertaan dalam PEMIRA.
                </div>
              </div>
            </div>

            <!-- Verification Form -->
            <div class="card border-0 shadow-lg">
              <div class="card-header bg-primary text-white text-center py-4">
                <h4 class="mb-0">
                  <i class="bi bi-shield-check me-2"></i>
                  Form Verifikasi
                </h4>
              </div>
              <div class="card-body p-4 p-md-5">
                <form @submit.prevent="handleVerify">
                  <!-- Receipt Code -->
                  <div class="mb-4">
                    <label for="receiptCode" class="form-label fw-bold">
                      <i class="bi bi-receipt me-2"></i>
                      Kode E-Receipt <span class="text-danger">*</span>
                    </label>
                    <input 
                      type="text" 
                      class="form-control form-control-lg" 
                      id="receiptCode"
                      v-model="receiptCode"
                      placeholder="Contoh: VOTE-BEM/BLM-xxx-xxx"
                      required
                      :disabled="isLoading"
                    >
                    <small class="text-muted">
                      <i class="bi bi-lightbulb me-1"></i>
                      Masukkan kode E-Receipt yang Anda terima setelah voting
                    </small>
                  </div>

                  <!-- Email (optional - not required by API) -->
                  <!-- <div class="mb-4">
                    <label for="email" class="form-label fw-bold">
                      <i class="bi bi-envelope me-2"></i>
                      Email Mahasiswa <small class="text-muted">(Opsional)</small>
                    </label>
                    <input 
                      type="email" 
                      class="form-control form-control-lg" 
                      id="email"
                      v-model="email"
                      placeholder="nama@student.unsika.ac.id"
                      :disabled="isLoading"
                    >
                    <small class="text-muted">
                      <i class="bi bi-lightbulb me-1"></i>
                      Email tidak diperlukan untuk verifikasi
                    </small>
                  </div> -->

                  <!-- Error Message -->
                  <div v-if="errorMessage && !showResult" class="alert alert-danger mb-4">
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    {{ errorMessage }}
                  </div>

                  <!-- Submit Button -->
                  <div class="d-grid gap-2">
                    <button type="submit" class="btn btn-primary btn-lg" :disabled="isLoading">
                      <span v-if="isLoading">
                        <span class="spinner-border spinner-border-sm me-2"></span>
                        Memverifikasi...
                      </span>
                      <span v-else>
                        <i class="bi bi-search me-2"></i>Verifikasi Sekarang
                      </span>
                    </button>
                    <button type="reset" class="btn btn-outline-secondary" @click="resetForm" :disabled="isLoading">
                      <i class="bi bi-arrow-clockwise me-2"></i>Reset Form
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <!-- Result Card (shown after verification) -->
            <div v-if="showResult" class="card border-0 shadow-lg mt-4">
              <div :class="['card-header', 'text-white', 'text-center', 'py-4', resultSuccess ? 'bg-success' : 'bg-danger']">
                <i :class="['bi', resultSuccess ? 'bi-check-circle-fill' : 'bi-x-circle-fill', 'fs-1', 'mb-2', 'd-block']"></i>
                <h4 class="mb-0">{{ resultSuccess ? 'E-Receipt Valid!' : 'E-Receipt Tidak Valid' }}</h4>
              </div>
              <div class="card-body p-4">
                <div v-if="resultSuccess && resultData">
                  <!-- Vote Type Badge -->
                  <div class="text-center mb-4">
                    <span class="badge fs-5 px-4 py-2" :class="resultData.type === 'BEM' ? 'bg-primary' : 'bg-info'">
                      <i class="bi bi-patch-check-fill me-2"></i>
                      Vote {{ resultData.type }}
                    </span>
                  </div>

                  <div class="row g-3 mb-4">
                    <!-- E-Receipt Code -->
                    <div class="col-md-6">
                      <div class="p-3 bg-light rounded">
                        <small class="text-muted d-block mb-1">
                          <i class="bi bi-receipt me-1"></i>
                          Kode E-Receipt
                        </small>
                        <strong class="d-block text-break">{{ resultData.e_receipt }}</strong>
                      </div>
                    </div>

                    <!-- Vote ID -->
                    <div class="col-md-6">
                      <div class="p-3 bg-light rounded">
                        <small class="text-muted d-block mb-1">
                          <i class="bi bi-fingerprint me-1"></i>
                          Vote ID
                        </small>
                        <strong class="d-block text-break small">{{ resultData.vote_id }}</strong>
                      </div>
                    </div>

                    <!-- NPM Pemilih -->
                    <div class="col-md-6">
                      <div class="p-3 bg-light rounded">
                        <small class="text-muted d-block mb-1">
                          <i class="bi bi-person-badge me-1"></i>
                          NPM Pemilih
                        </small>
                        <strong>{{ resultData.voter.npm }}</strong>
                      </div>
                    </div>

                    <!-- Prodi Pemilih -->
                    <div class="col-md-6">
                      <div class="p-3 bg-light rounded">
                        <small class="text-muted d-block mb-1">
                          <i class="bi bi-building me-1"></i>
                          Program Studi
                        </small>
                        <strong>{{ resultData.voter.prodi }}</strong>
                      </div>
                    </div>

                    <!-- Waktu Voting -->
                    <div class="col-md-6">
                      <div class="p-3 bg-light rounded">
                        <small class="text-muted d-block mb-1">
                          <i class="bi bi-clock-history me-1"></i>
                          Waktu Voting
                        </small>
                        <strong>{{ formatDate(resultData.voted_at) }}</strong>
                      </div>
                    </div>

                    <!-- Status -->
                    <div class="col-md-6">
                      <div class="p-3 bg-light rounded">
                        <small class="text-muted d-block mb-1">
                          <i class="bi bi-check-circle me-1"></i>
                          Status Vote
                        </small>
                        <span class="badge" :class="getStatusBadgeClass(resultData.status)">
                          {{ getStatusText(resultData.status) }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div class="alert alert-success mb-0">
                    <i class="bi bi-check-circle-fill me-2"></i>
                    <strong>Suara Anda telah tersimpan dengan aman!</strong>
                    <p class="mb-0 mt-2 small">
                      E-Receipt ini adalah bukti sah bahwa suara Anda telah tercatat dalam sistem PEMIRA. 
                      Simpan kode ini sebagai bukti keikutsertaan Anda dalam pemilihan.
                    </p>
                  </div>
                </div>
                
                <div v-else>
                  <div class="alert alert-danger mb-3">
                    <h6 class="alert-heading fw-bold">
                      <i class="bi bi-exclamation-triangle-fill me-2"></i>
                      E-Receipt tidak ditemukan atau tidak valid
                    </h6>
                    <p class="mb-2">{{ errorMessage || 'Kode E-Receipt yang Anda masukkan tidak valid.' }}</p>
                    <hr>
                    <p class="mb-0 small">
                      <strong>Kemungkinan penyebab:</strong>
                    </p>
                    <ul class="mb-0 mt-2 small">
                      <li>Kode E-Receipt salah atau tidak sesuai</li>
                      <li>E-Receipt tidak terdaftar dalam sistem</li>
                      <li>Terjadi kesalahan saat penulisan kode</li>
                    </ul>
                  </div>
                  
                  <p class="text-muted mb-3">
                    <i class="bi bi-info-circle me-1"></i>
                    Pastikan Anda memasukkan kode E-Receipt dengan benar. 
                    Jika masalah berlanjut, hubungi tim helpdesk untuk bantuan.
                  </p>
                  
                  <div class="d-grid gap-2">
                    <button class="btn btn-primary" @click="resetForm">
                      <i class="bi bi-arrow-clockwise me-2"></i>
                      Coba Lagi
                    </button>
                    <a href="mailto:contact.kpumfasilkom@gmail.com" class="btn btn-outline-secondary">
                      <i class="bi bi-envelope me-2"></i>
                      Hubungi Helpdesk
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- How to Section -->
            <div class="row g-4 mt-4">
              <div class="col-md-6">
                <div class="card border-0 shadow-sm h-100">
                  <div class="card-body p-4">
                    <h5 class="fw-bold mb-3">
                      <i class="bi bi-question-circle text-primary me-2"></i>
                      Cara Mendapatkan E-Receipt
                    </h5>
                    <ol class="mb-0 text-muted">
                      <li class="mb-2">Login ke sistem e-voting PEMIRA</li>
                      <li class="mb-2">Pilih kandidat BEM dan BLM</li>
                      <li class="mb-2">Konfirmasi pilihan Anda</li>
                      <li class="mb-2">Sistem akan memberikan 2 E-Receipt (BEM & BLM)</li>
                      <li>Salin dan simpan kode E-Receipt dengan aman</li>
                    </ol>
                  </div>
                </div>
              </div>

              <div class="col-md-6">
                <div class="card border-0 shadow-sm h-100">
                  <div class="card-body p-4">
                    <h5 class="fw-bold mb-3">
                      <i class="bi bi-shield-lock text-primary me-2"></i>
                      Keamanan & Privasi
                    </h5>
                    <ul class="mb-0 text-muted">
                      <li class="mb-2">Pilihan Anda terenkripsi dan bersifat rahasia</li>
                      <li class="mb-2">E-Receipt hanya membuktikan bahwa Anda sudah voting</li>
                      <li class="mb-2">Tidak menampilkan siapa yang Anda pilih secara publik</li>
                      <li class="">Data tersimpan aman dengan enkripsi tingkat tinggi</li>
                      <!-- <li>Hanya pemilik E-Receipt yang bisa memverifikasi</li> -->
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { verifyEReceipt } from '@/api/voting'

const receiptCode = ref('')
const email = ref('')
const showResult = ref(false)
const resultSuccess = ref(false)
const resultData = ref(null)
const errorMessage = ref('')
const isLoading = ref(false)

const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getStatusBadgeClass = (status) => {
  const statusMap = {
    pending: 'bg-warning text-dark',
    confirmed: 'bg-success',
    revoked: 'bg-danger'
  }
  return statusMap[status] || 'bg-secondary'
}

const getStatusText = (status) => {
  const statusMap = {
    pending: 'Menunggu Konfirmasi',
    confirmed: 'Terverifikasi',
    revoked: 'Dibatalkan'
  }
  return statusMap[status] || status
}

const handleVerify = async () => {
  // Validasi input
  if (!receiptCode.value.trim()) {
    errorMessage.value = 'Mohon masukkan kode E-Receipt'
    return
  }

  isLoading.value = true
  showResult.value = false
  errorMessage.value = ''
  resultData.value = null

  try {
    const response = await verifyEReceipt(receiptCode.value.trim())
    
    if (response.success) {
      resultSuccess.value = true
      resultData.value = response.data
    } else {
      resultSuccess.value = false
      errorMessage.value = response.message || 'E-Receipt tidak valid'
    }
    
    showResult.value = true
    
    // Scroll to result
    setTimeout(() => {
      const resultCard = document.querySelector('.card.border-0.shadow-lg.mt-4')
      if (resultCard) {
        resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      }
    }, 100)
  } catch (error) {
    resultSuccess.value = false
    showResult.value = true
    errorMessage.value = error.message || 'Terjadi kesalahan saat memverifikasi E-Receipt'
    console.error('Verification error:', error)
  } finally {
    isLoading.value = false
  }
}

const resetForm = () => {
  receiptCode.value = ''
  email.value = ''
  showResult.value = false
  resultSuccess.value = false
  resultData.value = null
  errorMessage.value = ''
  isLoading.value = false
}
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
</style>
