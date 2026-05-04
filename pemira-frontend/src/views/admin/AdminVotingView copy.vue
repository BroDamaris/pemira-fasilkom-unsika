<template>
  <div class="admin-page">
    <div class="page-header mb-4">
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <h2 class="mb-2">
            <i class="bi bi-box-seam me-2"></i>
            Kelola Voting
          </h2>
          <p class="text-muted mb-0">Pantau dan kelola proses voting</p>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-3 text-muted">Memuat data voting...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="alert alert-danger d-flex align-items-center" role="alert">
      <i class="bi bi-exclamation-triangle-fill me-2"></i>
      <div>{{ error }}</div>
    </div>

    <!-- Main Content -->
    <div v-else>
      <!-- Statistics Cards -->
      <div class="row g-4 mb-4">
        <div class="col-md-3">
          <div class="stat-card">
            <div class="stat-icon bg-primary">
              <i class="bi bi-people-fill"></i>
            </div>
            <div class="stat-content">
              <h3>{{ statistics.totalVotes }}</h3>
              <p>Total Suara</p>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="stat-card">
            <div class="stat-icon bg-success">
              <i class="bi bi-check-circle-fill"></i>
            </div>
            <div class="stat-content">
              <h3>{{ statistics.confirmedVotes }}</h3>
              <p>Suara Sah</p>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="stat-card">
            <div class="stat-icon bg-warning">
              <i class="bi bi-clock-fill"></i>
            </div>
            <div class="stat-content">
              <h3>{{ statistics.pendingVotes }}</h3>
              <p>Pending</p>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="stat-card">
            <div class="stat-icon bg-danger">
              <i class="bi bi-x-circle-fill"></i>
            </div>
            <div class="stat-content">
              <h3>{{ statistics.revokedVotes }}</h3>
              <p>Dibatalkan</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabs for Quick Count and Real Count -->
      <div class="card border-0 shadow-sm mb-4">
        <div class="card-header bg-white">
          <ul class="nav nav-tabs card-header-tabs" role="tablist">
            <li class="nav-item" role="presentation">
              <button 
                class="nav-link" 
                :class="{ active: activeTab === 'quickCount' }"
                @click="activeTab = 'quickCount'"
              >
                <i class="bi bi-speedometer2 me-2"></i>Quick Count
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button 
                class="nav-link" 
                :class="{ active: activeTab === 'realCount' }"
                @click="activeTab = 'realCount'"
              >
                <i class="bi bi-graph-up me-2"></i>Real Count
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button 
                class="nav-link" 
                :class="{ active: activeTab === 'details' }"
                @click="activeTab = 'details'"
              >
                <i class="bi bi-list-ul me-2"></i>Detail Voting
              </button>
            </li>
          </ul>
        </div>

        <div class="card-body">
          <!-- Quick Count Tab -->
          <div v-if="activeTab === 'quickCount'" class="tab-content">
            <h5 class="mb-3">Quick Count - BEM</h5>
            <div class="table-responsive mb-4">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>No. Urut</th>
                    <th>Kandidat</th>
                    <th>Prodi</th>
                    <th>Suara</th>
                    <th>Persentase</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="candidate in quickCount.bem?.candidates" :key="candidate.candidate_id">
                    <td><span class="badge bg-primary">{{ candidate.nomor_urut }}</span></td>
                    <td><strong>{{ candidate.name }}</strong></td>
                    <td>{{ candidate.prodi1 }}<span v-if="candidate.prodi2"> & {{ candidate.prodi2 }}</span></td>
                    <td><span class="badge bg-info">{{ candidate.votes }}</span></td>
                    <td>
                      <div class="progress" style="height: 25px;">
                        <div 
                          class="progress-bar" 
                          :style="{ width: calculatePercentage(candidate.votes, quickCount.bem?.total_votes) + '%' }"
                        >
                          {{ calculatePercentage(candidate.votes, quickCount.bem?.total_votes) }}%
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h5 class="mb-3">Quick Count - BLM Informatika</h5>
            <div class="table-responsive mb-4">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>No. Urut</th>
                    <th>Kandidat</th>
                    <th>Prodi</th>
                    <th>Suara</th>
                    <th>Persentase</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="candidate in quickCount.blm?.informatika?.candidates" :key="candidate.candidate_id">
                    <td><span class="badge bg-primary">{{ candidate.nomor_urut }}</span></td>
                    <td><strong>{{ candidate.name }}</strong></td>
                    <td>{{ candidate.prodi }}</td>
                    <td><span class="badge bg-info">{{ candidate.votes }}</span></td>
                    <td>
                      <div class="progress" style="height: 25px;">
                        <div 
                          class="progress-bar bg-success" 
                          :style="{ width: calculatePercentage(candidate.votes, quickCount.blm?.informatika?.total_votes) + '%' }"
                        >
                          {{ calculatePercentage(candidate.votes, quickCount.blm?.informatika?.total_votes) }}%
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h5 class="mb-3">Quick Count - BLM Sistem Informasi</h5>
            <div class="table-responsive">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>No. Urut</th>
                    <th>Kandidat</th>
                    <th>Prodi</th>
                    <th>Suara</th>
                    <th>Persentase</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="candidate in quickCount.blm?.sistem_informasi?.candidates" :key="candidate.candidate_id">
                    <td><span class="badge bg-primary">{{ candidate.nomor_urut }}</span></td>
                    <td><strong>{{ candidate.name }}</strong></td>
                    <td>{{ candidate.prodi }}</td>
                    <td><span class="badge bg-info">{{ candidate.votes }}</span></td>
                    <td>
                      <div class="progress" style="height: 25px;">
                        <div 
                          class="progress-bar bg-warning" 
                          :style="{ width: calculatePercentage(candidate.votes, quickCount.blm?.sistem_informasi?.total_votes) + '%' }"
                        >
                          {{ calculatePercentage(candidate.votes, quickCount.blm?.sistem_informasi?.total_votes) }}%
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Real Count Tab -->
          <div v-if="activeTab === 'realCount'" class="tab-content">
            <h5 class="mb-3">Real Count - BEM (Suara Sah)</h5>
            <div class="table-responsive mb-4">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>No. Urut</th>
                    <th>Kandidat</th>
                    <th>Prodi</th>
                    <th>Suara</th>
                    <th>Persentase</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="candidate in realCount.bem?.candidates" :key="candidate.candidate_id">
                    <td><span class="badge bg-primary">{{ candidate.nomor_urut }}</span></td>
                    <td><strong>{{ candidate.name }}</strong></td>
                    <td>{{ candidate.prodi1 }}<span v-if="candidate.prodi2"> & {{ candidate.prodi2 }}</span></td>
                    <td><span class="badge bg-success">{{ candidate.votes }}</span></td>
                    <td>
                      <div class="progress" style="height: 25px;">
                        <div 
                          class="progress-bar bg-success" 
                          :style="{ width: calculatePercentage(candidate.votes, realCount.bem?.total_votes) + '%' }"
                        >
                          {{ calculatePercentage(candidate.votes, realCount.bem?.total_votes) }}%
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h5 class="mb-3">Real Count - BLM Informatika (Suara Sah)</h5>
            <div class="table-responsive mb-4">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>No. Urut</th>
                    <th>Kandidat</th>
                    <th>Prodi</th>
                    <th>Suara</th>
                    <th>Persentase</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="candidate in realCount.blm?.informatika?.candidates" :key="candidate.candidate_id">
                    <td><span class="badge bg-primary">{{ candidate.nomor_urut }}</span></td>
                    <td><strong>{{ candidate.name }}</strong></td>
                    <td>{{ candidate.prodi }}</td>
                    <td><span class="badge bg-success">{{ candidate.votes }}</span></td>
                    <td>
                      <div class="progress" style="height: 25px;">
                        <div 
                          class="progress-bar bg-success" 
                          :style="{ width: calculatePercentage(candidate.votes, realCount.blm?.informatika?.total_votes) + '%' }"
                        >
                          {{ calculatePercentage(candidate.votes, realCount.blm?.informatika?.total_votes) }}%
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h5 class="mb-3">Real Count - BLM Sistem Informasi (Suara Sah)</h5>
            <div class="table-responsive">
              <table class="table table-hover">
                <thead>
                  <tr>
                    <th>No. Urut</th>
                    <th>Kandidat</th>
                    <th>Prodi</th>
                    <th>Suara</th>
                    <th>Persentase</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="candidate in realCount.blm?.sistem_informasi?.candidates" :key="candidate.candidate_id">
                    <td><span class="badge bg-primary">{{ candidate.nomor_urut }}</span></td>
                    <td><strong>{{ candidate.name }}</strong></td>
                    <td>{{ candidate.prodi }}</td>
                    <td><span class="badge bg-success">{{ candidate.votes }}</span></td>
                    <td>
                      <div class="progress" style="height: 25px;">
                        <div 
                          class="progress-bar bg-warning" 
                          :style="{ width: calculatePercentage(candidate.votes, realCount.blm?.sistem_informasi?.total_votes) + '%' }"
                        >
                          {{ calculatePercentage(candidate.votes, realCount.blm?.sistem_informasi?.total_votes) }}%
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Details Tab -->
          <div v-if="activeTab === 'details'" class="tab-content">
            <!-- Debug Info -->
            <div v-if="votingDetails.bem.length === 0 && votingDetails.blm_informatika.length === 0 && votingDetails.blm_si.length === 0" class="alert alert-warning mb-4">
              <i class="bi bi-exclamation-triangle me-2"></i>
              <strong>Tidak ada data voting ditemukan.</strong><br>
              <small>Pastikan jadwal voting sudah selesai dan ada mahasiswa yang sudah melakukan voting.</small>
            </div>

            <!-- Filters -->
            <div class="row mb-4">
              <div class="col-md-6">
                <label class="form-label">Filter Status</label>
                <select v-model="filters.status" @change="resetAndLoadVotingDetails" class="form-select">
                  <option value="">Semua Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="revoked">Revoked</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Search E-Receipt</label>
                <input 
                  v-model="searchQuery" 
                  @input="handleSearch"
                  type="text" 
                  class="form-control" 
                  placeholder="Cari e-receipt..."
                >
              </div>
            </div>

            <!-- BEM Votes -->
            <h5 class="mb-3">Detail Voting BEM</h5>
            <div v-if="filteredBemVotes.length === 0" class="alert alert-info">
              <i class="bi bi-info-circle me-2"></i>
              Tidak ada data voting BEM yang sesuai dengan filter.
            </div>
            <div v-else class="datatable-wrapper mb-4">
              <div class="datatable-controls mb-3 d-flex justify-content-between align-items-center">
                <div>
                  <label class="me-2">Show</label>
                  <select v-model="itemsPerPageBem" @change="currentPageBem = 1" class="form-select form-select-sm d-inline-block" style="width: auto;">
                    <option :value="10">10</option>
                    <option :value="25">25</option>
                    <option :value="50">50</option>
                    <option :value="100">100</option>
                  </select>
                  <label class="ms-2">entries</label>
                </div>
                <div class="text-muted">
                  Showing {{ ((currentPageBem - 1) * itemsPerPageBem) + 1 }} to {{ Math.min(currentPageBem * itemsPerPageBem, filteredBemVotes.length) }} of {{ filteredBemVotes.length }} entries
                </div>
              </div>
              
              <div class="table-responsive">
                <table class="table table-hover table-bordered">
                  <thead>
                    <tr>
                      <th style="width: 35%;">E-Receipt</th>
                      <th style="width: 20%;">Waktu</th>
                      <th style="width: 20%;">Status</th>
                      <th style="width: 25%;">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="vote in paginatedBemVotes" :key="vote.vote_id">
                      <td><code class="small">{{ vote.e_receipt || '-' }}</code></td>
                      <td class="small">{{ formatTime(vote.voted_at) }}</td>
                      <td>
                        <span 
                          class="badge" 
                          :class="{
                            'bg-warning text-dark': vote.status === 'pending',
                            'bg-success': vote.status === 'confirmed',
                            'bg-danger': vote.status === 'revoked'
                          }"
                        >
                          {{ vote.status }}
                        </span>
                      </td>
                      <td>
                        <button 
                          v-if="vote.status === 'pending'"
                          @click.prevent="openConfirmModal(vote, 'bem')"
                          class="btn btn-sm btn-outline-primary"
                          type="button"
                          title="Konfirmasi"
                        >
                          <i class="bi bi-check-circle"></i> Konfirmasi
                        </button>
                        <span v-else class="text-muted small">-</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Pagination BEM -->
              <nav v-if="totalPagesBem > 1">
                <ul class="pagination justify-content-center">
                  <li class="page-item" :class="{ disabled: currentPageBem === 1 }">
                    <button class="page-link" @click="currentPageBem--">
                      <i class="bi bi-chevron-left"></i>
                    </button>
                  </li>
                  <li 
                    v-for="page in getVisiblePages(currentPageBem, totalPagesBem)" 
                    :key="page"
                    class="page-item" 
                    :class="{ active: page === currentPageBem }"
                  >
                    <button class="page-link" @click="currentPageBem = page">{{ page }}</button>
                  </li>
                  <li class="page-item" :class="{ disabled: currentPageBem === totalPagesBem }">
                    <button class="page-link" @click="currentPageBem++">
                      <i class="bi bi-chevron-right"></i>
                    </button>
                  </li>
                </ul>
              </nav>
            </div>

            <!-- BLM Informatika Votes -->
            <h5 class="mb-3">Detail Voting BLM Informatika</h5>
            <div v-if="filteredBlmInformatikaVotes.length === 0" class="alert alert-info">
              <i class="bi bi-info-circle me-2"></i>
              Tidak ada data voting BLM Informatika yang sesuai dengan filter.
            </div>
            <div v-else class="datatable-wrapper mb-4">
              <div class="datatable-controls mb-3 d-flex justify-content-between align-items-center">
                <div>
                  <label class="me-2">Show</label>
                  <select v-model="itemsPerPageBlmInf" @change="currentPageBlmInf = 1" class="form-select form-select-sm d-inline-block" style="width: auto;">
                    <option :value="10">10</option>
                    <option :value="25">25</option>
                    <option :value="50">50</option>
                    <option :value="100">100</option>
                  </select>
                  <label class="ms-2">entries</label>
                </div>
                <div class="text-muted">
                  Showing {{ ((currentPageBlmInf - 1) * itemsPerPageBlmInf) + 1 }} to {{ Math.min(currentPageBlmInf * itemsPerPageBlmInf, filteredBlmInformatikaVotes.length) }} of {{ filteredBlmInformatikaVotes.length }} entries
                </div>
              </div>
              
              <div class="table-responsive">
                <table class="table table-hover table-bordered">
                  <thead>
                    <tr>
                      <th style="width: 35%;">E-Receipt</th>
                      <th style="width: 20%;">Waktu</th>
                      <th style="width: 20%;">Status</th>
                      <th style="width: 25%;">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="vote in paginatedBlmInformatikaVotes" :key="vote.vote_id">
                      <td><code class="small">{{ vote.e_receipt || '-' }}</code></td>
                      <td class="small">{{ formatTime(vote.voted_at) }}</td>
                      <td>
                        <span 
                          class="badge" 
                          :class="{
                            'bg-warning text-dark': vote.status === 'pending',
                            'bg-success': vote.status === 'confirmed',
                            'bg-danger': vote.status === 'revoked'
                          }"
                        >
                          {{ vote.status }}
                        </span>
                      </td>
                      <td>
                        <button 
                          v-if="vote.status === 'pending'"
                          @click.prevent="openConfirmModal(vote, 'blm_informatika')"
                          class="btn btn-sm btn-outline-primary"
                          type="button"
                          title="Konfirmasi"
                        >
                          <i class="bi bi-check-circle"></i> Konfirmasi
                        </button>
                        <span v-else class="text-muted small">-</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Pagination BLM Informatika -->
              <nav v-if="totalPagesBlmInf > 1">
                <ul class="pagination justify-content-center">
                  <li class="page-item" :class="{ disabled: currentPageBlmInf === 1 }">
                    <button class="page-link" @click="currentPageBlmInf--">
                      <i class="bi bi-chevron-left"></i>
                    </button>
                  </li>
                  <li 
                    v-for="page in getVisiblePages(currentPageBlmInf, totalPagesBlmInf)" 
                    :key="page"
                    class="page-item" 
                    :class="{ active: page === currentPageBlmInf }"
                  >
                    <button class="page-link" @click="currentPageBlmInf = page">{{ page }}</button>
                  </li>
                  <li class="page-item" :class="{ disabled: currentPageBlmInf === totalPagesBlmInf }">
                    <button class="page-link" @click="currentPageBlmInf++">
                      <i class="bi bi-chevron-right"></i>
                    </button>
                  </li>
                </ul>
              </nav>
            </div>

            <!-- BLM Sistem Informasi Votes -->
            <h5 class="mb-3">Detail Voting BLM Sistem Informasi</h5>
            <div v-if="filteredBlmSiVotes.length === 0" class="alert alert-info">
              <i class="bi bi-info-circle me-2"></i>
              Tidak ada data voting BLM Sistem Informasi yang sesuai dengan filter.
            </div>
            <div v-else class="datatable-wrapper mb-4">
              <div class="datatable-controls mb-3 d-flex justify-content-between align-items-center">
                <div>
                  <label class="me-2">Show</label>
                  <select v-model="itemsPerPageBlmSi" @change="currentPageBlmSi = 1" class="form-select form-select-sm d-inline-block" style="width: auto;">
                    <option :value="10">10</option>
                    <option :value="25">25</option>
                    <option :value="50">50</option>
                    <option :value="100">100</option>
                  </select>
                  <label class="ms-2">entries</label>
                </div>
                <div class="text-muted">
                  Showing {{ ((currentPageBlmSi - 1) * itemsPerPageBlmSi) + 1 }} to {{ Math.min(currentPageBlmSi * itemsPerPageBlmSi, filteredBlmSiVotes.length) }} of {{ filteredBlmSiVotes.length }} entries
                </div>
              </div>
              
              <div class="table-responsive">
                <table class="table table-hover table-bordered">
                  <thead>
                    <tr>
                      <th style="width: 35%;">E-Receipt</th>
                      <th style="width: 20%;">Waktu</th>
                      <th style="width: 20%;">Status</th>
                      <th style="width: 25%;">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="vote in paginatedBlmSiVotes" :key="vote.vote_id">
                      <td><code class="small">{{ vote.e_receipt || '-' }}</code></td>
                      <td class="small">{{ formatTime(vote.voted_at) }}</td>
                      <td>
                        <span 
                          class="badge" 
                          :class="{
                            'bg-warning text-dark': vote.status === 'pending',
                            'bg-success': vote.status === 'confirmed',
                            'bg-danger': vote.status === 'revoked'
                          }"
                        >
                          {{ vote.status }}
                        </span>
                      </td>
                      <td>
                        <button 
                          v-if="vote.status === 'pending'"
                          @click.prevent="openConfirmModal(vote, 'blm_si')"
                          class="btn btn-sm btn-outline-primary"
                          type="button"
                          title="Konfirmasi"
                        >
                          <i class="bi bi-check-circle"></i> Konfirmasi
                        </button>
                        <span v-else class="text-muted small">-</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Pagination BLM SI -->
              <nav v-if="totalPagesBlmSi > 1">
                <ul class="pagination justify-content-center">
                  <li class="page-item" :class="{ disabled: currentPageBlmSi === 1 }">
                    <button class="page-link" @click="currentPageBlmSi--">
                      <i class="bi bi-chevron-left"></i>
                    </button>
                  </li>
                  <li 
                    v-for="page in getVisiblePages(currentPageBlmSi, totalPagesBlmSi)" 
                    :key="page"
                    class="page-item" 
                    :class="{ active: page === currentPageBlmSi }"
                  >
                    <button class="page-link" @click="currentPageBlmSi = page">{{ page }}</button>
                  </li>
                  <li class="page-item" :class="{ disabled: currentPageBlmSi === totalPagesBlmSi }">
                    <button class="page-link" @click="currentPageBlmSi++">
                      <i class="bi bi-chevron-right"></i>
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirm Vote Modal -->
    <div 
      class="modal fade" 
      id="confirmModal" 
      tabindex="-1" 
      ref="confirmModal"
    >
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Konfirmasi Vote</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <!-- E-Receipt -->
            <div class="mb-4">
              <h6 class="text-primary mb-2"><i class="bi bi-receipt me-2"></i>E-Receipt</h6>
              <div class="p-3 bg-light rounded">
                <code>{{ selectedVote.e_receipt }}</code>
              </div>
            </div>

            <!-- Waktu Pemilihan -->
            <div class="mb-4">
              <h6 class="text-primary mb-3"><i class="bi bi-calendar-event me-2"></i>Waktu Pemilihan</h6>
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label fw-bold">Tanggal</label>
                  <div class="form-control-plaintext">
                    <i class="bi bi-calendar3 me-2 text-muted"></i>
                    {{ formatDate(selectedVote.voted_at) }}
                  </div>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-bold">Waktu</label>
                  <div class="form-control-plaintext">
                    <i class="bi bi-clock me-2 text-muted"></i>
                    {{ formatTime(selectedVote.voted_at) }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Detail Mahasiswa -->
            <div class="mb-4">
              <h6 class="text-primary mb-3"><i class="bi bi-person-circle me-2"></i>Detail Mahasiswa</h6>
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label fw-bold">ID</label>
                  <div class="form-control-plaintext">{{ selectedVote.mahasiswa.id }}</div>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-bold">Name</label>
                  <div class="input-group">
                    <input 
                      :type="showMahasiswaFields.name ? 'text' : 'password'" 
                      class="form-control" 
                      :value="selectedVote.mahasiswa.name" 
                      readonly
                    >
                    <button 
                      class="btn btn-outline-secondary" 
                      type="button"
                      @click="showMahasiswaFields.name = !showMahasiswaFields.name"
                    >
                      <i :class="showMahasiswaFields.name ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                    </button>
                  </div>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-bold">NPM</label>
                  <div class="input-group">
                    <input 
                      :type="showMahasiswaFields.npm ? 'text' : 'password'" 
                      class="form-control" 
                      :value="selectedVote.mahasiswa.npm" 
                      readonly
                    >
                    <button 
                      class="btn btn-outline-secondary" 
                      type="button"
                      @click="showMahasiswaFields.npm = !showMahasiswaFields.npm"
                    >
                      <i :class="showMahasiswaFields.npm ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                    </button>
                  </div>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-bold">Email</label>
                  <div class="input-group">
                    <input 
                      :type="showMahasiswaFields.email ? 'text' : 'password'" 
                      class="form-control" 
                      :value="selectedVote.mahasiswa.email" 
                      readonly
                    >
                    <button 
                      class="btn btn-outline-secondary" 
                      type="button"
                      @click="showMahasiswaFields.email = !showMahasiswaFields.email"
                    >
                      <i :class="showMahasiswaFields.email ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                    </button>
                  </div>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-bold">Prodi</label>
                  <div class="input-group">
                    <input 
                      :type="showMahasiswaFields.prodi ? 'text' : 'password'" 
                      class="form-control" 
                      :value="selectedVote.mahasiswa.prodi" 
                      readonly
                    >
                    <button 
                      class="btn btn-outline-secondary" 
                      type="button"
                      @click="showMahasiswaFields.prodi = !showMahasiswaFields.prodi"
                    >
                      <i :class="showMahasiswaFields.prodi ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                    </button>
                  </div>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-bold">Angkatan</label>
                  <div class="input-group">
                    <input 
                      :type="showMahasiswaFields.angkatan ? 'text' : 'password'" 
                      class="form-control" 
                      :value="selectedVote.mahasiswa.angkatan" 
                      readonly
                    >
                    <button 
                      class="btn btn-outline-secondary" 
                      type="button"
                      @click="showMahasiswaFields.angkatan = !showMahasiswaFields.angkatan"
                    >
                      <i :class="showMahasiswaFields.angkatan ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                    </button>
                  </div>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-bold">Status</label>
                  <div class="form-control-plaintext">
                    <span class="badge" :class="selectedVote.mahasiswa.status === 'active' ? 'bg-success' : 'bg-secondary'">
                      {{ selectedVote.mahasiswa.status }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Detail Kandidat -->
            <div class="mb-4">
              <h6 class="text-primary mb-3"><i class="bi bi-person-badge me-2"></i>Detail Kandidat</h6>
              <div class="p-3 bg-light rounded">
                <div class="d-flex align-items-center">
                  <span class="badge bg-primary me-3" style="font-size: 1.2rem;">
                    No. {{ selectedVote.candidate.nomor_urut }}
                  </span>
                  <strong style="font-size: 1.1rem;">{{ selectedVote.candidate.name }}</strong>
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
              <i class="bi bi-x-circle me-2"></i>Cancel
            </button>
            <button 
              type="button" 
              class="btn btn-danger" 
              @click="confirmVote('revoked')"
              :disabled="updating"
            >
              <i class="bi bi-x-octagon me-2"></i>Tidak Sah
            </button>
            <button 
              type="button" 
              class="btn btn-success" 
              @click="confirmVote('confirmed')"
              :disabled="updating"
            >
              <i class="bi bi-check-circle me-2"></i>Sah
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { Modal } from 'bootstrap'
import Swal from 'sweetalert2'
import {
  getVotingDetails,
  updateVoteStatus,
  getQuickCount,
  getRealCount
} from '@/api/adminVoting'
import { setupAxiosInterceptor } from '@/api/authService'

// State
const loading = ref(true)
const error = ref(null)
const activeTab = ref('quickCount')
const updating = ref(false)

// Data
const statistics = ref({
  totalVotes: 0,
  confirmedVotes: 0,
  pendingVotes: 0,
  revokedVotes: 0
})

const quickCount = ref({
  bem: null,
  blm: null
})

const realCount = ref({
  bem: null,
  blm: null
})

const votingDetails = ref({
  bem: [],
  blm_informatika: [],
  blm_si: []
})

const filters = ref({
  status: '',
  page: 1,
  limit: 1000 // Get all data for client-side filtering
})

// Datatable state
const searchQuery = ref('')
const itemsPerPageBem = ref(25)
const currentPageBem = ref(1)
const itemsPerPageBlmInf = ref(25)
const currentPageBlmInf = ref(1)
const itemsPerPageBlmSi = ref(25)
const currentPageBlmSi = ref(1)

const selectedVote = ref({
  e_receipt: '',
  voteType: '',
  voted_at: null,
  mahasiswa: {
    id: '',
    name: '',
    npm: '',
    email: '',
    prodi: '',
    angkatan: '',
    status: ''
  },
  candidate: {
    nomor_urut: '',
    name: ''
  }
})

const showMahasiswaFields = ref({
  name: false,
  npm: false,
  email: false,
  prodi: false,
  angkatan: false
})

// Modal reference
const confirmModal = ref(null)
let modalInstance = null

// Computed
const filteredBemVotes = computed(() => {
  let filtered = votingDetails.value.bem
  
  if (searchQuery.value) {
    filtered = filtered.filter(vote => 
      vote.e_receipt?.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }
  
  return filtered
})

const paginatedBemVotes = computed(() => {
  const start = (currentPageBem.value - 1) * itemsPerPageBem.value
  const end = start + itemsPerPageBem.value
  return filteredBemVotes.value.slice(start, end)
})

const totalPagesBem = computed(() => {
  return Math.ceil(filteredBemVotes.value.length / itemsPerPageBem.value)
})

const filteredBlmInformatikaVotes = computed(() => {
  let filtered = votingDetails.value.blm_informatika
  
  if (searchQuery.value) {
    filtered = filtered.filter(vote => 
      vote.e_receipt?.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }
  
  return filtered
})

const paginatedBlmInformatikaVotes = computed(() => {
  const start = (currentPageBlmInf.value - 1) * itemsPerPageBlmInf.value
  const end = start + itemsPerPageBlmInf.value
  return filteredBlmInformatikaVotes.value.slice(start, end)
})

const totalPagesBlmInf = computed(() => {
  return Math.ceil(filteredBlmInformatikaVotes.value.length / itemsPerPageBlmInf.value)
})

const filteredBlmSiVotes = computed(() => {
  let filtered = votingDetails.value.blm_si
  
  if (searchQuery.value) {
    filtered = filtered.filter(vote => 
      vote.e_receipt?.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }
  
  return filtered
})

const paginatedBlmSiVotes = computed(() => {
  const start = (currentPageBlmSi.value - 1) * itemsPerPageBlmSi.value
  const end = start + itemsPerPageBlmSi.value
  return filteredBlmSiVotes.value.slice(start, end)
})

const totalPagesBlmSi = computed(() => {
  return Math.ceil(filteredBlmSiVotes.value.length / itemsPerPageBlmSi.value)
})

// Methods
const loadAllData = async () => {
  loading.value = true
  error.value = null
  
  try {
    // Load statistics
    await loadStatistics()
    
    // Load quick count
    await loadQuickCount()
    
    // Load real count
    await loadRealCount()
    
    // Load voting details
    await loadVotingDetails()
  } catch (err) {
    console.error('Error loading data:', err)
    error.value = err.message || 'Gagal memuat data voting'
    
    // Show SweetAlert for error
    Swal.fire({
      icon: 'error',
      title: 'Gagal Memuat Data',
      text: err.message || 'Terjadi kesalahan saat memuat data voting',
      confirmButtonColor: '#dc3545'
    })
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const response = await getVotingDetails({ limit: 1 })
    if (response.success && response.data.statistics) {
      const stats = response.data.statistics
      statistics.value = {
        totalVotes: (stats.total_bem_votes || 0) + (stats.total_blm_votes || 0),
        confirmedVotes: (stats.confirmed_bem_votes || 0) + (stats.confirmed_blm_votes || 0),
        pendingVotes: (stats.pending_bem_votes || 0) + (stats.pending_blm_votes || 0),
        revokedVotes: (stats.revoked_bem_votes || 0) + (stats.revoked_blm_votes || 0)
      }
    }
  } catch (err) {
    console.error('Error loading statistics:', err)
    // Don't throw, just log - statistics is not critical
  }
}

const loadQuickCount = async () => {
  try {
    const response = await getQuickCount()
    if (response.success) {
      quickCount.value = response.data
    }
  } catch (err) {
    console.error('Error loading quick count:', err)
  }
}

const loadRealCount = async () => {
  try {
    const response = await getRealCount()
    if (response.success) {
      realCount.value = response.data
    }
  } catch (err) {
    console.error('Error loading real count:', err)
  }
}

const loadVotingDetails = async () => {
  try {
    const params = {
      status: filters.value.status || undefined,
      page: filters.value.page,
      limit: filters.value.limit
    }
    
    console.log('Loading voting details with params:', params)
    const response = await getVotingDetails(params)
    console.log('Voting details response:', response)
    
    if (response.success) {
      // Parse BEM votes
      const bemVotesData = response.data.bem_votes?.data || response.data.bem_votes || []
      const blmVotesData = response.data.blm_votes?.data || response.data.blm_votes || []
      
      // Transform BEM data
      votingDetails.value.bem = bemVotesData.map(vote => ({
        vote_id: vote.vote_id,
        e_receipt: vote.e_receipt,
        status: vote.status,
        voted_at: vote.voted_at,
        mahasiswa_id: vote.voter?.id,
        mahasiswa_npm: vote.voter?.npm,
        mahasiswa_name: vote.voter?.name,
        mahasiswa_email: vote.voter?.email,
        mahasiswa_prodi: vote.voter?.prodi,
        mahasiswa_angkatan: vote.voter?.angkatan,
        mahasiswa_status: vote.voter?.status,
        candidate_id: vote.candidate?.id,
        candidate_nomor_urut: vote.candidate?.nomor_urut,
        candidate_name1: vote.candidate?.name?.split(' & ')[0] || vote.candidate?.name,
        candidate_name2: vote.candidate?.name?.split(' & ')[1] || null,
        candidate_npm1: vote.candidate?.npm1,
        candidate_npm2: vote.candidate?.npm2,
        candidate_prodi1: vote.candidate?.prodi1,
        candidate_prodi2: vote.candidate?.prodi2
      }))
      
      // Separate BLM by prodi
      const blmInformatikaData = []
      const blmSiData = []
      
      blmVotesData.forEach(vote => {
        const transformedVote = {
          vote_id: vote.vote_id,
          e_receipt: vote.e_receipt,
          status: vote.status,
          voted_at: vote.voted_at,
          mahasiswa_id: vote.voter?.id,
          mahasiswa_npm: vote.voter?.npm,
          mahasiswa_name: vote.voter?.name,
          mahasiswa_email: vote.voter?.email,
          mahasiswa_prodi: vote.voter?.prodi,
          mahasiswa_angkatan: vote.voter?.angkatan,
          mahasiswa_status: vote.voter?.status,
          candidate_id: vote.candidate?.id,
          candidate_nomor_urut: vote.candidate?.nomor_urut,
          candidate_name: vote.candidate?.name,
          candidate_npm: vote.candidate?.npm,
          candidate_prodi: vote.candidate?.prodi
        }
        
        if (vote.candidate?.prodi === 'Informatika') {
          blmInformatikaData.push(transformedVote)
        } else if (vote.candidate?.prodi === 'Sistem Informasi') {
          blmSiData.push(transformedVote)
        }
      })
      
      votingDetails.value.blm_informatika = blmInformatikaData
      votingDetails.value.blm_si = blmSiData
      
      console.log('Loaded BEM votes:', votingDetails.value.bem.length)
      console.log('Loaded BLM Informatika votes:', votingDetails.value.blm_informatika.length)
      console.log('Loaded BLM SI votes:', votingDetails.value.blm_si.length)
    } else {
      console.error('Failed to load voting details:', response.message)
      Swal.fire({
        icon: 'error',
        title: 'Gagal Memuat Detail Voting',
        text: response.message || 'Terjadi kesalahan saat memuat detail voting',
        confirmButtonColor: '#dc3545'
      })
    }
  } catch (err) {
    console.error('Error loading voting details:', err)
    Swal.fire({
      icon: 'error',
      title: 'Gagal Memuat Detail Voting',
      text: err.message || 'Gagal memuat detail voting. Coba refresh halaman.',
      confirmButtonColor: '#dc3545'
    })
  }
}

const resetAndLoadVotingDetails = () => {
  currentPageBem.value = 1
  currentPageBlmInf.value = 1
  currentPageBlmSi.value = 1
  loadVotingDetails()
}

const handleSearch = () => {
  currentPageBem.value = 1
  currentPageBlmInf.value = 1
  currentPageBlmSi.value = 1
}

const openConfirmModal = (vote, voteType) => {
  console.log('Opening confirm modal for vote:', vote)
  
  if (!vote.e_receipt) {
    console.error('E-receipt is empty!')
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'E-receipt tidak valid',
      confirmButtonColor: '#dc3545'
    })
    return
  }
  
  // Prepare mahasiswa data
  const mahasiswaData = {
    id: vote.mahasiswa_id || '-',
    name: vote.mahasiswa_name || '-',
    npm: vote.mahasiswa_npm || '-',
    email: vote.mahasiswa_email || '-',
    prodi: vote.mahasiswa_prodi || '-',
    angkatan: vote.mahasiswa_angkatan || '-',
    status: vote.mahasiswa_status || '-'
  }
  
  // Prepare candidate data
  let candidateName = ''
  if (voteType === 'bem') {
    candidateName = vote.candidate_name1
    if (vote.candidate_name2) {
      candidateName += ' & ' + vote.candidate_name2
    }
  } else {
    candidateName = vote.candidate_name
  }
  
  selectedVote.value = {
    e_receipt: vote.e_receipt,
    voteType: voteType,
    voted_at: vote.voted_at,
    mahasiswa: mahasiswaData,
    candidate: {
      nomor_urut: vote.candidate_nomor_urut || '-',
      name: candidateName || '-'
    }
  }
  
  // Reset visibility
  showMahasiswaFields.value = {
    name: false,
    npm: false,
    email: false,
    prodi: false,
    angkatan: false
  }
  
  try {
    if (!modalInstance && confirmModal.value) {
      console.log('Initializing Bootstrap Modal...')
      modalInstance = new Modal(confirmModal.value)
    }
    
    if (modalInstance) {
      console.log('Showing modal...')
      modalInstance.show()
    } else {
      console.error('Modal instance not created!')
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Modal gagal dibuka. Coba refresh halaman.',
        confirmButtonColor: '#dc3545'
      })
    }
  } catch (err) {
    console.error('Error opening modal:', err)
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Terjadi kesalahan saat membuka modal: ' + err.message,
      confirmButtonColor: '#dc3545'
    })
  }
}

const confirmVote = async (status) => {
  if (!selectedVote.value.e_receipt) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'E-receipt tidak valid',
      confirmButtonColor: '#dc3545'
    })
    return
  }
  
  updating.value = true
  
  try {
    const response = await updateVoteStatus({
      e_receipt: selectedVote.value.e_receipt,
      status: status
    })
    
    if (response.success) {
      const statusText = status === 'confirmed' ? 'disahkan' : 'dibatalkan'
      
      await Swal.fire({
        icon: 'success',
        title: 'Berhasil!',
        text: `Vote berhasil ${statusText}!`,
        timer: 2000,
        showConfirmButton: false
      })
      
      if (modalInstance) {
        modalInstance.hide()
      }
      
      // Reset form
      selectedVote.value = {
        e_receipt: '',
        voteType: '',
        voted_at: null,
        mahasiswa: {
          id: '',
          name: '',
          npm: '',
          email: '',
          prodi: '',
          angkatan: '',
          status: ''
        },
        candidate: {
          nomor_urut: '',
          name: ''
        }
      }
      
      // Reload all data to reflect changes
      await loadAllData()
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Gagal',
        text: response.message || 'Gagal memperbarui status vote',
        confirmButtonColor: '#dc3545'
      })
    }
  } catch (err) {
    console.error('Error updating status:', err)
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err.message || 'Gagal memperbarui status vote',
      confirmButtonColor: '#dc3545'
    })
  } finally {
    updating.value = false
  }
}

const getVisiblePages = (currentPage, totalPages) => {
  const pages = []
  const maxVisible = 5
  
  if (totalPages <= maxVisible) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i)
    }
  } else {
    pages.push(1)
    
    let start = Math.max(2, currentPage - 1)
    let end = Math.min(totalPages - 1, currentPage + 1)
    
    if (currentPage <= 3) {
      end = 4
    } else if (currentPage >= totalPages - 2) {
      start = totalPages - 3
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i)
    }
    
    pages.push(totalPages)
  }
  
  return [...new Set(pages)].sort((a, b) => a - b)
}

const formatTime = (timestamp) => {
  if (!timestamp) return '-'
  
  try {
    let date
    if (typeof timestamp === 'number') {
      date = new Date(timestamp * 1000)
    } else if (typeof timestamp === 'string') {
      date = new Date(timestamp)
    } else {
      return '-'
    }
    
    if (isNaN(date.getTime())) {
      return '-'
    }
    
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
  } catch (err) {
    console.error('Error formatting time:', err)
    return '-'
  }
}

const formatDate = (timestamp) => {
  if (!timestamp) return '-'
  
  try {
    let date
    if (typeof timestamp === 'number') {
      date = new Date(timestamp * 1000)
    } else if (typeof timestamp === 'string') {
      date = new Date(timestamp)
    } else {
      return '-'
    }
    
    if (isNaN(date.getTime())) {
      return '-'
    }
    
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  } catch (err) {
    console.error('Error formatting date:', err)
    return '-'
  }
}

const calculatePercentage = (votes, total) => {
  if (!total || total === 0) return 0
  return ((votes / total) * 100).toFixed(2)
}

// Lifecycle
onMounted(() => {
  // Setup axios interceptor for token refresh
  setupAxiosInterceptor()
  
  // Load all data
  loadAllData()
})
</script>

<style scoped>
.admin-page {
  animation: fadeIn 0.5s ease-out;
  max-width: 1600px;
  margin: 0 auto;
}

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

.page-header {
  position: relative;
  padding: 1.5rem 0;
}

.page-header h2 {
  color: #1e293b;
  font-weight: 700;
  font-size: 2rem;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  font-size: 1rem;
  color: #64748b;
}

.card {
  border-radius: 16px;
  overflow: hidden;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-hover {
  border-radius: 10px;
  padding: 0.75rem 2rem;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(40, 167, 69, 0.3);
}

.btn-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(40, 167, 69, 0.4);
}

/* Statistics Cards */
.stat-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
}

.stat-icon.bg-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.bg-success {
  background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
}

.stat-icon.bg-warning {
  background: linear-gradient(135deg, #ffc107 0%, #ff9800 100%);
}

.stat-icon.bg-danger {
  background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
}

.stat-content h3 {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
  color: #1e293b;
}

.stat-content p {
  font-size: 0.875rem;
  color: #64748b;
  margin: 0;
}

/* Tabs */
.nav-tabs {
  border: none;
}

.nav-tabs .nav-link {
  border: none;
  color: #64748b;
  font-weight: 600;
  padding: 1rem 1.5rem;
  transition: all 0.3s ease;
}

.nav-tabs .nav-link:hover {
  color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

.nav-tabs .nav-link.active {
  color: #667eea;
  background: white;
  border-bottom: 3px solid #667eea;
}

/* Tables */
.table-responsive {
  border-radius: 12px;
  overflow: hidden;
}

.table {
  margin: 0;
}

.table thead {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.table thead th {
  border: none;
  padding: 1rem;
  font-weight: 600;
}

.table tbody td {
  padding: 1rem;
  vertical-align: middle;
}

.table-hover tbody tr:hover {
  background: rgba(102, 126, 234, 0.05);
}

/* Progress bars */
.progress {
  border-radius: 8px;
  overflow: hidden;
}

.progress-bar {
  font-weight: 600;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Badges */
.badge {
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  font-weight: 600;
}

/* Pagination */
.pagination {
  gap: 0.5rem;
}

.page-link {
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  color: #667eea;
  padding: 0.5rem 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.page-link:hover {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

.page-item.active .page-link {
  background: #667eea;
  border-color: #667eea;
}

.page-item.disabled .page-link {
  color: #cbd5e0;
  pointer-events: none;
}

/* Modal */
.modal-content {
  border-radius: 16px;
  border: none;
}

.modal-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 16px 16px 0 0;
}

.modal-header .btn-close {
  filter: brightness(0) invert(1);
}

/* Datatable */
.datatable-wrapper {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.datatable-controls {
  font-size: 0.875rem;
}

.table-bordered {
  border: 1px solid #e2e8f0;
}

.table-bordered thead th {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  font-weight: 600;
}

.table-bordered tbody td {
  border-color: #e2e8f0;
}

/* Responsive */
@media (max-width: 767.98px) {
  .page-header {
    padding: 1rem 0;
  }

  .page-header h2 {
    font-size: 1.5rem;
  }

  .page-header p {
    font-size: 0.875rem;
  }

  .page-header .d-flex {
    flex-direction: column;
    gap: 1rem;
  }

  .stat-card {
    padding: 1rem;
  }

  .stat-icon {
    width: 50px;
    height: 50px;
    font-size: 1.25rem;
  }

  .stat-content h3 {
    font-size: 1.5rem;
  }

  .nav-tabs .nav-link {
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
  }

  .table {
    font-size: 0.875rem;
  }

  .btn-hover {
    padding: 0.65rem 1.5rem;
    font-size: 0.875rem;
  }
}

@media (max-width: 575.98px) {
  .admin-page {
    padding: 0 0.5rem;
  }

  .stat-card {
    flex-direction: column;
    text-align: center;
  }
}
</style>
