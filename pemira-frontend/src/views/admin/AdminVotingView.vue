<template>
  <div class="admin-page">
    <div class="page-header mb-4">
      <h2 class="mb-2">
        <i class="bi bi-check-circle me-2"></i>
        Verifikasi Hasil Pemilihan
      </h2>
      <p class="text-muted mb-0">Verifikasi dan kelola status hasil pemilihan</p>
    </div>

    <!-- Alert Info -->
    <div class="alert alert-info alert-dismissible fade show" role="alert">
      <i class="bi bi-info-circle me-2"></i>
      <strong>Info:</strong> Fitur ini hanya tersedia setelah jadwal voting selesai. 
      Anda dapat memverifikasi, mengkonfirmasi, atau membatalkan suara yang masuk.
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>

    <!-- Stats Cards -->
    <div class="row g-3 mb-4">
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-warning">
          <div class="stats-icon">
            <i class="bi bi-hourglass-split"></i>
          </div>
          <div class="stats-content">
            <h3>{{ currentTabStats.pending }}</h3>
            <p>Pending</p>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-success">
          <div class="stats-icon">
            <i class="bi bi-check-circle-fill"></i>
          </div>
          <div class="stats-content">
            <h3>{{ currentTabStats.confirmed }}</h3>
            <p>Confirmed</p>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-danger">
          <div class="stats-icon">
            <i class="bi bi-x-circle-fill"></i>
          </div>
          <div class="stats-content">
            <h3>{{ currentTabStats.revoked }}</h3>
            <p>Revoked</p>
          </div>
        </div>
      </div>
      <div class="col-xl-3 col-md-6">
        <div class="stats-card bg-gradient-primary">
          <div class="stats-icon">
            <i class="bi bi-list-check"></i>
          </div>
          <div class="stats-content">
            <h3>{{ currentTabStats.total }}</h3>
            <p>Total Suara</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter Section -->
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body">
        <div class="row g-3 align-items-end">
          <div class="col-md-4">
            <label class="form-label fw-semibold">Status</label>
            <select v-model="filters.status" class="form-select" @change="loadVotingData">
              <option value="">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="revoked">Revoked</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">Limit per Halaman</label>
            <select v-model="filters.limit" class="form-select" @change="loadVotingData">
              <option :value="10">10</option>
              <option :value="25">25</option>
              <option :value="50">50</option>
              <option :value="100">100</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label fw-semibold">Cari NPM / Nama</label>
            <div class="input-group">
              <input 
                v-model="searchQuery" 
                type="text" 
                class="form-control" 
                placeholder="Cari NPM atau Nama..."
                @keyup.enter="searchVotes"
              >
              <button @click="searchVotes" class="btn btn-primary" :disabled="loading">
                <i class="bi bi-search"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-3 text-muted">Memuat data...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="alert alert-danger" role="alert">
      <i class="bi bi-exclamation-triangle me-2"></i>
      {{ error }}
    </div>

    <!-- Tabs for BEM and BLM -->
    <div v-else>
      <ul class="nav nav-tabs nav-tabs-custom mb-3" role="tablist">
        <li class="nav-item" role="presentation">
          <button 
            class="nav-link active" 
            id="bem-tab" 
            data-bs-toggle="tab" 
            data-bs-target="#bem-content" 
            type="button"
            role="tab"
            @click="changeTab('bem')"
          >
            <i class="bi bi-bank me-2"></i>
            BEM ({{ votingData.bem?.length || 0 }})
          </button>
        </li>
        <li class="nav-item" role="presentation">
          <button 
            class="nav-link" 
            id="blm-if-tab" 
            data-bs-toggle="tab" 
            data-bs-target="#blm-if-content" 
            type="button"
            role="tab"
            @click="changeTab('blm-if')"
          >
            <i class="bi bi-code-square me-2"></i>
            BLM Informatika ({{ blmIfData.length }})
          </button>
        </li>
        <li class="nav-item" role="presentation">
          <button 
            class="nav-link" 
            id="blm-si-tab" 
            data-bs-toggle="tab" 
            data-bs-target="#blm-si-content" 
            type="button"
            role="tab"
            @click="changeTab('blm-si')"
          >
            <i class="bi bi-database me-2"></i>
            BLM Sistem Informasi ({{ blmSiData.length }})
          </button>
        </li>
      </ul>

      <div class="tab-content">
        <!-- BEM Tab -->
        <div class="tab-pane fade show active" id="bem-content" role="tabpanel">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white py-3">
              <h5 class="mb-0">
                <i class="bi bi-bank me-2"></i>
                Voting BEM
              </h5>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th class="px-3">No</th>
                      <th>E-Receipt</th>
                      <th>Tanggal & Waktu</th>
                      <th>Status</th>
                      <th class="text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="!filteredBemData || filteredBemData.length === 0">
                      <td colspan="5" class="text-center py-4 text-muted">
                        <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                        {{ searchQuery ? 'Tidak ada data yang sesuai dengan pencarian' : 'Tidak ada data voting BEM' }}
                      </td>
                    </tr>
                    <tr v-else v-for="(vote, index) in filteredBemData" :key="vote.vote_id">
                      <td class="px-3">{{ index + 1 }}</td>
                      <td>
                        <code class="text-primary">{{ vote.e_receipt }}</code>
                      </td>
                      <td>
                        <div class="d-flex align-items-center">
                          <i class="bi bi-calendar3 me-2 text-muted"></i>
                          <div>
                            <div class="fw-semibold">{{ formatDate(vote.voted_at) }}</div>
                            <small class="text-muted">{{ formatTime(vote.voted_at) }}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span :class="getStatusBadgeClass(vote.status)">
                          <i :class="getStatusIcon(vote.status)" class="me-1"></i>
                          {{ getStatusText(vote.status) }}
                        </span>
                      </td>
                      <td class="text-center">
                        <div class="btn-group btn-group-sm">
                          <button 
                            @click="openVerificationModal(vote, 'bem')" 
                            class="btn btn-outline-primary"
                            title="Verifikasi"
                          >
                            <i class="bi bi-eye"></i>
                          </button>
                          <button 
                            v-if="vote.status !== 'revoked'"
                            @click="markAsInvalid(vote)" 
                            class="btn btn-outline-danger"
                            title="Tandai Tidak Sah"
                          >
                            <i class="bi bi-x-circle"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- BLM Informatika Tab -->
        <div class="tab-pane fade" id="blm-if-content" role="tabpanel">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white py-3">
              <h5 class="mb-0">
                <i class="bi bi-code-square me-2"></i>
                Voting BLM Informatika
              </h5>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th class="px-3">No</th>
                      <th>E-Receipt</th>
                      <th>Tanggal & Waktu</th>
                      <th>Status</th>
                      <th class="text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="filteredBlmIfData.length === 0">
                      <td colspan="5" class="text-center py-4 text-muted">
                        <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                        {{ searchQuery ? 'Tidak ada data yang sesuai dengan pencarian' : 'Tidak ada data voting BLM Informatika' }}
                      </td>
                    </tr>
                    <tr v-else v-for="(vote, index) in filteredBlmIfData" :key="vote.vote_id">
                      <td class="px-3">{{ index + 1 }}</td>
                      <td>
                        <code class="text-primary">{{ vote.e_receipt }}</code>
                      </td>
                      <td>
                        <div class="d-flex align-items-center">
                          <i class="bi bi-calendar3 me-2 text-muted"></i>
                          <div>
                            <div class="fw-semibold">{{ formatDate(vote.voted_at) }}</div>
                            <small class="text-muted">{{ formatTime(vote.voted_at) }}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span :class="getStatusBadgeClass(vote.status)">
                          <i :class="getStatusIcon(vote.status)" class="me-1"></i>
                          {{ getStatusText(vote.status) }}
                        </span>
                      </td>
                      <td class="text-center">
                        <div class="btn-group btn-group-sm">
                          <button 
                            @click="openVerificationModal(vote, 'blm')" 
                            class="btn btn-outline-primary"
                            title="Verifikasi"
                          >
                            <i class="bi bi-eye"></i>
                          </button>
                          <button 
                            v-if="vote.status !== 'revoked'"
                            @click="markAsInvalid(vote)" 
                            class="btn btn-outline-danger"
                            title="Tandai Tidak Sah"
                          >
                            <i class="bi bi-x-circle"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- BLM Sistem Informasi Tab -->
        <div class="tab-pane fade" id="blm-si-content" role="tabpanel">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white py-3">
              <h5 class="mb-0">
                <i class="bi bi-database me-2"></i>
                Voting BLM Sistem Informasi
              </h5>
            </div>
            <div class="card-body p-0">
              <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                  <thead class="table-light">
                    <tr>
                      <th class="px-3">No</th>
                      <th>E-Receipt</th>
                      <th>Tanggal & Waktu</th>
                      <th>Status</th>
                      <th class="text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-if="filteredBlmSiData.length === 0">
                      <td colspan="5" class="text-center py-4 text-muted">
                        <i class="bi bi-inbox fs-1 d-block mb-2"></i>
                        {{ searchQuery ? 'Tidak ada data yang sesuai dengan pencarian' : 'Tidak ada data voting BLM Sistem Informasi' }}
                      </td>
                    </tr>
                    <tr v-else v-for="(vote, index) in filteredBlmSiData" :key="vote.vote_id">
                      <td class="px-3">{{ index + 1 }}</td>
                      <td>
                        <code class="text-primary">{{ vote.e_receipt }}</code>
                      </td>
                      <td>
                        <div class="d-flex align-items-center">
                          <i class="bi bi-calendar3 me-2 text-muted"></i>
                          <div>
                            <div class="fw-semibold">{{ formatDate(vote.voted_at) }}</div>
                            <small class="text-muted">{{ formatTime(vote.voted_at) }}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span :class="getStatusBadgeClass(vote.status)">
                          <i :class="getStatusIcon(vote.status)" class="me-1"></i>
                          {{ getStatusText(vote.status) }}
                        </span>
                      </td>
                      <td class="text-center">
                        <div class="btn-group btn-group-sm">
                          <button 
                            @click="openVerificationModal(vote, 'blm')" 
                            class="btn btn-outline-primary"
                            title="Verifikasi"
                          >
                            <i class="bi bi-eye"></i>
                          </button>
                          <button 
                            v-if="vote.status !== 'revoked'"
                            @click="markAsInvalid(vote)" 
                            class="btn btn-outline-danger"
                            title="Tandai Tidak Sah"
                          >
                            <i class="bi bi-x-circle"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="pagination.totalPages > 1" class="d-flex justify-content-between align-items-center mt-4">
        <div class="text-muted">
          Halaman {{ pagination.currentPage }} dari {{ pagination.totalPages }}
        </div>
        <nav>
          <ul class="pagination mb-0">
            <li class="page-item" :class="{ disabled: pagination.currentPage === 1 }">
              <button class="page-link" @click="changePage(pagination.currentPage - 1)">
                <i class="bi bi-chevron-left"></i>
              </button>
            </li>
            <li 
              v-for="page in visiblePages" 
              :key="page" 
              class="page-item" 
              :class="{ active: page === pagination.currentPage }"
            >
              <button class="page-link" @click="changePage(page)">{{ page }}</button>
            </li>
            <li class="page-item" :class="{ disabled: pagination.currentPage === pagination.totalPages }">
              <button class="page-link" @click="changePage(pagination.currentPage + 1)">
                <i class="bi bi-chevron-right"></i>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <!-- Verification Modal -->
    <div 
      class="modal fade" 
      id="verificationModal" 
      tabindex="-1" 
      aria-labelledby="verificationModalLabel" 
      aria-hidden="true"
      data-bs-backdrop="static"
    >
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header bg-light">
            <h5 class="modal-title" id="verificationModalLabel">
              <i class="bi bi-check-circle me-2"></i>
              Verifikasi Suara
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body" v-if="selectedVote">
            <!-- E-Receipt Info -->
            <div class="alert alert-info d-flex align-items-center mb-4">
              <i class="bi bi-receipt fs-4 me-3"></i>
              <div class="grow">
                <strong>E-Receipt:</strong> 
                <code class="ms-2 fs-6">{{ selectedVote.e_receipt }}</code>
              </div>
              <span :class="getStatusBadgeClass(selectedVote.status)">
                {{ getStatusText(selectedVote.status) }}
              </span>
            </div>

            <!-- Mahasiswa Info -->
            <div class="card mb-4">
              <div class="card-header bg-light d-flex justify-content-between align-items-center">
                <h6 class="mb-0">
                  <i class="bi bi-person-badge me-2"></i>
                  Data Pemilih
                </h6>
                <button 
                  @click="toggleMahasiswaVisibility" 
                  class="btn btn-sm btn-outline-secondary"
                  type="button"
                >
                  <i :class="showMahasiswaData ? 'bi bi-eye-slash' : 'bi bi-eye'" class="me-1"></i>
                  {{ showMahasiswaData ? 'Sembunyikan' : 'Tampilkan' }}
                </button>
              </div>
              <div class="card-body">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label text-muted small">NPM</label>
                    <div class="fw-semibold">
                      {{ showMahasiswaData ? selectedVote.voter.npm : maskData(selectedVote.voter.npm) }}
                    </div>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label text-muted small">Nama Lengkap</label>
                    <div class="fw-semibold">
                      {{ showMahasiswaData ? selectedVote.voter.name : maskData(selectedVote.voter.name) }}
                    </div>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label text-muted small">Email</label>
                    <div class="fw-semibold">
                      {{ showMahasiswaData ? selectedVote.voter.email : maskData(selectedVote.voter.email) }}
                    </div>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label text-muted small">Prodi</label>
                    <div class="fw-semibold">{{ selectedVote.voter.prodi }}</div>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label text-muted small">Angkatan</label>
                    <div class="fw-semibold">
                      {{ showMahasiswaData ? selectedVote.voter.angkatan : maskAngkatan(selectedVote.voter.angkatan) }}
                    </div>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label text-muted small">Status</label>
                    <div>
                      <span :class="getMahasiswaStatusBadge(selectedVote.voter.status)">
                        {{ formatMahasiswaStatus(selectedVote.voter.status) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Candidate Info -->
            <div class="card mb-4">
              <div class="card-header bg-light">
                <h6 class="mb-0">
                  <i class="bi bi-trophy me-2"></i>
                  Kandidat yang Dipilih
                </h6>
              </div>
              <div class="card-body">
                <!-- BEM Candidate -->
                <div v-if="selectedVoteType === 'bem'">
                  <div class="d-flex align-items-center mb-3">
                    <div class="candidate-number me-3">
                      {{ selectedVote.candidate.nomor_urut }}
                    </div>
                    <div>
                      <h6 class="mb-1">{{ selectedVote.candidate.name }}</h6>
                      <p class="text-muted mb-0 small">
                        {{ selectedVote.candidate.prodi1 }}
                        <span v-if="selectedVote.candidate.prodi2"> & {{ selectedVote.candidate.prodi2 }}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <!-- BLM Candidate -->
                <div v-else>
                  <div class="d-flex align-items-center">
                    <div class="candidate-number me-3">
                      {{ selectedVote.candidate.nomor_urut }}
                    </div>
                    <div>
                      <h6 class="mb-1">{{ selectedVote.candidate.name }}</h6>
                      <p class="text-muted mb-0 small">
                        NPM: {{ selectedVote.candidate.npm }} | 
                        {{ selectedVote.candidate.prodi }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Voting Time -->
            <div class="alert alert-light d-flex align-items-center mb-4">
              <i class="bi bi-clock-history fs-4 me-3 text-primary"></i>
              <div>
                <strong>Waktu Memilih:</strong><br>
                {{ formatDateTime(selectedVote.voted_at) }}
              </div>
            </div>

            <!-- Action Buttons -->
            <div v-if="selectedVote.status === 'pending'" class="card border-primary">
              <div class="card-header bg-primary bg-opacity-10">
                <h6 class="mb-0">
                  <i class="bi bi-gear me-2"></i>
                  Verifikasi Status Suara
                </h6>
              </div>
              <div class="card-body">
                <p class="text-muted mb-3">
                  Pilih aksi verifikasi untuk suara ini:
                </p>
                <div class="row g-2">
                  <div class="col-md-6">
                    <button 
                      @click="confirmVote" 
                      class="btn btn-success w-100"
                      :disabled="updating"
                    >
                      <span v-if="updating && updateForm.status === 'confirmed'">
                        <span class="spinner-border spinner-border-sm me-2"></span>
                        Memproses...
                      </span>
                      <span v-else>
                        <i class="bi bi-check-circle-fill me-2"></i>
                        Sah
                      </span>
                    </button>
                  </div>
                  <div class="col-md-6">
                    <button 
                      @click="revokeVote" 
                      class="btn btn-danger w-100"
                      :disabled="updating"
                    >
                      <span v-if="updating && updateForm.status === 'revoked'">
                        <span class="spinner-border spinner-border-sm me-2"></span>
                        Memproses...
                      </span>
                      <span v-else>
                        <i class="bi bi-x-circle-fill me-2"></i>
                        Tidak Sah
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Already Confirmed Notice -->
            <div v-else-if="selectedVote.status === 'confirmed'" class="card border-success">
              <div class="card-body">
                <div class="alert alert-success mb-3">
                  <i class="bi bi-check-circle-fill me-2"></i>
                  <strong>Suara ini sudah dikonfirmasi sebagai SAH</strong>
                </div>
                <button 
                  @click="returnToPending" 
                  class="btn btn-warning w-100"
                  :disabled="updating"
                >
                  <span v-if="updating && updateForm.status === 'pending'">
                    <span class="spinner-border spinner-border-sm me-2"></span>
                    Memproses...
                  </span>
                  <span v-else>
                    <i class="bi bi-arrow-counterclockwise me-2"></i>
                    Kembalikan ke Pending
                  </span>
                </button>
              </div>
            </div>

            <!-- Already Revoked Notice -->
            <div v-else class="card border-danger">
              <div class="card-body">
                <div class="alert alert-danger mb-3">
                  <i class="bi bi-x-circle-fill me-2"></i>
                  <strong>Suara ini sudah dinyatakan TIDAK SAH</strong>
                  <p class="mb-0 mt-2 small">
                    <i class="bi bi-info-circle me-1"></i>
                    Catatan: Suara BEM dan BLM dari pemilih yang sama juga otomatis di-revoke
                  </p>
                </div>
                <button 
                  @click="returnToPending" 
                  class="btn btn-warning w-100"
                  :disabled="updating"
                >
                  <span v-if="updating && updateForm.status === 'pending'">
                    <span class="spinner-border spinner-border-sm me-2"></span>
                    Memproses...
                  </span>
                  <span v-else>
                    <i class="bi bi-arrow-counterclockwise me-2"></i>
                    Kembalikan ke Pending
                  </span>
                </button>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
              <i class="bi bi-x-circle me-1"></i>
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getVotingDetails, updateVoteStatus } from '@/api/adminVoting'
import { Modal } from 'bootstrap'
import Swal from 'sweetalert2'

export default {
  name: 'AdminVotingView',
  data() {
    return {
      loading: false,
      updating: false,
      error: null,
      searchQuery: '',
      currentTab: 'bem',
      filters: {
        status: '',
        page: 1,
        limit: 10
      },
      votingData: {
        bem: [],
        blm: []
      },
      stats: {
        bem: { pending: 0, confirmed: 0, revoked: 0, total: 0 },
        blmIf: { pending: 0, confirmed: 0, revoked: 0, total: 0 },
        blmSi: { pending: 0, confirmed: 0, revoked: 0, total: 0 }
      },
      pagination: {
        currentPage: 1,
        totalPages: 1,
        totalVotes: 0
      },
      selectedVote: null,
      selectedVoteType: null,
      showMahasiswaData: false,
      updateForm: {
        status: '',
        notes: ''
      },
      verificationModal: null
    }
  },
  computed: {
    blmIfData() {
      return this.votingData.blm.filter(vote => vote.voter.prodi === 'Informatika')
    },
    blmSiData() {
      return this.votingData.blm.filter(vote => vote.voter.prodi === 'Sistem Informasi')
    },
    currentTabStats() {
      if (this.currentTab === 'bem') return this.stats.bem
      if (this.currentTab === 'blm-if') return this.stats.blmIf
      if (this.currentTab === 'blm-si') return this.stats.blmSi
      return { pending: 0, confirmed: 0, revoked: 0, total: 0 }
    },
    filteredBemData() {
      return this.votingData.bem
    },
    filteredBlmIfData() {
      return this.blmIfData
    },
    filteredBlmSiData() {
      return this.blmSiData
    },
    visiblePages() {
      const pages = []
      const total = this.pagination.totalPages
      const current = this.pagination.currentPage
      
      if (total <= 7) {
        for (let i = 1; i <= total; i++) {
          pages.push(i)
        }
      } else {
        if (current <= 4) {
          for (let i = 1; i <= 5; i++) pages.push(i)
          pages.push('...')
          pages.push(total)
        } else if (current >= total - 3) {
          pages.push(1)
          pages.push('...')
          for (let i = total - 4; i <= total; i++) pages.push(i)
        } else {
          pages.push(1)
          pages.push('...')
          for (let i = current - 1; i <= current + 1; i++) pages.push(i)
          pages.push('...')
          pages.push(total)
        }
      }
      
      return pages
    }
  },
  mounted() {
    this.loadVotingData()
    this.verificationModal = new Modal(document.getElementById('verificationModal'))
  },
  methods: {
    changeTab(tab) {
      this.currentTab = tab
    },

    searchVotes() {
      this.filters.page = 1 // Reset to page 1 on search
      this.loadVotingData()
    },

    async markAsInvalid(vote) {
      const result = await Swal.fire({
        title: 'Konfirmasi Suara Tidak Sah',
        text: `Apakah Anda yakin ingin menandai suara dari ${vote.voter.name} (${vote.voter.npm}) sebagai TIDAK SAH? Tindakan ini akan membatalkan suara BEM dan BLM dari pemilih ini.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Ya, Tandai Tidak Sah',
        cancelButtonText: 'Batal'
      })

      if (result.isConfirmed) {
        try {
          this.loading = true
          await updateVoteStatus({
            e_receipt: vote.e_receipt,
            status: 'revoked'
          })

          await Swal.fire(
            'Berhasil!',
            'Suara berhasil ditandai sebagai tidak sah.',
            'success'
          )
          
          this.loadVotingData()
        } catch (error) {
          console.error('Error marking invalid:', error)
          Swal.fire(
            'Gagal!',
            error.message || 'Terjadi kesalahan saat memproses data',
            'error'
          )
        } finally {
          this.loading = false
        }
      }
    },

    async loadVotingData() {
      this.loading = true
      this.error = null

      try {
        const params = {
          status: this.filters.status || undefined,
          prodi: this.filters.prodi || undefined,
          search: this.searchQuery || undefined,
          page: this.filters.page,
          limit: this.filters.limit
        }

        const response = await getVotingDetails(params)

        if (response.success) {
          // Transform response data structure
          this.votingData = {
            bem: response.data.bem_votes?.data || [],
            blm: response.data.blm_votes?.data || []
          }

          // Set pagination from BEM votes (or use BLM if BEM is empty)
          const bemVotes = response.data.bem_votes
          const blmVotes = response.data.blm_votes
          
          this.pagination = {
            currentPage: bemVotes?.page || blmVotes?.page || 1,
            totalPages: bemVotes?.total_pages || blmVotes?.total_pages || 1,
            totalVotes: (bemVotes?.total || 0) + (blmVotes?.total || 0)
          }

          // Calculate stats per tab
          this.calculateStatsPerTab()
        }
      } catch (error) {
        console.error('Error loading voting data:', error)
        this.error = error.message || 'Gagal memuat data voting'
        
        Swal.fire({
          icon: 'error',
          title: 'Gagal Memuat Data',
          text: error.message || 'Terjadi kesalahan saat memuat data voting',
          confirmButtonColor: '#667eea'
        })
      } finally {
        this.loading = false
      }
    },

    calculateStatsPerTab() {
      // Reset all stats
      this.stats = {
        bem: { pending: 0, confirmed: 0, revoked: 0, total: 0 },
        blmIf: { pending: 0, confirmed: 0, revoked: 0, total: 0 },
        blmSi: { pending: 0, confirmed: 0, revoked: 0, total: 0 }
      }

      // Calculate BEM stats
      this.votingData.bem.forEach(vote => {
        if (vote.status === 'pending') this.stats.bem.pending++
        else if (vote.status === 'confirmed') this.stats.bem.confirmed++
        else if (vote.status === 'revoked') this.stats.bem.revoked++
        this.stats.bem.total++
      })

      // Calculate BLM stats
      this.votingData.blm.forEach(vote => {
        const isIF = vote.voter.prodi === 'Informatika'
        const target = isIF ? this.stats.blmIf : this.stats.blmSi
        
        if (vote.status === 'pending') target.pending++
        else if (vote.status === 'confirmed') target.confirmed++
        else if (vote.status === 'revoked') target.revoked++
        target.total++
      })
    },

    openVerificationModal(vote, type) {
      this.selectedVote = vote
      this.selectedVoteType = type
      this.showMahasiswaData = false
      this.updateForm = {
        status: '',
        notes: ''
      }
      this.verificationModal.show()
    },

    toggleMahasiswaVisibility() {
      this.showMahasiswaData = !this.showMahasiswaData
    },

    async confirmVote() {
      const result = await Swal.fire({
        title: 'Konfirmasi Suara Sah',
        text: 'Anda yakin ingin mengkonfirmasi suara ini sebagai SAH?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#48bb78',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Ya, Sah',
        cancelButtonText: 'Batal'
      })

      if (!result.isConfirmed) return

      this.updating = true
      this.updateForm.status = 'confirmed'

      try {
        const data = {
          e_receipt: this.selectedVote.e_receipt,
          status: 'confirmed',
          notes: 'Suara dikonfirmasi sebagai sah'
        }

        const response = await updateVoteStatus(data)

        if (response.success) {
          // Update local data tanpa reload
          this.updateLocalVoteStatus(this.selectedVote.e_receipt, 'confirmed')
          
          await Swal.fire({
            icon: 'success',
            title: 'Berhasil!',
            text: 'Suara berhasil dikonfirmasi sebagai SAH',
            confirmButtonColor: '#667eea',
            timer: 2000,
            timerProgressBar: true
          })
          
          this.verificationModal.hide()
        }
      } catch (error) {
        console.error('Error confirming vote:', error)
        Swal.fire({
          icon: 'error',
          title: 'Gagal!',
          text: error.message || 'Gagal mengkonfirmasi suara',
          confirmButtonColor: '#667eea'
        })
      } finally {
        this.updating = false
        this.updateForm.status = ''
      }
    },

    async revokeVote() {
      const result = await Swal.fire({
        title: 'Batalkan Suara',
        html: `
          <p>Anda yakin ingin menyatakan suara ini <strong>TIDAK SAH</strong>?</p>
          <div class="alert alert-warning text-start mt-3">
            <i class="bi bi-exclamation-triangle me-2"></i>
            <strong>Perhatian:</strong> Suara BEM dan BLM dari pemilih yang sama akan otomatis di-revoke juga.
          </div>
        `,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#f56565',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Ya, Tidak Sah',
        cancelButtonText: 'Batal',
        width: '550px'
      })

      if (!result.isConfirmed) return

      this.updating = true
      this.updateForm.status = 'revoked'

      try {
        const data = {
          e_receipt: this.selectedVote.e_receipt,
          status: 'revoked',
          notes: 'Suara dinyatakan tidak sah'
        }

        const response = await updateVoteStatus(data)

        if (response.success) {
          // Get paired vote info if any
          const pairedVote = response.data.paired_vote_cascaded
          
          // Update local data tanpa reload
          this.updateLocalVoteStatus(this.selectedVote.e_receipt, 'revoked')
          
          // If there's a paired vote, also update it
          if (pairedVote && pairedVote.e_receipt) {
            this.updateLocalVoteStatus(pairedVote.e_receipt, 'revoked')
          }
          
          await Swal.fire({
            icon: 'success',
            title: 'Berhasil!',
            html: pairedVote 
              ? `Suara berhasil dinyatakan TIDAK SAH<br><small class="text-muted">Suara ${pairedVote.type} juga otomatis di-revoke</small>` 
              : 'Suara berhasil dinyatakan TIDAK SAH',
            confirmButtonColor: '#667eea',
            timer: 2500,
            timerProgressBar: true
          })
          
          this.verificationModal.hide()
        }
      } catch (error) {
        console.error('Error revoking vote:', error)
        Swal.fire({
          icon: 'error',
          title: 'Gagal!',
          text: error.message || 'Gagal membatalkan suara',
          confirmButtonColor: '#667eea'
        })
      } finally {
        this.updating = false
        this.updateForm.status = ''
      }
    },

    async returnToPending() {
      const currentStatus = this.selectedVote.status === 'confirmed' ? 'SAH' : 'TIDAK SAH'
      
      const result = await Swal.fire({
        title: 'Kembalikan ke Pending',
        html: `
          <p>Anda yakin ingin mengembalikan suara dari status <strong>${currentStatus}</strong> ke <strong>PENDING</strong>?</p>
          <div class="alert alert-info text-start mt-3">
            <i class="bi bi-info-circle me-2"></i>
            Suara akan dikembalikan ke status menunggu verifikasi.
          </div>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#f59e0b',
        cancelButtonColor: '#64748b',
        confirmButtonText: 'Ya, Kembalikan',
        cancelButtonText: 'Batal',
        width: '550px'
      })

      if (!result.isConfirmed) return

      this.updating = true
      this.updateForm.status = 'pending'

      try {
        const data = {
          e_receipt: this.selectedVote.e_receipt,
          status: 'pending',
          notes: 'Suara dikembalikan ke status pending'
        }

        const response = await updateVoteStatus(data)

        if (response.success) {
          // Update local data tanpa reload
          this.updateLocalVoteStatus(this.selectedVote.e_receipt, 'pending')
          
          await Swal.fire({
            icon: 'success',
            title: 'Berhasil!',
            text: 'Suara berhasil dikembalikan ke status PENDING',
            confirmButtonColor: '#667eea',
            timer: 2000,
            timerProgressBar: true
          })
          
          this.verificationModal.hide()
        }
      } catch (error) {
        console.error('Error returning to pending:', error)
        Swal.fire({
          icon: 'error',
          title: 'Gagal!',
          text: error.message || 'Gagal mengembalikan suara ke pending',
          confirmButtonColor: '#667eea'
        })
      } finally {
        this.updating = false
        this.updateForm.status = ''
      }
    },

    updateLocalVoteStatus(eReceipt, newStatus) {
      // Update BEM votes
      const bemVote = this.votingData.bem.find(v => v.e_receipt === eReceipt)
      if (bemVote) {
        const oldStatus = bemVote.status
        bemVote.status = newStatus
        
        // Update stats untuk BEM
        if (this.stats.bem[oldStatus] > 0) this.stats.bem[oldStatus]--
        this.stats.bem[newStatus]++
      }
      
      // Update BLM votes
      const blmVote = this.votingData.blm.find(v => v.e_receipt === eReceipt)
      if (blmVote) {
        const oldStatus = blmVote.status
        blmVote.status = newStatus
        
        // Update stats untuk BLM IF atau SI
        const targetStats = blmVote.voter.prodi === 'Informatika' ? this.stats.blmIf : this.stats.blmSi
        if (targetStats[oldStatus] > 0) targetStats[oldStatus]--
        targetStats[newStatus]++
      }
      
      // Update selected vote juga
      if (this.selectedVote && this.selectedVote.e_receipt === eReceipt) {
        this.selectedVote.status = newStatus
      }
    },

    changePage(page) {
      if (page < 1 || page > this.pagination.totalPages || page === '...') return
      this.filters.page = page
      this.loadVotingData()
    },

    maskData(data) {
      if (!data) return '••••••••'
      const text = String(data)
      
      // Khusus untuk email, buka bagian setelah @
      if (text.includes('@')) {
        const [localPart, domain] = text.split('@')
        if (localPart.length <= 2) {
          return '•'.repeat(localPart.length) + '@' + domain
        }
        const start = localPart[0]
        const end = localPart[localPart.length - 1]
        const maskedLength = localPart.length - 2
        return start + '•'.repeat(maskedLength) + end + '@' + domain
      }
      
      const length = text.length
      
      // Jika data terlalu pendek, mask semua
      if (length <= 2) {
        return '•'.repeat(length)
      }
      
      // Tampilkan hanya karakter pertama dan terakhir, sisanya di-mask
      const start = text[0]
      const end = text[length - 1]
      const maskedLength = length - 2
      
      return start + '•'.repeat(maskedLength) + end
    },

    maskAngkatan(angkatan) {
      if (!angkatan) return '••••'
      const text = String(angkatan)
      
      // Khusus untuk angkatan (format 4 digit tahun: 2022 -> 2***)
      if (text.length === 4) {
        return text[0] + '•••'
      }
      
      // Fallback untuk format lain
      if (text.length <= 1) {
        return '•'.repeat(text.length)
      }
      
      return text[0] + '•'.repeat(text.length - 1)
    },

    getStatusBadgeClass(status) {
      const classes = {
        pending: 'badge bg-warning',
        confirmed: 'badge bg-success',
        revoked: 'badge bg-danger'
      }
      return classes[status] || 'badge bg-secondary'
    },

    getStatusIcon(status) {
      const icons = {
        pending: 'bi bi-hourglass-split',
        confirmed: 'bi bi-check-circle-fill',
        revoked: 'bi bi-x-circle-fill'
      }
      return icons[status] || 'bi bi-question-circle'
    },

    getStatusText(status) {
      const texts = {
        pending: 'Pending',
        confirmed: 'Confirmed',
        revoked: 'Revoked'
      }
      return texts[status] || status
    },

    getMahasiswaStatusBadge(status) {
      const badges = {
        dps: 'badge bg-info',
        dpt: 'badge bg-success',
        voted: 'badge bg-primary',
        tidak_mendaftar: 'badge bg-warning',
        tidak_memilih: 'badge bg-secondary',
        suara_tidak_sah: 'badge bg-danger'
      }
      return badges[status] || 'badge bg-secondary'
    },

    formatMahasiswaStatus(status) {
      const statusMap = {
        dps: 'DPS',
        dpt: 'DPT',
        voted: 'Sudah Memilih',
        tidak_mendaftar: 'Tidak Mendaftar',
        tidak_memilih: 'Tidak Memilih',
        suara_tidak_sah: 'Suara Tidak Sah'
      }
      return statusMap[status] || status
    },

    formatDate(timestamp) {
      if (!timestamp) return '-'
      const date = new Date(timestamp)
      return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    },

    formatTime(timestamp) {
      if (!timestamp) return '-'
      const date = new Date(timestamp)
      return date.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    },

    formatDateTime(timestamp) {
      if (!timestamp) return '-'
      const date = new Date(timestamp)
      return date.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    }
  }
}
</script>

<style scoped>
.admin-page {
  padding: 1.5rem;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header h2 {
  color: #2c3e50;
  font-weight: 700;
}

.stats-card {
  border-radius: 12px;
  padding: 1.5rem;
  color: white;
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.2s;
}

.stats-card:hover {
  transform: translateY(-2px);
}

.stats-icon {
  font-size: 2.5rem;
  opacity: 0.9;
}

.stats-content h3 {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
}

.stats-content p {
  margin: 0;
  opacity: 0.95;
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

.bg-gradient-info {
  background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%);
}

.bg-gradient-dark {
  background: linear-gradient(135deg, #4a5568 0%, #2d3748 100%);
}

.nav-tabs-custom {
  border-bottom: 2px solid #e2e8f0;
}

.nav-tabs-custom .nav-link {
  border: none;
  color: #64748b;
  font-weight: 600;
  padding: 1rem 1.5rem;
  transition: all 0.3s;
}

.nav-tabs-custom .nav-link:hover {
  color: #667eea;
  background-color: #f8fafc;
}

.nav-tabs-custom .nav-link.active {
  color: #667eea;
  background-color: transparent;
  border-bottom: 3px solid #667eea;
}

.table thead th {
  font-weight: 600;
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.5px;
  color: #64748b;
  border-bottom: 2px solid #e2e8f0;
}

.candidate-number {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
  flex-shrink: 0;
}

.card {
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  border-bottom: 1px solid #e2e8f0;
}

.btn {
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s;
}

.btn:hover {
  transform: translateY(-1px);
}

.badge {
  padding: 0.5rem 0.75rem;
  font-weight: 600;
  border-radius: 6px;
}

.modal-content {
  border-radius: 12px;
  border: none;
}

.modal-header {
  border-bottom: 1px solid #e2e8f0;
}

.modal-footer {
  border-top: 1px solid #e2e8f0;
}

code {
  background-color: #f1f5f9;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.9rem;
}

.btn-success:hover:not(:disabled) {
  background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
  border-color: #38a169;
  box-shadow: 0 4px 12px rgba(72, 187, 120, 0.3);
}

.btn-danger:hover:not(:disabled) {
  background: linear-gradient(135deg, #fc8181 0%, #f56565 100%);
  border-color: #f56565;
  box-shadow: 0 4px 12px rgba(252, 129, 129, 0.3);
}

.btn-secondary:hover:not(:disabled) {
  background-color: #4a5568;
  border-color: #4a5568;
}

.grow {
  flex-grow: 1;
}
</style>
