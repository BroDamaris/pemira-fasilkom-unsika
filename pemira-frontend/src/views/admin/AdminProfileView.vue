<template>
  <div class="admin-page">
    <div class="page-header mb-4">
      <h2 class="mb-2">
        <i class="bi bi-person-circle me-2"></i>
        Profile Admin
      </h2>
      <p class="text-muted mb-0">Kelola informasi akun Anda</p>
    </div>

    <div class="card border-0 shadow-sm placeholder-card">
      <div class="card-body text-center py-5">
        <div class="placeholder-icon-wrapper mb-4">
          <i class="bi bi-tools display-1 text-muted"></i>
        </div>
        <h4 class="mb-3">Halaman dalam Pengembangan</h4>
        <p class="text-muted mb-4">Fitur profile sedang dalam tahap pengembangan.</p>
        <router-link to="/admin/dashboard" class="btn btn-primary btn-hover">
          <i class="bi bi-arrow-left me-2"></i>
          Kembali ke Dashboard
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
// Placeholder untuk halaman admin profile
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

.page-header {
  position: relative;
  padding: 1.5rem 0;
}

.page-header h2 {
  color: #1e293b;
  font-weight: 700;
  font-size: 2rem;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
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

.placeholder-card {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(249, 250, 251, 0.95) 100%);
}

.placeholder-icon-wrapper {
  width: 120px;
  height: 120px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 50%;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
}

.btn-hover {
  border-radius: 10px;
  padding: 0.75rem 2rem;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.btn-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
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

  .card-body {
    padding: 2rem 1rem !important;
  }

  .placeholder-icon-wrapper {
    width: 100px;
    height: 100px;
  }

  .placeholder-icon-wrapper i {
    font-size: 3rem !important;
  }

  h4 {
    font-size: 1.25rem;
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
}
</style>
