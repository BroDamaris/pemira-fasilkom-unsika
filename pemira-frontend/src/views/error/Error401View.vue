<template>
  <div class="error-page">
    <div class="error-container">
      <div class="error-content">
        <!-- Animated Icon -->
        <div class="error-icon-wrapper">
          <div class="error-icon">
            <i class="bi bi-shield-lock"></i>
          </div>
          <div class="pulse-ring"></div>
          <div class="pulse-ring pulse-ring-2"></div>
        </div>

        <!-- Error Code -->
        <h1 class="error-code">401</h1>

        <!-- Error Message -->
        <h2 class="error-title">Unauthorized Access</h2>
        <p class="error-description">
          Anda perlu login untuk mengakses halaman ini. Silakan login terlebih dahulu atau refresh session Anda.
        </p>

        <!-- Additional Info -->
        <div class="error-details">
          <div class="detail-item">
            <i class="bi bi-exclamation-circle"></i>
            <span>Token tidak valid atau sudah kadaluarsa</span>
          </div>
          <div class="detail-item">
            <i class="bi bi-clock-history"></i>
            <span>Session mungkin telah berakhir</span>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="error-actions">
          <button @click="goToLogin" class="btn btn-primary btn-lg">
            <i class="bi bi-box-arrow-in-right me-2"></i>
            Login Sekarang
          </button>
          <button @click="goBack" class="btn btn-outline-secondary btn-lg">
            <i class="bi bi-arrow-left me-2"></i>
            Kembali
          </button>
        </div>

        <!-- Help Text -->
        <div class="error-help">
          <p class="mb-2">
            <i class="bi bi-info-circle me-2"></i>
            Mengalami masalah?
          </p>
          <div class="help-links">
            <a href="/" class="help-link">
              <i class="bi bi-house-door"></i>
              Kembali ke Beranda
            </a>
            <router-link to="/faq" class="help-link">
              <i class="bi bi-question-circle"></i>
              FAQ
            </router-link>
          </div>
        </div>
      </div>

      <!-- Decorative Background -->
      <div class="background-decoration">
        <div class="decoration-circle circle-1"></div>
        <div class="decoration-circle circle-2"></div>
        <div class="decoration-circle circle-3"></div>
        <div class="decoration-line line-1"></div>
        <div class="decoration-line line-2"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goToLogin = () => {
  // Clear any invalid tokens
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  sessionStorage.removeItem('access_token')
  sessionStorage.removeItem('refresh_token')
  
  // Redirect to appropriate login page
  const currentPath = router.currentRoute.value.path
  if (currentPath.startsWith('/admin')) {
    router.push('/admin')
  } else {
    router.push('/login')
  }
}

const goBack = () => {
  if (window.history.length > 1) {
    router.go(-1)
  } else {
    router.push('/')
  }
}
</script>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
  padding: 2rem 1rem;
}

.error-container {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 700px;
}

.error-content {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 30px;
  padding: 3rem 2rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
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

/* Error Icon */
.error-icon-wrapper {
  position: relative;
  display: inline-block;
  margin-bottom: 2rem;
}

.error-icon {
  width: 140px;
  height: 140px;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 4.5rem;
  color: white;
  box-shadow: 0 15px 40px rgba(251, 191, 36, 0.4);
  animation: iconBounce 2s ease-in-out infinite;
  position: relative;
  z-index: 2;
}

@keyframes iconBounce {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-10px) scale(1.05);
  }
}

.pulse-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 140px;
  height: 140px;
  border: 3px solid rgba(251, 191, 36, 0.6);
  border-radius: 50%;
  animation: pulse 2s ease-out infinite;
}

.pulse-ring-2 {
  animation-delay: 1s;
}

@keyframes pulse {
  0% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -50%) scale(1.5);
    opacity: 0;
  }
}

/* Error Code */
.error-code {
  font-size: 6rem;
  font-weight: 900;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 1rem;
  line-height: 1;
  letter-spacing: -0.02em;
  text-shadow: 0 4px 20px rgba(251, 191, 36, 0.3);
}

/* Error Title */
.error-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 1rem;
  letter-spacing: -0.01em;
}

/* Error Description */
.error-description {
  font-size: 1.1rem;
  color: #64748b;
  line-height: 1.6;
  margin-bottom: 2rem;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
}

/* Error Details */
.error-details {
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border-radius: 15px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  border: 2px solid #fbbf24;
}

.detail-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 0.5rem;
  color: #92400e;
  font-weight: 500;
}

.detail-item i {
  font-size: 1.25rem;
  color: #f59e0b;
}

.detail-item + .detail-item {
  margin-top: 0.5rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(251, 191, 36, 0.3);
}

/* Action Buttons */
.error-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 2rem;
}

.btn {
  padding: 0.875rem 2rem;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 12px;
  transition: all 0.3s ease;
  border: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  min-width: 160px;
}

.btn-primary {
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(251, 191, 36, 0.4);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(251, 191, 36, 0.5);
}

.btn-outline-secondary {
  background: white;
  color: #64748b;
  border: 2px solid #e2e8f0;
}

.btn-outline-secondary:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

/* Help Section */
.error-help {
  padding-top: 2rem;
  border-top: 2px solid #e2e8f0;
  color: #64748b;
}

.error-help p {
  font-size: 0.95rem;
  font-weight: 600;
}

.help-links {
  display: flex;
  gap: 1.5rem;
  justify-content: center;
  flex-wrap: wrap;
}

.help-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
  padding: 0.5rem 1rem;
  border-radius: 8px;
}

.help-link:hover {
  background: #f1f5f9;
  color: #5a67d8;
  transform: translateX(3px);
}

.help-link i {
  font-size: 1.1rem;
}

/* Background Decoration */
.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  pointer-events: none;
}

.decoration-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.circle-1 {
  width: 300px;
  height: 300px;
  top: -100px;
  left: -100px;
  animation: float 20s ease-in-out infinite;
}

.circle-2 {
  width: 200px;
  height: 200px;
  bottom: -50px;
  right: -50px;
  animation: float 15s ease-in-out infinite reverse;
}

.circle-3 {
  width: 150px;
  height: 150px;
  top: 50%;
  right: 10%;
  animation: float 18s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) rotate(0deg);
  }
  33% {
    transform: translate(30px, -30px) rotate(120deg);
  }
  66% {
    transform: translate(-20px, 20px) rotate(240deg);
  }
}

.decoration-line {
  position: absolute;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(5px);
}

.line-1 {
  width: 2px;
  height: 200px;
  top: 20%;
  left: 15%;
  transform: rotate(15deg);
  animation: lineFloat 10s ease-in-out infinite;
}

.line-2 {
  width: 2px;
  height: 150px;
  bottom: 20%;
  right: 20%;
  transform: rotate(-15deg);
  animation: lineFloat 12s ease-in-out infinite reverse;
}

@keyframes lineFloat {
  0%, 100% {
    transform: translateY(0) rotate(15deg);
  }
  50% {
    transform: translateY(-20px) rotate(15deg);
  }
}

/* Responsive Design */
@media (max-width: 767.98px) {
  .error-content {
    padding: 2rem 1.5rem;
    border-radius: 20px;
  }

  .error-icon {
    width: 100px;
    height: 100px;
    font-size: 3rem;
  }

  .pulse-ring {
    width: 100px;
    height: 100px;
  }

  .error-code {
    font-size: 4rem;
  }

  .error-title {
    font-size: 1.5rem;
  }

  .error-description {
    font-size: 1rem;
  }

  .error-actions {
    flex-direction: column;
    gap: 0.75rem;
  }

  .btn {
    width: 100%;
    min-width: auto;
  }

  .help-links {
    flex-direction: column;
    gap: 0.75rem;
  }

  .circle-1 {
    width: 200px;
    height: 200px;
  }

  .circle-2 {
    width: 150px;
    height: 150px;
  }

  .circle-3 {
    display: none;
  }
}

@media (max-width: 575.98px) {
  .error-page {
    padding: 1rem 0.5rem;
  }

  .error-content {
    padding: 1.5rem 1rem;
  }

  .error-icon {
    width: 80px;
    height: 80px;
    font-size: 2.5rem;
  }

  .error-code {
    font-size: 3rem;
  }

  .error-title {
    font-size: 1.25rem;
  }

  .error-description {
    font-size: 0.95rem;
  }

  .error-details {
    padding: 1rem;
  }

  .detail-item {
    font-size: 0.9rem;
    gap: 0.5rem;
  }

  .btn {
    padding: 0.75rem 1.5rem;
    font-size: 0.95rem;
  }
}

/* Print Styles */
@media print {
  .error-page {
    background: white;
  }

  .background-decoration {
    display: none;
  }

  .error-actions {
    display: none;
  }
}
</style>
