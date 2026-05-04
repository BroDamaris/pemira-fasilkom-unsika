<template>
  <div class="kandidat-page">
    <!-- Page Header - International Standard -->
    <section class="page-header">
      <div class="hero-overlay"></div>
      <div class="container hero-container">
        <div class="row justify-content-center">
          <div class="col-lg-8 text-center">
            <span class="hero-eyebrow d-inline-block mb-3">
              <i class="bi bi-people-fill me-2"></i>PEMIRA 2025
            </span>
            <h1 class="hero-title display-2 fw-bold mb-3">
              Kandidat <span class="text-gradient">PEMIRA</span>
            </h1>
            <p class="hero-description lead mb-0">
              Kenali profil dan visi misi calon pemimpin organisasi kemahasiswaan
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Filter Tabs -->
    <section class="py-4 bg-light border-bottom">
      <div class="container">
        <ul class="nav nav-pills justify-content-center flex-wrap gap-2" id="kandidatTabs" role="tablist">
          <li class="nav-item" role="presentation">
            <button class="nav-link active" id="bem-tab" data-bs-toggle="pill" data-bs-target="#bem" 
                    type="button" role="tab" aria-controls="bem" aria-selected="true">
              <i class="bi bi-people-fill me-2"></i>BEM Fakultas
            </button>
          </li>
          <li class="nav-item" role="presentation">
            <button class="nav-link" id="blm-if-tab" data-bs-toggle="pill" data-bs-target="#blm-if" 
                    type="button" role="tab" aria-controls="blm-if" aria-selected="false">
              <i class="bi bi-building me-2"></i>BLM Prodi Informatika
            </button>
          </li>
          <li class="nav-item" role="presentation">
            <button class="nav-link" id="blm-si-tab" data-bs-toggle="pill" data-bs-target="#blm-si" 
                    type="button" role="tab" aria-controls="blm-si" aria-selected="false">
              <i class="bi bi-building me-2"></i>BLM Prodi Sistem Informasi
            </button>
          </li>
        </ul>
      </div>
    </section>

    <!-- Kandidat Content -->
    <section class="py-5">
      <div class="container">
        <!-- Loading State -->
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="mt-3 text-muted">Memuat data kandidat...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="alert alert-danger" role="alert">
          <i class="bi bi-exclamation-triangle-fill me-2"></i>
          {{ error }}
        </div>

        <!-- Content -->
        <div v-else class="tab-content" id="kandidatTabContent">
          <!-- BEM Fakultas Tab -->
          <div class="tab-pane fade show active" id="bem" role="tabpanel" aria-labelledby="bem-tab">
            <!-- <div class="mb-4">
              <div class="alert alert-primary border-0">
                <h5 class="alert-heading mb-2">
                  <i class="bi bi-info-circle me-2"></i>Badan Eksekutif Mahasiswa (BEM) Fakultas
                </h5>
                <p class="mb-0">
                  BEM Fakultas adalah organisasi kemahasiswaan tingkat fakultas yang menjalankan 
                  fungsi eksekutif dalam mengatur dan melaksanakan program kerja untuk seluruh mahasiswa Fasilkom.
                </p>
              </div>
            </div> -->

            <!-- Empty State -->
            <div v-if="!bemCandidates || bemCandidates.length === 0" class="alert alert-info">
              <i class="bi bi-info-circle me-2"></i>
              Belum ada kandidat BEM yang terdaftar.
            </div>

            <!-- BEM Kandidat Cards -->
            <div v-else>
              <div v-for="candidate in bemCandidates" :key="candidate.id" class="card mb-4 border-0 shadow-sm">
                <div class="card-body p-4">
                  <div class="row align-items-center">
                    <div class="col-lg-3 col-md-4 text-center mb-3 mb-md-0">
                      <div class="position-relative d-inline-block">
                        <img 
                          :src="candidate.photoUrl || 'https://via.placeholder.com/200x250'" 
                          :alt="`BEM Kandidat ${candidate.nomorUrut}`" 
                          class="img-fluid rounded shadow" 
                          style="max-width: 200px;"
                          @error="handleImageError"
                        >
                        <div class="badge bg-primary position-absolute top-0 start-0 m-2">
                          BEM {{ String(candidate.nomorUrut).padStart(2, '0') }}
                        </div>
                      </div>
                    </div>
                    <div class="col-lg-9 col-md-8">
                      <div class="d-flex align-items-start justify-content-between mb-2">
                        <div>
                          <h3 class="fw-bold text-dark mb-2">
                            {{ candidate.full_name1 }}
                             & {{ candidate.full_name2 }}
                          </h3>
                          <!-- <p class="text-muted mb-0">
                            <i class="bi bi-mortarboard me-2"></i>{{ candidate.prodi || 'Teknik Informatika' }} {{ candidate.angkatan || '2022' }}
                          </p> -->
                        </div>
                        <!-- <span class="badge bg-primary fs-6">BEM Fakultas</span> -->
                      </div>
                      
                      <h5 class="fw-bold mt-4 mb-3">Visi</h5>
                      <p class="text-muted">
                        {{ candidate.visi || 'Visi belum tersedia.' }}
                      </p>

                      <h5 class="fw-bold mt-4 mb-3">Misi</h5>
                      <div v-if="candidate.misi" class="text-muted">
                        <div v-html="formatMisiAsList(candidate.misi)"></div>
                      </div>
                      <p v-else class="text-muted">Misi belum tersedia.</p>

                      <div class="mt-4">
                        <button class="btn btn-primary me-2" @click="viewDetail(candidate, 'BEM')">
                          <i class="bi bi-eye me-2"></i>Lihat Detail
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- BLM Prodi Informatika Tab -->
          <div class="tab-pane fade" id="blm-if" role="tabpanel" aria-labelledby="blm-if-tab">
            <!-- <div class="mb-4">
              <div class="alert alert-primary border-0">
                <h5 class="alert-heading mb-2">
                  <i class="bi bi-info-circle me-2"></i>Badan Legislatif Mahasiswa (BLM) Prodi Informatika
                </h5>
                <p class="mb-0">
                  BLM Prodi adalah organisasi kemahasiswaan tingkat program studi yang menjalankan 
                  fungsi legislatif dalam mengawasi dan membuat kebijakan untuk mahasiswa Informatika.
                </p>
              </div>
            </div> -->

            <!-- Empty State -->
            <div v-if="!blmIfCandidates || blmIfCandidates.length === 0" class="alert alert-info">
              <i class="bi bi-info-circle me-2"></i>
              Belum ada kandidat BLM Informatika yang terdaftar.
            </div>

            <!-- BLM IF Kandidat Cards -->
            <div v-else>
              <div v-for="candidate in blmIfCandidates" :key="candidate.id" class="card mb-4 border-0 shadow-sm">
                <div class="card-body p-4">
                  <div class="row align-items-center">
                    <div class="col-lg-3 col-md-4 text-center mb-3 mb-md-0">
                      <div class="position-relative d-inline-block">
                        <img 
                          :src="candidate.photoUrl || 'https://via.placeholder.com/200x250'" 
                          :alt="`BLM IF Kandidat ${candidate.nomorUrut}`" 
                          class="img-fluid rounded shadow" 
                          style="max-width: 200px;"
                          @error="handleImageError"
                        >
                        <div class="badge bg-primary position-absolute top-0 start-0 m-2">
                          BLM IF {{ String(candidate.nomorUrut).padStart(2, '0') }}
                        </div>
                      </div>
                    </div>
                    <div class="col-lg-9 col-md-8">
                      <div class="d-flex align-items-start justify-content-between mb-2">
                        <div>
                          <h3 class="fw-bold text-dark mb-2">
                            {{ candidate.full_name }}
                          </h3>
                          <!-- <p class="text-muted mb-0">
                            <i class="bi bi-mortarboard me-2"></i>{{ candidate.prodi || 'Teknik Informatika' }} {{ candidate.angkatan || '2022' }}
                          </p> -->
                        </div>
                        <!-- <span class="badge bg-primary fs-6">BLM Informatika</span> -->
                      </div>
                      
                      <h5 class="fw-bold mt-4 mb-3">Visi</h5>
                      <p class="text-muted">
                        {{ candidate.visi || 'Visi belum tersedia.' }}
                      </p>

                      <h5 class="fw-bold mt-4 mb-3">Misi</h5>
                      <div v-if="candidate.misi" class="text-muted">
                        <div v-html="formatMisiAsList(candidate.misi)"></div>
                      </div>
                      <p v-else class="text-muted">Misi belum tersedia.</p>

                      <div class="mt-4">
                        <button class="btn btn-primary me-2" @click="viewDetail(candidate, 'BLM Informatika')">
                          <i class="bi bi-eye me-2"></i>Lihat Detail
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- BLM Prodi Sistem Informasi Tab -->
          <div class="tab-pane fade" id="blm-si" role="tabpanel" aria-labelledby="blm-si-tab">
            <!-- <div class="mb-4">
              <div class="alert alert-primary border-0">
                <h5 class="alert-heading mb-2">
                  <i class="bi bi-info-circle me-2"></i>Badan Legislatif Mahasiswa (BLM) Prodi Sistem Informasi
                </h5>
                <p class="mb-0">
                  BLM Prodi adalah organisasi kemahasiswaan tingkat program studi yang menjalankan 
                  fungsi legislatif dalam mengawasi dan membuat kebijakan untuk mahasiswa Sistem Informasi.
                </p>
              </div>
            </div> -->

            <!-- Empty State -->
            <div v-if="!blmSiCandidates || blmSiCandidates.length === 0" class="alert alert-info">
              <i class="bi bi-info-circle me-2"></i>
              Belum ada kandidat BLM Sistem Informasi yang terdaftar.
            </div>

            <!-- BLM SI Kandidat Cards -->
            <div v-else>
              <div v-for="candidate in blmSiCandidates" :key="candidate.id" class="card mb-4 border-0 shadow-sm">
                <div class="card-body p-4">
                  <div class="row align-items-center">
                    <div class="col-lg-3 col-md-4 text-center mb-3 mb-md-0">
                      <div class="position-relative d-inline-block">
                        <img 
                          :src="candidate.photoUrl || 'https://via.placeholder.com/200x250'" 
                          :alt="`BLM SI Kandidat ${candidate.nomorUrut}`" 
                          class="img-fluid rounded shadow" 
                          style="max-width: 200px;"
                          @error="handleImageError"
                        >
                        <div class="badge bg-primary position-absolute top-0 start-0 m-2">
                          BLM SI {{ String(candidate.nomorUrut).padStart(2, '0') }}
                        </div>
                      </div>
                    </div>
                    <div class="col-lg-9 col-md-8">
                      <div class="d-flex align-items-start justify-content-between mb-2">
                        <div>
                          <h3 class="fw-bold text-dark mb-2">
                            {{ candidate.full_name }}
                          </h3>
                          <!-- <p class="text-muted mb-0">
                            <i class="bi bi-mortarboard me-2"></i>{{ candidate.prodi || 'Sistem Informasi' }} {{ candidate.angkatan || '2022' }}
                          </p> -->
                        </div>
                        <!-- <span class="badge bg-primary fs-6">BLM Sistem Informasi</span> -->
                      </div>
                      
                      <h5 class="fw-bold mt-4 mb-3">Visi</h5>
                      <p class="text-muted">
                        {{ candidate.visi || 'Visi belum tersedia.' }}
                      </p>

                      <h5 class="fw-bold mt-4 mb-3">Misi</h5>
                      <div v-if="candidate.misi" class="text-muted">
                        <div v-html="formatMisiAsList(candidate.misi)"></div>
                      </div>
                      <p v-else class="text-muted">Misi belum tersedia.</p>

                      <div class="mt-4">
                        <button class="btn btn-primary me-2" @click="viewDetail(candidate, 'BLM Sistem Informasi')">
                          <i class="bi bi-eye me-2"></i>Lihat Detail
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Modal Detail Kandidat -->
    <div class="modal fade" id="candidateDetailModal" tabindex="-1" aria-labelledby="candidateDetailModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header bg-primary text-white">
            <h5 class="modal-title" id="candidateDetailModalLabel">
              <i class="bi bi-person-badge me-2"></i>Detail Kandidat
            </h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div v-if="selectedCandidate">
              <!-- BEM Candidate Detail -->
              <div v-if="candidateType === 'BEM'" class="candidate-detail">
                <div class="text-center mb-4">
                  <div class="position-relative d-inline-block">
                    <img 
                      :src="selectedCandidate.photoUrl || 'https://via.placeholder.com/300x350'" 
                      :alt="`Kandidat ${selectedCandidate.nomorUrut}`" 
                      class="img-fluid rounded shadow" 
                      style="max-width: 300px;"
                      @error="handleImageError"
                    >
                    <div class="badge bg-primary position-absolute top-0 start-0 m-2 fs-6">
                      BEM {{ String(selectedCandidate.nomorUrut).padStart(2, '0') }}
                    </div>
                  </div>
                </div>

                <div class="candidate-info">
                  <h4 class="fw-bold text-primary mb-3 text-center">
                    {{ selectedCandidate.full_name1 }} & {{ selectedCandidate.full_name2 }}
                  </h4>

                  <div class="row mb-4">
                    <div class="col-md-6">
                      <div class="info-card p-3 bg-light rounded">
                        <h6 class="fw-bold text-muted mb-2">Calon Ketua</h6>
                        <p class="mb-1"><strong>Nama:</strong> {{ selectedCandidate.full_name1 }}</p>
                        <p class="mb-1"><strong>NPM:</strong> {{ selectedCandidate.npm1 }}</p>
                        <p class="mb-1"><strong>Prodi:</strong> {{ selectedCandidate.prodi1 }}</p>
                        <p class="mb-0"><strong>Angkatan:</strong> {{ selectedCandidate.angkatan1 }}</p>
                      </div>
                    </div>
                    <div class="col-md-6">
                      <div class="info-card p-3 bg-light rounded">
                        <h6 class="fw-bold text-muted mb-2">Calon Wakil Ketua</h6>
                        <p class="mb-1"><strong>Nama:</strong> {{ selectedCandidate.full_name2 }}</p>
                        <p class="mb-1"><strong>NPM:</strong> {{ selectedCandidate.npm2 }}</p>
                        <p class="mb-1"><strong>Prodi:</strong> {{ selectedCandidate.prodi2 }}</p>
                        <p class="mb-0"><strong>Angkatan:</strong> {{ selectedCandidate.angkatan2 }}</p>
                      </div>
                    </div>
                  </div>

                  <div class="mb-4">
                    <h5 class="fw-bold text-primary mb-3">
                      <i class="bi bi-eye me-2"></i>Visi
                    </h5>
                    <p class="text-muted">{{ selectedCandidate.visi || 'Visi belum tersedia.' }}</p>
                  </div>

                  <div class="mb-4">
                    <h5 class="fw-bold text-primary mb-3">
                      <i class="bi bi-list-check me-2"></i>Misi
                    </h5>
                    <div v-if="selectedCandidate.misi" class="text-muted">
                      <div v-html="formatMisiAsList(selectedCandidate.misi)"></div>
                    </div>
                    <p v-else class="text-muted">Misi belum tersedia.</p>
                  </div>

                  <div class="mb-3">
                    <h5 class="fw-bold text-primary mb-3">
                      <i class="bi bi-star me-2"></i>Program Unggulan
                    </h5>
                    <div v-if="selectedCandidate.programUnggulan" class="text-muted">
                      <div v-html="formatMisiAsList(selectedCandidate.programUnggulan)"></div>
                    </div>
                    <p v-else class="text-muted">Program unggulan belum tersedia.</p>
                  </div>
                </div>
              </div>

              <!-- BLM Candidate Detail -->
              <div v-else class="candidate-detail">
                <div class="text-center mb-4">
                  <div class="position-relative d-inline-block">
                    <img 
                      :src="selectedCandidate.photoUrl || 'https://via.placeholder.com/300x350'" 
                      :alt="`Kandidat ${selectedCandidate.nomorUrut}`" 
                      class="img-fluid rounded shadow" 
                      style="max-width: 300px;"
                      @error="handleImageError"
                    >
                    <div class="badge bg-primary position-absolute top-0 start-0 m-2 fs-6">
                      {{ candidateType }} {{ String(selectedCandidate.nomorUrut).padStart(2, '0') }}
                    </div>
                  </div>
                </div>

                <div class="candidate-info">
                  <h4 class="fw-bold text-primary mb-3 text-center">
                    {{ selectedCandidate.full_name }}
                  </h4>

                  <div class="info-card p-3 bg-light rounded mb-4">
                    <h6 class="fw-bold text-muted mb-2">Informasi Kandidat</h6>
                    <p class="mb-1"><strong>NPM:</strong> {{ selectedCandidate.npm }}</p>
                    <p class="mb-1"><strong>Prodi:</strong> {{ selectedCandidate.prodi }}</p>
                    <p class="mb-0"><strong>Angkatan:</strong> {{ selectedCandidate.angkatan }}</p>
                  </div>

                  <div class="mb-4">
                    <h5 class="fw-bold text-primary mb-3">
                      <i class="bi bi-eye me-2"></i>Visi
                    </h5>
                    <p class="text-muted">{{ selectedCandidate.visi || 'Visi belum tersedia.' }}</p>
                  </div>

                  <div class="mb-3">
                    <h5 class="fw-bold text-primary mb-3">
                      <i class="bi bi-list-check me-2"></i>Misi
                    </h5>
                    <div v-if="selectedCandidate.misi" class="text-muted">
                      <div v-html="formatMisiAsList(selectedCandidate.misi)"></div>
                    </div>
                    <p v-else class="text-muted">Misi belum tersedia.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
              <i class="bi bi-x-circle me-2"></i>Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Modal } from 'bootstrap'
import candidatesAPI from '../api/candidates'

// State
const loading = ref(false)
const error = ref(null)
const bemCandidates = ref([])
const blmIfCandidates = ref([])
const blmSiCandidates = ref([])
const selectedCandidate = ref(null)
const candidateType = ref('')
let candidateModal = null

// Fetch all candidates data
const fetchCandidates = async () => {
  loading.value = true
  error.value = null

  try {
    // Fetch BEM candidates
    const bemResponse = await candidatesAPI.getAllBEM()
    if (bemResponse.data.success) {
      bemCandidates.value = bemResponse.data.data.candidates
    }

    // Fetch BLM Informatika candidates
    const blmIfResponse = await candidatesAPI.getBLMInformatika()
    if (blmIfResponse.data.success) {
      blmIfCandidates.value = blmIfResponse.data.data.candidates
    }

    // Fetch BLM Sistem Informasi candidates
    const blmSiResponse = await candidatesAPI.getBLMSistemInformasi()
    if (blmSiResponse.data.success) {
      blmSiCandidates.value = blmSiResponse.data.data.candidates
    }
  } catch (err) {
    console.error('Error fetching candidates:', err)
    error.value = 'Gagal memuat data kandidat. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}

// Format misi as list
const formatMisiAsList = (text) => {
  if (!text) return ''
  
  // Split by newline and filter empty lines
  const lines = text.split('\n').filter(line => line.trim() !== '')
  
  // If multiple lines, format as list
  if (lines.length > 1) {
    return '<ol class="mb-0">' + 
      lines.map(line => `<li>${line.trim()}</li>`).join('') + 
      '</ol>'
  }
  
  // If single line, return as paragraph
  return `<p class="mb-0">${text}</p>`
}

// Handle image error
const handleImageError = (event) => {
  event.target.src = 'https://via.placeholder.com/200x250'
}

// View detail - open modal
const viewDetail = (candidate, type) => {
  selectedCandidate.value = candidate
  candidateType.value = type
  
  // Show modal
  if (candidateModal) {
    candidateModal.show()
  }
}

// Initialize modal
onMounted(() => {
  fetchCandidates()
  
  // Initialize Bootstrap modal
  const modalElement = document.getElementById('candidateDetailModal')
  if (modalElement) {
    candidateModal = new Modal(modalElement)
  }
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

.nav-pills .nav-link {
  color: #495057;
  font-weight: 500;
  padding: 0.75rem 1.5rem;
  border-radius: 50px;
  transition: all 0.3s ease;
}

.nav-pills .nav-link:hover {
  background-color: #f8f9fa;
  color: #0d6efd;
}

.nav-pills .nav-link.active {
  background: linear-gradient(135deg, #003d82 0%, #d4af37 100%);
  color: white;
  box-shadow: 0 4px 6px rgba(0, 61, 130, 0.3);
}

.card {
  transition: all 0.3s ease;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
}

@media (max-width: 768px) {
  .nav-pills .nav-link {
    padding: 0.5rem 1rem;
    font-size: 0.9rem;
  }
}
</style>