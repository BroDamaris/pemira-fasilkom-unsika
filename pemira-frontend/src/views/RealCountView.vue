<template>
  <div class="real-count-page">
    <!-- Page Header - International Standard -->
    <section class="page-header">
      <div class="hero-overlay"></div>
      <div class="container hero-container">
        <div class="row justify-content-center">
          <div class="col-lg-8 text-center">
            <span class="hero-eyebrow d-inline-block mb-3">
              <i class="bi bi-check-circle me-2"></i>Hasil Resmi
            </span>
            <h1 class="hero-title display-2 fw-bold mb-3">
              Real <span class="text-gradient">Count</span>
            </h1>
            <p class="hero-description lead mb-0">
              Hasil resmi dan terverifikasi PEMIRA 2025
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Filter Tabs -->
    <section class="py-4 bg-light border-bottom">
      <div class="container">
        <ul class="nav nav-pills justify-content-center flex-wrap gap-2" id="realCountTabs" role="tablist">
          <li class="nav-item" role="presentation">
            <button 
              class="nav-link active" 
              id="bem-tab" 
              data-bs-toggle="pill" 
              data-bs-target="#bem" 
              type="button" 
              role="tab" 
              aria-controls="bem" 
              aria-selected="true"
              @click="changeTab('bem')"
            >
              <i class="bi bi-people-fill me-2"></i>BEM Fakultas
            </button>
          </li>
          <li class="nav-item" role="presentation">
            <button 
              class="nav-link" 
              id="blm-if-tab" 
              data-bs-toggle="pill" 
              data-bs-target="#blm-if" 
              type="button" 
              role="tab" 
              aria-controls="blm-if" 
              aria-selected="false"
              @click="changeTab('blm-if')"
            >
              <i class="bi bi-building me-2"></i>BLM Prodi Informatika
            </button>
          </li>
          <li class="nav-item" role="presentation">
            <button 
              class="nav-link" 
              id="blm-si-tab" 
              data-bs-toggle="pill" 
              data-bs-target="#blm-si" 
              type="button" 
              role="tab" 
              aria-controls="blm-si" 
              aria-selected="false"
              @click="changeTab('blm-si')"
            >
              <i class="bi bi-building me-2"></i>BLM Prodi Sistem Informasi
            </button>
          </li>
        </ul>
      </div>
    </section>

    <!-- Content -->
    <section class="py-5">
      <div class="container">
        <!-- Loading State -->
        <div v-if="loading" class="text-center py-5">
          <div class="spinner-border text-success" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
          <p class="mt-3 text-muted">Memuat data real count...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="alert alert-danger">
          <i class="bi bi-exclamation-triangle-fill me-2"></i>
          {{ error }}
        </div>

        <!-- Data Loaded -->
        <div v-else class="tab-content" id="realCountTabContent">
          <!-- BEM Fakultas Tab -->
          <div class="tab-pane fade show active" id="bem" role="tabpanel" aria-labelledby="bem-tab">
            <!-- Status Info -->
            <div class="alert alert-success border-0 shadow-sm mb-4">
              <div class="row align-items-center">
                <div class="col-md-8">
                  <h5 class="alert-heading mb-2">
                    <i class="bi bi-check-circle-fill me-2"></i>Informasi Real Count
                  </h5>
                  <p class="mb-0">
                    Real count adalah hasil resmi penghitungan suara yang telah dikonfirmasi 
                    dan diverifikasi oleh panitia.
                  </p>
                </div>
                <div class="col-md-4 text-md-end mt-3 mt-md-0">
                  <div class="badge bg-success text-white fs-6 px-3 py-2">
                    <i class="bi bi-shield-check me-2"></i>Data Resmi
                  </div>
                </div>
              </div>
            </div>

            <!-- Statistics Cards -->
            <div class="row g-3 mb-5">
              <div class="col-xl-3 col-lg-6 col-md-6">
                <div class="card border-0 shadow-sm h-100 stats-card bg-gradient-warning">
                  <div class="card-body text-white text-center">
                    <i class="bi bi-hourglass-split fs-1 mb-2"></i>
                    <h3 class="fw-bold mb-1">{{ currentTabStats.pending }}</h3>
                    <p class="mb-0 small">Belum Terverifikasi</p>
                  </div>
                </div>
              </div>
              
              <div class="col-xl-3 col-lg-6 col-md-6">
                <div class="card border-0 shadow-sm h-100 stats-card bg-gradient-success">
                  <div class="card-body text-white text-center">
                    <i class="bi bi-check-circle-fill fs-1 mb-2"></i>
                    <h3 class="fw-bold mb-1">{{ currentTabStats.confirmed }}</h3>
                    <p class="mb-0 small">Suara Sah</p>
                  </div>
                </div>
              </div>
              
              <div class="col-xl-3 col-lg-6 col-md-6">
                <div class="card border-0 shadow-sm h-100 stats-card bg-gradient-danger">
                  <div class="card-body text-white text-center">
                    <i class="bi bi-x-circle-fill fs-1 mb-2"></i>
                    <h3 class="fw-bold mb-1">{{ currentTabStats.revoked }}</h3>
                    <p class="mb-0 small">Suara Tidak Sah</p>
                  </div>
                </div>
              </div>
              
              <div class="col-xl-3 col-lg-6 col-md-6">
                <div class="card border-0 shadow-sm h-100 stats-card bg-gradient-primary">
                  <div class="card-body text-white text-center">
                    <i class="bi bi-list-check fs-1 mb-2"></i>
                    <h3 class="fw-bold mb-1">{{ currentTabStats.total }}</h3>
                    <p class="mb-0 small">Total Suara</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Chart Section BEM -->
            <div class="row mb-5">
              <div class="col-12">
                <div class="card border-0 shadow-sm">
                  <div class="card-header bg-white border-bottom py-3">
                    <h5 class="mb-0 fw-bold">
                      <i class="bi bi-bar-chart-fill me-2 text-success"></i>Grafik Perolehan Suara BEM
                    </h5>
                  </div>
                  <div class="card-body p-3 p-md-4">
                    <div class="chart-wrapper">
                      <div class="chart-container">
                        <Bar :data="bemChartData" :options="chartOptions" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Real Count Results BEM -->
            <div class="row">
              <div class="col-12">
                <h3 class="fw-bold mb-4">
                  <i class="bi bi-clipboard-check me-2"></i>Hasil Resmi BEM
                </h3>
              </div>

              <!-- Kandidat BEM Cards -->
              <div 
                v-for="candidate in candidatesWithStats" 
                :key="candidate.id" 
                class="col-12 mb-4"
              >
                <div 
                  class="card border-0 shadow-sm h-100 candidate-card"
                  :class="{ 'border-success border-3': candidate.is_leading }"
                >
                  <div class="card-body p-4">
                    <div class="row align-items-center">
                    <!-- Photo Column -->
                    <div class="col-lg-3 col-md-4 text-center mb-3 mb-md-0">
                      <div class="position-relative d-inline-block">
                        <img 
                          :src="candidate.photo_url || 'https://via.placeholder.com/200x250'" 
                          :alt="candidate.name" 
                          class="img-fluid rounded shadow" 
                          style="max-width: 200px;"
                        >
                        <div 
                          class="badge bg-primary position-absolute top-0 start-0 m-2"
                        >
                          BEM {{ String(candidate.nomor_urut).padStart(2, '0') }}
                        </div>
                        <span v-if="candidate.is_leading" class="badge bg-success position-absolute bottom-0 start-50 translate-middle-x mb-2">
                          <i class="bi bi-trophy-fill me-1"></i>Unggul
                        </span>
                      </div>
                    </div>                      <!-- Info Column -->
                      <div class="col-lg-9 col-md-8">
                        <div class="d-flex flex-column h-100">
                          <!-- Name & Prodi -->
                          <div class="mb-3">
                            <h4 class="fw-bold mb-2">{{ candidate.name }}</h4>
                            <p class="text-muted mb-0">
                              <!-- <i class="bi bi-mortarboard-fill me-2"></i>{{ candidate.prodi }} -->
                            </p>
                          </div>
                          
                          <!-- Vote Stats -->
                          <div class="mt-auto">
                            <div class="row g-3 mb-3">
                              <div class="col-6">
                                <div class="p-3 bg-light rounded text-center">
                                  <h3 class="fw-bold mb-1 text-success">{{ candidate.total_votes.toLocaleString() }}</h3>
                                  <small class="text-muted">Total Suara</small>
                                </div>
                              </div>
                              <div class="col-6">
                                <div class="p-3 bg-light rounded text-center">
                                  <h3 class="fw-bold mb-1 text-success">{{ candidate.percentage }}%</h3>
                                  <small class="text-muted">Persentase</small>
                                </div>
                              </div>
                            </div>
                            
                            <!-- Progress Bar -->
                            <div class="progress" style="height: 30px;">
                              <div 
                                class="progress-bar bg-success fw-bold" 
                                role="progressbar" 
                                :style="{ width: candidate.percentage + '%' }"
                                :aria-valuenow="candidate.percentage"
                                aria-valuemin="0" 
                                aria-valuemax="100"
                              >
                                {{ candidate.percentage }}%
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Disclaimer -->
            <div class="row mt-4">
              <div class="col-12">
                <div class="alert alert-success border-0 shadow-sm">
                  <h6 class="alert-heading fw-bold">
                    <i class="bi bi-info-circle-fill me-2"></i>Catatan
                  </h6>
                  <ul class="mb-0 small">
                    <li>Data real count merupakan hasil resmi yang telah diverifikasi</li>
                    <li>Hanya suara dengan status "confirmed" yang dihitung</li>
                    <li>Update terakhir: {{ lastUpdated }}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <!-- BLM Prodi Informatika Tab -->
          <div class="tab-pane fade" id="blm-if" role="tabpanel" aria-labelledby="blm-if-tab">
            <!-- Status Info -->
            <div class="alert alert-success border-0 shadow-sm mb-4">
              <div class="row align-items-center">
                <div class="col-md-8">
                  <h5 class="alert-heading mb-2">
                    <i class="bi bi-check-circle-fill me-2"></i>Informasi Real Count
                  </h5>
                  <p class="mb-0">
                    Real count adalah hasil resmi penghitungan suara yang telah dikonfirmasi 
                    dan diverifikasi oleh panitia.
                  </p>
                </div>
                <div class="col-md-4 text-md-end mt-3 mt-md-0">
                  <div class="badge bg-success text-white fs-6 px-3 py-2">
                    <i class="bi bi-shield-check me-2"></i>Data Resmi
                  </div>
                </div>
              </div>
            </div>

            <!-- Statistics Cards -->
            <div class="row g-3 mb-5">
              <div class="col-xl-3 col-lg-6 col-md-6">
                <div class="card border-0 shadow-sm h-100 stats-card bg-gradient-warning">
                  <div class="card-body text-white text-center">
                    <i class="bi bi-hourglass-split fs-1 mb-2"></i>
                    <h3 class="fw-bold mb-1">{{ currentTabStats.pending }}</h3>
                    <p class="mb-0 small">Belum Terverifikasi</p>
                  </div>
                </div>
              </div>
              
              <div class="col-xl-3 col-lg-6 col-md-6">
                <div class="card border-0 shadow-sm h-100 stats-card bg-gradient-success">
                  <div class="card-body text-white text-center">
                    <i class="bi bi-check-circle-fill fs-1 mb-2"></i>
                    <h3 class="fw-bold mb-1">{{ currentTabStats.confirmed }}</h3>
                    <p class="mb-0 small">Suara Sah</p>
                  </div>
                </div>
              </div>
              
              <div class="col-xl-3 col-lg-6 col-md-6">
                <div class="card border-0 shadow-sm h-100 stats-card bg-gradient-danger">
                  <div class="card-body text-white text-center">
                    <i class="bi bi-x-circle-fill fs-1 mb-2"></i>
                    <h3 class="fw-bold mb-1">{{ currentTabStats.revoked }}</h3>
                    <p class="mb-0 small">Suara Tidak Sah</p>
                  </div>
                </div>
              </div>
              
              <div class="col-xl-3 col-lg-6 col-md-6">
                <div class="card border-0 shadow-sm h-100 stats-card bg-gradient-primary">
                  <div class="card-body text-white text-center">
                    <i class="bi bi-list-check fs-1 mb-2"></i>
                    <h3 class="fw-bold mb-1">{{ currentTabStats.total }}</h3>
                    <p class="mb-0 small">Total Suara</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Chart Section BLM Informatika -->
            <div class="row mb-5">
              <div class="col-12">
                <div class="card border-0 shadow-sm">
                  <div class="card-header bg-white border-bottom py-3">
                    <h5 class="mb-0 fw-bold">
                      <i class="bi bi-bar-chart-fill me-2 text-info"></i>Grafik Perolehan Suara BLM Informatika
                    </h5>
                  </div>
                  <div class="card-body p-3 p-md-4">
                    <div class="chart-wrapper">
                      <div class="chart-container">
                        <Bar :data="blmIfChartData" :options="chartOptions" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Real Count Results BLM Informatika -->
            <div class="row">
              <div class="col-12">
                <h3 class="fw-bold mb-4">
                  <i class="bi bi-clipboard-check me-2"></i>Hasil Resmi BLM Informatika
                </h3>
              </div>

              <!-- Kandidat BLM Informatika Cards -->
              <div 
                v-for="candidate in blmInformatikaCandidates" 
                :key="candidate.id" 
                class="col-12 mb-4"
              >
                <div 
                  class="card border-0 shadow-sm h-100 candidate-card"
                  :class="{ 'border-success border-3': candidate.is_leading }"
                >
                  <div class="card-body p-4">
                    <div class="row align-items-center">
                    <!-- Photo Column -->
                    <div class="col-lg-3 col-md-4 text-center mb-3 mb-md-0">
                      <div class="position-relative d-inline-block">
                        <img 
                          :src="candidate.photo_url || 'https://via.placeholder.com/200x250'" 
                          :alt="candidate.name" 
                          class="img-fluid rounded shadow" 
                          style="max-width: 200px;"
                        >
                        <div 
                          class="badge bg-info position-absolute top-0 start-0 m-2"
                        >
                          BLM IF {{ String(candidate.nomor_urut).padStart(2, '0') }}
                        </div>
                        <span v-if="candidate.is_leading" class="badge bg-success position-absolute bottom-0 start-50 translate-middle-x mb-2">
                          <i class="bi bi-trophy-fill me-1"></i>Unggul
                        </span>
                      </div>
                    </div>                      <!-- Info Column -->
                      <div class="col-lg-9 col-md-8">
                        <div class="d-flex flex-column h-100">
                          <!-- Name & Prodi -->
                          <div class="mb-3">
                            <h4 class="fw-bold mb-2">{{ candidate.name }}</h4>
                            <p class="text-muted mb-0">
                              <!-- <i class="bi bi-mortarboard-fill me-2"></i>{{ candidate.prodi }} -->
                            </p>
                          </div>
                          
                          <!-- Vote Stats -->
                          <div class="mt-auto">
                            <div class="row g-3 mb-3">
                              <div class="col-6">
                                <div class="p-3 bg-light rounded text-center">
                                  <h3 class="fw-bold mb-1 text-success">{{ candidate.total_votes.toLocaleString() }}</h3>
                                  <small class="text-muted">Total Suara</small>
                                </div>
                              </div>
                              <div class="col-6">
                                <div class="p-3 bg-light rounded text-center">
                                  <h3 class="fw-bold mb-1 text-success">{{ candidate.percentage }}%</h3>
                                  <small class="text-muted">Persentase</small>
                                </div>
                              </div>
                            </div>
                            
                            <!-- Progress Bar -->
                            <div class="progress" style="height: 30px;">
                              <div 
                                class="progress-bar bg-success fw-bold" 
                                role="progressbar" 
                                :style="{ width: candidate.percentage + '%' }"
                                :aria-valuenow="candidate.percentage"
                                aria-valuemin="0" 
                                aria-valuemax="100"
                              >
                                {{ candidate.percentage }}%
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Disclaimer -->
            <div class="row mt-4">
              <div class="col-12">
                <div class="alert alert-success border-0 shadow-sm">
                  <h6 class="alert-heading fw-bold">
                    <i class="bi bi-info-circle-fill me-2"></i>Catatan
                  </h6>
                  <ul class="mb-0 small">
                    <li>Data real count merupakan hasil resmi yang telah diverifikasi</li>
                    <li>Hanya suara dengan status "confirmed" yang dihitung</li>
                    <li>Update terakhir: {{ lastUpdated }}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <!-- BLM Prodi Sistem Informasi Tab -->
          <div class="tab-pane fade" id="blm-si" role="tabpanel" aria-labelledby="blm-si-tab">
            <!-- Status Info -->
            <div class="alert alert-success border-0 shadow-sm mb-4">
              <div class="row align-items-center">
                <div class="col-md-8">
                  <h5 class="alert-heading mb-2">
                    <i class="bi bi-check-circle-fill me-2"></i>Informasi Real Count
                  </h5>
                  <p class="mb-0">
                    Real count adalah hasil resmi penghitungan suara yang telah dikonfirmasi 
                    dan diverifikasi oleh panitia.
                  </p>
                </div>
                <div class="col-md-4 text-md-end mt-3 mt-md-0">
                  <div class="badge bg-success text-white fs-6 px-3 py-2">
                    <i class="bi bi-shield-check me-2"></i>Data Resmi
                  </div>
                </div>
              </div>
            </div>

            <!-- Statistics Cards -->
            <div class="row g-3 mb-5">
              <div class="col-xl-3 col-lg-6 col-md-6">
                <div class="card border-0 shadow-sm h-100 stats-card bg-gradient-warning">
                  <div class="card-body text-white text-center">
                    <i class="bi bi-hourglass-split fs-1 mb-2"></i>
                    <h3 class="fw-bold mb-1">{{ currentTabStats.pending }}</h3>
                    <p class="mb-0 small">Belum Terverifikasi</p>
                  </div>
                </div>
              </div>
              
              <div class="col-xl-3 col-lg-6 col-md-6">
                <div class="card border-0 shadow-sm h-100 stats-card bg-gradient-success">
                  <div class="card-body text-white text-center">
                    <i class="bi bi-check-circle-fill fs-1 mb-2"></i>
                    <h3 class="fw-bold mb-1">{{ currentTabStats.confirmed }}</h3>
                    <p class="mb-0 small">Suara Sah</p>
                  </div>
                </div>
              </div>
              
              <div class="col-xl-3 col-lg-6 col-md-6">
                <div class="card border-0 shadow-sm h-100 stats-card bg-gradient-danger">
                  <div class="card-body text-white text-center">
                    <i class="bi bi-x-circle-fill fs-1 mb-2"></i>
                    <h3 class="fw-bold mb-1">{{ currentTabStats.revoked }}</h3>
                    <p class="mb-0 small">Suara Tidak Sah</p>
                  </div>
                </div>
              </div>
              
              <div class="col-xl-3 col-lg-6 col-md-6">
                <div class="card border-0 shadow-sm h-100 stats-card bg-gradient-primary">
                  <div class="card-body text-white text-center">
                    <i class="bi bi-list-check fs-1 mb-2"></i>
                    <h3 class="fw-bold mb-1">{{ currentTabStats.total }}</h3>
                    <p class="mb-0 small">Total Suara</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Chart Section BLM Sistem Informasi -->
            <div class="row mb-5">
              <div class="col-12">
                <div class="card border-0 shadow-sm">
                  <div class="card-header bg-white border-bottom py-3">
                    <h5 class="mb-0 fw-bold">
                      <i class="bi bi-bar-chart-fill me-2 text-danger"></i>Grafik Perolehan Suara BLM Sistem Informasi
                    </h5>
                  </div>
                  <div class="card-body p-3 p-md-4">
                    <div class="chart-wrapper">
                      <div class="chart-container">
                        <Bar :data="blmSiChartData" :options="chartOptions" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Real Count Results BLM Sistem Informasi -->
            <div class="row">
              <div class="col-12">
                <h3 class="fw-bold mb-4">
                  <i class="bi bi-clipboard-check me-2"></i>Hasil Resmi BLM Sistem Informasi
                </h3>
              </div>

              <!-- Kandidat BLM Sistem Informasi Cards -->
              <div 
                v-for="candidate in blmSistemInformasiCandidates" 
                :key="candidate.id" 
                class="col-12 mb-4"
              >
                <div 
                  class="card border-0 shadow-sm h-100 candidate-card"
                  :class="{ 'border-success border-3': candidate.is_leading }"
                >
                  <div class="card-body p-4">
                    <div class="row align-items-center">
                    <!-- Photo Column -->
                    <div class="col-lg-3 col-md-4 text-center mb-3 mb-md-0">
                      <div class="position-relative d-inline-block">
                        <img 
                          :src="candidate.photo_url || 'https://via.placeholder.com/200x250'" 
                          :alt="candidate.name" 
                          class="img-fluid rounded shadow" 
                          style="max-width: 200px;"
                        >
                        <div 
                          class="badge bg-danger position-absolute top-0 start-0 m-2"
                        >
                          BLM SI {{ String(candidate.nomor_urut).padStart(2, '0') }}
                        </div>
                        <span v-if="candidate.is_leading" class="badge bg-success position-absolute bottom-0 start-50 translate-middle-x mb-2">
                          <i class="bi bi-trophy-fill me-1"></i>Unggul
                        </span>
                      </div>
                    </div>                      <!-- Info Column -->
                      <div class="col-lg-9 col-md-8">
                        <div class="d-flex flex-column h-100">
                          <!-- Name & Prodi -->
                          <div class="mb-3">
                            <h4 class="fw-bold mb-2">{{ candidate.name }}</h4>
                            <p class="text-muted mb-0">
                              <!-- <i class="bi bi-mortarboard-fill me-2"></i>{{ candidate.prodi }} -->
                            </p>
                          </div>
                          
                          <!-- Vote Stats -->
                          <div class="mt-auto">
                            <div class="row g-3 mb-3">
                              <div class="col-6">
                                <div class="p-3 bg-light rounded text-center">
                                  <h3 class="fw-bold mb-1 text-success">{{ candidate.total_votes.toLocaleString() }}</h3>
                                  <small class="text-muted">Total Suara</small>
                                </div>
                              </div>
                              <div class="col-6">
                                <div class="p-3 bg-light rounded text-center">
                                  <h3 class="fw-bold mb-1 text-success">{{ candidate.percentage }}%</h3>
                                  <small class="text-muted">Persentase</small>
                                </div>
                              </div>
                            </div>
                            
                            <!-- Progress Bar -->
                            <div class="progress" style="height: 30px;">
                              <div 
                                class="progress-bar bg-success fw-bold" 
                                role="progressbar" 
                                :style="{ width: candidate.percentage + '%' }"
                                :aria-valuenow="candidate.percentage"
                                aria-valuemin="0" 
                                aria-valuemax="100"
                              >
                                {{ candidate.percentage }}%
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Disclaimer -->
            <div class="row mt-4">
              <div class="col-12">
                <div class="alert alert-success border-0 shadow-sm">
                  <h6 class="alert-heading fw-bold">
                    <i class="bi bi-info-circle-fill me-2"></i>Catatan
                  </h6>
                  <ul class="mb-0 small">
                    <li>Data real count merupakan hasil resmi yang telah diverifikasi</li>
                    <li>Hanya suara dengan status "confirmed" yang dihitung</li>
                    <li>Update terakhir: {{ lastUpdated }}</li>
                  </ul>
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
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { getRealCount, getVotesByStatus } from '@/api/voting'
import { Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const realCountData = ref(null)
const voteStatistics = ref({
  bem: { pending: 0, confirmed: 0, revoked: 0, total: 0 },
  blmIf: { pending: 0, confirmed: 0, revoked: 0, total: 0 },
  blmSi: { pending: 0, confirmed: 0, revoked: 0, total: 0 }
})
const loading = ref(true)
const error = ref(null)
const lastUpdated = ref('')
const currentTab = ref('bem')

// Auto refresh interval (30 seconds)
const refreshInterval = ref(null)

// Computed: Current tab statistics
const currentTabStats = computed(() => {
  if (currentTab.value === 'bem') return voteStatistics.value.bem
  if (currentTab.value === 'blm-if') return voteStatistics.value.blmIf
  if (currentTab.value === 'blm-si') return voteStatistics.value.blmSi
  return { pending: 0, confirmed: 0, revoked: 0, total: 0 }
})

// Computed: Gabungkan BEM dan BLM candidates menjadi satu array
const allCandidates = computed(() => {
  if (!realCountData.value) return []
  
  const candidates = []
  
  // BEM candidates
  if (realCountData.value.bem?.candidates) {
    realCountData.value.bem.candidates.forEach(c => {
      candidates.push({
        id: c.candidate_id,
        nomor_urut: c.nomor_urut,
        name: c.name,
        prodi: c.prodi1 + (c.prodi2 ? ` & ${c.prodi2}` : ''),
        photo_url: c.photo_url,
        total_votes: c.votes,
        type: 'bem'
      })
    })
  }
  
  return candidates
})

// Computed: BLM Informatika candidates
const blmInformatikaCandidates = computed(() => {
  if (!realCountData.value?.blm?.informatika?.candidates) return []
  
  const total = realCountData.value.blm.informatika.total_votes
  const candidates = realCountData.value.blm.informatika.candidates.map(c => ({
    id: c.candidate_id,
    nomor_urut: c.nomor_urut,
    name: c.name,
    prodi: c.prodi,
    photo_url: c.photo_url,
    total_votes: c.votes,
    percentage: total > 0 ? ((c.votes / total) * 100).toFixed(1) : '0.0'
  }))
  
  const maxVotes = Math.max(...candidates.map(c => c.total_votes))
  
  return candidates.map(c => ({
    ...c,
    is_leading: c.total_votes === maxVotes && maxVotes > 0
  }))
})

// Computed: BLM Sistem Informasi candidates
const blmSistemInformasiCandidates = computed(() => {
  if (!realCountData.value?.blm?.sistem_informasi?.candidates) return []
  
  const total = realCountData.value.blm.sistem_informasi.total_votes
  const candidates = realCountData.value.blm.sistem_informasi.candidates.map(c => ({
    id: c.candidate_id,
    nomor_urut: c.nomor_urut,
    name: c.name,
    prodi: c.prodi,
    photo_url: c.photo_url,
    total_votes: c.votes,
    percentage: total > 0 ? ((c.votes / total) * 100).toFixed(1) : '0.0'
  }))
  
  const maxVotes = Math.max(...candidates.map(c => c.total_votes))
  
  return candidates.map(c => ({
    ...c,
    is_leading: c.total_votes === maxVotes && maxVotes > 0
  }))
})

// Computed: Statistik gabungan
const statistics = computed(() => {
  if (!realCountData.value) return {
    total_dpt: 0,
    total_votes: 0,
    participation_rate: '0.0'
  }
  
  const totalVotes = realCountData.value.bem?.total_votes || 0
  const totalDPT = 2450 // Hardcoded for now, should come from backend
  const participationRate = totalDPT > 0 ? ((totalVotes / totalDPT) * 100).toFixed(1) : '0.0'
  
  return {
    total_dpt: totalDPT,
    total_votes: totalVotes,
    participation_rate: participationRate
  }
})

// Computed: Tambahkan percentage dan is_leading
const candidatesWithStats = computed(() => {
  const total = statistics.value.total_votes
  const candidates = allCandidates.value.map(c => ({
    ...c,
    percentage: total > 0 ? ((c.total_votes / total) * 100).toFixed(1) : '0.0'
  }))
  
  // Find max votes to determine leader
  const maxVotes = Math.max(...candidates.map(c => c.total_votes))
  
  return candidates.map(c => ({
    ...c,
    is_leading: c.total_votes === maxVotes && maxVotes > 0
  }))
})

// Chart configurations
const bemChartData = computed(() => ({
  labels: candidatesWithStats.value.map(c => `Nomor ${String(c.nomor_urut).padStart(2, '0')}`),
  datasets: [
    {
      label: 'Jumlah Suara',
      data: candidatesWithStats.value.map(c => c.total_votes),
      candidateNames: candidatesWithStats.value.map(c => c.name),
      backgroundColor: candidatesWithStats.value.map(c => 
        c.is_leading ? 'rgba(34, 197, 94, 0.8)' : 'rgba(102, 126, 234, 0.8)'
      ),
      borderColor: candidatesWithStats.value.map(c => 
        c.is_leading ? 'rgb(34, 197, 94)' : 'rgb(102, 126, 234)'
      ),
      borderWidth: 2,
      borderRadius: 8,
      borderSkipped: false
    }
  ]
}))

const blmIfChartData = computed(() => ({
  labels: blmInformatikaCandidates.value.map(c => `Nomor ${String(c.nomor_urut).padStart(2, '0')}`),
  datasets: [
    {
      label: 'Jumlah Suara',
      data: blmInformatikaCandidates.value.map(c => c.total_votes),
      candidateNames: blmInformatikaCandidates.value.map(c => c.name),
      backgroundColor: blmInformatikaCandidates.value.map(c => 
        c.is_leading ? 'rgba(34, 197, 94, 0.8)' : 'rgba(59, 130, 246, 0.8)'
      ),
      borderColor: blmInformatikaCandidates.value.map(c => 
        c.is_leading ? 'rgb(34, 197, 94)' : 'rgb(59, 130, 246)'
      ),
      borderWidth: 2,
      borderRadius: 8,
      borderSkipped: false
    }
  ]
}))

const blmSiChartData = computed(() => ({
  labels: blmSistemInformasiCandidates.value.map(c => `Nomor ${String(c.nomor_urut).padStart(2, '0')}`),
  datasets: [
    {
      label: 'Jumlah Suara',
      data: blmSistemInformasiCandidates.value.map(c => c.total_votes),
      candidateNames: blmSistemInformasiCandidates.value.map(c => c.name),
      backgroundColor: blmSistemInformasiCandidates.value.map(c => 
        c.is_leading ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)'
      ),
      borderColor: blmSistemInformasiCandidates.value.map(c => 
        c.is_leading ? 'rgb(34, 197, 94)' : 'rgb(239, 68, 68)'
      ),
      borderWidth: 2,
      borderRadius: 8,
      borderSkipped: false
    }
  ]
}))

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      padding: 12,
      titleFont: {
        size: 14,
        weight: 'bold'
      },
      bodyFont: {
        size: 13
      },
      bodySpacing: 6,
      callbacks: {
        title: function(context) {
          const dataIndex = context[0].dataIndex
          const candidateName = context[0].dataset.candidateNames[dataIndex]
          return candidateName
        },
        label: function(context) {
          return `${context.label}: ${context.parsed.y.toLocaleString()} suara`
        }
      }
    }
  },
  scales: {
    x: {
      grid: {
        display: false
      },
      ticks: {
        font: {
          size: 12,
          weight: 'bold'
        },
        color: '#374151'
      }
    },
    y: {
      beginAtZero: true,
      grid: {
        display: true,
        color: 'rgba(0, 0, 0, 0.05)'
      },
      ticks: {
        font: {
          size: 12
        },
        callback: function(value) {
          return value.toLocaleString()
        }
      }
    }
  }
}))

const loadRealCount = async () => {
  try {
    loading.value = true
    error.value = null
    
    // Load real count data
    const response = await getRealCount()
    
    if (response.success) {
      realCountData.value = response.data
      
      // Load vote statistics by status
      await loadVoteStatistics()
      
      lastUpdated.value = new Date().toLocaleString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta'
      }) + ' WIB'
    } else {
      error.value = response.message || 'Gagal memuat data real count'
    }
  } catch (err) {
    console.error('Error loading real count:', err)
    error.value = err.message || 'Terjadi kesalahan saat memuat data'
  } finally {
    loading.value = false
  }
}

const loadVoteStatistics = async () => {
  try {
    // Get all votes by different statuses
    const [pendingRes, confirmedRes, revokedRes] = await Promise.all([
      getVotesByStatus('pending'),
      getVotesByStatus('confirmed'),
      getVotesByStatus('revoked')
    ])
    
    // Calculate BEM statistics from total_votes field
    const bemPending = pendingRes.data?.bem?.total_votes || 0
    const bemConfirmed = confirmedRes.data?.bem?.total_votes || 0
    const bemRevoked = revokedRes.data?.bem?.total_votes || 0
    
    voteStatistics.value.bem = {
      pending: bemPending,
      confirmed: bemConfirmed,
      revoked: bemRevoked,
      total: bemPending + bemConfirmed + bemRevoked
    }
    
    // Calculate BLM Informatika statistics from total_votes field
    const blmIfPending = pendingRes.data?.blm?.informatika?.total_votes || 0
    const blmIfConfirmed = confirmedRes.data?.blm?.informatika?.total_votes || 0
    const blmIfRevoked = revokedRes.data?.blm?.informatika?.total_votes || 0
    
    voteStatistics.value.blmIf = {
      pending: blmIfPending,
      confirmed: blmIfConfirmed,
      revoked: blmIfRevoked,
      total: blmIfPending + blmIfConfirmed + blmIfRevoked
    }
    
    // Calculate BLM Sistem Informasi statistics from total_votes field
    const blmSiPending = pendingRes.data?.blm?.sistem_informasi?.total_votes || 0
    const blmSiConfirmed = confirmedRes.data?.blm?.sistem_informasi?.total_votes || 0
    const blmSiRevoked = revokedRes.data?.blm?.sistem_informasi?.total_votes || 0
    
    voteStatistics.value.blmSi = {
      pending: blmSiPending,
      confirmed: blmSiConfirmed,
      revoked: blmSiRevoked,
      total: blmSiPending + blmSiConfirmed + blmSiRevoked
    }
  } catch (err) {
    console.error('Error loading vote statistics:', err)
  }
}

const changeTab = (tab) => {
  currentTab.value = tab
}

// Setup auto refresh
const setupAutoRefresh = () => {
  refreshInterval.value = setInterval(() => {
    loadRealCount()
  }, 30000) // Refresh every 30 seconds
}

onMounted(() => {
  loadRealCount()
  setupAutoRefresh()
})

onUnmounted(() => {
  if (refreshInterval.value) {
    clearInterval(refreshInterval.value)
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
  color: #003d82;
}

.nav-pills .nav-link.active {
  background: linear-gradient(135deg, #003d82 0%, #d4af37 100%);
  color: white;
  box-shadow: 0 4px 6px rgba(0, 61, 130, 0.3);
}

.candidate-card {
  transition: all 0.3s ease;
}

.candidate-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 0.75rem 1.5rem rgba(0, 0, 0, 0.15) !important;
}

.stat-card {
  transition: all 0.3s ease;
}

.stat-card:hover {
  background-color: #e9ecef !important;
}

.stats-card {
  transition: transform 0.2s ease;
}

.stats-card:hover {
  transform: translateY(-4px);
}

.bg-gradient-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.bg-gradient-success {
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
}

.bg-gradient-warning {
  background: linear-gradient(135deg, #f6ad55 0%, #ed8936 100%);
}

.bg-gradient-danger {
  background: linear-gradient(135deg, #fc8181 0%, #f56565 100%);
}

.progress {
  border-radius: 10px;
  overflow: hidden;
}

.progress-bar {
  transition: width 0.6s ease;
}

/* Mobile Responsive */
@media (max-width: 576px) {
  .stat-card h3,
  .stat-card h4 {
    font-size: 1.25rem;
  }
  
  .progress {
    height: 20px !important;
  }
  
  .page-header h1 {
    font-size: 2rem;
  }
  
  .page-header p {
    font-size: 1rem;
  }
  
  .card-header h5 {
    font-size: 1rem;
  }
}

@media (max-width: 768px) {
  .nav-pills .nav-link {
    padding: 0.5rem 1rem;
    font-size: 0.9rem;
  }
  
  .stat-card {
    padding: 0.75rem !important;
  }
  
  .card-body {
    padding: 1rem !important;
  }
  
  .card-header h5 {
    font-size: 1.1rem;
  }
}

/* Smooth animations */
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

.candidate-card {
  animation: fadeIn 0.5s ease-in-out;
}

/* Chart styling */
.chart-wrapper {
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 #f1f5f9;
}

.chart-wrapper::-webkit-scrollbar {
  height: 8px;
}

.chart-wrapper::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.chart-wrapper::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}

.chart-wrapper::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

.chart-container {
  position: relative;
  min-width: 100%;
  height: 400px;
}

.card-header h5 {
  font-size: 1.1rem;
}

/* Mobile Responsive for Charts */
@media (max-width: 576px) {
  .chart-container {
    min-width: 400px;
    height: 300px !important;
  }
  
  .chart-wrapper {
    padding-bottom: 0.5rem;
  }
  
  .card-header h5 {
    font-size: 0.95rem;
  }
  
  .card-body {
    padding: 1rem !important;
  }
}

@media (min-width: 577px) and (max-width: 768px) {
  .chart-container {
    min-width: 100%;
    height: 350px !important;
  }
}

@media (min-width: 769px) and (max-width: 992px) {
  .chart-container {
    height: 380px !important;
  }
}

@media (min-width: 993px) {
  .chart-container {
    height: 450px !important;
  }
}
</style>