<template>
  <div class="error-page forbidden-page">
    <div class="error-container">
      <div class="error-content">
        <!-- Animated 403 -->
        <div class="error-code">
          <span class="four">4</span>
          <span class="zero">
            <i class="bi bi-shield-lock"></i>
          </span>
          <span class="three">3</span>
        </div>

        <!-- Error Message -->
        <h1 class="error-title">Akses Ditolak</h1>
        <p class="error-description">
          Maaf, Anda tidak memiliki izin untuk mengakses halaman ini. 
          Halaman ini terbatas untuk role atau level akses tertentu.
        </p>

        <!-- User Info (if available) -->
        <div class="user-info-box" v-if="currentUser">
          <div class="info-item">
            <i class="bi bi-person-circle"></i>
            <div class="info-content">
              <small>Logged in as</small>
              <strong>{{ currentUser.full_name || currentUser.npm }}</strong>
            </div>
          </div>
          <div class="info-item">
            <i class="bi bi-shield-check"></i>
            <div class="info-content">
              <small>Your Role</small>
              <strong>{{ getRoleLabel(currentUser.role) }}</strong>
            </div>
          </div>
        </div>

        <!-- Reasons -->
        <div class="error-reasons">
          <h6 class="mb-3">
            <i class="bi bi-info-circle me-2"></i>
            Mengapa ini terjadi?
          </h6>
          <div class="reason-list">
            <div class="reason-item">
              <i class="bi bi-x-circle text-danger"></i>
              <span>Role Anda tidak memiliki akses ke halaman ini</span>
            </div>
            <div class="reason-item">
              <i class="bi bi-x-circle text-danger"></i>
              <span>Halaman memerlukan permission khusus</span>
            </div>
            <div class="reason-item">
              <i class="bi bi-x-circle text-danger"></i>
              <span>Sesi login mungkin telah berubah atau expired</span>
            </div>
          </div>
        </div>

        <!-- Suggestions -->
        <div class="error-suggestions">
          <h6 class="mb-3">
            <i class="bi bi-lightbulb me-2"></i>
            Apa yang bisa dilakukan?
          </h6>
          <div class="suggestion-list">
            <div class="suggestion-card">
              <div class="suggestion-icon">
                <i class="bi bi-arrow-left-circle"></i>
              </div>
              <div class="suggestion-content">
                <strong>Kembali ke Halaman Sebelumnya</strong>
                <p>Kembali ke halaman yang Anda akses sebelumnya</p>
              </div>
            </div>
            <div class="suggestion-card">
              <div class="suggestion-icon">
                <i class="bi bi-house-door"></i>
              </div>
              <div class="suggestion-content">
                <strong>Ke Dashboard</strong>
                <p>Kembali ke dashboard admin yang sesuai role Anda</p>
              </div>
            </div>
            <div class="suggestion-card">
              <div class="suggestion-icon">
                <i class="bi bi-person-gear"></i>
              </div>
              <div class="suggestion-content">
                <strong>Hubungi Administrator</strong>
                <p>Jika Anda butuh akses, hubungi KPUM</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="error-actions">
          <button @click="goBack" class="btn btn-outline-danger">
            <i class="bi bi-arrow-left me-2"></i>
            Kembali
          </button>
          <router-link 
            :to="dashboardPath" 
            class="btn btn-danger"
          >
            <i class="bi bi-speedometer2 me-2"></i>
            Ke Dashboard
          </router-link>
          <button @click="handleLogout" class="btn btn-outline-secondary">
            <i class="bi bi-box-arrow-right me-2"></i>
            Logout
          </button>
        </div>

        <!-- Help Text -->
        <div class="help-text">
          <i class="bi bi-question-circle-fill me-2"></i>
          <span>Butuh bantuan? Hubungi administrator sistem di <a href="mailto:admin@pemira.unsika.ac.id">admin@pemira.unsika.ac.id</a></span>
        </div>
      </div>

      <!-- Decorative Elements -->
      <div class="decorative-elements">
        <div class="floating-icon icon-1">
          <i class="bi bi-shield-x"></i>
        </div>
        <div class="floating-icon icon-2">
          <i class="bi bi-lock"></i>
        </div>
        <div class="floating-icon icon-3">
          <i class="bi bi-shield-lock"></i>
        </div>
        <div class="floating-icon icon-4">
          <i class="bi bi-exclamation-triangle"></i>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getStoredUser, logoutAdmin } from '@/api/authService'

const router = useRouter()
const currentUser = ref(null)

onMounted(() => {
  try {
    currentUser.value = getStoredUser()
  } catch (error) {
    console.error('Error loading user:', error)
  }
})

const dashboardPath = computed(() => {
  // Determine dashboard path based on user role
  if (currentUser.value) {
    return '/admin/dashboard'
  }
  return '/'
})

const getRoleLabel = (role) => {
  const labels = {
    superadmin: 'Super Admin',
    kpum: 'KPUM',
    panwas: 'Panwas',
    admin: 'Admin'
  }
  return labels[role] || role || 'Unknown'
}

const goBack = () => {
  router.go(-1)
}

const handleLogout = async () => {
  try {
    await logoutAdmin()
    router.push('/admin')
  } catch (error) {
    console.error('Logout error:', error)
    // Force redirect even on error
    router.push('/admin')
  }
}
</script>

<style scoped>
.forbidden-page {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

.error-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  position: relative;
  overflow: hidden;
}

.error-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.1) 0%, transparent 50%);
  pointer-events: none;
}

.error-container {
  max-width: 900px;
  width: 100%;
  position: relative;
  z-index: 1;
}

.error-content {
  background: rgba(255, 255, 255, 0.98);
  border-radius: 30px;
  padding: 3rem 2rem;
  box-shadow: 
    0 20px 60px rgba(0, 0, 0, 0.3),
    0 0 0 1px rgba(255, 255, 255, 0.1) inset;
  backdrop-filter: blur(20px);
  text-align: center;
  animation: slideUp 0.6s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.error-code {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
  font-size: 8rem;
  font-weight: 900;
  line-height: 1;
}

.error-code .four,
.error-code .zero,
.error-code .three {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: bounce 2s ease-in-out infinite;
}

.error-code .four {
  animation-delay: 0s;
}

.error-code .zero {
  animation-delay: 0.2s;
  font-size: 7rem;
  color: #ef4444;
}

.error-code .zero i {
  -webkit-text-fill-color: #ef4444;
}

.error-code .three {
  animation-delay: 0.4s;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-20px) scale(1.05);
  }
}

.error-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 1rem;
  letter-spacing: -0.02em;
}

.error-description {
  font-size: 1.1rem;
  color: #64748b;
  margin-bottom: 2rem;
  line-height: 1.6;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.user-info-box {
  display: flex;
  gap: 2rem;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
  border-radius: 16px;
  border: 2px solid #fecaca;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.info-item i {
  font-size: 2rem;
  color: #ef4444;
}

.info-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}

.info-content small {
  font-size: 0.75rem;
  color: #991b1b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 600;
}

.info-content strong {
  font-size: 1rem;
  color: #1e293b;
}

.error-reasons {
  background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
  border-radius: 20px;
  padding: 2rem;
  margin-bottom: 2rem;
  border: 2px solid #fecaca;
}

.error-reasons h6 {
  color: #991b1b;
  font-weight: 600;
  font-size: 1rem;
}

.reason-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.reason-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  background: white;
  border-radius: 10px;
  text-align: left;
  font-size: 0.95rem;
  color: #475569;
}

.reason-item i {
  font-size: 1.25rem;
  flex-shrink: 0;
}

.error-suggestions {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 20px;
  padding: 2rem;
  margin-bottom: 2rem;
  border: 2px solid #e2e8f0;
}

.error-suggestions h6 {
  color: #475569;
  font-weight: 600;
  font-size: 1rem;
}

.suggestion-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.suggestion-card {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  text-align: left;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.suggestion-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(239, 68, 68, 0.15);
  border-color: #fecaca;
}

.suggestion-icon {
  font-size: 2rem;
  color: #ef4444;
  flex-shrink: 0;
}

.suggestion-content strong {
  display: block;
  font-size: 0.95rem;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.suggestion-content p {
  font-size: 0.85rem;
  color: #64748b;
  margin: 0;
  line-height: 1.4;
}

.error-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 2rem;
}

.btn {
  padding: 0.75rem 2rem;
  font-weight: 600;
  border-radius: 12px;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  border: none;
}

.btn-danger {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4);
}

.btn-danger:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(239, 68, 68, 0.5);
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
}

.btn-outline-danger {
  border: 2px solid #ef4444 !important;
  color: #ef4444;
  background: white;
}

.btn-outline-danger:hover {
  background: #ef4444 !important;
  color: white !important;
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(239, 68, 68, 0.3);
}

.btn-outline-secondary {
  border: 2px solid #6c757d !important;
  color: #6c757d;
  background: white;
}

.btn-outline-secondary:hover {
  background: #6c757d !important;
  color: white !important;
  transform: translateY(-2px);
}

.help-text {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #64748b;
  padding: 1rem;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-radius: 12px;
  flex-wrap: wrap;
}

.help-text i {
  color: #ef4444;
  font-size: 1.1rem;
}

.help-text a {
  color: #ef4444;
  text-decoration: none;
  font-weight: 600;
}

.help-text a:hover {
  text-decoration: underline;
}

/* Decorative floating icons */
.decorative-elements {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  overflow: hidden;
}

.floating-icon {
  position: absolute;
  font-size: 3rem;
  color: rgba(255, 255, 255, 0.15);
  animation: float 6s ease-in-out infinite;
}

.floating-icon.icon-1 {
  top: 10%;
  left: 10%;
  animation-delay: 0s;
}

.floating-icon.icon-2 {
  top: 20%;
  right: 15%;
  animation-delay: 1s;
}

.floating-icon.icon-3 {
  bottom: 15%;
  left: 15%;
  animation-delay: 2s;
}

.floating-icon.icon-4 {
  bottom: 20%;
  right: 10%;
  animation-delay: 3s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  25% {
    transform: translateY(-20px) rotate(5deg);
  }
  50% {
    transform: translateY(-10px) rotate(-5deg);
  }
  75% {
    transform: translateY(-15px) rotate(3deg);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .error-code {
    font-size: 5rem;
    gap: 0.5rem;
  }

  .error-code .zero {
    font-size: 4.5rem;
  }

  .error-title {
    font-size: 1.75rem;
  }

  .error-description {
    font-size: 1rem;
  }

  .error-content {
    padding: 2rem 1.5rem;
    border-radius: 20px;
  }

  .error-reasons,
  .error-suggestions {
    padding: 1.5rem;
  }

  .suggestion-list {
    grid-template-columns: 1fr;
  }

  .error-actions {
    flex-direction: column;
  }

  .btn {
    width: 100%;
    justify-content: center;
  }

  .user-info-box {
    flex-direction: column;
    gap: 1rem;
  }

  .info-item {
    width: 100%;
    justify-content: center;
  }

  .info-content {
    align-items: center;
    text-align: center;
  }

  .floating-icon {
    font-size: 2rem;
  }

  .help-text {
    font-size: 0.85rem;
    text-align: center;
  }
}

@media (max-width: 576px) {
  .error-page {
    padding: 1rem;
  }

  .error-code {
    font-size: 4rem;
  }

  .error-code .zero {
    font-size: 3.5rem;
  }

  .error-title {
    font-size: 1.5rem;
  }

  .error-description {
    font-size: 0.95rem;
  }

  .suggestion-card {
    padding: 1rem;
  }

  .suggestion-icon {
    font-size: 1.5rem;
  }

  .suggestion-content strong {
    font-size: 0.85rem;
  }

  .suggestion-content p {
    font-size: 0.8rem;
  }
}
</style>
