<template>
  <div class="error-page">
    <div class="error-container">
      <div class="error-content">
        <!-- Animated 404 -->
        <div class="error-code">
          <span class="four">4</span>
          <span class="zero">
            <i class="bi bi-emoji-frown"></i>
          </span>
          <span class="four">4</span>
        </div>

        <!-- Error Message -->
        <h1 class="error-title">Halaman Tidak Ditemukan</h1>
        <p class="error-description">
          Maaf, halaman yang Anda cari tidak dapat ditemukan atau telah dipindahkan.
        </p>

        <!-- Suggestions -->
        <div class="error-suggestions">
          <h6 class="mb-3">
            <i class="bi bi-lightbulb me-2"></i>
            Mungkin Anda mencari:
          </h6>
          <div class="suggestion-links">
            <router-link to="/" class="suggestion-item">
              <i class="bi bi-house-door"></i>
              <span>Beranda</span>
            </router-link>
            <router-link to="/kandidat" class="suggestion-item">
              <i class="bi bi-people"></i>
              <span>Kandidat</span>
            </router-link>
            <router-link to="/timeline" class="suggestion-item">
              <i class="bi bi-calendar-event"></i>
              <span>Timeline</span>
            </router-link>
            <router-link to="/tata-cara" class="suggestion-item">
              <i class="bi bi-info-circle"></i>
              <span>Tata Cara</span>
            </router-link>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="error-actions">
          <button @click="goBack" class="btn btn-outline-primary">
            <i class="bi bi-arrow-left me-2"></i>
            Kembali
          </button>
          <router-link to="/" class="btn btn-primary">
            <i class="bi bi-house-door me-2"></i>
            Ke Beranda
          </router-link>
        </div>

        <!-- Search Box -->
        <div class="search-box">
          <div class="input-group">
            <span class="input-group-text">
              <i class="bi bi-search"></i>
            </span>
            <input 
              type="text" 
              class="form-control" 
              placeholder="Cari halaman..."
              v-model="searchQuery"
              @keyup.enter="handleSearch"
            >
            <button class="btn btn-outline-secondary" @click="handleSearch">
              Cari
            </button>
          </div>
        </div>
      </div>

      <!-- Decorative Elements -->
      <div class="decorative-elements">
        <div class="floating-icon icon-1">
          <i class="bi bi-file-earmark-x"></i>
        </div>
        <div class="floating-icon icon-2">
          <i class="bi bi-question-circle"></i>
        </div>
        <div class="floating-icon icon-3">
          <i class="bi bi-exclamation-triangle"></i>
        </div>
        <div class="floating-icon icon-4">
          <i class="bi bi-arrow-counterclockwise"></i>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const searchQuery = ref('')

const goBack = () => {
  router.go(-1)
}

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    // Implement search functionality or redirect to search page
    console.log('Searching for:', searchQuery.value)
    // For now, redirect to home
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
.error-code .zero {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: bounce 2s ease-in-out infinite;
}

.error-code .four:first-child {
  animation-delay: 0s;
}

.error-code .zero {
  animation-delay: 0.2s;
  font-size: 7rem;
  color: #667eea;
}

.error-code .zero i {
  -webkit-text-fill-color: #667eea;
}

.error-code .four:last-child {
  animation-delay: 0.4s;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-20px);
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
  margin-bottom: 3rem;
  line-height: 1.6;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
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

.suggestion-links {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 1rem;
}

.suggestion-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  background: white;
  border-radius: 12px;
  text-decoration: none;
  color: #475569;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.suggestion-item i {
  font-size: 1.8rem;
  color: #667eea;
  transition: all 0.3s ease;
}

.suggestion-item span {
  font-size: 0.9rem;
  font-weight: 500;
}

.suggestion-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.2);
  border-color: #667eea;
  color: #667eea;
}

.suggestion-item:hover i {
  transform: scale(1.2);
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
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

.btn-outline-primary {
  border: 2px solid #667eea;
  color: #667eea;
  background: white;
}

.btn-outline-primary:hover {
  background: #667eea;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.search-box {
  max-width: 500px;
  margin: 0 auto;
}

.input-group {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.input-group-text {
  background: white;
  border: none;
  color: #667eea;
  font-size: 1.1rem;
}

.form-control {
  border: none;
  padding: 0.75rem 1rem;
  font-size: 1rem;
}

.form-control:focus {
  box-shadow: none;
  outline: none;
}

.btn-outline-secondary {
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: 600;
}

.btn-outline-secondary:hover {
  background: linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%);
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

  .error-suggestions {
    padding: 1.5rem;
  }

  .suggestion-links {
    grid-template-columns: repeat(2, 1fr);
  }

  .error-actions {
    flex-direction: column;
  }

  .btn {
    width: 100%;
    justify-content: center;
  }

  .floating-icon {
    font-size: 2rem;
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

  .suggestion-links {
    grid-template-columns: 1fr;
  }
}
</style>
