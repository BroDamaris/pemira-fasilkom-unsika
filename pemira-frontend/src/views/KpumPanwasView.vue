<template>
  <div class="kpum-panwas-page">
    <!-- Hero Section - International Standard -->
    <section class="hero-section">
      <div class="hero-overlay"></div>
      <div class="container hero-container">
        <div class="row justify-content-center">
          <div class="col-lg-8 text-center">
            <span class="hero-eyebrow d-inline-block mb-3">
              <i class="bi bi-shield-shaded me-2"></i>Penyelenggara PEMIRA
            </span>
            <h1 class="hero-title display-2 fw-bold mb-3">
              <span class="text-gradient">KPUM</span> & Panwas
            </h1>
            <p class="hero-description lead mb-0">
              Komisi Pemilihan Umum Mahasiswa dan Panitia Pengawas PEMIRA 2025
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Content Section -->
    <section class="content-section py-5">
      <div class="container">
        <!-- Loading State -->
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="mt-3 text-muted">Memuat data...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="alert alert-danger" role="alert">
          <i class="bi bi-exclamation-triangle-fill me-2"></i>
          {{ error }}
        </div>

        <!-- Content -->
        <div v-else>
          <!-- KPUM Section -->
          <div class="mb-5">
            <div class="section-header mb-4">
              <h2 class="section-title">
                <i class="bi bi-people-fill me-2"></i>
                Komisi Pemilihan Umum Mahasiswa (KPUM)
              </h2>
              <p class="text-muted">
                KPUM bertanggung jawab dalam penyelenggaraan dan pelaksanaan PEMIRA Fasilkom Unsika
              </p>
            </div>

            <div v-if="kpumList.length === 0" class="alert alert-info">
              <i class="bi bi-info-circle me-2"></i>
              Data KPUM belum tersedia
            </div>

            <div v-else class="row g-4">
              <div 
                v-for="member in kpumList" 
                :key="member.id" 
                class="col-md-6 col-lg-4"
              >
                <div class="member-card">
                  <div class="member-avatar">
                    <i class="bi bi-person-circle"></i>
                  </div>
                  <div class="member-info">
                    <h5 class="member-name">{{ member.full_name }}</h5>
                    <div class="member-details">
                      <div class="detail-item">
                        <i class="bi bi-person-badge me-2"></i>
                        <span>{{ member.npm }}</span>
                      </div>
                      <div class="detail-item">
                        <i class="bi bi-envelope me-2"></i>
                        <span>{{ member.email }}</span>
                      </div>
                      <div class="detail-item">
                        <i class="bi bi-book me-2"></i>
                        <span>{{ member.prodi }}</span>
                      </div>
                      <div class="detail-item">
                        <i class="bi bi-calendar me-2"></i>
                        <span>Angkatan {{ member.angkatan }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="member-badge kpum-badge">
                    <i class="bi bi-shield-check me-1"></i>
                    KPUM
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Panwas Section -->
          <div>
            <div class="section-header mb-4">
              <h2 class="section-title">
                <i class="bi bi-eye-fill me-2"></i>
                Panitia Pengawas (Panwas)
              </h2>
              <p class="text-muted">
                Panwas bertugas mengawasi jalannya PEMIRA agar berjalan dengan jujur, adil, dan transparan
              </p>
            </div>

            <div v-if="panwasList.length === 0" class="alert alert-info">
              <i class="bi bi-info-circle me-2"></i>
              Data Panwas belum tersedia
            </div>

            <div v-else class="row g-4">
              <div 
                v-for="member in panwasList" 
                :key="member.id" 
                class="col-md-6 col-lg-4"
              >
                <div class="member-card">
                  <div class="member-avatar">
                    <i class="bi bi-person-circle"></i>
                  </div>
                  <div class="member-info">
                    <h5 class="member-name">{{ member.full_name }}</h5>
                    <div class="member-details">
                      <div class="detail-item">
                        <i class="bi bi-person-badge me-2"></i>
                        <span>{{ member.npm }}</span>
                      </div>
                      <div class="detail-item">
                        <i class="bi bi-envelope me-2"></i>
                        <span>{{ member.email }}</span>
                      </div>
                      <div class="detail-item">
                        <i class="bi bi-book me-2"></i>
                        <span>{{ member.prodi }}</span>
                      </div>
                      <div class="detail-item">
                        <i class="bi bi-calendar me-2"></i>
                        <span>Angkatan {{ member.angkatan }}</span>
                      </div>
                    </div>
                  </div>
                  <div class="member-badge panwas-badge">
                    <i class="bi bi-shield-fill-check me-1"></i>
                    Panwas
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Summary -->
          <div class="summary-section mt-5 p-4 rounded">
            <div class="row text-center">
              <div class="col-md-6 mb-3 mb-md-0">
                <div class="summary-card kpum-summary">
                  <i class="bi bi-people-fill"></i>
                  <h3>{{ kpumList.length }}</h3>
                  <p>Anggota KPUM</p>
                </div>
              </div>
              <div class="col-md-6">
                <div class="summary-card panwas-summary">
                  <i class="bi bi-eye-fill"></i>
                  <h3>{{ panwasList.length }}</h3>
                  <p>Anggota Panwas</p>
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
import { ref, onMounted } from 'vue'
import { getKPUMPanwas } from '@/api/usersService'

// State
const loading = ref(true)
const error = ref(null)
const kpumList = ref([])
const panwasList = ref([])

// Fetch data
const fetchData = async () => {
  try {
    loading.value = true
    error.value = null
    
    const data = await getKPUMPanwas()
    kpumList.value = data.kpum || []
    panwasList.value = data.panwas || []
  } catch (err) {
    console.error('Error fetching KPUM Panwas:', err)
    error.value = err.message || 'Gagal memuat data KPUM dan Panwas'
  } finally {
    loading.value = false
  }
}

// Lifecycle
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.kpum-panwas-page {
  min-height: 100vh;
  background-color: #f8f9fa;
}

/* Hero Section - International Standard */
.hero-section {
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

.hero-section::after {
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
  .hero-section {
    min-height: 40vh;
  }
  
  .hero-container {
    padding-top: 40px;
    padding-bottom: 40px;
  }
}

/* Section Header */
.section-header {
  border-left: 4px solid #003d82;
  padding-left: 1rem;
}

.section-title {
  color: #2d3748;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

/* Member Card */
.member-card {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  height: 100%;
}

.member-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #003d82 0%, #d4af37 100%);
}

.member-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.member-avatar {
  text-align: center;
  margin-bottom: 1rem;
}

.member-avatar i {
  font-size: 5rem;
  color: #003d82;
}

.member-info {
  margin-bottom: 1rem;
}

.member-name {
  color: #2d3748;
  font-weight: 700;
  font-size: 1.25rem;
  margin-bottom: 1rem;
  text-align: center;
}

.member-details {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.detail-item {
  display: flex;
  align-items: center;
  color: #4a5568;
  font-size: 0.9rem;
}

.detail-item i {
  color: #003d82;
  flex-shrink: 0;
}

.detail-item span {
  word-break: break-word;
}

/* Badge */
.member-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1rem;
  border-radius: 2rem;
  font-weight: 600;
  font-size: 0.875rem;
  width: 100%;
  margin-top: 1rem;
}

.kpum-badge {
  background: linear-gradient(135deg, #003d82 0%, #002957 100%);
  color: white;
}

.panwas-badge {
  background: linear-gradient(135deg, #d4af37 0%, #b8952f 100%);
  color: #212529;
}

/* Summary Section */
.summary-section {
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.summary-card {
  padding: 2rem;
  border-radius: 1rem;
  transition: all 0.3s ease;
}

.summary-card:hover {
  transform: translateY(-5px);
}

.summary-card i {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.summary-card h3 {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.summary-card p {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 500;
}

.kpum-summary {
  background: linear-gradient(135deg, rgba(0, 61, 130, 0.1) 0%, rgba(0, 61, 130, 0.05) 100%);
  color: #003d82;
}

.panwas-summary {
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.1) 0%, rgba(212, 175, 55, 0.05) 100%);
  color: #d4af37;
}

/* Responsive */
@media (max-width: 768px) {
  .member-card {
    margin-bottom: 1rem;
  }

  .summary-card {
    margin-bottom: 1rem;
  }
}

/* Alert Styling */
.alert {
  border-radius: 0.75rem;
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>
