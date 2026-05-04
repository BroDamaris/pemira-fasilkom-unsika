<template>
  <div class="admin-page">
    <div class="page-header mb-4">
      <h2 class="mb-2">
        <i class="bi bi-people me-2"></i>
        Kelola Kandidat
      </h2>
      <p class="text-muted mb-0">Manajemen data kandidat BEM, BLM Informatika, dan BLM Sistem Informasi</p>
    </div>

    <!-- Tabs Navigation -->
    <div class="tabs-wrapper mb-4">
      <ul class="nav nav-pills custom-tabs" role="tablist">
        <li class="nav-item" role="presentation">
          <button 
            class="nav-link" 
            :class="{ active: activeTab === 'bem' }"
            @click="activeTab = 'bem'"
            type="button"
          >
            <i class="bi bi-trophy me-2"></i>
            BEM
          </button>
        </li>
        <li class="nav-item" role="presentation">
          <button 
            class="nav-link" 
            :class="{ active: activeTab === 'blm-if' }"
            @click="activeTab = 'blm-if'"
            type="button"
          >
            <i class="bi bi-code-square me-2"></i>
            BLM Informatika
          </button>
        </li>
        <li class="nav-item" role="presentation">
          <button 
            class="nav-link" 
            :class="{ active: activeTab === 'blm-si' }"
            @click="activeTab = 'blm-si'"
            type="button"
          >
            <i class="bi bi-database me-2"></i>
            BLM Sistem Informasi
          </button>
        </li>
      </ul>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p class="mt-3 text-muted">Memuat data kandidat...</p>
    </div>

    <!-- Tab Content -->
    <div v-else class="tab-content">
      <!-- BEM Tab -->
      <div v-show="activeTab === 'bem'">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
          <h4 class="mb-0">
            <i class="bi bi-trophy me-2"></i>
            Kandidat BEM
          </h4>
          <button class="btn btn-primary btn-hover w-100 w-md-auto" @click="openAddModal('bem')">
            <i class="bi bi-plus-lg me-2"></i>
            Tambah Kandidat BEM
          </button>
        </div>

        <!-- BEM Candidates Table -->
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div v-if="bemCandidates.length === 0" class="text-center py-5">
              <i class="bi bi-inbox display-4 text-muted"></i>
              <p class="mt-3 text-muted">Belum ada kandidat BEM</p>
            </div>
            <div v-else>
              <!-- Search Box -->
              <div class="mb-3">
                <input 
                  type="text" 
                  class="form-control search-input" 
                  v-model="bemSearchQuery"
                  placeholder="🔍 Cari kandidat BEM..."
                >
              </div>
              
              <!-- Desktop Table -->
              <div class="table-responsive d-none d-md-block">
                <table class="table table-hover datatable-custom">
                  <thead>
                    <tr>
                      <th @click="sortBEM('nomorUrut')" class="sortable">
                        No. Urut
                        <i class="bi" :class="getSortIcon('bem', 'nomorUrut')"></i>
                      </th>
                      <th>Foto</th>
                      <th @click="sortBEM('full_name1')" class="sortable">
                        Nama Kandidat
                        <i class="bi" :class="getSortIcon('bem', 'full_name1')"></i>
                      </th>
                      <th>NPM</th>
                      <th>Prodi</th>
                      <th @click="sortBEM('isActive')" class="sortable">
                        Status
                        <i class="bi" :class="getSortIcon('bem', 'isActive')"></i>
                      </th>
                      <th class="text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="candidate in paginatedBEMCandidates" :key="candidate.id">
                      <td><span class="badge bg-primary">{{ candidate.nomorUrut }}</span></td>
                      <td>
                        <div class="photo-box" :class="{ 'no-photo': !candidate.photoUrl }">
                          <img 
                            v-if="candidate.photoUrl" 
                            :src="candidate.photoUrl" 
                            alt="Photo"
                          >
                          <i v-else class="bi bi-person-fill"></i>
                        </div>
                      </td>
                      <td>
                        <div class="fw-bold">{{ candidate.full_name1 }}</div>
                        <div v-if="candidate.full_name2" class="text-muted small">{{ candidate.full_name2 }}</div>
                      </td>
                      <td>
                        <div>{{ candidate.npm1 }}</div>
                        <div v-if="candidate.npm2" class="text-muted small">{{ candidate.npm2 }}</div>
                      </td>
                      <td>
                        <div>{{ candidate.prodi1 }}</div>
                        <div v-if="candidate.prodi2" class="text-muted small">{{ candidate.prodi2 }}</div>
                      </td>
                      <td>
                        <span class="badge" :class="candidate.isActive ? 'bg-success' : 'bg-secondary'">
                          {{ candidate.isActive ? 'Aktif' : 'Nonaktif' }}
                        </span>
                      </td>
                      <td class="text-center">
                        <button 
                          class="btn btn-sm btn-info me-1" 
                          @click="viewCandidate(candidate, 'bem')"
                          title="Lihat Detail"
                        >
                          <i class="bi bi-eye"></i>
                        </button>
                        <button 
                          class="btn btn-sm btn-warning me-1" 
                          @click="openEditModal(candidate, 'bem')"
                          title="Edit"
                        >
                          <i class="bi bi-pencil"></i>
                        </button>
                        <button 
                          class="btn btn-sm btn-danger" 
                          @click="confirmDelete(candidate, 'bem')"
                          title="Hapus"
                        >
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Mobile Cards -->
              <div class="d-md-none">
                <div v-for="candidate in paginatedBEMCandidates" :key="candidate.id" class="candidate-card mb-3">
                  <div class="candidate-card-header">
                    <div class="d-flex align-items-center gap-3">
                      <div class="photo-box-mobile" :class="{ 'no-photo': !candidate.photoUrl }">
                        <img 
                          v-if="candidate.photoUrl" 
                          :src="candidate.photoUrl" 
                          alt="Photo"
                        >
                        <i v-else class="bi bi-person-fill"></i>
                      </div>
                      <div class="grow">
                        <div class="d-flex align-items-center gap-2 mb-1">
                          <span class="badge bg-primary">{{ candidate.nomorUrut }}</span>
                          <span class="badge" :class="candidate.isActive ? 'bg-success' : 'bg-secondary'">
                            {{ candidate.isActive ? 'Aktif' : 'Nonaktif' }}
                          </span>
                        </div>
                        <div class="fw-bold">{{ candidate.full_name1 }}</div>
                        <div v-if="candidate.full_name2" class="text-muted small">{{ candidate.full_name2 }}</div>
                      </div>
                    </div>
                  </div>
                  <div class="candidate-card-body">
                    <div class="info-row">
                      <span class="info-label"><i class="bi bi-credit-card me-1"></i>NPM:</span>
                      <span class="info-value">
                        <div>{{ candidate.npm1 }}</div>
                        <div v-if="candidate.npm2" class="text-muted small">{{ candidate.npm2 }}</div>
                      </span>
                    </div>
                    <div class="info-row">
                      <span class="info-label"><i class="bi bi-building me-1"></i>Prodi:</span>
                      <span class="info-value">
                        <div>{{ candidate.prodi1 }}</div>
                        <div v-if="candidate.prodi2" class="text-muted small">{{ candidate.prodi2 }}</div>
                      </span>
                    </div>
                  </div>
                  <div class="candidate-card-footer">
                    <button 
                      class="btn btn-sm btn-info grow" 
                      @click="viewCandidate(candidate, 'bem')"
                    >
                      <i class="bi bi-eye me-1"></i>Detail
                    </button>
                    <button 
                      class="btn btn-sm btn-warning grow" 
                      @click="openEditModal(candidate, 'bem')"
                    >
                      <i class="bi bi-pencil me-1"></i>Edit
                    </button>
                    <button 
                      class="btn btn-sm btn-danger grow" 
                      @click="confirmDelete(candidate, 'bem')"
                    >
                      <i class="bi bi-trash me-1"></i>Hapus
                    </button>
                  </div>
                </div>
              </div>
              
              <!-- Pagination -->
              <div class="d-flex flex-column flex-md-row justify-content-between align-items-center mt-3 gap-3">
                <div class="datatable-info">
                  Menampilkan {{ bemPaginationStart }} - {{ bemPaginationEnd }} dari {{ filteredBEMCandidates.length }} data
                </div>
                <div class="datatable-pagination">
                  <button 
                    class="btn btn-sm btn-outline-primary me-1" 
                    @click="bemCurrentPage--"
                    :disabled="bemCurrentPage === 1"
                  >
                    <i class="bi bi-chevron-left"></i>
                  </button>
                  <span class="px-3">Halaman {{ bemCurrentPage }} dari {{ bemTotalPages }}</span>
                  <button 
                    class="btn btn-sm btn-outline-primary ms-1" 
                    @click="bemCurrentPage++"
                    :disabled="bemCurrentPage === bemTotalPages"
                  >
                    <i class="bi bi-chevron-right"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- BLM Informatika Tab -->
      <div v-show="activeTab === 'blm-if'">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
          <h4 class="mb-0">
            <i class="bi bi-code-square me-2"></i>
            Kandidat BLM Informatika
          </h4>
          <button class="btn btn-primary btn-hover w-100 w-md-auto" @click="openAddModal('blm', 'Informatika')">
            <i class="bi bi-plus-lg me-2"></i>
            Tambah Kandidat BLM IF
          </button>
        </div>

        <!-- BLM IF Candidates Table -->
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div v-if="blmInformatikaCandidates.length === 0" class="text-center py-5">
              <i class="bi bi-inbox display-4 text-muted"></i>
              <p class="mt-3 text-muted">Belum ada kandidat BLM Informatika</p>
            </div>
            <div v-else>
              <!-- Search Box -->
              <div class="mb-3">
                <input 
                  type="text" 
                  class="form-control search-input" 
                  v-model="blmIfSearchQuery"
                  placeholder="🔍 Cari kandidat BLM Informatika..."
                >
              </div>
              
              <!-- Desktop Table -->
              <div class="table-responsive d-none d-md-block">
                <table class="table table-hover datatable-custom">
                  <thead>
                    <tr>
                      <th @click="sortBLMIF('nomorUrut')" class="sortable">
                        No. Urut
                        <i class="bi" :class="getSortIcon('blm-if', 'nomorUrut')"></i>
                      </th>
                      <th>Foto</th>
                      <th @click="sortBLMIF('full_name')" class="sortable">
                        Nama
                        <i class="bi" :class="getSortIcon('blm-if', 'full_name')"></i>
                      </th>
                      <th>NPM</th>
                      <th>Angkatan</th>
                      <th @click="sortBLMIF('isActive')" class="sortable">
                        Status
                        <i class="bi" :class="getSortIcon('blm-if', 'isActive')"></i>
                      </th>
                      <th class="text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="candidate in paginatedBLMIFCandidates" :key="candidate.id">
                      <td><span class="badge bg-primary">{{ candidate.nomorUrut }}</span></td>
                      <td>
                        <div class="photo-box" :class="{ 'no-photo': !candidate.photoUrl }">
                          <img 
                            v-if="candidate.photoUrl" 
                            :src="candidate.photoUrl" 
                            alt="Photo"
                          >
                          <i v-else class="bi bi-person-fill"></i>
                        </div>
                      </td>
                      <td class="fw-bold">{{ candidate.full_name }}</td>
                      <td>{{ candidate.npm }}</td>
                      <td>{{ candidate.angkatan }}</td>
                      <td>
                        <span class="badge" :class="candidate.isActive ? 'bg-success' : 'bg-secondary'">
                          {{ candidate.isActive ? 'Aktif' : 'Nonaktif' }}
                        </span>
                      </td>
                      <td class="text-center">
                        <button 
                          class="btn btn-sm btn-info me-1" 
                          @click="viewCandidate(candidate, 'blm')"
                          title="Lihat Detail"
                        >
                          <i class="bi bi-eye"></i>
                        </button>
                        <button 
                          class="btn btn-sm btn-warning me-1" 
                          @click="openEditModal(candidate, 'blm')"
                          title="Edit"
                        >
                          <i class="bi bi-pencil"></i>
                        </button>
                        <button 
                          class="btn btn-sm btn-danger" 
                          @click="confirmDelete(candidate, 'blm')"
                          title="Hapus"
                        >
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Mobile Cards -->
              <div class="d-md-none">
                <div v-for="candidate in paginatedBLMIFCandidates" :key="candidate.id" class="candidate-card mb-3">
                  <div class="candidate-card-header">
                    <div class="d-flex align-items-center gap-3">
                      <div class="photo-box-mobile" :class="{ 'no-photo': !candidate.photoUrl }">
                        <img 
                          v-if="candidate.photoUrl" 
                          :src="candidate.photoUrl" 
                          alt="Photo"
                        >
                        <i v-else class="bi bi-person-fill"></i>
                      </div>
                      <div class="grow">
                        <div class="d-flex align-items-center gap-2 mb-1">
                          <span class="badge bg-primary">{{ candidate.nomorUrut }}</span>
                          <span class="badge" :class="candidate.isActive ? 'bg-success' : 'bg-secondary'">
                            {{ candidate.isActive ? 'Aktif' : 'Nonaktif' }}
                          </span>
                        </div>
                        <div class="fw-bold">{{ candidate.full_name }}</div>
                      </div>
                    </div>
                  </div>
                  <div class="candidate-card-body">
                    <div class="info-row">
                      <span class="info-label"><i class="bi bi-credit-card me-1"></i>NPM:</span>
                      <span class="info-value">{{ candidate.npm }}</span>
                    </div>
                    <div class="info-row">
                      <span class="info-label"><i class="bi bi-calendar me-1"></i>Angkatan:</span>
                      <span class="info-value">{{ candidate.angkatan }}</span>
                    </div>
                  </div>
                  <div class="candidate-card-footer">
                    <button 
                      class="btn btn-sm btn-info grow" 
                      @click="viewCandidate(candidate, 'blm')"
                    >
                      <i class="bi bi-eye me-1"></i>Detail
                    </button>
                    <button 
                      class="btn btn-sm btn-warning grow" 
                      @click="openEditModal(candidate, 'blm')"
                    >
                      <i class="bi bi-pencil me-1"></i>Edit
                    </button>
                    <button 
                      class="btn btn-sm btn-danger grow" 
                      @click="confirmDelete(candidate, 'blm')"
                    >
                      <i class="bi bi-trash me-1"></i>Hapus
                    </button>
                  </div>
                </div>
              </div>
              
              <!-- Pagination -->
              <div class="d-flex flex-column flex-md-row justify-content-between align-items-center mt-3 gap-3">
                <div class="datatable-info">
                  Menampilkan {{ blmIfPaginationStart }} - {{ blmIfPaginationEnd }} dari {{ filteredBLMIFCandidates.length }} data
                </div>
                <div class="datatable-pagination">
                  <button 
                    class="btn btn-sm btn-outline-primary me-1" 
                    @click="blmIfCurrentPage--"
                    :disabled="blmIfCurrentPage === 1"
                  >
                    <i class="bi bi-chevron-left"></i>
                  </button>
                  <span class="px-3">Halaman {{ blmIfCurrentPage }} dari {{ blmIfTotalPages }}</span>
                  <button 
                    class="btn btn-sm btn-outline-primary ms-1" 
                    @click="blmIfCurrentPage++"
                    :disabled="blmIfCurrentPage === blmIfTotalPages"
                  >
                    <i class="bi bi-chevron-right"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- BLM Sistem Informasi Tab -->
      <div v-show="activeTab === 'blm-si'">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center mb-4 gap-3">
          <h4 class="mb-0">
            <i class="bi bi-database me-2"></i>
            Kandidat BLM Sistem Informasi
          </h4>
          <button class="btn btn-primary btn-hover w-100 w-md-auto" @click="openAddModal('blm', 'Sistem Informasi')">
            <i class="bi bi-plus-lg me-2"></i>
            Tambah Kandidat BLM SI
          </button>
        </div>

        <!-- BLM SI Candidates Table -->
        <div class="card border-0 shadow-sm">
          <div class="card-body">
            <div v-if="blmSistemInformasiCandidates.length === 0" class="text-center py-5">
              <i class="bi bi-inbox display-4 text-muted"></i>
              <p class="mt-3 text-muted">Belum ada kandidat BLM Sistem Informasi</p>
            </div>
            <div v-else>
              <!-- Search Box -->
              <div class="mb-3">
                <input 
                  type="text" 
                  class="form-control search-input" 
                  v-model="blmSiSearchQuery"
                  placeholder="🔍 Cari kandidat BLM Sistem Informasi..."
                >
              </div>
              
              <!-- Desktop Table -->
              <div class="table-responsive d-none d-md-block">
                <table class="table table-hover datatable-custom">
                  <thead>
                    <tr>
                      <th @click="sortBLMSI('nomorUrut')" class="sortable">
                        No. Urut
                        <i class="bi" :class="getSortIcon('blm-si', 'nomorUrut')"></i>
                      </th>
                      <th>Foto</th>
                      <th @click="sortBLMSI('full_name')" class="sortable">
                        Nama
                        <i class="bi" :class="getSortIcon('blm-si', 'full_name')"></i>
                      </th>
                      <th>NPM</th>
                      <th>Angkatan</th>
                      <th @click="sortBLMSI('isActive')" class="sortable">
                        Status
                        <i class="bi" :class="getSortIcon('blm-si', 'isActive')"></i>
                      </th>
                      <th class="text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="candidate in paginatedBLMSICandidates" :key="candidate.id">
                      <td><span class="badge bg-primary">{{ candidate.nomorUrut }}</span></td>
                      <td>
                        <div class="photo-box" :class="{ 'no-photo': !candidate.photoUrl }">
                          <img 
                            v-if="candidate.photoUrl" 
                            :src="candidate.photoUrl" 
                            alt="Photo"
                          >
                          <i v-else class="bi bi-person-fill"></i>
                        </div>
                      </td>
                      <td class="fw-bold">{{ candidate.full_name }}</td>
                      <td>{{ candidate.npm }}</td>
                      <td>{{ candidate.angkatan }}</td>
                      <td>
                        <span class="badge" :class="candidate.isActive ? 'bg-success' : 'bg-secondary'">
                          {{ candidate.isActive ? 'Aktif' : 'Nonaktif' }}
                        </span>
                      </td>
                      <td class="text-center">
                        <button 
                          class="btn btn-sm btn-info me-1" 
                          @click="viewCandidate(candidate, 'blm')"
                          title="Lihat Detail"
                        >
                          <i class="bi bi-eye"></i>
                        </button>
                        <button 
                          class="btn btn-sm btn-warning me-1" 
                          @click="openEditModal(candidate, 'blm')"
                          title="Edit"
                        >
                          <i class="bi bi-pencil"></i>
                        </button>
                        <button 
                          class="btn btn-sm btn-danger" 
                          @click="confirmDelete(candidate, 'blm')"
                          title="Hapus"
                        >
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Mobile Cards -->
              <div class="d-md-none">
                <div v-for="candidate in paginatedBLMSICandidates" :key="candidate.id" class="candidate-card mb-3">
                  <div class="candidate-card-header">
                    <div class="d-flex align-items-center gap-3">
                      <div class="photo-box-mobile" :class="{ 'no-photo': !candidate.photoUrl }">
                        <img 
                          v-if="candidate.photoUrl" 
                          :src="candidate.photoUrl" 
                          alt="Photo"
                        >
                        <i v-else class="bi bi-person-fill"></i>
                      </div>
                      <div class="grow">
                        <div class="d-flex align-items-center gap-2 mb-1">
                          <span class="badge bg-primary">{{ candidate.nomorUrut }}</span>
                          <span class="badge" :class="candidate.isActive ? 'bg-success' : 'bg-secondary'">
                            {{ candidate.isActive ? 'Aktif' : 'Nonaktif' }}
                          </span>
                        </div>
                        <div class="fw-bold">{{ candidate.full_name }}</div>
                      </div>
                    </div>
                  </div>
                  <div class="candidate-card-body">
                    <div class="info-row">
                      <span class="info-label"><i class="bi bi-credit-card me-1"></i>NPM:</span>
                      <span class="info-value">{{ candidate.npm }}</span>
                    </div>
                    <div class="info-row">
                      <span class="info-label"><i class="bi bi-calendar me-1"></i>Angkatan:</span>
                      <span class="info-value">{{ candidate.angkatan }}</span>
                    </div>
                  </div>
                  <div class="candidate-card-footer">
                    <button 
                      class="btn btn-sm btn-info grow" 
                      @click="viewCandidate(candidate, 'blm')"
                    >
                      <i class="bi bi-eye me-1"></i>Detail
                    </button>
                    <button 
                      class="btn btn-sm btn-warning grow" 
                      @click="openEditModal(candidate, 'blm')"
                    >
                      <i class="bi bi-pencil me-1"></i>Edit
                    </button>
                    <button 
                      class="btn btn-sm btn-danger grow" 
                      @click="confirmDelete(candidate, 'blm')"
                    >
                      <i class="bi bi-trash me-1"></i>Hapus
                    </button>
                  </div>
                </div>
              </div>
              
              <!-- Pagination -->
              <div class="d-flex flex-column flex-md-row justify-content-between align-items-center mt-3 gap-3">
                <div class="datatable-info">
                  Menampilkan {{ blmSiPaginationStart }} - {{ blmSiPaginationEnd }} dari {{ filteredBLMSICandidates.length }} data
                </div>
                <div class="datatable-pagination">
                  <button 
                    class="btn btn-sm btn-outline-primary me-1" 
                    @click="blmSiCurrentPage--"
                    :disabled="blmSiCurrentPage === 1"
                  >
                    <i class="bi bi-chevron-left"></i>
                  </button>
                  <span class="px-3">Halaman {{ blmSiCurrentPage }} dari {{ blmSiTotalPages }}</span>
                  <button 
                    class="btn btn-sm btn-outline-primary ms-1" 
                    @click="blmSiCurrentPage++"
                    :disabled="blmSiCurrentPage === blmSiTotalPages"
                  >
                    <i class="bi bi-chevron-right"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Modal -->
    <div 
      class="modal fade" 
      :class="{ show: showModal }" 
      :style="{ display: showModal ? 'block' : 'none' }"
      tabindex="-1"
      @click.self="closeModal"
    >
      <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi" :class="isEditMode ? 'bi-pencil' : 'bi-plus-lg'"></i>
              {{ isEditMode ? 'Edit' : 'Tambah' }} Kandidat {{ modalType === 'bem' ? 'BEM' : 'BLM' }}
            </h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="submitForm">
              <!-- BEM Form -->
              <div v-if="modalType === 'bem'">
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label class="form-label">Nomor Urut <span class="text-danger">*</span></label>
                    <input 
                      type="number" 
                      class="form-control" 
                      v-model="formData.nomor_urut" 
                      required
                      min="1"
                    >
                  </div>
                  <div class="col-md-6 mb-3">
                    <label class="form-label">Status</label>
                    <select class="form-select" v-model="formData.is_active">
                      <option value="true">Aktif</option>
                      <option value="false">Nonaktif</option>
                    </select>
                  </div>
                </div>

                <h6 class="mb-3 mt-3"><i class="bi bi-person me-2"></i>Kandidat 1 (Wajib)</h6>
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label class="form-label">Nama Lengkap <span class="text-danger">*</span></label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="formData.full_name1" 
                      required
                    >
                  </div>
                  <div class="col-md-6 mb-3">
                    <label class="form-label">NPM <span class="text-danger">*</span></label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="formData.npm1" 
                      required
                      maxlength="13"
                      placeholder="2306xxxxxxxxx"
                    >
                  </div>
                </div>

                <h6 class="mb-3 mt-3"><i class="bi bi-person me-2"></i>Kandidat 2 (Opsional)</h6>
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label class="form-label">Nama Lengkap</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="formData.full_name2"
                    >
                  </div>
                  <div class="col-md-6 mb-3">
                    <label class="form-label">NPM</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="formData.npm2"
                      maxlength="13"
                      placeholder="2306xxxxxxxxx"
                    >
                  </div>
                </div>

                <div class="mb-3">
                  <label class="form-label">Foto Kandidat</label>
                  <input 
                    type="file" 
                    class="form-control" 
                    @change="handleFileChange"
                    accept="image/*"
                  >
                  <small class="text-muted">Format: JPG, PNG. Max: 10MB</small>
                </div>

                <div class="mb-3">
                  <label class="form-label">Visi</label>
                  <textarea 
                    class="form-control" 
                    v-model="formData.visi" 
                    rows="3"
                  ></textarea>
                </div>

                <div class="mb-3">
                  <label class="form-label">Misi</label>
                  <textarea 
                    class="form-control" 
                    v-model="formData.misi" 
                    rows="4"
                  ></textarea>
                </div>

                <div class="mb-3">
                  <label class="form-label">Program Unggulan</label>
                  <textarea 
                    class="form-control" 
                    v-model="formData.program_unggulan" 
                    rows="3"
                  ></textarea>
                </div>
              </div>

              <!-- BLM Form -->
              <div v-else>
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label class="form-label">Nomor Urut <span class="text-danger">*</span></label>
                    <input 
                      type="number" 
                      class="form-control" 
                      v-model="formData.nomor_urut" 
                      required
                      min="1"
                    >
                  </div>
                  <div class="col-md-6 mb-3">
                    <label class="form-label">Status</label>
                    <select class="form-select" v-model="formData.is_active">
                      <option value="true">Aktif</option>
                      <option value="false">Nonaktif</option>
                    </select>
                  </div>
                </div>

                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label class="form-label">Nama Lengkap <span class="text-danger">*</span></label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="formData.full_name" 
                      required
                    >
                  </div>
                  <div class="col-md-6 mb-3">
                    <label class="form-label">NPM <span class="text-danger">*</span></label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="formData.npm" 
                      required
                      maxlength="13"
                      placeholder="2306xxxxxxxxx"
                    >
                  </div>
                </div>

                <div class="mb-3">
                  <label class="form-label">Prodi <span class="text-danger">*</span></label>
                  <select class="form-select" v-model="formData.prodi" required>
                    <option value="">Pilih Prodi</option>
                    <option value="Informatika">Informatika</option>
                    <option value="Sistem Informasi">Sistem Informasi</option>
                  </select>
                </div>

                <div class="mb-3">
                  <label class="form-label">Foto Kandidat</label>
                  <input 
                    type="file" 
                    class="form-control" 
                    @change="handleFileChange"
                    accept="image/*"
                  >
                  <small class="text-muted">Format: JPG, PNG. Max: 10MB</small>
                </div>

                <div class="mb-3">
                  <label class="form-label">Visi</label>
                  <textarea 
                    class="form-control" 
                    v-model="formData.visi" 
                    rows="3"
                  ></textarea>
                </div>

                <div class="mb-3">
                  <label class="form-label">Misi</label>
                  <textarea 
                    class="form-control" 
                    v-model="formData.misi" 
                    rows="4"
                  ></textarea>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">Batal</button>
            <button 
              type="button" 
              class="btn btn-primary" 
              @click="submitForm"
              :disabled="submitting"
            >
              <span v-if="submitting" class="spinner-border spinner-border-sm me-2"></span>
              {{ isEditMode ? 'Update' : 'Simpan' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- View Detail Modal -->
    <div 
      class="modal fade" 
      :class="{ show: showDetailModal }" 
      :style="{ display: showDetailModal ? 'block' : 'none' }"
      tabindex="-1"
      @click.self="closeDetailModal"
    >
      <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-eye me-2"></i>
              Detail Kandidat
            </h5>
            <button type="button" class="btn-close" @click="closeDetailModal"></button>
          </div>
          <div class="modal-body" v-if="selectedCandidate">
            <div class="text-center mb-4">
              <div class="photo-box-large mx-auto mb-3" :class="{ 'no-photo': !selectedCandidate.photoUrl }">
                <img 
                  v-if="selectedCandidate.photoUrl" 
                  :src="selectedCandidate.photoUrl" 
                  alt="Photo"
                >
                <i v-else class="bi bi-person-fill"></i>
              </div>
              <h4 class="mb-2">
                <span class="badge bg-primary me-2">{{ selectedCandidate.nomorUrut }}</span>
                {{ selectedCandidate.full_name || selectedCandidate.full_name1 }}
              </h4>
              <p v-if="selectedCandidate.full_name2" class="text-muted">{{ selectedCandidate.full_name2 }}</p>
              <span class="badge" :class="selectedCandidate.isActive ? 'bg-success' : 'bg-secondary'">
                {{ selectedCandidate.isActive ? 'Aktif' : 'Nonaktif' }}
              </span>
            </div>

            <div class="row mb-3">
              <div class="col-md-6">
                <strong>NPM:</strong>
                <p>{{ selectedCandidate.npm || selectedCandidate.npm1 }}</p>
                <p v-if="selectedCandidate.npm2" class="text-muted">{{ selectedCandidate.npm2 }}</p>
              </div>
              <div class="col-md-6">
                <strong>Prodi:</strong>
                <p>{{ selectedCandidate.prodi || selectedCandidate.prodi1 }}</p>
                <p v-if="selectedCandidate.prodi2" class="text-muted">{{ selectedCandidate.prodi2 }}</p>
              </div>
            </div>

            <div v-if="selectedCandidate.angkatan || selectedCandidate.angkatan1" class="row mb-3">
              <div class="col-md-6">
                <strong>Angkatan:</strong>
                <p>{{ selectedCandidate.angkatan || selectedCandidate.angkatan1 }}</p>
                <p v-if="selectedCandidate.angkatan2" class="text-muted">{{ selectedCandidate.angkatan2 }}</p>
              </div>
            </div>

            <div v-if="selectedCandidate.visi" class="mb-3">
              <strong>Visi:</strong>
              <p class="text-muted">{{ selectedCandidate.visi }}</p>
            </div>

            <div v-if="selectedCandidate.misi" class="mb-3">
              <strong>Misi:</strong>
              <p class="text-muted" style="white-space: pre-line;">{{ selectedCandidate.misi }}</p>
            </div>

            <div v-if="selectedCandidate.programUnggulan" class="mb-3">
              <strong>Program Unggulan:</strong>
              <p class="text-muted" style="white-space: pre-line;">{{ selectedCandidate.programUnggulan }}</p>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeDetailModal">Tutup</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Backdrop -->
    <div 
      v-if="showModal || showDetailModal" 
      class="modal-backdrop fade show"
      @click="showModal ? closeModal() : closeDetailModal()"
    ></div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { candidatesAPI } from '@/api/candidates'
import Swal from 'sweetalert2'

// State
const activeTab = ref('bem')
const loading = ref(false)
const submitting = ref(false)
const showModal = ref(false)
const showDetailModal = ref(false)
const isEditMode = ref(false)
const modalType = ref('bem') // 'bem' or 'blm'
const selectedCandidate = ref(null)
const editingId = ref(null)

// Data
const bemCandidates = ref([])
const blmCandidates = ref([])

// Datatable State
const bemSearchQuery = ref('')
const blmIfSearchQuery = ref('')
const blmSiSearchQuery = ref('')

const bemCurrentPage = ref(1)
const blmIfCurrentPage = ref(1)
const blmSiCurrentPage = ref(1)

const itemsPerPage = 10

const bemSortKey = ref('nomorUrut')
const bemSortOrder = ref('asc')
const blmIfSortKey = ref('nomorUrut')
const blmIfSortOrder = ref('asc')
const blmSiSortKey = ref('nomorUrut')
const blmSiSortOrder = ref('asc')

// Form Data
const formData = ref({
  nomor_urut: '',
  full_name1: '',
  full_name2: '',
  npm1: '',
  npm2: '',
  full_name: '',
  npm: '',
  prodi: '',
  visi: '',
  misi: '',
  program_unggulan: '',
  is_active: 'true',
  photo: null
})

// Computed - BEM
const blmInformatikaCandidates = computed(() => {
  return blmCandidates.value.filter(c => c.prodi === 'Informatika')
})

const blmSistemInformasiCandidates = computed(() => {
  return blmCandidates.value.filter(c => c.prodi === 'Sistem Informasi')
})

// Filtered & Sorted BEM
const filteredBEMCandidates = computed(() => {
  let filtered = bemCandidates.value

  // Search
  if (bemSearchQuery.value) {
    const query = bemSearchQuery.value.toLowerCase()
    filtered = filtered.filter(c => 
      c.full_name1?.toLowerCase().includes(query) ||
      c.full_name2?.toLowerCase().includes(query) ||
      c.npm1?.includes(query) ||
      c.npm2?.includes(query) ||
      c.prodi1?.toLowerCase().includes(query) ||
      c.prodi2?.toLowerCase().includes(query)
    )
  }

  // Sort
  filtered = [...filtered].sort((a, b) => {
    let aVal = a[bemSortKey.value]
    let bVal = b[bemSortKey.value]

    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase()
      bVal = bVal.toLowerCase()
    }

    if (bemSortOrder.value === 'asc') {
      return aVal > bVal ? 1 : -1
    } else {
      return aVal < bVal ? 1 : -1
    }
  })

  return filtered
})

const bemTotalPages = computed(() => Math.ceil(filteredBEMCandidates.value.length / itemsPerPage))

const paginatedBEMCandidates = computed(() => {
  const start = (bemCurrentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredBEMCandidates.value.slice(start, end)
})

const bemPaginationStart = computed(() => {
  return filteredBEMCandidates.value.length === 0 ? 0 : (bemCurrentPage.value - 1) * itemsPerPage + 1
})

const bemPaginationEnd = computed(() => {
  const end = bemCurrentPage.value * itemsPerPage
  return end > filteredBEMCandidates.value.length ? filteredBEMCandidates.value.length : end
})

// Filtered & Sorted BLM IF
const filteredBLMIFCandidates = computed(() => {
  let filtered = blmInformatikaCandidates.value

  // Search
  if (blmIfSearchQuery.value) {
    const query = blmIfSearchQuery.value.toLowerCase()
    filtered = filtered.filter(c => 
      c.full_name?.toLowerCase().includes(query) ||
      c.npm?.includes(query) ||
      c.angkatan?.includes(query)
    )
  }

  // Sort
  filtered = [...filtered].sort((a, b) => {
    let aVal = a[blmIfSortKey.value]
    let bVal = b[blmIfSortKey.value]

    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase()
      bVal = bVal.toLowerCase()
    }

    if (blmIfSortOrder.value === 'asc') {
      return aVal > bVal ? 1 : -1
    } else {
      return aVal < bVal ? 1 : -1
    }
  })

  return filtered
})

const blmIfTotalPages = computed(() => Math.ceil(filteredBLMIFCandidates.value.length / itemsPerPage))

const paginatedBLMIFCandidates = computed(() => {
  const start = (blmIfCurrentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredBLMIFCandidates.value.slice(start, end)
})

const blmIfPaginationStart = computed(() => {
  return filteredBLMIFCandidates.value.length === 0 ? 0 : (blmIfCurrentPage.value - 1) * itemsPerPage + 1
})

const blmIfPaginationEnd = computed(() => {
  const end = blmIfCurrentPage.value * itemsPerPage
  return end > filteredBLMIFCandidates.value.length ? filteredBLMIFCandidates.value.length : end
})

// Filtered & Sorted BLM SI
const filteredBLMSICandidates = computed(() => {
  let filtered = blmSistemInformasiCandidates.value

  // Search
  if (blmSiSearchQuery.value) {
    const query = blmSiSearchQuery.value.toLowerCase()
    filtered = filtered.filter(c => 
      c.full_name?.toLowerCase().includes(query) ||
      c.npm?.includes(query) ||
      c.angkatan?.includes(query)
    )
  }

  // Sort
  filtered = [...filtered].sort((a, b) => {
    let aVal = a[blmSiSortKey.value]
    let bVal = b[blmSiSortKey.value]

    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase()
      bVal = bVal.toLowerCase()
    }

    if (blmSiSortOrder.value === 'asc') {
      return aVal > bVal ? 1 : -1
    } else {
      return aVal < bVal ? 1 : -1
    }
  })

  return filtered
})

const blmSiTotalPages = computed(() => Math.ceil(filteredBLMSICandidates.value.length / itemsPerPage))

const paginatedBLMSICandidates = computed(() => {
  const start = (blmSiCurrentPage.value - 1) * itemsPerPage
  const end = start + itemsPerPage
  return filteredBLMSICandidates.value.slice(start, end)
})

const blmSiPaginationStart = computed(() => {
  return filteredBLMSICandidates.value.length === 0 ? 0 : (blmSiCurrentPage.value - 1) * itemsPerPage + 1
})

const blmSiPaginationEnd = computed(() => {
  const end = blmSiCurrentPage.value * itemsPerPage
  return end > filteredBLMSICandidates.value.length ? filteredBLMSICandidates.value.length : end
})

// Methods
const sortBEM = (key) => {
  if (bemSortKey.value === key) {
    bemSortOrder.value = bemSortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    bemSortKey.value = key
    bemSortOrder.value = 'asc'
  }
}

const sortBLMIF = (key) => {
  if (blmIfSortKey.value === key) {
    blmIfSortOrder.value = blmIfSortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    blmIfSortKey.value = key
    blmIfSortOrder.value = 'asc'
  }
}

const sortBLMSI = (key) => {
  if (blmSiSortKey.value === key) {
    blmSiSortOrder.value = blmSiSortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    blmSiSortKey.value = key
    blmSiSortOrder.value = 'asc'
  }
}

const getSortIcon = (type, key) => {
  let currentKey, currentOrder
  
  if (type === 'bem') {
    currentKey = bemSortKey.value
    currentOrder = bemSortOrder.value
  } else if (type === 'blm-if') {
    currentKey = blmIfSortKey.value
    currentOrder = blmIfSortOrder.value
  } else {
    currentKey = blmSiSortKey.value
    currentOrder = blmSiSortOrder.value
  }

  if (currentKey !== key) {
    return 'bi-arrow-down-up'
  }
  return currentOrder === 'asc' ? 'bi-arrow-up' : 'bi-arrow-down'
}

// Methods
const fetchCandidates = async () => {
  loading.value = true
  try {
    const [bemRes, blmRes] = await Promise.all([
      candidatesAPI.getAllBEM(),
      candidatesAPI.getAllBLM()
    ])

    if (bemRes.data.success) {
      bemCandidates.value = bemRes.data.data.candidates
    }

    if (blmRes.data.success) {
      blmCandidates.value = blmRes.data.data.candidates
    }
  } catch (error) {
    console.error('Error fetching candidates:', error)
    Swal.fire({
      icon: 'error',
      title: 'Gagal Memuat Data',
      text: error.response?.data?.message || 'Terjadi kesalahan saat memuat data kandidat',
    })
  } finally {
    loading.value = false
  }
}

const openAddModal = (type, prodi = null) => {
  isEditMode.value = false
  modalType.value = type
  resetFormData()
  if (prodi) {
    formData.value.prodi = prodi
  }
  showModal.value = true
}

const openEditModal = (candidate, type) => {
  isEditMode.value = true
  modalType.value = type
  editingId.value = candidate.id
  
  if (type === 'bem') {
    formData.value = {
      nomor_urut: candidate.nomorUrut,
      full_name1: candidate.full_name1,
      full_name2: candidate.full_name2 || '',
      npm1: candidate.npm1,
      npm2: candidate.npm2 || '',
      visi: candidate.visi || '',
      misi: candidate.misi || '',
      program_unggulan: candidate.programUnggulan || '',
      is_active: candidate.isActive ? 'true' : 'false',
      photo: null
    }
  } else {
    formData.value = {
      nomor_urut: candidate.nomorUrut,
      full_name: candidate.full_name,
      npm: candidate.npm,
      prodi: candidate.prodi,
      visi: candidate.visi || '',
      misi: candidate.misi || '',
      is_active: candidate.isActive ? 'true' : 'false',
      photo: null
    }
  }
  
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  resetFormData()
  isEditMode.value = false
  editingId.value = null
}

const closeDetailModal = () => {
  showDetailModal.value = false
  selectedCandidate.value = null
}

const resetFormData = () => {
  formData.value = {
    nomor_urut: '',
    full_name1: '',
    full_name2: '',
    npm1: '',
    npm2: '',
    full_name: '',
    npm: '',
    prodi: '',
    visi: '',
    misi: '',
    program_unggulan: '',
    is_active: 'true',
    photo: null
  }
}

const handleFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    // Validasi tipe file (hanya gambar)
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
    if (!validTypes.includes(file.type)) {
      Swal.fire({
        icon: 'error',
        title: 'Format File Tidak Valid',
        text: 'Format file harus JPG, PNG, WEBP, atau GIF',
      })
      event.target.value = ''
      return
    }

    // Validasi ukuran file (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      Swal.fire({
        icon: 'error',
        title: 'File Terlalu Besar',
        text: 'Ukuran file maksimal 10MB',
      })
      event.target.value = ''
      return
    }
    formData.value.photo = file
  }
}

const submitForm = async () => {
  submitting.value = true
  
  try {
    // Create FormData
    const data = new FormData()
    
    if (modalType.value === 'bem') {
      data.append('nomor_urut', formData.value.nomor_urut)
      data.append('full_name1', formData.value.full_name1)
      data.append('npm1', formData.value.npm1)
      data.append('is_active', formData.value.is_active)
      
      if (formData.value.full_name2) {
        data.append('full_name2', formData.value.full_name2)
      }
      if (formData.value.npm2) {
        data.append('npm2', formData.value.npm2)
      }
      if (formData.value.visi) {
        data.append('visi', formData.value.visi)
      }
      if (formData.value.misi) {
        data.append('misi', formData.value.misi)
      }
      if (formData.value.program_unggulan) {
        data.append('program_unggulan', formData.value.program_unggulan)
      }
    } else {
      data.append('nomor_urut', formData.value.nomor_urut)
      data.append('full_name', formData.value.full_name)
      data.append('npm', formData.value.npm)
      data.append('prodi', formData.value.prodi)
      data.append('is_active', formData.value.is_active)
      
      if (formData.value.visi) {
        data.append('visi', formData.value.visi)
      }
      if (formData.value.misi) {
        data.append('misi', formData.value.misi)
      }
    }
    
    if (formData.value.photo) {
      data.append('photo', formData.value.photo)
    }
    
    let response
    if (isEditMode.value) {
      // Update
      if (modalType.value === 'bem') {
        response = await candidatesAPI.updateBEM(editingId.value, data)
      } else {
        response = await candidatesAPI.updateBLM(editingId.value, data)
      }
    } else {
      // Create
      if (modalType.value === 'bem') {
        response = await candidatesAPI.createBEM(data)
      } else {
        response = await candidatesAPI.createBLM(data)
      }
    }
    
    if (response.data.success) {
      Swal.fire({
        icon: 'success',
        title: 'Berhasil!',
        text: isEditMode.value ? 'Kandidat berhasil diupdate' : 'Kandidat berhasil ditambahkan',
        timer: 2000,
        showConfirmButton: false
      })
      
      closeModal()
      await fetchCandidates()
    }
  } catch (error) {
    console.error('Error submitting form:', error)
    Swal.fire({
      icon: 'error',
      title: 'Gagal!',
      text: error.response?.data?.message || 'Terjadi kesalahan saat menyimpan data',
    })
  } finally {
    submitting.value = false
  }
}

const viewCandidate = (candidate, type) => {
  selectedCandidate.value = candidate
  showDetailModal.value = true
}

const confirmDelete = async (candidate, type) => {
  const result = await Swal.fire({
    title: 'Hapus Kandidat?',
    text: `Apakah Anda yakin ingin menghapus kandidat ${candidate.full_name || candidate.full_name1}?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Ya, Hapus!',
    cancelButtonText: 'Batal'
  })

  if (result.isConfirmed) {
    try {
      let response
      if (type === 'bem') {
        response = await candidatesAPI.deleteBEM(candidate.id)
      } else {
        response = await candidatesAPI.deleteBLM(candidate.id)
      }

      if (response.data.success) {
        Swal.fire({
          icon: 'success',
          title: 'Terhapus!',
          text: 'Kandidat berhasil dihapus',
          timer: 2000,
          showConfirmButton: false
        })
        
        await fetchCandidates()
      }
    } catch (error) {
      console.error('Error deleting candidate:', error)
      Swal.fire({
        icon: 'error',
        title: 'Gagal!',
        text: error.response?.data?.message || 'Terjadi kesalahan saat menghapus kandidat',
      })
    }
  }
}

// Lifecycle
onMounted(() => {
  fetchCandidates()
})
</script>

<style scoped>
.admin-page {
  animation: fadeIn 0.5s ease-out;
  max-width: 1400px;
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

/* Utility Classes */
.grow {
  flex-grow: 1;
}

/* Smooth scrolling */
.modal-body {
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
}

/* Touch-friendly tap areas */
.btn,
.sortable {
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0.1);
  touch-action: manipulation;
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
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-header p {
  font-size: 1rem;
  color: #64748b;
}

/* Tabs */
.tabs-wrapper {
  position: relative;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
}

.tabs-wrapper::-webkit-scrollbar {
  height: 4px;
}

.tabs-wrapper::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

.tabs-wrapper::-webkit-scrollbar-track {
  background: #f1f5f9;
}

.custom-tabs {
  background: white;
  border-radius: 12px;
  padding: 0.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  display: flex;
  width: fit-content;
  min-width: 100%;
}

.custom-tabs .nav-link {
  border: none;
  border-radius: 8px;
  padding: 0.75rem 1.5rem;
  color: #64748b;
  font-weight: 600;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.custom-tabs .nav-link:hover {
  background: #f8fafc;
  color: #667eea;
}

.custom-tabs .nav-link.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

/* Card */
.card {
  border-radius: 16px;
  overflow: hidden;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Table */
.table {
  margin-bottom: 0;
}

.table thead th {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  color: #475569;
  font-weight: 700;
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.05em;
  border-bottom: 2px solid #e2e8f0;
  padding: 1rem;
}

.table thead th.sortable {
  cursor: pointer;
  user-select: none;
  transition: all 0.2s ease;
}

.table thead th.sortable:hover {
  background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
  color: #667eea;
}

.table thead th.sortable i {
  font-size: 0.7rem;
  margin-left: 0.25rem;
  opacity: 0.6;
}

.table tbody tr {
  transition: all 0.2s ease;
}

.table tbody tr:hover {
  background: #f8fafc;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.table tbody td {
  vertical-align: middle;
  padding: 1rem;
}

/* Photo Box */
.photo-box {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: 2px solid #e2e8f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.photo-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-box.no-photo {
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
}

.photo-box.no-photo i {
  font-size: 1.5rem;
  color: #94a3b8;
}

.photo-box-mobile {
  width: 60px;
  height: 60px;
  min-width: 60px;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: 2px solid #e2e8f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.photo-box-mobile img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-box-mobile.no-photo {
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
}

.photo-box-mobile.no-photo i {
  font-size: 2rem;
  color: #94a3b8;
}

.photo-box-large {
  width: 150px;
  height: 150px;
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: 3px solid #e2e8f0;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.photo-box-large img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.photo-box-large.no-photo {
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
}

.photo-box-large.no-photo i {
  font-size: 4rem;
  color: #94a3b8;
}

/* Mobile Cards */
.candidate-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: all 0.3s ease;
}

.candidate-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.candidate-card-header {
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.candidate-card-body {
  padding: 1rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: start;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f1f5f9;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-weight: 600;
  color: #64748b;
  font-size: 0.875rem;
  min-width: 100px;
}

.info-value {
  color: #1e293b;
  font-weight: 500;
  text-align: right;
}

.candidate-card-footer {
  padding: 1rem;
  background: #f8fafc;
  display: flex;
  gap: 0.5rem;
  border-top: 1px solid #e2e8f0;
}

/* Search Input */
.search-input {
  border-radius: 10px;
  border: 2px solid #e2e8f0;
  padding: 0.75rem 1rem;
  font-size: 0.95rem;
  transition: all 0.3s ease;
}

.search-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
  outline: none;
}

/* Datatable Info & Pagination */
.datatable-info {
  color: #64748b;
  font-size: 0.875rem;
  font-weight: 500;
}

.datatable-pagination {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.datatable-custom {
  animation: tableSlideIn 0.3s ease;
}

@keyframes tableSlideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Buttons */
.btn-hover {
  border-radius: 10px;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.btn-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
  border-radius: 6px;
}

.w-md-auto {
  width: auto !important;
}

@media (max-width: 767.98px) {
  .w-md-auto {
    width: 100% !important;
  }
}

/* Modal */
.modal.show {
  display: block;
  background: rgba(0, 0, 0, 0.5);
}

.modal-content {
  border-radius: 16px;
  border: none;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 16px 16px 0 0;
  padding: 1.5rem;
}

.modal-title {
  font-weight: 700;
  font-size: 1.1rem;
}

.modal-body {
  padding: 2rem;
  max-height: 70vh;
  overflow-y: auto;
}

.modal-footer {
  padding: 1rem 2rem;
  border-top: 1px solid #e2e8f0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.modal-footer .btn {
  flex: 1;
  min-width: 120px;
}

@media (max-width: 575.98px) {
  .modal-dialog {
    margin: 0.5rem;
    max-width: calc(100% - 1rem);
  }

  .modal-content {
    border-radius: 12px;
  }

  .modal-header {
    padding: 1rem;
    border-radius: 12px 12px 0 0;
  }

  .modal-title {
    font-size: 1rem;
  }

  .modal-body {
    padding: 1rem;
    max-height: 60vh;
  }

  .modal-footer {
    padding: 0.75rem 1rem;
  }

  .modal-footer .btn {
    min-width: 100px;
    font-size: 0.875rem;
  }
}

/* Form */
.form-label {
  font-weight: 600;
  color: #475569;
  margin-bottom: 0.5rem;
}

.form-control,
.form-select {
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 0.75rem;
  transition: all 0.3s ease;
}

.form-control:focus,
.form-select:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
}

/* Badge */
.badge {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.75rem;
}

/* Spinner */
.spinner-border {
  width: 1.5rem;
  height: 1.5rem;
}

/* Empty State */
.text-center.py-5 {
  padding: 3rem 1rem !important;
}

.text-center.py-5 i {
  opacity: 0.3;
}

@media (max-width: 575.98px) {
  .text-center.py-5 {
    padding: 2rem 1rem !important;
  }

  .text-center.py-5 i {
    font-size: 3rem !important;
  }

  .text-center.py-5 p {
    font-size: 0.875rem;
  }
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

  .custom-tabs {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .custom-tabs .nav-link {
    padding: 0.625rem 1.25rem;
    font-size: 0.875rem;
    white-space: nowrap;
  }

  .table {
    font-size: 0.875rem;
  }

  .btn-hover {
    width: 100%;
    padding: 0.65rem 1.5rem;
    font-size: 0.875rem;
  }

  .modal-body {
    padding: 1.5rem;
  }

  .modal-dialog {
    margin: 0.5rem;
  }

  .datatable-info {
    font-size: 0.8rem;
    text-align: center;
  }

  .datatable-pagination {
    font-size: 0.875rem;
  }

  .datatable-pagination span {
    padding: 0 0.5rem;
  }
}

@media (max-width: 575.98px) {
  .admin-page {
    padding: 0;
  }

  .page-header h2 {
    font-size: 1.25rem;
  }

  .page-header h2 i {
    font-size: 1rem;
  }

  .page-header p {
    font-size: 0.8rem;
  }

  h4 {
    font-size: 1rem;
  }

  h4 i {
    font-size: 0.9rem;
  }

  .custom-tabs {
    padding: 0.25rem;
  }

  .custom-tabs .nav-link {
    padding: 0.5rem 1rem;
    font-size: 0.8rem;
  }

  .custom-tabs .nav-link i {
    font-size: 0.75rem;
  }

  .btn-hover {
    font-size: 0.8rem;
    padding: 0.5rem 1rem;
  }

  .btn-hover i {
    font-size: 0.75rem;
  }

  .search-input {
    font-size: 0.875rem;
    padding: 0.625rem 0.875rem;
  }

  .candidate-card {
    border-radius: 8px;
  }

  .candidate-card-header,
  .candidate-card-body,
  .candidate-card-footer {
    padding: 0.75rem;
  }

  .photo-box-mobile {
    width: 50px;
    height: 50px;
    min-width: 50px;
  }

  .photo-box-mobile.no-photo i {
    font-size: 1.5rem;
  }

  .info-label {
    font-size: 0.8rem;
    min-width: 80px;
  }

  .info-value {
    font-size: 0.875rem;
  }

  .badge {
    font-size: 0.7rem;
    padding: 0.35rem 0.65rem;
  }

  .btn-sm {
    font-size: 0.75rem;
    padding: 0.35rem 0.5rem;
  }

  .modal-body {
    padding: 1rem;
  }

  .form-label {
    font-size: 0.875rem;
  }

  .form-control,
  .form-select {
    font-size: 0.875rem;
    padding: 0.625rem;
  }
}
</style>
