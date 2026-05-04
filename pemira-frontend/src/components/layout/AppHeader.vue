<template>
  <header class="custom-header text-white shadow-sm sticky-top">
    <nav class="navbar navbar-expand-xxl navbar-dark">
      <div class="container">
        <router-link to="/" class="navbar-brand d-flex align-items-center">
          <!-- <img src="../../assets/KPUM.jpg" alt="Logo Unsika" class="me-2" height="40" style="filter: brightness(0) invert(1);"> -->
          <div>
            <div class="fw-bold">PEMIRA FASILKOM</div>
            <small class="d-block" style="font-size: 0.7rem;">Universitas Singaperbangsa Karawang</small>
          </div>
        </router-link>
        
        <button class="navbar-toggler" 
          type="button" 
          @click="toggleMenu"
          :aria-expanded="isMenuOpen"
          aria-controls="navbarNav"
          aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" 
          :class="{ 'show': isMenuOpen }"
          id="navbarNav">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item">
              <router-link to="/" class="nav-link" 
                @click="closeMenu"
                :class="{ active: $route.path === '/' }">Beranda
              </router-link>
            </li>
            <li class="nav-item">
              <router-link 
                to="/kandidat" 
                class="nav-link"
                @click="closeMenu"
                :class="{ active: $route.path === '/kandidat' }"
              >
                Kandidat
              </router-link>
            </li>
            <li class="nav-item">
              <router-link 
                to="/peserta" 
                class="nav-link"
                @click="closeMenu"
                :class="{ active: $route.path === '/peserta' }"
              >
                Peserta
              </router-link>
            </li>
            <li class="nav-item">
              <router-link 
                to="/kpum-panwas" 
                class="nav-link"
                @click="closeMenu"
                :class="{ active: $route.path === '/kpum-panwas' }"
              >
                KPUM & Panwas
              </router-link>
            </li>
            <li class="nav-item">
              <router-link 
                to="/timeline" 
                class="nav-link"
                @click="closeMenu"
                :class="{ active: $route.path === '/timeline' }"
              >
                Timeline
              </router-link>
            </li>
            <li class="nav-item">
              <router-link 
                to="/tata-cara" 
                class="nav-link"
                @click="closeMenu"
                :class="{ active: $route.path === '/tata-cara' }"
              >
                Tata Cara
              </router-link>
            </li>
            <li class="nav-item dropdown">
              <a 
                class="nav-link dropdown-toggle" 
                href="#" 
                role="button" 
                @click="toggleDropdown"
                :aria-expanded="isDropdownOpen"
              >
                Perhitungan Suara
              </a>
              <ul class="dropdown-menu dropdown-menu-end" :class="{ 'show': isDropdownOpen }">
                <li>
                  <router-link 
                    to="/quick-count" 
                    class="dropdown-item"
                    @click="closeMenuAndDropdown"
                  >
                    Quick Count
                  </router-link>
                </li>
                <li>
                  <router-link 
                    to="/real-count" 
                    class="dropdown-item"
                    @click="closeMenuAndDropdown"
                  >
                    Real Count
                  </router-link>
                </li>
              </ul>
            </li>
            <li class="nav-item">
              <router-link 
                to="/verifikasi" 
                class="nav-link"
                @click="closeMenu"
                :class="{ active: $route.path === '/verifikasi' }"
              >
                E-Receipt
              </router-link>
            </li>
            <li class="nav-item">
              <router-link 
                to="/faq" 
                class="nav-link"
                @click="closeMenu"
                :class="{ active: $route.path === '/faq' }"
              >
                FAQ
              </router-link>
            </li>
            <li class="nav-item">
              <router-link 
                to="/register" 
                class="nav-link"
                @click="closeMenu"
                :class="{ active: $route.path === '/register' }"
              >
                <i class="bi bi-person-plus me-1"></i>Register
              </router-link>
            </li>
            <li class="nav-item">
              <router-link 
                to="/login" 
                class="nav-link"
                @click="closeMenu"
                :class="{ active: $route.path === '/login' }"
              >
                <i class="bi bi-box-arrow-in-right me-1"></i>Login
              </router-link>
            </li>
            <!-- <li class="nav-item">
              <router-link to="/register" class="nav-link" active-class="active">Register</router-link>
            </li>
            <li class="nav-item">
              <router-link to="/login" class="nav-link" active-class="active">Login</router-link>
            </li> -->
            <!-- <li class="nav-item">
              <router-link to="/login" class="btn btn-light btn-sm ms-lg-2 mt-2 mt-lg-0">Login</router-link>
            </li> -->
          </ul>
        </div>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isMenuOpen = ref(false)
const isDropdownOpen = ref(false)

// Toggle menu hamburger
const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
  // Tutup dropdown jika menu ditutup
  if (!isMenuOpen.value) {
    isDropdownOpen.value = false
  }
}

// Tutup menu (dipanggil saat nav item diklik)
const closeMenu = () => {
  isMenuOpen.value = false
  isDropdownOpen.value = false
}

// Toggle dropdown
const toggleDropdown = (e) => {
  e.preventDefault()
  isDropdownOpen.value = !isDropdownOpen.value
}

// Tutup menu dan dropdown
const closeMenuAndDropdown = () => {
  isMenuOpen.value = false
  isDropdownOpen.value = false
}
</script>

<style scoped>
/* Custom Header - International Standard */
.custom-header {
  position: sticky;
  top: 0;
  z-index: 1030;
  background: linear-gradient(135deg, #003d82 0%, #0052a8 50%, #003d82 100%);
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.custom-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('@/assets/images/UNSIKA.jpg') center/cover no-repeat;
  opacity: 0.08;
  pointer-events: none;
}

.custom-header::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, 
    rgba(0, 61, 130, 0.95) 0%, 
    rgba(0, 82, 168, 0.92) 50%,
    rgba(212, 175, 55, 0.05) 100%);
  pointer-events: none;
}

.navbar {
  position: relative;
  z-index: 1;
  padding: 0.75rem 0;
}

.navbar-brand {
  transition: all 0.3s ease;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.navbar-brand:hover {
  transform: translateY(-2px);
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.nav-link {
  padding: 0.5rem 1rem;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 8px;
  font-weight: 500;
  position: relative;
  color: rgba(255, 255, 255, 0.9) !important;
}

.nav-link::before {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 0;
  height: 2px;
  background: linear-gradient(90deg, #d4af37 0%, #f4d03f 100%);
  transition: all 0.3s ease;
  transform: translateX(-50%);
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
  color: white !important;
}

.nav-link:hover::before {
  width: 80%;
}

.nav-link.active {
  background: linear-gradient(135deg, rgba(212, 175, 55, 0.2) 0%, rgba(212, 175, 55, 0.1) 100%);
  color: #d4af37 !important;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(212, 175, 55, 0.2);
}

.nav-link.active::before {
  width: 80%;
}

/* Dropdown Styling */
.dropdown-toggle {
  color: rgba(255, 255, 255, 0.9) !important;
}

.dropdown-toggle:hover {
  color: white !important;
}

.dropdown-menu {
  background: white;
  border: none;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  margin-top: 0.5rem;
  padding: 0.5rem;
  min-width: 200px;
}

.dropdown-item {
  padding: 0.75rem 1rem;
  transition: all 0.3s ease;
  border-radius: 8px;
  margin: 0.125rem 0;
  color: #003d82;
  font-weight: 500;
}

.dropdown-item:hover {
  background: linear-gradient(135deg, rgba(0, 61, 130, 0.08) 0%, rgba(212, 175, 55, 0.08) 100%);
  color: #003d82;
  transform: translateX(5px);
  padding-left: 1.25rem;
}

.dropdown-item:active {
  background: linear-gradient(135deg, rgba(0, 61, 130, 0.15) 0%, rgba(212, 175, 55, 0.15) 100%);
}

/* Mobile Responsive */
@media (max-width: 1399px) {
  .navbar-nav {
    padding: 1rem 0;
    background: rgba(0, 0, 0, 0.2);
    border-radius: 12px;
    margin-top: 1rem;
    backdrop-filter: blur(10px);
  }
  
  .nav-link {
    padding: 0.75rem 1rem;
    margin: 0.125rem 0.5rem;
  }

  .dropdown-menu {
    background: rgba(255, 255, 255, 0.98);
    backdrop-filter: blur(10px);
    margin-left: 1rem;
    margin-right: 1rem;
  }
}

/* Navbar Toggler */
.navbar-toggler {
  border: 2px solid rgba(255, 255, 255, 0.5);
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.navbar-toggler:hover {
  border-color: #d4af37;
  background: rgba(212, 175, 55, 0.1);
}

.navbar-toggler:focus {
  box-shadow: 0 0 0 0.25rem rgba(212, 175, 55, 0.25);
}

.navbar-toggler-icon {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'%3e%3cpath stroke='rgba%28255, 255, 255, 0.9%29' stroke-linecap='round' stroke-miterlimit='10' stroke-width='2' d='M4 7h22M4 15h22M4 23h22'/%3e%3c/svg%3e");
}
</style>
