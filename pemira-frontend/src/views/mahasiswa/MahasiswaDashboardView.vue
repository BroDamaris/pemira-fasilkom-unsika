<template>
  <div class="mahasiswa-dashboard min-vh-100">
    <!-- Page Header - International Standard -->
    <section class="page-header">
      <div class="hero-overlay"></div>
      <div class="container-fluid container-lg hero-container px-3 px-md-4">
        <div class="row align-items-center">
          <div class="col">
            <span class="hero-eyebrow d-inline-block mb-3">
              <i class="bi bi-speedometer2 me-2"></i>Dashboard Pemilihan
            </span>
            <h1 class="hero-title fw-bold mb-2">
              Dashboard <span class="text-gradient">Mahasiswa</span>
            </h1>
            <p class="hero-description mb-0">Selamat datang di sistem PEMIRA Fasilkom Unsika</p>
          </div>
          <div class="col-auto">
            <button @click="handleLogout" class="btn btn-outline-light btn-logout">
              <i class="bi bi-box-arrow-right me-2"></i>Logout
            </button>
          </div>
        </div>
      </div>
    </section>

    <div class="container-fluid container-lg px-3 px-md-4">
      <!-- User Info Card -->
      <div class="row mb-3 mb-md-4">
        <div class="col-12">
          <div class="card border-0 shadow-sm user-card">
            <div class="card-body p-3 p-md-4">
              <div class="row align-items-center g-3">
                <!-- <div class="col-auto d-none d-md-block">
                  <div class="avatar-circle bg-gradient-primary text-white">
                    <i class="bi bi-person-fill" style="font-size: 2rem;"></i>
                  </div>
                </div> -->
                <div class="col">
                  <div class="d-flex align-items-center gap-2 mb-2">
                    <!-- <div class="avatar-circle-sm bg-gradient-primary text-white d-md-none">
                      <i class="bi bi-person-fill"></i>
                    </div> -->
                    <h4 class="mb-0 fs-5 fs-md-4 fw-bold">{{ user?.full_name || 'Loading...' }}</h4>
                  </div>
                  <div class="user-details">
                    <p class="text-muted mb-1 fs-6 fs-md-5">
                      <i class="bi bi-hash me-1 text-primary"></i>{{ user?.npm || '-' }}
                    </p>
                    <p class="text-muted mb-0 fs-6 fs-md-5 text-truncate">
                      <i class="bi bi-envelope me-1 text-primary"></i>{{ user?.email || '-' }}
                    </p>
                  </div>
                </div>
                <div class="col-12 col-md-auto mt-2 mt-md-0">
                  <span :class="getStatusBadgeClass(user?.status)" class="badge px-3 py-2 w-100 w-md-auto fs-6">
                    <i class="bi bi-check-circle-fill me-1"></i>
                    {{ getStatusText(user?.status) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Info Cards -->
      <div class="row mb-3 mb-md-4 g-2 g-md-3">
        <div class="col-12 col-sm-6 col-lg-4">
          <div class="card border-0 shadow-sm h-100 info-card animate-card">
            <div class="card-body p-3">
              <div class="d-flex align-items-center">
                <div class="icon-wrapper bg-gradient-primary bg-opacity-10 text-primary me-3 flex-shrink-0">
                  <i class="bi bi-mortarboard-fill"></i>
                </div>
                <div class="flex-grow-1 min-w-0">
                  <h6 class="mb-1 text-muted fs-7 fs-md-6">Program Studi</h6>
                  <h5 class="mb-0 fw-bold fs-6 fs-md-5 text-truncate">{{ user?.prodi || '-' }}</h5>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-lg-4">
          <div class="card border-0 shadow-sm h-100 info-card animate-card" style="animation-delay: 0.1s;">
            <div class="card-body p-3">
              <div class="d-flex align-items-center">
                <div class="icon-wrapper bg-gradient-success bg-opacity-10 text-success me-3 flex-shrink-0">
                  <i class="bi bi-calendar-event"></i>
                </div>
                <div class="flex-grow-1 min-w-0">
                  <h6 class="mb-1 text-muted fs-7 fs-md-6">Angkatan</h6>
                  <h5 class="mb-0 fw-bold fs-6 fs-md-5">{{ user?.angkatan || '-' }}</h5>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-lg-4">
          <div class="card border-0 shadow-sm h-100 info-card animate-card" style="animation-delay: 0.2s;">
            <div class="card-body p-3">
              <div class="d-flex align-items-center">
                <div class="icon-wrapper bg-gradient-info bg-opacity-10 text-info me-3 flex-shrink-0">
                  <i class="bi bi-check2-circle"></i>
                </div>
                <div class="flex-grow-1 min-w-0">
                  <h6 class="mb-1 text-muted fs-7 fs-md-6">Status</h6>
                  <h5 class="mb-0 fw-bold fs-6 fs-md-5 text-truncate">{{ getStatusText(user?.status) }}</h5>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Voting Section -->
      <div class="row mb-3 mb-md-4">
        <div class="col-12">
          <div class="card border-0 shadow-sm voting-card">
            <div class="card-body p-3 p-md-4">
              <h4 class="card-title fw-bold mb-3 mb-md-4 fs-5 fs-md-4">
                <i class="bi bi-ui-checks-grid me-2 text-primary"></i>Status Pemilihan
              </h4>

              <!-- If not yet registered -->
              <div v-if="user?.status === 'dps'" class="alert alert-warning border-0 shadow-sm">
                <div class="d-flex align-items-start gap-2">
                  <i class="bi bi-exclamation-triangle-fill fs-5"></i>
                  <div>
                    <strong>Belum Terdaftar</strong><br>
                    <span class="fs-6">Anda masih terdaftar sebagai DPS. Silakan lengkapi registrasi terlebih dahulu.</span>
                  </div>
                </div>
              </div>

              <!-- If registered but not voted -->
              <div v-else-if="user?.status === 'dpt'" class="text-center py-3 py-md-4">
                <div class="mb-3 mb-md-4 vote-icon-container">
                  <i class="bi bi-ballot text-primary vote-icon"></i>
                </div>
                <h5 class="mb-2 mb-md-3 fs-5 fs-md-4">Anda Sudah Terdaftar Sebagai DPT</h5>
                
                <!-- Loading schedule -->
                <div v-if="loadingSchedule" class="text-center py-3">
                  <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Memuat jadwal...</span>
                  </div>
                  <p class="text-muted mt-2 mb-0 small">Memuat jadwal pemilihan...</p>
                </div>

                <!-- Voting is active -->
                <div v-else-if="isVotingActive">
                  <p class="text-muted mb-3 mb-md-4 fs-6 px-2 px-md-0">
                    Silakan pilih kandidat pilihan Anda pada waktu pemilihan yang telah ditentukan.
                  </p>
                  <div class="d-flex flex-column flex-md-row gap-2 justify-content-center align-items-stretch align-items-md-center px-3 px-md-0">
                    <button @click="showVotingModal" class="btn btn-success btn-lg pulse-btn">
                      <i class="bi bi-hand-index me-2"></i>Mulai Voting
                    </button>
                  </div>
                  <p class="text-muted mt-3 mb-0 small px-2">
                    <i class="bi bi-info-circle me-1"></i>
                    Pastikan pilihan Anda sudah tepat sebelum submit
                  </p>
                  
                  <!-- Voting schedule info -->
                  <div v-if="votingSchedule" class="alert alert-info border-0 mt-3 mx-3 mx-md-auto" style="max-width: 500px;">
                    <div class="d-flex align-items-start gap-2">
                      <i class="bi bi-clock-fill fs-5"></i>
                      <div class="text-start small">
                        <strong>Jadwal Pemilihan</strong><br>
                        <span>{{ formatScheduleDate(votingSchedule.startTime) }} - {{ formatScheduleDate(votingSchedule.endTime) }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Voting not active yet (pending) -->
                <div v-else-if="votingSchedule && votingSchedule.status === 'pending'">
                  <p class="text-muted mb-3 fs-6 px-2 px-md-0">
                    Pemilihan belum dimulai. Silakan tunggu jadwal pemilihan dibuka.
                  </p>
                  <div class="alert alert-warning border-0 mx-3 mx-md-auto" style="max-width: 500px;">
                    <div class="d-flex align-items-start gap-2">
                      <i class="bi bi-hourglass-split fs-5"></i>
                      <div class="text-start small">
                        <strong>Pemilihan Belum Dibuka</strong><br>
                        <span>Jadwal mulai: {{ formatScheduleDate(votingSchedule.startTime) }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Voting finished -->
                <div v-else-if="votingSchedule && votingSchedule.status === 'finished'">
                  <p class="text-muted mb-3 fs-6 px-2 px-md-0">
                    Masa pemilihan telah berakhir.
                  </p>
                  <div class="alert alert-secondary border-0 mx-3 mx-md-auto" style="max-width: 500px;">
                    <div class="d-flex align-items-start gap-2">
                      <i class="bi bi-calendar-x fs-5"></i>
                      <div class="text-start small">
                        <strong>Pemilihan Telah Berakhir</strong><br>
                        <span>Berakhir pada: {{ formatScheduleDate(votingSchedule.endTime) }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- No voting schedule -->
                <div v-else>
                  <p class="text-muted mb-3 fs-6 px-2 px-md-0">
                    Jadwal pemilihan belum tersedia. Silakan hubungi panitia untuk informasi lebih lanjut.
                  </p>
                  <div class="alert alert-secondary border-0 mx-3 mx-md-auto" style="max-width: 500px;">
                    <div class="d-flex align-items-start gap-2">
                      <i class="bi bi-calendar-x fs-5"></i>
                      <div class="text-start small">
                        <strong>Jadwal Belum Dibuat</strong><br>
                        <span>Hubungi KPUM untuk informasi jadwal pemilihan</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- If already voted -->
              <div v-else-if="user?.status === 'voted'" class="text-center py-3 py-md-4">
                <div class="mb-3 mb-md-4 vote-icon-container">
                  <i class="bi bi-check-circle text-success vote-icon success-bounce"></i>
                </div>
                <h5 class="mb-2 mb-md-3 text-success fs-5 fs-md-4">Terima Kasih! Anda Sudah Memberikan Suara</h5>
                <p class="text-muted mb-3 mb-md-4 fs-6 px-2 px-md-0">
                  Suara Anda telah terekam dan akan digunakan dalam perhitungan hasil PEMIRA 2025.
                </p>
                <div class="d-flex flex-column flex-md-row gap-2 justify-content-center align-items-stretch align-items-md-center px-3 px-md-0">
                  <button @click="viewMyVotes" class="btn btn-primary">
                    <i class="bi bi-receipt me-2"></i>Lihat E-Receipt
                  </button>
                  <!-- <router-link to="/quick-count" class="btn btn-outline-primary">
                    <i class="bi bi-bar-chart me-2"></i>Lihat Quick Count
                  </router-link> -->
                </div>
              </div>

              <!-- If vote invalid -->
              <div v-else-if="user?.status === 'suara_tidak_sah'" class="text-center py-3 py-md-4">
                <div class="mb-3 mb-md-4 vote-icon-container">
                  <i class="bi bi-x-circle text-danger vote-icon"></i>
                </div>
                <h5 class="mb-2 mb-md-3 text-danger fs-5 fs-md-4">Suara Tidak Sah</h5>
                <p class="text-muted fs-6 px-2 px-md-0">
                  Mohon maaf, suara Anda dinyatakan tidak sah. Hubungi panitia untuk informasi lebih lanjut.
                </p>
              </div>

              <!-- If didn't vote -->
              <div v-else-if="user?.status === 'tidak_memilih'" class="text-center py-3 py-md-4">
                <div class="mb-3 mb-md-4 vote-icon-container">
                  <i class="bi bi-dash-circle text-warning vote-icon"></i>
                </div>
                <h5 class="mb-2 mb-md-3 text-warning fs-5 fs-md-4">Anda Tidak Menggunakan Hak Pilih</h5>
                <p class="text-muted fs-6 px-2 px-md-0">
                  Masa pemilihan telah berakhir dan Anda belum memberikan suara.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Reports Section -->
      <div class="row mb-3 mb-md-4">
        <div class="col-12">
          <div class="card border-0 shadow-sm">
            <div class="card-body p-3 p-md-4">
              <div class="d-flex justify-content-between align-items-center mb-3 mb-md-4">
                <h4 class="card-title fw-bold mb-0 fs-5 fs-md-4">
                  <i class="bi bi-flag-fill me-2 text-danger"></i>Laporan Pelanggaran
                </h4>
                <button @click="showCreateReportModal" class="btn btn-danger btn-sm">
                  <i class="bi bi-plus-circle me-1"></i>Buat Laporan
                </button>
              </div>

              <!-- Loading State -->
              <div v-if="loadingReports" class="text-center py-4">
                <div class="spinner-border text-primary" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2 text-muted">Memuat laporan...</p>
              </div>

              <!-- No Reports -->
              <div v-else-if="!myReports || myReports.length === 0" class="text-center py-4">
                <i class="bi bi-inbox text-muted" style="font-size: 3rem;"></i>
                <p class="text-muted mt-3 mb-0">Anda belum memiliki laporan pelanggaran.</p>
                <p class="text-muted small">Klik tombol "Buat Laporan" untuk membuat laporan baru.</p>
              </div>

              <!-- Reports List -->
              <div v-else class="table-responsive">
                <table class="table table-hover align-middle">
                  <thead class="table-light">
                    <tr>
                      <th class="fs-7">No</th>
                      <th class="fs-7">Tanggal Kejadian</th>
                      <th class="fs-7">Lokasi</th>
                      <th class="fs-7">Status</th>
                      <th class="fs-7">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(report, index) in myReports" :key="report.id">
                      <td class="fs-7">{{ index + 1 }}</td>
                      <td class="fs-7">{{ formatDate(report.incident_datetime) }}</td>
                      <td class="fs-7">{{ report.incident_location }}</td>
                      <td>
                        <span :class="getReportStatusBadgeClass(report.status)" class="badge fs-7">
                          {{ getReportStatusText(report.status) }}
                        </span>
                      </td>
                      <td>
                        <button 
                          @click="viewReportDetail(report.id)" 
                          class="btn btn-sm btn-outline-primary me-1"
                          :title="`View report ${report.id}`"
                          :disabled="!report.id"
                        >
                          <i class="bi bi-eye"></i>
                        </button>
                        <button 
                          v-if="report.status === 'pending'" 
                          @click="deleteReportConfirm(report.id)" 
                          class="btn btn-sm btn-outline-danger"
                          :title="`Delete report ${report.id}`"
                          :disabled="!report.id"
                        >
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      
    </div> <!-- End Container -->

    <!-- Voting Modal -->
    <div class="modal fade" id="votingModal" tabindex="-1" aria-labelledby="votingModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-xl modal-dialog-scrollable modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header bg-gradient-primary text-white">
            <h5 class="modal-title fs-5 fs-md-4" id="votingModalLabel">
              <i class="bi bi-box-arrow-in-right me-2"></i>Formulir Voting PEMIRA 2025
            </h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body p-3 p-md-4">
            <!-- Loading State -->
            <div v-if="loadingCandidates" class="text-center py-5">
              <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem;">
                <span class="visually-hidden">Loading...</span>
              </div>
              <p class="mt-3 text-muted">Memuat daftar kandidat...</p>
            </div>

            <!-- Voting Form -->
            <div v-else>
              <!-- Step 1: Select Candidates -->
              <div v-if="votingStep === 1">
                <!-- Debug Info -->
                <div v-if="bemCandidates.length === 0 && blmCandidates.length === 0" class="alert alert-info border-0 shadow-sm">
                  <i class="bi bi-info-circle me-2"></i>
                  Memuat data kandidat... Jika pesan ini tetap muncul, silakan cek console untuk detail.
                </div>

                <!-- BEM Candidates -->
                <div class="mb-4 mb-md-5">
                  <h5 class="fw-bold mb-3 mb-md-4 fs-6 fs-md-5">
                    <i class="bi bi-1-circle-fill text-primary me-2"></i>Pilih Kandidat BEM
                    <span class="badge bg-secondary ms-2">{{ bemCandidates.length }} kandidat</span>
                  </h5>
                  
                  <!-- No candidates message -->
                  <div v-if="bemCandidates.length === 0" class="alert alert-warning border-0 shadow-sm">
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    Belum ada kandidat BEM yang tersedia.
                  </div>
                  
                  <div v-else class="row g-2 g-md-3">
                    <div v-for="candidate in bemCandidates" :key="candidate.id" class="col-12 col-lg-6">
                      <div 
                        class="card h-100 candidate-card" 
                        :class="{ 'selected': selectedBem === candidate.id }"
                        @click="selectedBem = candidate.id"
                        style="cursor: pointer;"
                      >
                        <div class="card-body p-2 p-md-3">
                          <div class="d-flex align-items-start gap-2 gap-md-3">
                            <!-- Radio Button -->
                            <div class="form-check mt-1">
                              <input 
                                class="form-check-input" 
                                type="radio" 
                                :id="`bem-${candidate.id}`"
                                :value="candidate.id"
                                v-model="selectedBem"
                              >
                            </div>
                            
                            <!-- Photo -->
                            <div class="candidate-photo flex-shrink-0">
                              <img 
                                :src="candidate.photoUrl || 'https://via.placeholder.com/80?text=No+Photo'" 
                                :alt="candidate.full_name1"
                                class="rounded"
                              >
                            </div>
                            
                            <!-- Info -->
                            <div class="flex-grow-1 min-w-0">
                              <div class="d-flex align-items-center mb-2 flex-wrap gap-1">
                                <span class="badge bg-primary flex-shrink-0">No. {{ candidate.nomorUrut }}</span>
                                <h6 class="mb-0 fw-bold fs-7 fs-md-6 text-truncate">{{ candidate.full_name1 }}</h6>
                              </div>
                              <div v-if="candidate.full_name2" class="mb-2">
                                <h6 class="mb-0 fw-bold text-muted fs-7 fs-md-6 text-truncate">& {{ candidate.full_name2 }}</h6>
                              </div>
                              <div class="small text-muted text-truncate">
                                <i class="bi bi-person-badge me-1"></i>
                                {{ candidate.npm1 }}{{ candidate.npm2 ? ' & ' + candidate.npm2 : '' }}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- BLM Candidates -->
                <div class="mb-3 mb-md-4">
                  <h5 class="fw-bold mb-3 mb-md-4 fs-6 fs-md-5">
                    <i class="bi bi-2-circle-fill text-primary me-2"></i>Pilih Kandidat BLM ({{ user?.prodi }})
                    <span class="badge bg-secondary ms-2">{{ blmCandidates.length }} kandidat</span>
                  </h5>
                  
                  <!-- No candidates message -->
                  <div v-if="blmCandidates.length === 0" class="alert alert-warning border-0 shadow-sm">
                    <i class="bi bi-exclamation-triangle me-2"></i>
                    Belum ada kandidat BLM yang tersedia untuk prodi {{ user?.prodi }}.
                  </div>
                  
                  <div v-else class="row g-2 g-md-3">
                    <div v-for="candidate in blmCandidates" :key="candidate.id" class="col-12 col-lg-6">
                      <div 
                        class="card h-100 candidate-card" 
                        :class="{ 'selected': selectedBlm === candidate.id }"
                        @click="selectedBlm = candidate.id"
                        style="cursor: pointer;"
                      >
                        <div class="card-body p-2 p-md-3">
                          <div class="d-flex align-items-start gap-2 gap-md-3">
                            <!-- Radio Button -->
                            <div class="form-check mt-1">
                              <input 
                                class="form-check-input" 
                                type="radio" 
                                :id="`blm-${candidate.id}`"
                                :value="candidate.id"
                                v-model="selectedBlm"
                              >
                            </div>
                            
                            <!-- Photo -->
                            <div class="candidate-photo flex-shrink-0">
                              <img 
                                :src="candidate.photoUrl || 'https://via.placeholder.com/80?text=No+Photo'" 
                                :alt="candidate.full_name"
                                class="rounded"
                              >
                            </div>
                            
                            <!-- Info -->
                            <div class="flex-grow-1 min-w-0">
                              <div class="d-flex align-items-center mb-2 flex-wrap gap-1">
                                <span class="badge bg-success flex-shrink-0">No. {{ candidate.nomorUrut }}</span>
                                <h6 class="mb-0 fw-bold fs-7 fs-md-6 text-truncate">{{ candidate.full_name }}</h6>
                              </div>
                              <div class="small text-muted text-truncate">
                                <i class="bi bi-person-badge me-1"></i>
                                {{ candidate.npm }}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Step 2: Camera Verification -->
              <div v-else-if="votingStep === 2">
                <div class="text-center mb-4">
                  <h5 class="fw-bold mb-3">Verifikasi Wajah (Selfie)</h5>
                  <p class="text-muted">Silakan ambil foto selfie Anda sebagai bukti partisipasi voting.</p>
                </div>

                <div class="row justify-content-center">
                  <div class="col-md-8 col-lg-6">
                    <!-- Camera View -->
                    <div v-if="!capturedImage" class="camera-container mb-3 position-relative bg-dark rounded overflow-hidden" style="min-height: 300px;">
                      <video ref="videoElement" autoplay playsinline class="w-100 h-100 object-fit-cover"></video>
                      <div class="position-absolute bottom-0 start-0 end-0 p-3 text-center bg-gradient-dark-transparent">
                        <button @click="captureImage" class="btn btn-light btn-lg rounded-circle p-3 shadow-lg">
                          <i class="bi bi-camera-fill fs-3"></i>
                        </button>
                      </div>
                      <div v-if="cameraError" class="position-absolute top-0 start-0 end-0 p-3 bg-danger text-white text-center">
                        <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ cameraError }}
                        <button @click="startCamera" class="btn btn-sm btn-outline-light ms-2">Coba Lagi</button>
                      </div>
                    </div>

                    <!-- Captured Image View -->
                    <div v-else class="captured-container mb-3 text-center">
                      <img :src="capturedImage" class="img-fluid rounded shadow-sm mb-3" alt="Captured Selfie">
                      <div class="d-flex justify-content-center gap-2">
                        <button @click="retakePhoto" class="btn btn-outline-secondary">
                          <i class="bi bi-arrow-counterclockwise me-2"></i>Foto Ulang
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer p-2 p-md-3">
            <button type="button" class="btn btn-secondary" @click="handleCloseModal">
              <i class="bi bi-x-circle me-2"></i>Batal
            </button>
            
            <!-- Step 1 Actions -->
            <button 
              v-if="votingStep === 1"
              type="button" 
              class="btn btn-primary" 
              @click="goToVerificationStep"
              :disabled="!selectedBem || !selectedBlm"
            >
              Lanjut Verifikasi <i class="bi bi-arrow-right ms-2"></i>
            </button>

            <!-- Step 2 Actions -->
            <button 
              v-if="votingStep === 2"
              type="button" 
              class="btn btn-success" 
              @click="submitVoting"
              :disabled="!capturedImage || submittingVote"
            >
              <span v-if="submittingVote">
                <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Memproses...
              </span>
              <span v-else>
                <i class="bi bi-send me-2"></i>Submit Voting
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- E-Receipt Modal -->
    <div class="modal fade" id="eReceiptModal" tabindex="-1" aria-labelledby="eReceiptModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header bg-gradient-success text-white">
            <h5 class="modal-title fs-5 fs-md-4" id="eReceiptModalLabel">
              <i class="bi bi-receipt me-2"></i>E-Receipt Voting Anda
            </h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body p-3 p-md-4">
            <!-- Loading State -->
            <div v-if="loadingVotes" class="text-center py-5">
              <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem;">
                <span class="visually-hidden">Loading...</span>
              </div>
              <p class="mt-3 text-muted">Memuat data voting...</p>
            </div>

            <!-- Votes Data -->
            <div v-else-if="myVotes">
              <div class="alert alert-success border-0 shadow-sm">
                <div class="d-flex align-items-start gap-2">
                  <i class="bi bi-check-circle-fill fs-5"></i>
                  <div>
                    <strong>Voting Berhasil!</strong><br>
                    <span class="small">Simpan e-receipt ini untuk verifikasi.</span>
                  </div>
                </div>
              </div>

              <!-- BEM Vote -->
              <div v-if="myVotes.bem" class="card mb-3 border-0 shadow-sm">
                <div class="card-header bg-gradient-primary text-white">
                  <h6 class="mb-0 fs-7 fs-md-6"><i class="bi bi-building me-2"></i>Pilihan BEM</h6>
                </div>
                <div class="card-body p-3">
                  <div class="row g-3">
                    <div class="col-12 col-md-6">
                      <p class="mb-1 small text-muted"><strong>Kandidat:</strong></p>
                      <p class="mb-2 fs-6">{{ myVotes.bem.candidate_name || myVotes.bem.candidate?.name }}</p>
                      <p class="mb-1 small text-muted"><strong>Nomor Urut:</strong></p>
                      <p class="mb-2 fs-6">{{ myVotes.bem.candidate_nomor_urut || myVotes.bem.candidate?.nomor_urut || '-' }}</p>
                    </div>
                    <div class="col-12 col-md-6">
                      <p class="mb-1 small text-muted"><strong>E-Receipt:</strong></p>
                      <div class="d-flex align-items-center gap-2 mb-2">
                        <p class="mb-0 font-monospace small text-break bg-light p-2 rounded flex-grow-1">{{ myVotes.bem.e_receipt }}</p>
                        <button 
                          @click="copyEReceipt(myVotes.bem.e_receipt)" 
                          class="btn btn-sm btn-outline-primary flex-shrink-0"
                          title="Copy E-Receipt BEM"
                        >
                          <i class="bi bi-clipboard"></i>
                        </button>
                      </div>
                      <p class="mb-1 small text-muted"><strong>Status:</strong></p>
                      <span class="badge fs-7" :class="getStatusBadgeClass(myVotes.bem.status)">
                        {{ myVotes.bem.status }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- BLM Vote -->
              <div v-if="myVotes.blm" class="card mb-3 border-0 shadow-sm">
                <div class="card-header bg-gradient-success text-white">
                  <h6 class="mb-0 fs-7 fs-md-6"><i class="bi bi-mortarboard me-2"></i>Pilihan BLM</h6>
                </div>
                <div class="card-body p-3">
                  <div class="row g-3">
                    <div class="col-12 col-md-6">
                      <p class="mb-1 small text-muted"><strong>Kandidat:</strong></p>
                      <p class="mb-2 fs-6">{{ myVotes.blm.candidate_name || myVotes.blm.candidate?.name }}</p>
                      <p class="mb-1 small text-muted"><strong>Nomor Urut:</strong></p>
                      <p class="mb-2 fs-6">{{ myVotes.blm.candidate_nomor_urut || myVotes.blm.candidate?.nomor_urut || '-' }}</p>
                    </div>
                    <div class="col-12 col-md-6">
                      <p class="mb-1 small text-muted"><strong>E-Receipt:</strong></p>
                      <div class="d-flex align-items-center gap-2 mb-2">
                        <p class="mb-0 font-monospace small text-break bg-light p-2 rounded flex-grow-1">{{ myVotes.blm.e_receipt }}</p>
                        <button 
                          @click="copyEReceipt(myVotes.blm.e_receipt)" 
                          class="btn btn-sm btn-outline-success flex-shrink-0"
                          title="Copy E-Receipt BLM"
                        >
                          <i class="bi bi-clipboard"></i>
                        </button>
                      </div>
                      <p class="mb-1 small text-muted"><strong>Status:</strong></p>
                      <span class="badge fs-7" :class="getStatusBadgeClass(myVotes.blm.status)">
                        {{ myVotes.blm.status }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="text-muted small bg-light p-3 rounded">
                <p class="mb-0"><i class="bi bi-clock me-1"></i> Waktu Voting: {{ formatDate(myVotes.voted_at || myVotes.bem?.voted_at || myVotes.blm?.voted_at) }}</p>
              </div>
            </div>
          </div>
          <div class="modal-footer p-2 p-md-3">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Report Modal -->
    <div class="modal fade" id="createReportModal" tabindex="-1" aria-labelledby="createReportModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header bg-gradient-danger text-white">
            <h5 class="modal-title fs-5 fs-md-4" id="createReportModalLabel">
              <i class="bi bi-flag-fill me-2"></i>Buat Laporan Pelanggaran
            </h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body p-3 p-md-4">
            <form @submit.prevent="submitReport">
              <!-- WhatsApp Number -->
              <div class="mb-3">
                <label for="whatsappNumber" class="form-label fw-bold">
                  Nomor WhatsApp <span class="text-danger">*</span>
                </label>
                <input 
                  type="text" 
                  class="form-control" 
                  id="whatsappNumber"
                  v-model="reportForm.whatsapp_number"
                  placeholder="Contoh: 628123456789"
                  required
                >
                <small class="text-muted">Format: 628xxxxxxxxxx (gunakan kode negara)</small>
              </div>

              <!-- Incident Date & Time -->
              <div class="mb-3">
                <label for="incidentDatetime" class="form-label fw-bold">
                  Tanggal & Waktu Kejadian <span class="text-danger">*</span>
                </label>
                <input 
                  type="datetime-local" 
                  class="form-control" 
                  id="incidentDatetime"
                  v-model="reportForm.incident_datetime"
                  required
                >
              </div>

              <!-- Incident Location -->
              <div class="mb-3">
                <label for="incidentLocation" class="form-label fw-bold">
                  Lokasi Kejadian <span class="text-danger">*</span>
                </label>
                <input 
                  type="text" 
                  class="form-control" 
                  id="incidentLocation"
                  v-model="reportForm.incident_location"
                  placeholder="Contoh: Gedung A Lantai 2"
                  required
                >
              </div>

              <!-- Violator Name (Optional) -->
              <div class="mb-3">
                <label for="violatorName" class="form-label fw-bold">
                  Nama Pelanggar (Opsional)
                </label>
                <input 
                  type="text" 
                  class="form-control" 
                  id="violatorName"
                  v-model="reportForm.violator_name"
                  placeholder="Kosongkan jika tidak tahu"
                >
              </div>

              <!-- Witnesses (Optional) -->
              <div class="mb-3">
                <label for="witnesses" class="form-label fw-bold">
                  Saksi-saksi (Opsional)
                </label>
                <textarea 
                  class="form-control" 
                  id="witnesses"
                  v-model="reportForm.witnesses_text"
                  rows="2"
                  placeholder="Pisahkan dengan koma. Contoh: Ahmad, Budi, Citra"
                ></textarea>
                <small class="text-muted">Nama saksi yang melihat kejadian (pisahkan dengan koma)</small>
              </div>

              <!-- Chronology -->
              <div class="mb-3">
                <label for="chronology" class="form-label fw-bold">
                  Kronologi Kejadian <span class="text-danger">*</span>
                </label>
                <textarea 
                  class="form-control" 
                  id="chronology"
                  v-model="reportForm.chronology"
                  rows="4"
                  placeholder="Jelaskan kronologi kejadian secara detail (minimal 20 karakter)"
                  required
                  minlength="20"
                ></textarea>
                <small class="text-muted">Minimal 20 karakter</small>
              </div>

              <!-- Evidence Files -->
              <div class="mb-3">
                <label class="form-label fw-bold">
                  Bukti (Foto/Video/Audio/Dokumen) <span class="text-danger">*</span>
                </label>
                
                <!-- Upload Button -->
                <div class="mb-2">
                  <label for="evidenceFilesInput" class="btn btn-outline-primary btn-sm">
                    <i class="bi bi-cloud-upload me-1"></i>Pilih File
                  </label>
                  <input 
                    type="file" 
                    class="d-none" 
                    id="evidenceFilesInput"
                    @change="handleFileSelection"
                    multiple
                    accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                    ref="fileInput"
                  >
                  <small class="text-muted d-block mt-1">
                    <i class="bi bi-info-circle me-1"></i>Minimal 1 file, maksimal 5 file
                  </small>
                </div>
                
                <!-- File Requirements Info -->
                <div class="alert alert-info py-2 px-3 mb-2">
                  <small class="d-block mb-1">
                    <strong><i class="bi bi-check-circle me-1"></i>Format yang didukung:</strong>
                  </small>
                  <small class="d-block ms-3">
                    • <strong>Gambar:</strong> JPG, PNG, WEBP, GIF (max 10MB)<br>
                    • <strong>Video:</strong> MP4, WEBM, OGG, MOV, AVI (max 100MB)<br>
                    • <strong>Audio:</strong> MP3, WAV, OGG, AAC, M4A (max 10MB)<br>
                    • <strong>Dokumen:</strong> PDF, DOC, DOCX, XLS, XLSX, TXT (max 10MB)
                  </small>
                </div>
                
                <!-- Preview Selected Files with Remove Button -->
                <div v-if="reportForm.evidence_files.length > 0" class="border rounded p-2 bg-light">
                  <div class="d-flex justify-content-between align-items-center mb-2">
                    <p class="small mb-0 fw-bold">
                      <i class="bi bi-paperclip me-1"></i>File terpilih ({{ reportForm.evidence_files.length }})
                    </p>
                    <button 
                      type="button" 
                      class="btn btn-sm btn-outline-danger" 
                      @click="clearAllFiles"
                      title="Hapus semua file"
                    >
                      <i class="bi bi-trash"></i> Hapus Semua
                    </button>
                  </div>
                  
                  <div class="row g-2">
                    <div 
                      v-for="(file, index) in reportForm.evidence_files" 
                      :key="index" 
                      class="col-12 col-md-6"
                    >
                      <div class="card border file-preview-card">
                        <div class="card-body p-2">
                          <div class="d-flex align-items-start gap-2">
                            <!-- File Icon/Preview -->
                            <div class="shrink-0">
                              <!-- Image Preview -->
                              <div v-if="isImageFile(file)" class="position-relative">
                                <img 
                                  :src="getFilePreview(file)" 
                                  :alt="file.name"
                                  class="rounded"
                                  style="width: 60px; height: 60px; object-fit: cover;"
                                >
                              </div>
                              <!-- Video Icon -->
                              <div v-else-if="file.type.startsWith('video/')" class="bg-primary bg-opacity-10 rounded d-flex align-items-center justify-content-center" style="width: 60px; height: 60px;">
                                <i class="bi bi-file-earmark-play text-primary" style="font-size: 1.5rem;"></i>
                              </div>
                              <!-- Audio Icon -->
                              <div v-else-if="file.type.startsWith('audio/')" class="bg-success bg-opacity-10 rounded d-flex align-items-center justify-content-center" style="width: 60px; height: 60px;">
                                <i class="bi bi-file-earmark-music text-success" style="font-size: 1.5rem;"></i>
                              </div>
                              <!-- PDF Icon -->
                              <div v-else-if="file.type === 'application/pdf'" class="bg-danger bg-opacity-10 rounded d-flex align-items-center justify-content-center" style="width: 60px; height: 60px;">
                                <i class="bi bi-file-earmark-pdf text-danger" style="font-size: 1.5rem;"></i>
                              </div>
                              <!-- Word Icon -->
                              <div v-else-if="file.type.includes('word')" class="bg-info bg-opacity-10 rounded d-flex align-items-center justify-content-center" style="width: 60px; height: 60px;">
                                <i class="bi bi-file-earmark-word text-info" style="font-size: 1.5rem;"></i>
                              </div>
                              <!-- Excel Icon -->
                              <div v-else-if="file.type.includes('excel') || file.type.includes('spreadsheet')" class="bg-success bg-opacity-10 rounded d-flex align-items-center justify-content-center" style="width: 60px; height: 60px;">
                                <i class="bi bi-file-earmark-excel text-success" style="font-size: 1.5rem;"></i>
                              </div>
                              <!-- Text/Other Document Icon -->
                              <div v-else class="bg-secondary bg-opacity-10 rounded d-flex align-items-center justify-content-center" style="width: 60px; height: 60px;">
                                <i class="bi bi-file-earmark-text text-secondary" style="font-size: 1.5rem;"></i>
                              </div>
                            </div>
                            
                            <!-- File Info -->
                            <div class="grow min-w-0">
                              <p class="mb-0 small fw-bold text-truncate" :title="file.name">
                                {{ file.name }}
                              </p>
                              <p class="mb-0 text-muted small">
                                {{ formatFileSize(file.size) }}
                              </p>
                              <p class="mb-0 text-muted small">
                                {{ getFileType(file) }}
                              </p>
                            </div>
                            
                            <!-- Remove Button -->
                            <button 
                              type="button" 
                              class="btn btn-sm btn-outline-danger shrink-0" 
                              @click="removeFile(index)"
                              title="Hapus file ini"
                            >
                              <i class="bi bi-x-lg"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- Empty State -->
                <div v-else class="border rounded p-3 bg-light text-center text-muted">
                  <i class="bi bi-cloud-upload" style="font-size: 2rem;"></i>
                  <p class="mb-0 small mt-2 fw-bold">Belum ada file yang dipilih</p>
                  <p class="mb-0 small">Klik tombol "Pilih File" untuk upload bukti</p>
                  <p class="mb-0 small mt-1 text-primary">
                    <i class="bi bi-info-circle me-1"></i>
                    Mendukung: Gambar, Video, Audio, dan Dokumen
                  </p>
                </div>
              </div>

              <!-- Declaration -->
              <div class="mb-3">
                <div class="form-check">
                  <input 
                    class="form-check-input" 
                    type="checkbox" 
                    id="declarationConfirmed"
                    v-model="reportForm.declaration_confirmed"
                    required
                  >
                  <label class="form-check-label" for="declarationConfirmed">
                    <strong class="text-danger">*</strong> Saya menyatakan bahwa informasi yang saya berikan adalah benar dan dapat dipertanggungjawabkan.
                  </label>
                </div>
              </div>

              <div class="alert alert-warning border-0 shadow-sm mb-0">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                <strong>Perhatian!</strong> Laporan palsu akan dikenakan sanksi sesuai ketentuan yang berlaku.
              </div>
            </form>
          </div>
          <div class="modal-footer p-2 p-md-3">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
              <i class="bi bi-x-circle me-2"></i>Batal
            </button>
            <button 
              type="button" 
              class="btn btn-danger" 
              @click="submitReport"
              :disabled="submittingReport"
            >
              <span v-if="submittingReport">
                <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Mengirim...
              </span>
              <span v-else>
                <i class="bi bi-send me-2"></i>Kirim Laporan
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Report Detail Modal -->
    <div class="modal fade" id="reportDetailModal" tabindex="-1">
      <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-file-earmark-text me-2"></i>
              Detail Laporan
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body" v-if="selectedReport">
            <!-- Reporter Info -->
            <div class="detail-section">
              <h6 class="detail-section-title">
                <i class="bi bi-person-fill me-2"></i>
                Informasi Pelapor
              </h6>
              <div class="row">
                <div class="col-md-6">
                  <div class="detail-item">
                    <label>Nama</label>
                    <p>{{ user?.full_name }}</p>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="detail-item">
                    <label>NPM</label>
                    <p>{{ user?.npm }}</p>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="detail-item">
                    <label>Email</label>
                    <p>{{ user?.email }}</p>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="detail-item">
                    <label>WhatsApp</label>
                    <p>{{ selectedReport.whatsapp_number }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Incident Info -->
            <div class="detail-section">
              <h6 class="detail-section-title">
                <i class="bi bi-exclamation-triangle-fill me-2"></i>
                Informasi Kejadian
              </h6>
              <div class="row">
                <div class="col-md-6">
                  <div class="detail-item">
                    <label>Waktu Kejadian</label>
                    <p>{{ formatDate(selectedReport.incident_datetime) }}</p>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="detail-item">
                    <label>Lokasi Kejadian</label>
                    <p>{{ selectedReport.incident_location }}</p>
                  </div>
                </div>
                <div class="col-md-6" v-if="selectedReport.violator_name">
                  <div class="detail-item">
                    <label>Nama Pelanggar</label>
                    <p>{{ selectedReport.violator_name }}</p>
                  </div>
                </div>
                <div class="col-md-6" v-if="selectedReport.witnesses && selectedReport.witnesses.length > 0">
                  <div class="detail-item">
                    <label>Saksi</label>
                    <p>{{ selectedReport.witnesses.join(', ') }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Chronology -->
            <div class="detail-section">
              <h6 class="detail-section-title">
                <i class="bi bi-journal-text me-2"></i>
                Kronologi Kejadian
              </h6>
              <div class="chronology-text">
                {{ selectedReport.chronology }}
              </div>
            </div>

            <!-- Evidence -->
            <div class="detail-section" v-if="selectedReport.evidence_urls && selectedReport.evidence_urls.length > 0">
              <h6 class="detail-section-title">
                <i class="bi bi-paperclip me-2"></i>
                Bukti ({{ selectedReport.evidence_urls.length }})
              </h6>
              <div class="evidence-grid">
                <div 
                  v-for="(evidence, idx) in selectedReport.evidence_urls" 
                  :key="idx"
                  class="evidence-item"
                >
                  <a :href="evidence" target="_blank" rel="noopener noreferrer" class="evidence-link">
                    <!-- Image Preview -->
                    <img 
                      v-if="isImageFileUrl(evidence)" 
                      :src="evidence" 
                      :alt="`Bukti ${idx + 1}`" 
                      class="evidence-image"
                    >
                    <!-- Video Icon -->
                    <div v-else-if="isVideoFileUrl(evidence)" class="evidence-icon-wrapper bg-primary bg-opacity-10">
                      <i class="bi bi-file-earmark-play-fill text-primary"></i>
                      <small class="file-type-label">Video</small>
                    </div>
                    <!-- Audio Icon -->
                    <div v-else-if="isAudioFileUrl(evidence)" class="evidence-icon-wrapper bg-success bg-opacity-10">
                      <i class="bi bi-file-earmark-music-fill text-success"></i>
                      <small class="file-type-label">Audio</small>
                    </div>
                    <!-- PDF Icon -->
                    <div v-else-if="isPDFFileUrl(evidence)" class="evidence-icon-wrapper bg-danger bg-opacity-10">
                      <i class="bi bi-file-earmark-pdf-fill text-danger"></i>
                      <small class="file-type-label">PDF</small>
                    </div>
                    <!-- Word Icon -->
                    <div v-else-if="isWordFileUrl(evidence)" class="evidence-icon-wrapper bg-info bg-opacity-10">
                      <i class="bi bi-file-earmark-word-fill text-info"></i>
                      <small class="file-type-label">Word</small>
                    </div>
                    <!-- Excel Icon -->
                    <div v-else-if="isExcelFileUrl(evidence)" class="evidence-icon-wrapper bg-success bg-opacity-10">
                      <i class="bi bi-file-earmark-excel-fill text-success"></i>
                      <small class="file-type-label">Excel</small>
                    </div>
                    <!-- Text/Other Document Icon -->
                    <div v-else class="evidence-icon-wrapper bg-secondary bg-opacity-10">
                      <i class="bi bi-file-earmark-text-fill text-secondary"></i>
                      <small class="file-type-label">Dokumen</small>
                    </div>
                    
                    <div class="evidence-overlay">
                      <i class="bi bi-eye"></i>
                    </div>
                  </a>
                </div>
              </div>
            </div>

            <!-- Status Info -->
            <div class="detail-section">
              <h6 class="detail-section-title">
                <i class="bi bi-info-circle-fill me-2"></i>
                Informasi Status
              </h6>
              <div class="row">
                <div class="col-md-6">
                  <div class="detail-item">
                    <label>Status</label>
                    <p>
                      <span class="badge" :class="getReportStatusBadgeClass(selectedReport.status)">
                        {{ getReportStatusText(selectedReport.status) }}
                      </span>
                    </p>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="detail-item">
                    <label>Waktu Pelaporan</label>
                    <p>{{ formatDate(selectedReport.created_at) }}</p>
                  </div>
                </div>
                <div class="col-12" v-if="selectedReport.admin_notes">
                  <div class="detail-item">
                    <label>Catatan Admin</label>
                    <div class="alert alert-info mb-0">
                      {{ selectedReport.admin_notes }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
              <i class="bi bi-x-circle me-2"></i>
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { 
  getCurrentMahasiswa, 
  logoutMahasiswa, 
  getStoredUser,
  isAuthenticated
} from '@/api/mahasiswaAuthService'
import { submitVote, getMyVotes } from '@/api/voting'
import { candidatesAPI } from '@/api/candidates'
import { getMyReports, getMyReportById, createReport, deleteMyReport } from '@/api/reports'
import schedulesAPI from '@/api/schedules'
import { Modal } from 'bootstrap'
import Swal from 'sweetalert2'

const router = useRouter()
const user = ref(null)
const loading = ref(true)

// Voting State
const bemCandidates = ref([])
const blmCandidates = ref([])
const selectedBem = ref(null)
const selectedBlm = ref(null)
const loadingCandidates = ref(false)
const submittingVote = ref(false)
const votingStep = ref(1)
const capturedImage = ref(null)
const videoElement = ref(null)
const stream = ref(null)
const cameraError = ref(null)

// My Votes State
const myVotes = ref(null)
const loadingVotes = ref(false)

// Voting Schedule State
const votingSchedule = ref(null)
const isVotingActive = ref(false)
const loadingSchedule = ref(true)

// Reports State
const myReports = ref([])
const loadingReports = ref(false)
const selectedReport = ref(null)
const loadingReportDetail = ref(false)
const submittingReport = ref(false)
const reportForm = ref({
  whatsapp_number: '',
  incident_datetime: '',
  incident_location: '',
  violator_name: '',
  witnesses_text: '',
  chronology: '',
  evidence_files: [],
  declaration_confirmed: false
})

// File Input Ref
const fileInput = ref(null)

// Modal instances
let votingModal = null
let eReceiptModal = null
let createReportModal = null
let reportDetailModal = null

// Cleanup on unmount
onBeforeUnmount(() => {
  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop())
  }
})

// Load voting schedule
const loadVotingSchedule = async () => {
  try {
    loadingSchedule.value = true
    const response = await schedulesAPI.getAll()
    
    if (response.data?.success) {
      // Find voting schedule
      const votingScheduleData = response.data.data.find(schedule => schedule.type === 'voting')
      
      if (votingScheduleData) {
        votingSchedule.value = votingScheduleData
        
        // Check if voting is currently active
        const now = new Date()
        const startTime = new Date(votingScheduleData.startTime)
        const endTime = new Date(votingScheduleData.endTime)
        
        // Voting is active if: status is 'active' AND current time is between start and end
        isVotingActive.value = 
          votingScheduleData.status === 'active' && 
          now >= startTime && 
          now <= endTime
      } else {
        votingSchedule.value = null
        isVotingActive.value = false
      }
    }
  } catch (error) {
    console.error('Failed to load voting schedule:', error)
    votingSchedule.value = null
    isVotingActive.value = false
  } finally {
    loadingSchedule.value = false
  }
}

// Show voting modal
const showVotingModal = async () => {
  loadingCandidates.value = true
  selectedBem.value = null
  selectedBlm.value = null
  votingStep.value = 1
  capturedImage.value = null
  
  // Initialize modal
  const modalElement = document.getElementById('votingModal')
  votingModal = new Modal(modalElement)
  votingModal.show()

  try {
    // Fetch BEM candidates
    const bemResponse = await candidatesAPI.getAllBEM()
    
    if (bemResponse.data?.data?.candidates) {
      bemCandidates.value = bemResponse.data.data.candidates.filter(c => c.isActive === true)
    } else {
      bemCandidates.value = []
    }

    // Fetch BLM candidates based on user's prodi
    let blmResponse
    if (user.value.prodi === 'Informatika') {
      blmResponse = await candidatesAPI.getBLMInformatika()
    } else if (user.value.prodi === 'Sistem Informasi') {
      blmResponse = await candidatesAPI.getBLMSistemInformasi()
    } else {
      blmResponse = await candidatesAPI.getAllBLM()
    }
    
    // For BLM with specific prodi, use grouped data
    if (blmResponse.data?.data?.grouped && user.value.prodi) {
      blmCandidates.value = (blmResponse.data.data.grouped[user.value.prodi] || []).filter(c => c.isActive === true)
    } else if (blmResponse.data?.data?.candidates) {
      blmCandidates.value = blmResponse.data.data.candidates
        .filter(c => c.prodi === user.value.prodi && c.isActive === true)
    } else {
      blmCandidates.value = []
    }

    if (bemCandidates.value.length === 0 || blmCandidates.value.length === 0) {
      votingModal.hide()
      await Swal.fire({
        icon: 'warning',
        title: 'Kandidat Belum Tersedia',
        text: 'Belum ada kandidat yang tersedia saat ini.',
        confirmButtonText: 'OK',
        confirmButtonColor: '#0d6efd'
      })
    }
  } catch (error) {
    console.error('Failed to load candidates:', error)
    votingModal.hide()
    await Swal.fire({
      icon: 'error',
      title: 'Gagal Memuat Data',
      text: 'Gagal memuat daftar kandidat. Silakan coba lagi.',
      confirmButtonText: 'OK',
      confirmButtonColor: '#dc3545'
    })
  } finally {
    loadingCandidates.value = false
  }
}

const handleCloseModal = () => {
  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop())
    stream.value = null
  }
  if (votingModal) {
    votingModal.hide()
  }
}

const goToVerificationStep = async () => {
  votingStep.value = 2
  await startCamera()
}

const startCamera = async () => {
  cameraError.value = null
  try {
    stream.value = await navigator.mediaDevices.getUserMedia({ 
      video: { 
        facingMode: 'user',
        width: { ideal: 1280 },
        height: { ideal: 720 }
      } 
    })
    
    // Wait for next tick to ensure video element is mounted
    setTimeout(() => {
      if (videoElement.value) {
        videoElement.value.srcObject = stream.value
      }
    }, 100)
  } catch (err) {
    console.error('Error accessing camera:', err)
    cameraError.value = 'Gagal mengakses kamera. Pastikan Anda memberikan izin akses kamera.'
  }
}

const captureImage = () => {
  if (!videoElement.value) return
  
  const canvas = document.createElement('canvas')
  canvas.width = videoElement.value.videoWidth
  canvas.height = videoElement.value.videoHeight
  
  const context = canvas.getContext('2d')
  context.drawImage(videoElement.value, 0, 0, canvas.width, canvas.height)
  
  capturedImage.value = canvas.toDataURL('image/jpeg', 0.8)
  
  // Stop camera
  if (stream.value) {
    stream.value.getTracks().forEach(track => track.stop())
    stream.value = null
  }
}

const retakePhoto = async () => {
  capturedImage.value = null
  await startCamera()
}

// Helper to convert dataURL to File
const dataURLtoFile = (dataurl, filename) => {
  const arr = dataurl.split(',')
  const mime = arr[0].match(/:(.*?);/)[1]
  const bstr = atob(arr[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  
  while(n--){
    u8arr[n] = bstr.charCodeAt(n)
  }
  
  return new File([u8arr], filename, {type:mime})
}

// Submit voting
const submitVoting = async () => {
  if (!selectedBem.value || !selectedBlm.value || !capturedImage.value) return

  const result = await Swal.fire({
    icon: 'question',
    title: 'Konfirmasi Voting',
    html: `
      <p class="mb-3">Apakah Anda yakin dengan pilihan ini?</p>
      <div class="alert alert-warning text-start">
        <small><i class="bi bi-exclamation-triangle me-2"></i>Setelah submit, Anda tidak dapat mengubah pilihan.</small>
      </div>
    `,
    showCancelButton: true,
    confirmButtonText: 'Ya, Submit!',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#198754',
    cancelButtonColor: '#6c757d',
    reverseButtons: true
  })

  if (!result.isConfirmed) {
    return
  }

  submittingVote.value = true

  try {
    const file = dataURLtoFile(capturedImage.value, 'selfie.jpg')
    
    const formData = new FormData()
    formData.append('candidate_bem_id', selectedBem.value)
    formData.append('candidate_blm_id', selectedBlm.value)
    formData.append('file', file)

    const response = await submitVote(formData)
    
    // Get candidate details to add nomor urut
    const selectedBemCandidate = bemCandidates.value.find(c => c.id === selectedBem.value)
    const selectedBlmCandidate = blmCandidates.value.find(c => c.id === selectedBlm.value)
    
    // Enhance response data with nomor urut
    if (response.data.bem && selectedBemCandidate) {
      response.data.bem.candidate_nomor_urut = selectedBemCandidate.nomorUrut
    }
    if (response.data.blm && selectedBlmCandidate) {
      response.data.blm.candidate_nomor_urut = selectedBlmCandidate.nomorUrut
    }
    
    // Close voting modal
    handleCloseModal()

    // Show success message with SweetAlert2
    await Swal.fire({
      icon: 'success',
      title: 'Voting Berhasil!',
      html: `
        <p class="mb-2">Terima kasih telah menggunakan hak pilih Anda.</p>
        <div class="alert alert-info text-start mt-3">
          <small><i class="bi bi-info-circle me-2"></i>E-Receipt Anda telah dibuat dan dapat dilihat di modal berikutnya.</small>
        </div>
      `,
      confirmButtonText: 'Lihat E-Receipt',
      confirmButtonColor: '#0d6efd',
      timer: 5000,
      timerProgressBar: true
    })

    // Update user status
    user.value.status = 'voted'

    // Show e-receipt
    myVotes.value = response.data
    
    // Show e-receipt modal
    const eReceiptElement = document.getElementById('eReceiptModal')
    eReceiptModal = new Modal(eReceiptElement)
    eReceiptModal.show()

    // Refresh user data
    await getCurrentMahasiswa()
  } catch (error) {
    console.error('Failed to submit vote:', error)
    const errorMsg = error.message || 'Gagal melakukan voting. Silakan coba lagi.'
    
    await Swal.fire({
      icon: 'error',
      title: 'Voting Gagal',
      text: errorMsg,
      confirmButtonText: 'OK',
      confirmButtonColor: '#dc3545'
    })
  } finally {
    submittingVote.value = false
  }
}

// View my votes (e-receipt)
const viewMyVotes = async () => {
  loadingVotes.value = true
  
  const modalElement = document.getElementById('eReceiptModal')
  eReceiptModal = new Modal(modalElement)
  eReceiptModal.show()

  try {
    const response = await getMyVotes()
    myVotes.value = response.data
  } catch (error) {
    console.error('Failed to load votes:', error)
    eReceiptModal.hide()
    
    await Swal.fire({
      icon: 'error',
      title: 'Gagal Memuat Data',
      text: 'Gagal memuat data voting. Silakan coba lagi.',
      confirmButtonText: 'OK',
      confirmButtonColor: '#dc3545'
    })
  } finally {
    loadingVotes.value = false
  }
}

// Handle logout
const handleLogout = async () => {
  const result = await Swal.fire({
    icon: 'question',
    title: 'Konfirmasi Logout',
    text: 'Apakah Anda yakin ingin keluar?',
    showCancelButton: true,
    confirmButtonText: 'Ya, Logout',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#dc3545',
    cancelButtonColor: '#6c757d',
    reverseButtons: true
  })

  if (result.isConfirmed) {
    try {
      // Show loading
      Swal.fire({
        title: 'Logging out...',
        text: 'Mohon tunggu sebentar',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
          Swal.showLoading()
        }
      })

      // Stop background token refresh
      // stopBackgroundTokenRefresh() // Removed
      
      await logoutMahasiswa()
      
      // Success
      await Swal.fire({
        icon: 'success',
        title: 'Logout Berhasil',
        text: 'Anda telah keluar dari sistem',
        timer: 1500,
        showConfirmButton: false
      })
      
      router.push('/login')
    } catch (error) {
      console.error('Logout error:', error)
      // Still redirect to login even if API call fails
      // stopBackgroundTokenRefresh() // Removed
      router.push('/login')
    }
  }
}

// Get status badge class
const getStatusBadgeClass = (status) => {
  const classes = {
    'dps': 'bg-warning',
    'tidak_mendaftar': 'bg-secondary',
    'dpt': 'bg-info',
    'tidak_memilih': 'bg-warning',
    'voted': 'bg-success',
    'suara_tidak_sah': 'bg-danger',
    'pending': 'bg-warning',
    'confirmed': 'bg-success',
    'revoked': 'bg-danger'
  }
  return classes[status] || 'bg-secondary'
}

// Get status text
const getStatusText = (status) => {
  const texts = {
    'dps': 'DPS (Belum Registrasi)',
    'tidak_mendaftar': 'Tidak Mendaftar',
    'dpt': 'DPT (Terdaftar)',
    'tidak_memilih': 'Tidak Memilih',
    'voted': 'Sudah Voting',
    'suara_tidak_sah': 'Suara Tidak Sah'
  }
  return texts[status] || status
}

// Format date
const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Format schedule date (more compact)
const formatScheduleDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// ===== REPORTS FUNCTIONS =====

// Load my reports
const loadMyReports = async () => {
  try {
    loadingReports.value = true
    const response = await getMyReports()
    
    if (response.data?.success) {
      myReports.value = response.data.data?.reports || []
    }
  } catch (error) {
    console.error('Failed to load reports:', error)
    Swal.fire({
      icon: 'error',
      title: 'Gagal Memuat Laporan',
      text: error.response?.data?.message || 'Terjadi kesalahan saat memuat laporan',
      confirmButtonColor: '#0d6efd'
    })
  } finally {
    loadingReports.value = false
  }
}

// Show create report modal
const showCreateReportModal = () => {
  // Reset form
  reportForm.value = {
    whatsapp_number: '',
    incident_datetime: '',
    incident_location: '',
    violator_name: '',
    witnesses_text: '',
    chronology: '',
    evidence_files: [],
    declaration_confirmed: false
  }
  
  // Reset file input
  if (fileInput.value) {
    fileInput.value.value = ''
  }
  
  // Initialize and show modal
  const modalElement = document.getElementById('createReportModal')
  createReportModal = new Modal(modalElement)
  createReportModal.show()
}

// Handle file selection - ADD to existing files
const handleFileSelection = (event) => {
  const newFiles = Array.from(event.target.files)
  
  if (newFiles.length === 0) return

  // Validasi jumlah total files (max 5)
  const currentTotal = reportForm.value.evidence_files.length + newFiles.length
  if (currentTotal > 5) {
    Swal.fire('Error', 'Maksimal 5 file bukti', 'error')
    event.target.value = ''
    return
  }

  // Validasi setiap file
  const validTypes = {
    image: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'],
    video: ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo'],
    audio: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm', 'audio/aac', 'audio/m4a', 'audio/x-m4a'],
    document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/plain']
  }

  const allValidTypes = [...validTypes.image, ...validTypes.video, ...validTypes.audio, ...validTypes.document]

  for (const file of newFiles) {
    // Validasi tipe file
    if (!allValidTypes.includes(file.type)) {
      Swal.fire('Error', `File "${file.name}" tidak didukung.`, 'error')
      event.target.value = ''
      return
    }

    // Validasi ukuran file
    const isVideo = validTypes.video.includes(file.type)
    const maxSize = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024 // 100MB untuk video, 10MB untuk lainnya
    
    if (file.size > maxSize) {
      const maxSizeText = isVideo ? '100MB' : '10MB'
      Swal.fire('Error', `File "${file.name}" terlalu besar. Ukuran maksimal ${maxSizeText}`, 'error')
      event.target.value = ''
      return
    }
  }

  // Add new files to existing array
  reportForm.value.evidence_files.push(...newFiles)
  
  // Clear input untuk bisa pilih file yang sama lagi
  if (event.target) {
    event.target.value = ''
  }
}

// Remove single file
const removeFile = (index) => {
  reportForm.value.evidence_files.splice(index, 1)
}

// Clear all files
const clearAllFiles = () => {
  reportForm.value.evidence_files = []
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

// Check if file is image
const isImageFile = (file) => {
  return file && file.type && file.type.startsWith('image/')
}

// Get file preview URL (for images)
const getFilePreview = (file) => {
  if (isImageFile(file)) {
    return URL.createObjectURL(file)
  }
  return ''
}

// Format file size
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

// Get file type label
const getFileType = (file) => {
  if (!file || !file.type) return 'File'
  
  if (file.type.startsWith('image/')) return 'Gambar'
  if (file.type.startsWith('video/')) return 'Video'
  if (file.type.startsWith('audio/')) return 'Audio'
  if (file.type === 'application/pdf') return 'PDF'
  if (file.type.includes('word')) return 'Word'
  if (file.type.includes('excel') || file.type.includes('spreadsheet')) return 'Excel'
  if (file.type === 'text/plain') return 'TXT'
  return 'Dokumen'
}

// Helper functions for file types (URL based)
const isImageFileUrl = (url) => {
  if (!url) return false
  const ext = url.split('.').pop().toLowerCase()
  return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)
}

const isVideoFileUrl = (url) => {
  if (!url) return false
  const ext = url.split('.').pop().toLowerCase()
  return ['mp4', 'webm', 'ogg', 'mov', 'avi'].includes(ext)
}

const isAudioFileUrl = (url) => {
  if (!url) return false
  const ext = url.split('.').pop().toLowerCase()
  return ['mp3', 'wav', 'ogg', 'aac', 'm4a'].includes(ext)
}

const isPDFFileUrl = (url) => {
  if (!url) return false
  const ext = url.split('.').pop().toLowerCase()
  return ext === 'pdf'
}

const isWordFileUrl = (url) => {
  if (!url) return false
  const ext = url.split('.').pop().toLowerCase()
  return ['doc', 'docx'].includes(ext)
}

const isExcelFileUrl = (url) => {
  if (!url) return false
  const ext = url.split('.').pop().toLowerCase()
  return ['xls', 'xlsx'].includes(ext)
}

// Submit report
const submitReport = async () => {
  try {
    // Validate form
    if (!reportForm.value.whatsapp_number || !reportForm.value.incident_datetime || 
        !reportForm.value.incident_location || !reportForm.value.chronology) {
      await Swal.fire({
        icon: 'warning',
        title: 'Data Tidak Lengkap',
        text: 'Mohon lengkapi semua field yang wajib diisi',
        confirmButtonColor: '#0d6efd'
      })
      return
    }

    if (reportForm.value.chronology.length < 20) {
      await Swal.fire({
        icon: 'warning',
        title: 'Kronologi Terlalu Singkat',
        text: 'Kronologi kejadian minimal 20 karakter',
        confirmButtonColor: '#0d6efd'
      })
      return
    }

    if (reportForm.value.evidence_files.length === 0) {
      await Swal.fire({
        icon: 'warning',
        title: 'Bukti Belum Dilampirkan',
        text: 'Minimal upload 1 file bukti (foto atau video)',
        confirmButtonColor: '#0d6efd'
      })
      return
    }

    if (!reportForm.value.declaration_confirmed) {
      await Swal.fire({
        icon: 'warning',
        title: 'Pernyataan Belum Disetujui',
        text: 'Anda harus menyetujui pernyataan untuk melanjutkan',
        confirmButtonColor: '#0d6efd'
      })
      return
    }

    // Confirm submission
    const result = await Swal.fire({
      icon: 'question',
      title: 'Konfirmasi Pengiriman',
      text: 'Apakah Anda yakin data laporan sudah benar?',
      showCancelButton: true,
      confirmButtonText: 'Ya, Kirim',
      cancelButtonText: 'Cek Lagi',
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      reverseButtons: true
    })

    if (!result.isConfirmed) return

    submittingReport.value = true

    // Prepare FormData
    const formData = new FormData()
    formData.append('whatsapp_number', reportForm.value.whatsapp_number)
    formData.append('incident_datetime', new Date(reportForm.value.incident_datetime).toISOString())
    formData.append('incident_location', reportForm.value.incident_location)
    
    if (reportForm.value.violator_name) {
      formData.append('violator_name', reportForm.value.violator_name)
    }
    
    // Parse witnesses
    if (reportForm.value.witnesses_text.trim()) {
      const witnesses = reportForm.value.witnesses_text
        .split(',')
        .map(w => w.trim())
        .filter(w => w.length > 0)
      formData.append('witnesses', JSON.stringify(witnesses))
    }
    
    formData.append('chronology', reportForm.value.chronology)
    formData.append('declaration_confirmed', 'true')
    
    // Append files
    reportForm.value.evidence_files.forEach(file => {
      formData.append('evidence_files', file)
    })

    // Submit
    const response = await createReport(formData)

    if (response.data?.success) {
      // Close modal
      createReportModal.hide()

      // Show success
      await Swal.fire({
        icon: 'success',
        title: 'Laporan Terkirim',
        text: 'Laporan Anda telah berhasil dikirim dan akan diproses oleh Panwas',
        confirmButtonColor: '#0d6efd'
      })

      // Reload reports
      await loadMyReports()
    }
  } catch (error) {
    console.error('Submit report error:', error)
    await Swal.fire({
      icon: 'error',
      title: 'Gagal Mengirim Laporan',
      text: error.response?.data?.message || 'Terjadi kesalahan saat mengirim laporan',
      confirmButtonColor: '#0d6efd'
    })
  } finally {
    submittingReport.value = false
  }
}

// View report detail
const viewReportDetail = async (reportId) => {
  try {
    loadingReportDetail.value = true
    selectedReport.value = null

    // Validate reportId
    if (!reportId) {
      throw new Error('Report ID tidak valid')
    }

    // Initialize and show modal
    const modalElement = document.getElementById('reportDetailModal')
    reportDetailModal = new Modal(modalElement)
    reportDetailModal.show()

    // Fetch detail
    const response = await getMyReportById(reportId)

    if (response.data?.success) {
      selectedReport.value = response.data.data
      
      // Witnesses and evidence_urls should already be arrays from API
      // But parse if they're JSON strings
      if (typeof selectedReport.value.witnesses === 'string') {
        try {
          selectedReport.value.witnesses = JSON.parse(selectedReport.value.witnesses)
        } catch (e) {
          selectedReport.value.witnesses = []
        }
      }
      
      if (typeof selectedReport.value.evidence_urls === 'string') {
        try {
          selectedReport.value.evidence_urls = JSON.parse(selectedReport.value.evidence_urls)
        } catch (e) {
          selectedReport.value.evidence_urls = []
        }
      }
    }
  } catch (error) {
    console.error('Failed to load report detail:', error)
    if (reportDetailModal) {
      reportDetailModal.hide()
    }
    await Swal.fire({
      icon: 'error',
      title: 'Gagal Memuat Detail',
      text: error.response?.data?.message || error.message || 'Terjadi kesalahan saat memuat detail laporan',
      confirmButtonColor: '#0d6efd'
    })
  } finally {
    loadingReportDetail.value = false
  }
}

// Delete report (only pending)
const deleteReportConfirm = async (reportId) => {
  const result = await Swal.fire({
    icon: 'warning',
    title: 'Hapus Laporan?',
    text: 'Apakah Anda yakin ingin menghapus laporan ini? Tindakan ini tidak dapat dibatalkan.',
    showCancelButton: true,
    confirmButtonText: 'Ya, Hapus',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#dc3545',
    cancelButtonColor: '#6c757d',
    reverseButtons: true
  })

  if (result.isConfirmed) {
    try {
      const response = await deleteMyReport(reportId)

      if (response.data?.success) {
        await Swal.fire({
          icon: 'success',
          title: 'Laporan Dihapus',
          text: 'Laporan berhasil dihapus',
          timer: 1500,
          showConfirmButton: false
        })

        // Reload reports
        await loadMyReports()
      }
    } catch (error) {
      console.error('Delete report error:', error)
      await Swal.fire({
        icon: 'error',
        title: 'Gagal Menghapus',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menghapus laporan',
        confirmButtonColor: '#0d6efd'
      })
    }
  }
}

// Get report status badge class
const getReportStatusBadgeClass = (status) => {
  const classes = {
    'pending': 'bg-warning',
    'processed': 'bg-info',
    'resolved': 'bg-success',
    'rejected': 'bg-danger'
  }
  return classes[status] || 'bg-secondary'
}

// Get report status text
const getReportStatusText = (status) => {
  const texts = {
    'pending': 'Menunggu',
    'processed': 'Diproses',
    'resolved': 'Selesai',
    'rejected': 'Ditolak'
  }
  return texts[status] || status
}

// Copy e-receipt to clipboard
const copyEReceipt = async (ereceipt) => {
  try {
    await navigator.clipboard.writeText(ereceipt)
    Swal.fire({
      icon: 'success',
      title: 'Berhasil!',
      text: 'E-Receipt berhasil disalin ke clipboard',
      timer: 2000,
      showConfirmButton: false
    })
  } catch (error) {
    console.error('Failed to copy:', error)
    Swal.fire({
      icon: 'error',
      title: 'Gagal',
      text: 'Gagal menyalin e-receipt',
      timer: 2000,
      showConfirmButton: false
    })
  }
}

// Load reports on mount
onMounted(async () => {
  try {
    // Check if user has token first
    if (!isAuthenticated()) {
      console.log('No token found, redirecting to login')
      router.push('/login')
      return
    }
    
    // Try to get from storage first (fast display)
    user.value = getStoredUser()
    
    // Then refresh from API in background
    try {
      const freshData = await getCurrentMahasiswa()
      user.value = freshData
    } catch (apiError) {
      console.error('Failed to refresh user data from API:', apiError)
      // If we have stored user data, use it
      if (user.value) {
        console.log('Using stored user data')
      } else {
        // Only redirect if no stored data AND API fails
        console.log('No stored data and API failed, redirecting to login')
        router.push('/login')
        return
      }
    }
    
    // Start background token refresh (auto-refresh every 14 minutes)
    // startBackgroundTokenRefresh() // Removed
    
    // Load voting schedule
    await loadVotingSchedule()
    
    // Load reports
    await loadMyReports()
  } catch (error) {
    console.error('Failed to initialize dashboard:', error)
    // Only redirect if we don't have any user data
    if (!user.value && !isAuthenticated()) {
      router.push('/login')
    }
  } finally {
    loading.value = false
  }
})

</script>

<style scoped>
/* ===== RESPONSIVE FONT SIZES ===== */
.fs-7 {
  font-size: 0.875rem;
}

@media (max-width: 768px) {
  .fs-7 {
    font-size: 0.75rem;
  }
}

/* Modal Styling */
.modal-content {
  border-radius: 16px;
  border: none;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  border-bottom: 1px solid #f1f5f9;
  padding: 1.25rem 1.5rem;
}

.modal-title {
  font-weight: 700;
  color: #1e293b;
}

.modal-body {
  padding: 1.5rem;
}

.modal-footer {
  border-top: 1px solid #f1f5f9;
  padding: 1rem 1.5rem;
}

/* Detail Section */
.detail-section {
  margin-bottom: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #f1f5f9;
}

.detail-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.detail-section-title {
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 1rem;
  font-size: 1rem;
}

.detail-item {
  margin-bottom: 1rem;
}

.detail-item:last-child {
  margin-bottom: 0;
}

.detail-item label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.25rem;
  display: block;
}

.detail-item p {
  margin: 0;
  color: #1e293b;
  font-size: 0.9rem;
}

.chronology-text {
  background: #f8fafc;
  padding: 1rem;
  border-radius: 8px;
  white-space: pre-wrap;
  font-size: 0.9rem;
  line-height: 1.6;
  color: #334155;
}

/* Evidence Grid */
.evidence-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
}

.evidence-item {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  aspect-ratio: 1;
  background: #f8fafc;
}

.evidence-link {
  display: block;
  width: 100%;
  height: 100%;
  text-decoration: none;
}

.evidence-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.evidence-item:hover .evidence-image {
  transform: scale(1.1);
}

.evidence-icon-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 1rem;
  transition: transform 0.3s ease;
}

.evidence-item:hover .evidence-icon-wrapper {
  transform: scale(1.05);
}

.evidence-icon-wrapper i {
  font-size: 3rem;
}

.file-type-label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #64748b;
}

.evidence-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.evidence-item:hover .evidence-overlay {
  opacity: 1;
}

.evidence-overlay i {
  color: white;
  font-size: 2rem;
}

@media (max-width: 768px) {
  .evidence-grid {
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 0.75rem;
  }

  .modal-body {
    padding: 1rem;
  }
}
  .fs-md-6 {
    font-size: 0.875rem;
  }
  .fs-md-5 {
    font-size: 1rem;
  }
  .fs-md-4 {
    font-size: 1.25rem;
  }
  .fs-md-2 {
    font-size: 1.5rem;
  }


/* ===== MAIN LAYOUT ===== */
.mahasiswa-dashboard {
  background: #f8f9fa;
  min-height: 100vh;
}

/* ===== PAGE HEADER - INTERNATIONAL STANDARD ===== */
.page-header {
  position: relative;
  min-height: 35vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #003d82 0%, #0052a8 50%, #003d82 100%);
  background-size: cover;
  background-position: center;
  overflow: hidden;
  margin-bottom: 2rem;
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
  padding-top: 40px;
  padding-bottom: 40px;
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
  font-size: clamp(2rem, 6vw, 3rem);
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
  font-size: 1rem;
}

.btn-logout {
  border: 2px solid rgba(255, 255, 255, 0.8);
  color: white;
  font-weight: 600;
  transition: all 0.3s ease;
  padding: 0.5rem 1.25rem;
  border-radius: 12px;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.1);
}

.btn-logout:hover {
  background: white;
  color: #003d82;
  border-color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

@media (max-width: 768px) {
  .page-header {
    min-height: 25vh;
  }
  
  .hero-container {
    padding-top: 30px;
    padding-bottom: 30px;
  }
  
  .hero-eyebrow {
    font-size: 0.75rem;
    padding: 6px 16px;
  }
}

/* ===== CARD STYLES ===== */
.card {
  border-radius: 20px;
  transition: all 0.3s ease;
  background: #ffffff !important;
  border: 1px solid #e9ecef;
}

.user-card {
  border-left: 5px solid #0d6efd;
}

.voting-card {
  border-left: 5px solid #198754;
}

/* ===== AVATAR STYLES ===== */
.avatar-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.avatar-circle-sm {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

/* ===== ICON WRAPPER ===== */
.icon-wrapper {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  transition: all 0.3s ease;
}

@media (max-width: 768px) {
  .icon-wrapper {
    width: 40px;
    height: 40px;
    font-size: 1.2rem;
  }
}

/* ===== GRADIENT BACKGROUNDS ===== */
.bg-gradient-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
}

.bg-gradient-success {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%) !important;
}

.bg-gradient-info {
  background: linear-gradient(135deg, #3a7bd5 0%, #00d2ff 100%) !important;
}

.bg-gradient-danger {
  background: linear-gradient(135deg, #dc3545 0%, #b02a37 100%) !important;
}

/* ===== ANIMATE CARDS ===== */
.animate-card {
  animation: slideInUp 0.6s ease-out;
  animation-fill-mode: both;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ===== INFO CARD HOVER ===== */
.info-card {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
}

.info-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15) !important;
}

.info-card:hover .icon-wrapper {
  transform: rotate(10deg) scale(1.1);
}

/* ===== QUICK LINK CARDS ===== */
.quick-link-card {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  color: inherit;
  position: relative;
  overflow: hidden;
}

.quick-link-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s;
}

.quick-link-card:hover::before {
  left: 100%;
}

.quick-link-card:hover {
  transform: translateY(-8px) scale(1.05);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.2) !important;
}

.quick-link-icon {
  font-size: 2rem;
  transition: all 0.3s ease;
}

@media (max-width: 768px) {
  .quick-link-icon {
    font-size: 1.5rem;
  }
}

.quick-link-card:hover .quick-link-icon {
  transform: scale(1.2) rotate(5deg);
}

/* ===== VOTE ICON ===== */
.vote-icon-container {
  animation: fadeIn 0.5s ease-in;
}

.vote-icon {
  font-size: 4rem;
  animation: pulse 2s ease-in-out infinite;
}

@media (max-width: 768px) {
  .vote-icon {
    font-size: 3rem;
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.8;
  }
}

.success-bounce {
  animation: successBounce 0.6s ease-out;
}

@keyframes successBounce {
  0%, 100% {
    transform: scale(1);
  }
  25% {
    transform: scale(1.2);
  }
  50% {
    transform: scale(0.9);
  }
  75% {
    transform: scale(1.1);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* ===== PULSE BUTTON ===== */
.pulse-btn {
  animation: pulseButton 2s ease-in-out infinite;
  box-shadow: 0 0 0 0 rgba(25, 135, 84, 0.7);
}

@keyframes pulseButton {
  0% {
    box-shadow: 0 0 0 0 rgba(25, 135, 84, 0.7);
  }
  70% {
    box-shadow: 0 0 0 15px rgba(25, 135, 84, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(25, 135, 84, 0);
  }
}

/* ===== BADGE STYLES ===== */
.badge {
  font-size: 0.875rem;
  font-weight: 600;
  padding: 0.5em 0.85em;
  border-radius: 10px;
  transition: all 0.3s ease;
}

.badge:hover {
  transform: scale(1.05);
}

/* ===== CANDIDATE CARD STYLES ===== */
.candidate-card {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 2px solid #e9ecef;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.candidate-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(13, 110, 253, 0.1), transparent);
  transition: left 0.5s;
}

.candidate-card:hover::before {
  left: 100%;
}

.candidate-card:hover {
  border-color: #0d6efd;
  box-shadow: 0 8px 16px rgba(13, 110, 253, 0.15);
  transform: translateY(-4px);
}

.candidate-card.selected {
  border-color: #198754;
  background: linear-gradient(135deg, #f0f9f4 0%, #e8f5e9 100%);
  box-shadow: 0 8px 20px rgba(25, 135, 84, 0.25);
  transform: translateY(-4px) scale(1.02);
}

.candidate-card.selected::after {
  content: '✓';
  position: absolute;
  top: 10px;
  right: 10px;
  background: #198754;
  color: white;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  animation: checkmark 0.3s ease-out;
}

@keyframes checkmark {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.candidate-card.selected .form-check-input {
  background-color: #198754;
  border-color: #198754;
  box-shadow: 0 0 0 0.25rem rgba(25, 135, 84, 0.25);
}

/* ===== CANDIDATE PHOTO ===== */
.candidate-photo img {
  width: 70px;
  height: 70px;
  object-fit: cover;
  border: 2px solid #e9ecef;
  transition: all 0.3s ease;
}

@media (min-width: 768px) {
  .candidate-photo img {
    width: 80px;
    height: 80px;
  }
}

.candidate-card:hover .candidate-photo img {
  border-color: #0d6efd;
  transform: scale(1.05);
}

.candidate-card.selected .candidate-photo img {
  border-color: #198754;
  box-shadow: 0 0 0 3px rgba(25, 135, 84, 0.2);
}

/* ===== MODAL STYLES ===== */
.modal-content {
  border-radius: 20px;
  border: none;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  border-top-left-radius: 20px;
  border-top-right-radius: 20px;
  border-bottom: none;
  padding: 1.25rem 1.5rem;
}

.modal-body {
  max-height: calc(100vh - 200px);
  overflow-y: auto;
}

.modal-footer {
  border-top: 1px solid #e9ecef;
  border-bottom-left-radius: 20px;
  border-bottom-right-radius: 20px;
}

/* Custom scrollbar for modal */
.modal-body::-webkit-scrollbar {
  width: 8px;
}

.modal-body::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.modal-body::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 10px;
}

.modal-body::-webkit-scrollbar-thumb:hover {
  background: #555;
}

/* ===== ALERT STYLES ===== */
.alert {
  border-radius: 12px;
  animation: slideInDown 0.4s ease-out;
}

@keyframes slideInDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ===== BUTTON STYLES ===== */
.btn {
  border-radius: 12px;
  padding: 0.5rem 1.25rem;
  font-weight: 600;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.btn::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
}

.btn:hover::before {
  width: 300px;
  height: 300px;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

.btn:active {
  transform: translateY(0);
}

.btn-lg {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
}

@media (max-width: 768px) {
  .btn-lg {
    padding: 0.625rem 1.25rem;
    font-size: 0.9rem;
  }
}

/* ===== FILE UPLOAD STYLES ===== */
.file-preview-card {
  transition: all 0.3s ease;
}

.file-preview-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.file-preview-card .btn-outline-danger {
  opacity: 0.7;
  transition: opacity 0.3s ease;
}

.file-preview-card:hover .btn-outline-danger {
  opacity: 1;
}

/* File preview image animation */
.file-preview-card img {
  transition: transform 0.3s ease;
}

.file-preview-card:hover img {
  transform: scale(1.05);
}

/* ===== UTILITY CLASSES ===== */
.text-truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.text-break {
  word-wrap: break-word;
  word-break: break-all;
}

.font-monospace {
  font-family: 'Courier New', Courier, monospace;
}

.min-w-0 {
  min-width: 0;
}

/* ===== RESPONSIVE ADJUSTMENTS ===== */
@media (max-width: 576px) {
  .card-body {
    padding: 1rem;
  }
  
  .modal-dialog {
    margin: 0.5rem;
  }
  
  .container-fluid {
    padding-left: 1rem;
    padding-right: 1rem;
  }
}

/* ===== LOADING SPINNER ===== */
.spinner-border {
  animation: spinner-border 0.75s linear infinite;
}

@keyframes spinner-border {
  to {
    transform: rotate(360deg);
  }
}

/* ===== SHADOW UTILITIES ===== */
.shadow-sm {
  box-shadow: 0 0.125rem 0.5rem rgba(0, 0, 0, 0.075) !important;
}

/* ===== PRINT STYLES ===== */
@media print {
  .mahasiswa-dashboard {
    background: white !important;
  }
  
  .btn,
  .quick-link-card {
    display: none;
  }
  
  .card {
    break-inside: avoid;
    page-break-inside: avoid;
  }
}
</style>
