<template>
  <div class="home-page">
    <!-- Hero Section - International Standard -->
    <section class="hero-section">
      <div class="hero-overlay"></div>
      <div class="container hero-container">
        <div class="row align-items-center justify-content-center">
          <div class="col-lg-10 col-xl-8">
            <div class="hero-content text-center">
              <!-- Eyebrow Text / Pre-heading -->
              <span class="hero-eyebrow d-inline-block mb-3">
                <i class="bi bi-box-ballot me-2"></i>Pemilihan Umum Raya 2025
              </span>
              
              <!-- Main Heading -->
              <h1 class="hero-title display-1 fw-bold mb-4">
                PEMIRA FASILKOM<br>
                <span class="text-gradient">UNSIKA</span>
              </h1>
              
              <!-- Subheading -->
              <p class="hero-subtitle lead mb-2">
                Fakultas Ilmu Komputer
              </p>
              <p class="hero-university mb-4">
                Universitas Singaperbangsa Karawang
              </p>
              
              <!-- Value Proposition -->
              <p class="hero-description mx-auto mb-5">
                Gunakan hak pilih Anda untuk menentukan masa depan organisasi kemahasiswaan. 
                Bersama kita pilih pemimpin yang amanah, visioner, dan kompeten.
              </p>

              <!-- CTA Buttons -->
              <div v-if="!loadingSchedule" class="hero-cta d-flex gap-3 justify-content-center flex-wrap">
                <!-- Primary CTA: Registration -->
                <router-link 
                  v-if="registrationSchedule?.status === 'active'" 
                  to="/register" 
                  class="btn btn-hero-primary btn-lg px-5 py-3"
                >
                  <i class="bi bi-person-plus-fill me-2"></i>
                  <span>Daftar Sekarang</span>
                  <i class="bi bi-arrow-right ms-2"></i>
                </router-link>
                
                <!-- Primary CTA: Voting -->
                <router-link 
                  v-if="votingSchedule?.status === 'active'" 
                  to="/login" 
                  class="btn btn-hero-primary btn-lg px-5 py-3"
                >
                  <i class="bi bi-box-ballot-fill me-2"></i>
                  <span>Vote Sekarang</span>
                  <i class="bi bi-arrow-right ms-2"></i>
                </router-link>
                
                <!-- Secondary CTA -->
                <router-link 
                  v-if="registrationSchedule?.status === 'active' || votingSchedule?.status === 'active'"
                  to="/kandidat" 
                  class="btn btn-hero-secondary btn-lg px-5 py-3"
                >
                  <i class="bi bi-people-fill me-2"></i>
                  <span>Lihat Kandidat</span>
                </router-link>
                
                <!-- Default CTAs if no active schedule -->
                <template v-if="registrationSchedule?.status !== 'active' && votingSchedule?.status !== 'active'">
                  <router-link to="/kandidat" class="btn btn-hero-primary btn-lg px-5 py-3">
                    <i class="bi bi-people-fill me-2"></i>
                    <span>Lihat Kandidat</span>
                    <i class="bi bi-arrow-right ms-2"></i>
                  </router-link>
                  <router-link to="/timeline" class="btn btn-hero-secondary btn-lg px-5 py-3">
                    <i class="bi bi-calendar-range me-2"></i>
                    <span>Lihat Timeline</span>
                  </router-link>
                </template>
              </div>

              <!-- Loading State -->
              <div v-else class="hero-cta">
                <div class="spinner-border text-light" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
              </div>

              <!-- Trust Indicators / Social Proof -->
              <div class="hero-trust-indicators mt-5 pt-4 border-top border-light border-opacity-25">
                <div class="row g-4 text-center">
                  <div class="col-6 col-md-3">
                    <div class="trust-item">
                      <i class="bi bi-shield-check fs-2 mb-2 text-unsika-gold"></i>
                      <p class="mb-0 small text-white-50">Aman &amp; Terpercaya</p>
                    </div>
                  </div>
                  <div class="col-6 col-md-3">
                    <div class="trust-item">
                      <i class="bi bi-lightning-charge fs-2 mb-2 text-unsika-gold"></i>
                      <p class="mb-0 small text-white-50">Cepat &amp; Mudah</p>
                    </div>
                  </div>
                  <div class="col-6 col-md-3">
                    <div class="trust-item">
                      <i class="bi bi-eye fs-2 mb-2 text-unsika-gold"></i>
                      <p class="mb-0 small text-white-50">Transparan</p>
                    </div>
                  </div>
                  <div class="col-6 col-md-3">
                    <div class="trust-item">
                      <i class="bi bi-people fs-2 mb-2 text-unsika-gold"></i>
                      <p class="mb-0 small text-white-50">Demokratis</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Scroll Indicator -->
      <!-- <div class="hero-scroll-indicator">
        <a href="#schedules" class="scroll-down">
          <i class="bi bi-chevron-down"></i>
        </a>
      </div> -->
    </section>

    <!-- Schedules Section -->
    <section id="schedules" class="py-5 bg-light">
      <div class="container">
        <div class="text-center mb-5">
          <h2 class="fw-bold mb-3">Jadwal PEMIRA</h2>
          <p class="text-muted lead">Ikuti tahapan penting dalam Pemilihan Umum Raya</p>
        </div>
        
        <div class="row g-4">
          <!-- Registration Schedule -->
          <div class="col-lg-6">
            <!-- Loading State -->
            <div v-if="loadingSchedule" class="card shadow-sm border-0 h-100">
              <div class="card-body p-4 text-center">
                <div class="spinner-border text-unsika-blue" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-3 mb-0 text-muted">Memuat jadwal registrasi...</p>
              </div>
            </div>

            <!-- Error State -->
            <div v-else-if="scheduleError" class="card shadow-sm border-0 h-100">
              <div class="card-body p-4">
                <h4 class="card-title fw-bold mb-3">
                  <i class="bi bi-person-plus-fill text-unsika-blue me-2"></i>
                  Jadwal Registrasi
                </h4>
                <div class="alert alert-warning mb-0">
                  <i class="bi bi-exclamation-triangle me-2"></i>
                  {{ scheduleError }}
                </div>
              </div>
            </div>

            <!-- Registration Schedule Data -->
            <div v-else-if="registrationSchedule" class="card shadow-sm border-0 h-100">
              <div class="card-body p-4">
                <h4 class="card-title fw-bold mb-3">
                  <!-- <i class="bi bi-person-plus-fill text-unsika-blue me-2"></i> -->
                  Jadwal Registrasi
                </h4>
                <div class="row g-3 mb-3">
                  <div class="col-12">
                    <div class="text-center p-3 bg-light rounded">
                      <i class="bi bi-calendar-range fs-3 text-unsika-blue"></i>
                      <div class="fw-bold mt-2">Periode Registrasi</div>
                      <div class="text-muted small">{{ formatDateRange(registrationSchedule.startTime, registrationSchedule.endTime) }}</div>
                    </div>
                  </div>
                  <!-- <div class="col-12">
                    <div class="text-center p-3 bg-light rounded">
                      <i class="bi bi-clock fs-3 text-unsika-gold"></i>
                      <div class="fw-bold mt-2">Jam Operasional</div>
                      <div class="text-muted small">{{ formatTimeRange(registrationSchedule.startTime, registrationSchedule.endTime) }}</div>
                    </div>
                  </div> -->
                </div>
                <div 
                  class="alert mb-3"
                  :class="getStatusAlertClass(registrationSchedule.status)"
                >
                  <i class="bi bi-info-circle me-2"></i>
                  <strong>Status:</strong> {{ getStatusText(registrationSchedule.status) }}
                </div>
                
                <!-- CTA Button for Active Registration -->
                <div v-if="registrationSchedule.status === 'active'" class="text-center">
                  <router-link to="/register" class="btn btn-unsika-blue btn-lg w-100">
                    <i class="bi bi-person-plus-fill me-2"></i>Daftar Sekarang
                  </router-link>
                  <!-- <p class="text-muted small mt-2 mb-0">Sudah punya akun? <router-link to="/login">Login di sini</router-link></p> -->
                </div>
              </div>
            </div>

            <!-- No Schedule State -->
            <div v-else class="card shadow-sm border-0 h-100">
              <div class="card-body p-4">
                <h4 class="card-title fw-bold mb-3">
                  <i class="bi bi-person-plus-fill text-unsika-blue me-2"></i>
                  Jadwal Registrasi
                </h4>
                <div class="alert alert-info mb-0">
                  <i class="bi bi-info-circle me-2"></i>
                  Jadwal registrasi belum tersedia
                </div>
              </div>
            </div>
          </div>

          <!-- Voting Schedule -->
          <div class="col-lg-6">
            <!-- Loading State -->
            <div v-if="loadingSchedule" class="card shadow-sm border-0 h-100">
              <div class="card-body p-4 text-center">
                <div class="spinner-border text-unsika-gold" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-3 mb-0 text-muted">Memuat jadwal pemungutan suara...</p>
              </div>
            </div>

            <!-- Error State -->
            <div v-else-if="scheduleError" class="card shadow-sm border-0 h-100">
              <div class="card-body p-4">
                <h4 class="card-title fw-bold mb-3">
                  <i class="bi bi-box-ballot-fill text-unsika-gold me-2"></i>
                  Jadwal Pemungutan Suara
                </h4>
                <div class="alert alert-warning mb-0">
                  <i class="bi bi-exclamation-triangle me-2"></i>
                  {{ scheduleError }}
                </div>
              </div>
            </div>

            <!-- Voting Schedule Data -->
            <div v-else-if="votingSchedule" class="card shadow-sm border-0 h-100">
              <div class="card-body p-4">
                <h4 class="card-title fw-bold mb-3">
                  <i class="bi bi-box-ballot-fill text-unsika-gold me-2"></i>
                  Jadwal Pemungutan Suara
                </h4>
                <div class="row g-3 mb-3">
                  <div class="col-6">
                    <div class="text-center p-3 bg-light rounded">
                      <i class="bi bi-calendar-check fs-3 text-unsika-blue"></i>
                      <div class="fw-bold mt-2">Tanggal</div>
                      <div class="text-muted small">{{ formatDate(votingSchedule.startTime) }}</div>
                    </div>
                  </div>
                  <div class="col-6">
                    <div class="text-center p-3 bg-light rounded">
                      <i class="bi bi-clock fs-3 text-unsika-gold"></i>
                      <div class="fw-bold mt-2">Waktu</div>
                      <div class="text-muted small">{{ formatTimeRange(votingSchedule.startTime, votingSchedule.endTime) }}</div>
                    </div>
                  </div>
                </div>
                <div 
                  class="alert mb-3"
                  :class="getStatusAlertClass(votingSchedule.status)"
                >
                  <i class="bi bi-info-circle me-2"></i>
                  <strong>Status:</strong> {{ getStatusText(votingSchedule.status) }}
                </div>
                
                <!-- CTA Button for Active Voting -->
                <div v-if="votingSchedule.status === 'active'" class="text-center">
                  <router-link to="/login" class="btn btn-unsika-gold btn-lg w-100">
                    <i class="bi bi-box-ballot-fill me-2"></i>Vote Sekarang
                  </router-link>
                  <!-- <p class="text-muted small mt-2 mb-0">Belum punya akun? <router-link to="/register">Daftar di sini</router-link></p> -->
                </div>
              </div>
            </div>

            <!-- No Schedule State -->
            <div v-else class="card shadow-sm border-0 h-100">
              <div class="card-body p-4">
                <h4 class="card-title fw-bold mb-3">
                  <i class="bi bi-box-ballot-fill text-unsika-gold me-2"></i>
                  Jadwal Pemungutan Suara
                </h4>
                <div class="alert alert-info mb-0">
                  <i class="bi bi-info-circle me-2"></i>
                  Jadwal pemungutan suara belum tersedia
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Info Cards -->
    <section class="py-5 bg-white">
      <div class="container">
        <div class="text-center mb-5">
          <h2 class="fw-bold mb-3">Jelajahi PEMIRA</h2>
          <p class="text-muted lead">Informasi lengkap seputar Pemilihan Umum Raya FASILKOM UNSIKA</p>
        </div>
        <div class="row g-4">
          <!-- Card 1: Kandidat -->
          <div class="col-lg-3 col-md-6">
            <div class="card h-100 border-0 shadow-sm hover-card">
              <div class="card-body text-center p-4">
                <div class="icon-box bg-unsika-blue bg-opacity-10 rounded-circle mx-auto mb-3" 
                     style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">
                  <i class="bi bi-people-fill fs-1 text-unsika-blue"></i>
                </div>
                <h5 class="card-title fw-bold">Kandidat</h5>
                <p class="card-text text-muted">
                  Kenali profil dan visi misi setiap kandidat
                </p>
                <router-link to="/kandidat" class="btn btn-unsika-blue btn-sm">
                  Lihat Kandidat
                </router-link>
              </div>
            </div>
          </div>

          <!-- Card 2: Data Peserta -->
          <div class="col-lg-3 col-md-6">
            <div class="card h-100 border-0 shadow-sm hover-card">
              <div class="card-body text-center p-4">
                <div class="icon-box bg-unsika-gold bg-opacity-10 rounded-circle mx-auto mb-3" 
                     style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">
                  <i class="bi bi-person-badge-fill fs-1 text-unsika-gold"></i>
                </div>
                <h5 class="card-title fw-bold">Data Peserta</h5>
                <p class="card-text text-muted">
                  Daftar peserta pemilihan yang terdaftar
                </p>
                <router-link to="/peserta" class="btn btn-unsika-gold btn-sm">
                  Lihat Peserta
                </router-link>
              </div>
            </div>
          </div>

          <!-- Card 3: KPUM & Panwas -->
          <div class="col-lg-3 col-md-6">
            <div class="card h-100 border-0 shadow-sm hover-card">
              <div class="card-body text-center p-4">
                <div class="icon-box bg-unsika-blue bg-opacity-10 rounded-circle mx-auto mb-3" 
                     style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">
                  <i class="bi bi-shield-check fs-1 text-unsika-blue"></i>
                </div>
                <h5 class="card-title fw-bold">KPUM & Panwas</h5>
                <p class="card-text text-muted">
                  Tim penyelenggara dan pengawas pemilihan
                </p>
                <router-link to="/kpum-panwas" class="btn btn-unsika-blue btn-sm">
                  Lihat Panitia
                </router-link>
              </div>
            </div>
          </div>

          <!-- Card 4: Timeline -->
          <div class="col-lg-3 col-md-6">
            <div class="card h-100 border-0 shadow-sm hover-card">
              <div class="card-body text-center p-4">
                <div class="icon-box bg-unsika-gold bg-opacity-10 rounded-circle mx-auto mb-3" 
                     style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">
                  <i class="bi bi-calendar-range fs-1 text-unsika-gold"></i>
                </div>
                <h5 class="card-title fw-bold">Timeline</h5>
                <p class="card-text text-muted">
                  Pantau jadwal lengkap pelaksanaan PEMIRA
                </p>
                <router-link to="/timeline" class="btn btn-unsika-gold btn-sm">
                  Lihat Timeline
                </router-link>
              </div>
            </div>
          </div>

          <!-- Card 5: Tata Cara -->
          <div class="col-lg-3 col-md-6">
            <div class="card h-100 border-0 shadow-sm hover-card">
              <div class="card-body text-center p-4">
                <div class="icon-box bg-unsika-blue bg-opacity-10 rounded-circle mx-auto mb-3" 
                     style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">
                  <i class="bi bi-list-check fs-1 text-unsika-blue"></i>
                </div>
                <h5 class="card-title fw-bold">Tata Cara</h5>
                <p class="card-text text-muted">
                  Pelajari prosedur dan tata cara pemilihan
                </p>
                <router-link to="/tata-cara" class="btn btn-unsika-blue btn-sm">
                  Lihat Panduan
                </router-link>
              </div>
            </div>
          </div>

          <!-- Card 6: Quick Count -->
          <div class="col-lg-3 col-md-6">
            <div class="card h-100 border-0 shadow-sm hover-card">
              <div class="card-body text-center p-4">
                <div class="icon-box bg-unsika-gold bg-opacity-10 rounded-circle mx-auto mb-3" 
                     style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">
                  <i class="bi bi-graph-up-arrow fs-1 text-unsika-gold"></i>
                </div>
                <h5 class="card-title fw-bold">Quick Count</h5>
                <p class="card-text text-muted">
                  Pantau hasil hitung cepat pemilihan
                </p>
                <router-link to="/quick-count" class="btn btn-unsika-gold btn-sm">
                  Lihat Quick Count
                </router-link>
              </div>
            </div>
          </div>

          <!-- Card 7: Real Count -->
          <div class="col-lg-3 col-md-6">
            <div class="card h-100 border-0 shadow-sm hover-card">
              <div class="card-body text-center p-4">
                <div class="icon-box bg-unsika-blue bg-opacity-10 rounded-circle mx-auto mb-3" 
                     style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">
                  <i class="bi bi-bar-chart-fill fs-1 text-unsika-blue"></i>
                </div>
                <h5 class="card-title fw-bold">Real Count</h5>
                <p class="card-text text-muted">
                  Hasil resmi perhitungan suara
                </p>
                <router-link to="/real-count" class="btn btn-unsika-blue btn-sm">
                  Lihat Real Count
                </router-link>
              </div>
            </div>
          </div>

          <!-- Card 8: Verifikasi E-Receipt -->
          <div class="col-lg-3 col-md-6">
            <div class="card h-100 border-0 shadow-sm hover-card">
              <div class="card-body text-center p-4">
                <div class="icon-box bg-unsika-gold bg-opacity-10 rounded-circle mx-auto mb-3" 
                     style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">
                  <i class="bi bi-receipt fs-1 text-unsika-gold"></i>
                </div>
                <h5 class="card-title fw-bold">Verifikasi E-Receipt</h5>
                <p class="card-text text-muted">
                  Cek keabsahan bukti pemilihan Anda
                </p>
                <router-link to="/verifikasi" class="btn btn-unsika-gold btn-sm">
                  Verifikasi
                </router-link>
              </div>
            </div>
          </div>
        </div>

        <!-- Row untuk 3 card terakhir (ditengah) -->
        <div class="row g-4 mt-2 justify-content-center">
          <!-- Card 9: FAQ -->
          <div class="col-lg-3 col-md-6">
            <div class="card h-100 border-0 shadow-sm hover-card">
              <div class="card-body text-center p-4">
                <div class="icon-box bg-unsika-blue bg-opacity-10 rounded-circle mx-auto mb-3" 
                     style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">
                  <i class="bi bi-question-circle-fill fs-1 text-unsika-blue"></i>
                </div>
                <h5 class="card-title fw-bold">FAQ</h5>
                <p class="card-text text-muted">
                  Pertanyaan yang sering ditanyakan
                </p>
                <router-link to="/faq" class="btn btn-unsika-blue btn-sm">
                  Lihat FAQ
                </router-link>
              </div>
            </div>
          </div>

          <!-- Card 10: Registrasi -->
          <div class="col-lg-3 col-md-6">
            <div class="card h-100 border-0 shadow-sm hover-card">
              <div class="card-body text-center p-4">
                <div class="icon-box bg-unsika-gold bg-opacity-10 rounded-circle mx-auto mb-3" 
                     style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">
                  <i class="bi bi-person-plus-fill fs-1 text-unsika-gold"></i>
                </div>
                <h5 class="card-title fw-bold">Registrasi</h5>
                <p class="card-text text-muted">
                  Daftar untuk mengikuti pemilihan
                </p>
                <router-link to="/register" class="btn btn-unsika-gold btn-sm">
                  Daftar Sekarang
                </router-link>
              </div>
            </div>
          </div>

          <!-- Card 11: Login Mahasiswa -->
          <div class="col-lg-3 col-md-6">
            <div class="card h-100 border-0 shadow-sm hover-card">
              <div class="card-body text-center p-4">
                <div class="icon-box bg-unsika-blue bg-opacity-10 rounded-circle mx-auto mb-3" 
                     style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">
                  <i class="bi bi-box-arrow-in-right fs-1 text-unsika-blue"></i>
                </div>
                <h5 class="card-title fw-bold">Login Mahasiswa</h5>
                <p class="card-text text-muted">
                  Masuk untuk memilih kandidat
                </p>
                <router-link to="/login" class="btn btn-unsika-blue btn-sm">
                  Login
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Responsive Two Column Section -->
    <section class="py-5 why-vote-section">
      <div class="container">
        <h2 class="text-center fw-bold mb-2 text-white">Kenapa Harus Memilih?</h2>
        <p class="text-center text-white-50 mb-5">Suara Anda menentukan masa depan organisasi kemahasiswaan</p>
        
        <div class="row g-4">
          <!-- Column 1 -->
          <div class="col-lg-6">
            <div class="card border-0 shadow-lg h-100 feature-card">
              <div class="card-body p-4">
                <div class="d-flex align-items-start mb-3">
                  <div class="icon-box bg-unsika-gold bg-opacity-20 rounded me-3 flex-shrink-0" 
                       style="width: 50px; height: 50px; display: flex; align-items: center; justify-content: center;">
                    <i class="bi bi-hand-thumbs-up-fill fs-4 text-unsika-gold"></i>
                  </div>
                  <div>
                    <h5 class="fw-bold mb-2">Hak Demokratis</h5>
                    <p class="text-muted mb-0">
                      Pemilihan adalah hak demokratis setiap mahasiswa untuk menentukan 
                      pemimpin organisasi yang akan membawa aspirasi dan kepentingan bersama.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Column 2 -->
          <div class="col-lg-6">
            <div class="card border-0 shadow-lg h-100 feature-card">
              <div class="card-body p-4">
                <div class="d-flex align-items-start mb-3">
                  <div class="icon-box bg-unsika-blue bg-opacity-20 rounded me-3 flex-shrink-0" 
                       style="width: 50px; height: 50px; display: flex; align-items: center; justify-content: center;">
                    <i class="bi bi-people-fill fs-4 text-unsika-blue"></i>
                  </div>
                  <div>
                    <h5 class="fw-bold mb-2">Masa Depan Bersama</h5>
                    <p class="text-muted mb-0">
                      Pilihan Anda menentukan arah dan kebijakan organisasi mahasiswa 
                      yang akan berdampak pada kehidupan kampus selama satu periode ke depan.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Column 3 -->
          <div class="col-lg-6">
            <div class="card border-0 shadow-lg h-100 feature-card">
              <div class="card-body p-4">
                <div class="d-flex align-items-start mb-3">
                  <div class="icon-box bg-unsika-gold bg-opacity-20 rounded me-3 flex-shrink-0" 
                       style="width: 50px; height: 50px; display: flex; align-items: center; justify-content: center;">
                    <i class="bi bi-shield-check fs-4 text-unsika-gold"></i>
                  </div>
                  <div>
                    <h5 class="fw-bold mb-2">Akuntabilitas</h5>
                    <p class="text-muted mb-0">
                      Dengan memilih, Anda turut serta mengawasi dan meminta 
                      pertanggungjawaban pemimpin yang terpilih dalam menjalankan tugasnya.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Column 4 -->
          <div class="col-lg-6">
            <div class="card border-0 shadow-lg h-100 feature-card">
              <div class="card-body p-4">
                <div class="d-flex align-items-start mb-3">
                  <div class="icon-box bg-unsika-blue bg-opacity-20 rounded me-3 flex-shrink-0" 
                       style="width: 50px; height: 50px; display: flex; align-items: center; justify-content: center;">
                    <i class="bi bi-trophy-fill fs-4 text-unsika-blue"></i>
                  </div>
                  <div>
                    <h5 class="fw-bold mb-2">Partisipasi Aktif</h5>
                    <p class="text-muted mb-0">
                      Partisipasi aktif dalam PEMIRA menunjukkan kepedulian Anda 
                      terhadap kemajuan dan perkembangan organisasi kemahasiswaan.
                    </p>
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
import { ref, onMounted } from 'vue'
import schedulesAPI from '@/api/schedules'

// State
const votingSchedule = ref(null)
const registrationSchedule = ref(null)
const loadingSchedule = ref(true)
const scheduleError = ref(null)

// Fetch schedules from API
const fetchSchedules = async () => {
  try {
    loadingSchedule.value = true
    scheduleError.value = null
    const response = await schedulesAPI.getAll()
    
    if (response.data.success) {
      const schedules = response.data.data
      console.log('📅 All schedules:', schedules)
      
      // Filter for voting type schedule
      const voting = schedules.find(schedule => schedule.type === 'voting')
      if (voting) {
        votingSchedule.value = voting
        console.log('✅ Voting schedule found:', voting)
      } else {
        console.log('❌ Voting schedule not found')
      }
      
      // Filter for registration type schedule (type: 'register' untuk registrasi mahasiswa DPS -> DPT)
      const registration = schedules.find(schedule => schedule.type === 'register')
      if (registration) {
        registrationSchedule.value = registration
        console.log('✅ Registration schedule found:', registration)
      } else {
        console.log('❌ Registration schedule not found (looking for type: "register")')
      }
      
      // Set error only if both schedules are missing
      if (!voting && !registration) {
        scheduleError.value = 'Jadwal belum tersedia'
      }
    } else {
      scheduleError.value = 'Gagal memuat jadwal'
    }
  } catch (err) {
    console.error('❌ Error fetching schedules:', err)
    scheduleError.value = 'Terjadi kesalahan saat memuat jadwal'
  } finally {
    loadingSchedule.value = false
  }
}

// Format date
const formatDate = (dateTime) => {
  if (!dateTime) return '-'
  
  try {
    // Handle both Unix timestamp (number) and ISO string
    let date
    if (typeof dateTime === 'number') {
      // Unix timestamp - convert to milliseconds
      date = new Date(dateTime * 1000)
    } else if (typeof dateTime === 'string') {
      date = new Date(dateTime)
    } else {
      return '-'
    }
    
    if (isNaN(date.getTime())) return '-'
    
    const options = { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric',
      timeZone: 'Asia/Jakarta'
    }
    
    return date.toLocaleDateString('id-ID', options)
  } catch (error) {
    console.error('Error formatting date:', error)
    return '-'
  }
}

// Format date range (untuk registrasi yang berhari-hari)
const formatDateRange = (startTime, endTime) => {
  if (!startTime || !endTime) return '-'
  
  try {
    let start, end
    
    // Handle both Unix timestamp (number) and ISO string
    if (typeof startTime === 'number') {
      start = new Date(startTime * 1000)
    } else if (typeof startTime === 'string') {
      start = new Date(startTime)
    } else {
      return '-'
    }
    
    if (typeof endTime === 'number') {
      end = new Date(endTime * 1000)
    } else if (typeof endTime === 'string') {
      end = new Date(endTime)
    } else {
      return '-'
    }
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return '-'
    
    const startDay = start.getDate()
    const endDay = end.getDate()
    const month = end.toLocaleDateString('id-ID', { month: 'long', timeZone: 'Asia/Jakarta' })
    const year = end.getFullYear()
    
    // Jika bulan dan tahun sama, tampilkan: "14 - 20 November 2025"
    if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
      return `${startDay} - ${endDay} ${month} ${year}`
    }
    
    // Jika bulan berbeda, tampilkan lengkap
    const startMonth = start.toLocaleDateString('id-ID', { month: 'long', timeZone: 'Asia/Jakarta' })
    const startYear = start.getFullYear()
    
    if (startYear === year) {
      return `${startDay} ${startMonth} - ${endDay} ${month} ${year}`
    } else {
      return `${startDay} ${startMonth} ${startYear} - ${endDay} ${month} ${year}`
    }
  } catch (error) {
    console.error('Error formatting date range:', error)
    return '-'
  }
}

// Format time range
const formatTimeRange = (startTime, endTime) => {
  if (!startTime || !endTime) return '-'
  
  try {
    let start, end
    
    // Handle both Unix timestamp (number) and ISO string
    if (typeof startTime === 'number') {
      start = new Date(startTime * 1000)
    } else if (typeof startTime === 'string') {
      start = new Date(startTime)
    } else {
      return '-'
    }
    
    if (typeof endTime === 'number') {
      end = new Date(endTime * 1000)
    } else if (typeof endTime === 'string') {
      end = new Date(endTime)
    } else {
      return '-'
    }
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return '-'
    
    const timeOptions = {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta'
    }
    
    const startTimeStr = start.toLocaleTimeString('id-ID', timeOptions)
    const endTimeStr = end.toLocaleTimeString('id-ID', timeOptions)
    
    return `${startTimeStr} - ${endTimeStr} WIB`
  } catch (error) {
    console.error('Error formatting time range:', error)
    return '-'
  }
}

// Get status text in Indonesian
const getStatusText = (status) => {
  const statusMap = {
    pending: 'Belum Dimulai',
    active: 'Sedang Berlangsung',
    finished: 'Telah Selesai'
  }
  return statusMap[status] || status
}

// Get status alert class
const getStatusAlertClass = (status) => {
  switch (status) {
    case 'pending':
      return 'alert-info'
    case 'active':
      return 'alert-warning'
    case 'finished':
      return 'alert-success'
    default:
      return 'alert-secondary'
  }
}

// Fetch data on component mount
onMounted(() => {
  fetchSchedules()
})
</script>

<style scoped>
/* ==========================================
   UNSIKA Color Scheme & Variables
   ========================================== */
:root {
  --unsika-blue: #003d82;
  --unsika-blue-dark: #002957;
  --unsika-gold: #d4af37;
  --unsika-gold-dark: #b8952f;
}

.text-unsika-blue {
  color: #003d82 !important;
}

.text-unsika-gold {
  color: #d4af37 !important;
}

.bg-unsika-blue {
  background-color: #003d82 !important;
}

.bg-unsika-gold {
  background-color: #d4af37 !important;
}

/* Background with opacity */
.bg-unsika-blue.bg-opacity-10 {
  background-color: rgba(0, 61, 130, 0.1) !important;
}

.bg-unsika-blue.bg-opacity-20 {
  background-color: rgba(0, 61, 130, 0.2) !important;
}

.bg-unsika-gold.bg-opacity-10 {
  background-color: rgba(212, 175, 55, 0.1) !important;
}

.bg-unsika-gold.bg-opacity-20 {
  background-color: rgba(212, 175, 55, 0.2) !important;
}

.btn-unsika-blue {
  background-color: #003d82;
  color: white;
  border: none;
  transition: all 0.3s ease;
}

.btn-unsika-blue:hover {
  background-color: #002957;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 61, 130, 0.3);
}

.btn-unsika-gold {
  background-color: #d4af37;
  color: #212529;
  border: none;
  transition: all 0.3s ease;
}

.btn-unsika-gold:hover {
  background-color: #b8952f;
  color: #212529;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
}

/* ==========================================
   Hero Section - International Standard
   ========================================== */
.hero-section {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #003d82 0%, #0052a8 50%, #003d82 100%);
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  overflow: hidden;
}

/* Hero Background Image */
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

/* Hero Overlay */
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

/* Hero Container */
.hero-container {
  position: relative;
  z-index: 2;
  padding-top: 80px;
  padding-bottom: 80px;
}

/* Hero Content */
.hero-content {
  animation: fadeInUp 0.8s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Hero Eyebrow / Pre-heading */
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
  animation: fadeIn 0.8s ease-out 0.2s both;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* Hero Title */
.hero-title {
  font-size: clamp(2.5rem, 8vw, 5rem);
  font-weight: 900;
  line-height: 1.1;
  color: white;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  letter-spacing: -1px;
  animation: fadeInUp 0.8s ease-out 0.3s both;
}

/* Gradient Text Effect */
.text-gradient {
  background: linear-gradient(135deg, #d4af37 0%, #f4d03f 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Hero Subtitle */
.hero-subtitle {
  font-size: clamp(1.1rem, 3vw, 1.5rem);
  color: rgba(255, 255, 255, 0.95);
  font-weight: 500;
  animation: fadeInUp 0.8s ease-out 0.4s both;
}

.hero-university {
  font-size: clamp(0.95rem, 2.5vw, 1.25rem);
  color: rgba(255, 255, 255, 0.8);
  font-weight: 400;
  animation: fadeInUp 0.8s ease-out 0.5s both;
}

/* Hero Description */
.hero-description {
  max-width: 650px;
  font-size: 1.125rem;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.85);
  animation: fadeInUp 0.8s ease-out 0.6s both;
}

/* Hero CTA Buttons */
.hero-cta {
  animation: fadeInUp 0.8s ease-out 0.7s both;
}

.btn-hero-primary {
  background: linear-gradient(135deg, #d4af37 0%, #f4d03f 100%);
  color: #003d82;
  border: none;
  font-weight: 700;
  font-size: 1rem;
  letter-spacing: 0.5px;
  border-radius: 50px;
  box-shadow: 0 8px 25px rgba(212, 175, 55, 0.4);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.btn-hero-primary::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s;
}

.btn-hero-primary:hover::before {
  left: 100%;
}

.btn-hero-primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 35px rgba(212, 175, 55, 0.5);
  color: #003d82;
}

.btn-hero-secondary {
  background: transparent;
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.5);
  font-weight: 600;
  font-size: 1rem;
  letter-spacing: 0.5px;
  border-radius: 50px;
  backdrop-filter: blur(10px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-hero-secondary:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.8);
  color: white;
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(255, 255, 255, 0.2);
}

/* Trust Indicators */
.hero-trust-indicators {
  animation: fadeIn 1s ease-out 1s both;
}

.trust-item {
  transition: transform 0.3s ease;
}

.trust-item:hover {
  transform: translateY(-5px);
}

/* Scroll Indicator */
.hero-scroll-indicator {
  position: absolute;
  bottom: 40px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 3;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateX(-50%) translateY(0);
  }
  40% {
    transform: translateX(-50%) translateY(-10px);
  }
  60% {
    transform: translateX(-50%) translateY(-5px);
  }
}

.scroll-down {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white;
  text-decoration: none;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.scroll-down:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(3px);
  color: white;
}

/* ==========================================
   Responsive Design
   ========================================== */
@media (max-width: 991px) {
  .hero-section {
    min-height: 90vh;
  }
  
  .hero-title {
    font-size: 2.5rem;
  }
  
  .hero-subtitle {
    font-size: 1.2rem;
  }
  
  .hero-description {
    font-size: 1rem;
  }
  
  .hero-cta .btn {
    font-size: 0.95rem;
    padding: 12px 30px !important;
  }
}

@media (max-width: 767px) {
  .hero-container {
    padding-top: 60px;
    padding-bottom: 60px;
  }
  
  .hero-title {
    font-size: 2rem;
  }
  
  .hero-eyebrow {
    font-size: 0.75rem;
  }
  
  .hero-trust-indicators {
    margin-top: 3rem !important;
  }
  
  .scroll-down {
    display: none;
  }
}

/* ==========================================
   Other Sections
   ========================================== */

.why-vote-section {
  background: linear-gradient(rgba(0, 61, 130, 0.95), rgba(0, 61, 130, 0.95)), url('@/assets/images/UNSIKA.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
  position: relative;
}

.why-vote-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, 
    rgba(0, 61, 130, 0.2) 0%, 
    rgba(212, 175, 55, 0.1) 100%);
  pointer-events: none;
}

.why-vote-section > * {
  position: relative;
  z-index: 1;
}

.feature-card {
  transition: all 0.3s ease;
  border-left: 4px solid transparent;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.175) !important;
  border-left-color: #d4af37;
}

.hover-card {
  transition: all 0.3s ease;
  border-top: 3px solid transparent;
}

.hover-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
  border-top-color: #003d82;
}

@media (max-width: 991px) {
  .hero-section h1 {
    font-size: 2rem;
  }
  
  .hero-section .lead {
    font-size: 1.1rem;
  }
}
</style>
