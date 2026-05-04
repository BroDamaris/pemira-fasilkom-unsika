<template>
  <div class="admin-layout">
    <!-- Sidebar -->
    <aside class="admin-sidebar" :class="{ 'show': sidebarOpen, 'collapsed': sidebarCollapsed }">
      <div class="sidebar-header">
        <div class="header-content" v-show="!sidebarCollapsed">
          <h5 class="mb-0">
            <i class="bi bi-shield-check me-2"></i>
            Pemira Admin Panel
          </h5>
          <button 
            class="btn btn-link text-white p-2 d-none d-lg-block" 
            @click="toggleCollapse"
            aria-label="Collapse sidebar"
          >
            <i class="bi bi-chevron-left"></i>
          </button>
        </div>
        <button 
          class="btn btn-link text-white p-2 w-100" 
          @click="toggleCollapse" 
          v-show="sidebarCollapsed"
          aria-label="Expand sidebar"
        >
          <i class="bi bi-list"></i>
        </button>
        <button 
          class="btn btn-link d-lg-none text-white ms-auto p-2" 
          @click="toggleSidebar"
          aria-label="Close sidebar"
          v-show="!sidebarCollapsed"
        >
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <!-- User Info -->
      <div class="sidebar-user" v-if="user && !sidebarCollapsed">
        <div class="user-avatar">
          <i class="bi bi-person-circle"></i>
        </div>
        <div class="user-info">
          <h6 class="mb-0">{{ user.full_name || 'Admin' }}</h6>
          <small class="text-muted">{{ getRoleLabel(user.role) }}</small>
        </div>
      </div>

      <!-- User Info Collapsed -->
      <div class="sidebar-user-collapsed text-center py-3" v-if="user && sidebarCollapsed">
        <div class="user-avatar-small">
          <i class="bi bi-person-circle"></i>
        </div>
      </div>

      <!-- Navigation Menu -->
      <nav class="sidebar-nav">
        <ul class="nav flex-column">
          <!-- Dashboard: superadmin, kpum, panwas -->
          <li class="nav-item" v-if="hasAccess(['superadmin', 'kpum', 'panwas'])">
            <router-link 
              to="/admin/dashboard" 
              class="nav-link"
              :class="{ 'active': isActive('/admin/dashboard') }"
              @click="closeSidebarOnMobile"
              :title="sidebarCollapsed ? 'Dashboard' : ''"
            >
              <i class="bi bi-speedometer2"></i>
              <span v-show="!sidebarCollapsed">Dashboard</span>
            </router-link>
          </li>
          
          <!-- Kandidat: superadmin, kpum -->
          <li class="nav-item" v-if="hasAccess(['superadmin', 'kpum'])">
            <router-link 
              to="/admin/candidates" 
              class="nav-link"
              :class="{ 'active': isActive('/admin/candidates') }"
              @click="closeSidebarOnMobile"
              :title="sidebarCollapsed ? 'Kandidat' : ''"
            >
              <i class="bi bi-people"></i>
              <span v-show="!sidebarCollapsed">Kandidat</span>
            </router-link>
          </li>

          <!-- Data Mahasiswa: superadmin, kpum -->
          <li class="nav-item" v-if="hasAccess(['superadmin', 'kpum'])">
            <router-link 
              to="/admin/mahasiswa" 
              class="nav-link"
              :class="{ 'active': isActive('/admin/mahasiswa') }"
              @click="closeSidebarOnMobile"
              :title="sidebarCollapsed ? 'Data Mahasiswa' : ''"
            >
              <i class="bi bi-person-badge"></i>
              <span v-show="!sidebarCollapsed">Data Mahasiswa</span>
            </router-link>
          </li>

          <!-- Jadwal: superadmin, kpum -->
          <li class="nav-item" v-if="hasAccess(['superadmin', 'kpum'])">
            <router-link 
              to="/admin/schedules" 
              class="nav-link"
              :class="{ 'active': isActive('/admin/schedules') }"
              @click="closeSidebarOnMobile"
              :title="sidebarCollapsed ? 'Jadwal' : ''"
            >
              <i class="bi bi-calendar-event"></i>
              <span v-show="!sidebarCollapsed">Jadwal</span>
            </router-link>
          </li>

          <!-- Voting: superadmin, kpum -->
          <li class="nav-item" v-if="hasAccess(['superadmin', 'kpum'])">
            <router-link 
              to="/admin/voting" 
              class="nav-link"
              :class="{ 'active': isActive('/admin/voting') }"
              @click="closeSidebarOnMobile"
              :title="sidebarCollapsed ? 'Voting' : ''"
            >
              <i class="bi bi-box-seam"></i>
              <span v-show="!sidebarCollapsed">Voting</span>
            </router-link>
          </li>

          <!-- Laporan: superadmin, panwas -->
          <li class="nav-item" v-if="hasAccess(['superadmin', 'panwas'])">
            <router-link 
              to="/admin/reports" 
              class="nav-link"
              :class="{ 'active': isActive('/admin/reports') }"
              @click="closeSidebarOnMobile"
              :title="sidebarCollapsed ? 'Laporan' : ''"
            >
              <i class="bi bi-file-earmark-bar-graph"></i>
              <span v-show="!sidebarCollapsed">Laporan</span>
            </router-link>
          </li>

          <!-- Kelola Admin: superadmin only -->
          <li class="nav-item" v-if="hasAccess(['superadmin'])">
            <router-link 
              to="/admin/users" 
              class="nav-link"
              :class="{ 'active': isActive('/admin/users') }"
              @click="closeSidebarOnMobile"
              :title="sidebarCollapsed ? 'Kelola Admin' : ''"
            >
              <i class="bi bi-person-gear"></i>
              <span v-show="!sidebarCollapsed">Kelola Admin</span>
            </router-link>
          </li>

          <!-- Audit Logs: superadmin, panwas -->
          <li class="nav-item" v-if="hasAccess(['superadmin', 'panwas'])">
            <router-link 
              to="/admin/audit-logs" 
              class="nav-link"
              :class="{ 'active': isActive('/admin/audit-logs') }"
              @click="closeSidebarOnMobile"
              :title="sidebarCollapsed ? 'Audit Logs' : ''"
            >
              <i class="bi bi-clipboard-data"></i>
              <span v-show="!sidebarCollapsed">Audit Logs</span>
            </router-link>
          </li>

          <li class="nav-divider"></li>

          <li class="nav-item">
            <a href="/" target="_blank" class="nav-link" :title="sidebarCollapsed ? 'Lihat Website' : ''">
              <i class="bi bi-globe"></i>
              <span v-show="!sidebarCollapsed">Lihat Website</span>
            </a>
          </li>

          <li class="nav-item">
            <a 
              class="nav-link" :title="sidebarCollapsed ? 'Logout' : ''" @click="handleLogout">
              <i class="bi bi-box-arrow-right"></i>
              <span v-show="!sidebarCollapsed">Logout</span>
            </a>
          </li>
        </ul>
      </nav>
    </aside>

    <!-- Overlay for mobile -->
    <div 
      class="sidebar-overlay" 
      :class="{ 'show': sidebarOpen }"
      @click="toggleSidebar"
    ></div>

    <!-- Main Content -->
    <main class="admin-main" :class="{ 'expanded': sidebarCollapsed }">
      <!-- Top Navbar -->
      <nav class="admin-navbar">
        <div class="navbar-gradient-overlay"></div>
        <div class="navbar-content">
          <div class="d-flex align-items-center gap-3">
            <button 
              class="btn btn-navbar d-lg-none" 
              @click="toggleSidebar"
              aria-label="Toggle sidebar"
            >
              <i class="bi bi-list fs-4"></i>
            </button>
            
            <div class="navbar-brand">
              <!-- <div class="brand-icon">
                <i class="bi bi-shield-check"></i>
              </div> -->
              <div class="brand-text">
                <div class="brand-title">ADMIN PANEL</div>
                <small class="brand-subtitle">Pemira Fasilkom Unsika</small>
              </div>
            </div>
          </div>

          <div class="navbar-actions">
            <!-- Quick Stats - Hidden on mobile -->
            <div class="quick-stats d-none d-lg-flex">
              <div class="stat-item">
                <i class="bi bi-clock"></i>
                <span>{{ currentTime }}</span>
              </div>
            </div>

            <!-- User Menu -->
            <div class="dropdown" v-click-outside="closeUserDropdown">
              <button 
                class="btn btn-navbar user-menu-btn" 
                type="button"
                @click="toggleUserDropdown"
                :aria-expanded="userDropdownOpen"
              >
                <div class="user-avatar-nav">
                  <i class="bi bi-person-circle"></i>
                </div>
                <div class="user-info-nav d-none d-md-block">
                  <div class="user-name">{{ user?.full_name || 'Admin' }}</div>
                  <div class="user-role">{{ getRoleLabel(user?.role) }}</div>
                </div>
                <i class="bi bi-chevron-down ms-2 dropdown-chevron" :class="{ 'rotate-180': userDropdownOpen }"></i>
              </button>
              <ul class="dropdown-menu dropdown-menu-end user-dropdown" :class="{ 'show': userDropdownOpen }">
                <li class="dropdown-header">
                  <div class="user-info-dropdown">
                    <div class="user-avatar-large">
                      <i class="bi bi-person-circle"></i>
                    </div>
                    <div class="user-details">
                      <strong>{{ user?.full_name || 'Admin' }}</strong>
                      <small class="user-email">{{ user?.email || 'admin@pemira.com' }}</small>
                      <span class="user-badge">{{ getRoleLabel(user?.role) }}</span>
                    </div>
                  </div>
                </li>
                <!-- <li><hr class="dropdown-divider"></li> -->
                <!-- <li>
                  <router-link to="/admin/profile" class="dropdown-item" @click="closeUserDropdown">
                    <i class="bi bi-person"></i>
                    <span>Profil Saya</span>
                  </router-link>
                </li>
                <li>
                  <router-link to="/admin/settings" class="dropdown-item" @click="closeUserDropdown">
                    <i class="bi bi-gear"></i>
                    <span>Pengaturan</span>
                  </router-link>
                </li>
                <li>
                  <router-link to="/admin/help" class="dropdown-item" @click="closeUserDropdown">
                    <i class="bi bi-question-circle"></i>
                    <span>Bantuan</span>
                  </router-link>
                </li> -->
                <!-- <li><hr class="dropdown-divider"></li> -->
                <li>
                  <button class="dropdown-item dropdown-item-logout" @click="handleLogout">
                    <i class="bi bi-box-arrow-right"></i>
                    <span>Logout</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      <!-- Page Content -->
      <div class="admin-content">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { logoutAdmin, getStoredUser } from '@/api/authService'
import Swal from 'sweetalert2'

// Click outside directive
const vClickOutside = {
  mounted(el, binding) {
    el.clickOutsideEvent = (event) => {
      if (!(el === event.target || el.contains(event.target))) {
        binding.value(event)
      }
    }
    document.addEventListener('click', el.clickOutsideEvent)
  },
  unmounted(el) {
    document.removeEventListener('click', el.clickOutsideEvent)
  }
}

const router = useRouter()
const route = useRoute()

const sidebarOpen = ref(false)
const sidebarCollapsed = ref(false)
const user = ref(null)
const currentTime = ref('')
const userDropdownOpen = ref(false)
let timeInterval = null

// Get user data
onMounted(() => {
  try {
    user.value = getStoredUser()
  } catch (error) {
    console.error('Error loading user:', error)
    user.value = { full_name: 'Admin', role: 'admin' }
  }
  
  updateTime()
  timeInterval = setInterval(updateTime, 1000) // Update every minute
  
  // Load collapsed state from localStorage
  try {
    const savedCollapsed = localStorage.getItem('sidebar_collapsed')
    if (savedCollapsed === 'true') {
      sidebarCollapsed.value = true
    }
  } catch (error) {
    console.error('Error loading sidebar state:', error)
  }

  // Add resize listener
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
  window.removeEventListener('resize', handleResize)
  // Clean up body scroll lock
  document.body.style.overflow = ''
  // Close dropdown on unmount
  userDropdownOpen.value = false
})

// Computed
const isSuperAdmin = computed(() => {
  return user.value?.role === 'superadmin'
})

/**
 * Check if current user has access to specific roles
 * @param {Array} roles - Array of allowed roles
 * @returns {boolean}
 */
const hasAccess = (roles) => {
  if (!user.value || !user.value.role) {
    return false
  }
  return roles.includes(user.value.role)
}

// Methods
const handleResize = () => {
  if (window.innerWidth >= 992) {
    sidebarOpen.value = false
    document.body.style.overflow = ''
  }
  // Close dropdown on resize
  userDropdownOpen.value = false
}

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
  
  // Prevent body scroll when sidebar is open on mobile
  if (sidebarOpen.value) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
}

const toggleCollapse = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
  // Save state to localStorage
  try {
    localStorage.setItem('sidebar_collapsed', sidebarCollapsed.value.toString())
  } catch (error) {
    console.error('Error saving sidebar state:', error)
  }
}

const closeSidebarOnMobile = () => {
  if (window.innerWidth < 992) {
    sidebarOpen.value = false
    document.body.style.overflow = ''
  }
}

const toggleUserDropdown = () => {
  userDropdownOpen.value = !userDropdownOpen.value
}

const closeUserDropdown = () => {
  userDropdownOpen.value = false
}

const isActive = (path) => {
  return route.path === path
}

const getRoleLabel = (role) => {
  const labels = {
    superadmin: 'Super Admin',
    kpum: 'KPUM',
    panwas: 'Panwas',
    admin: 'Admin'
  }
  return labels[role] || 'Admin'
}

const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const handleLogout = async () => {
  const result = await Swal.fire({
    title: 'Konfirmasi Logout',
    text: 'Apakah Anda yakin ingin keluar dari sistem?',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#667eea',
    cancelButtonColor: '#6c757d',
    confirmButtonText: '<i class="bi bi-check-circle me-2"></i>Ya, Logout',
    cancelButtonText: '<i class="bi bi-x-circle me-2"></i>Batal',
    reverseButtons: true,
    customClass: {
      popup: 'swal-custom-popup',
      title: 'swal-custom-title',
      confirmButton: 'swal-custom-confirm',
      cancelButton: 'swal-custom-cancel'
    },
    backdrop: `
      rgba(0,0,0,0.4)
      left top
      no-repeat
    `
  })

  if (result.isConfirmed) {
    closeUserDropdown()
    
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

    try {
      await logoutAdmin()
      
      Swal.fire({
        icon: 'success',
        title: 'Logout Berhasil',
        text: 'Anda akan dialihkan ke halaman login',
        timer: 1500,
        showConfirmButton: false,
        customClass: {
          popup: 'swal-custom-popup'
        }
      }).then(() => {
        router.push('/admin')
      })
    } catch (error) {
      console.error('Logout error:', error)
      
      Swal.fire({
        icon: 'warning',
        title: 'Logout',
        text: 'Sesi Anda telah berakhir. Anda akan dialihkan ke halaman login.',
        timer: 1500,
        showConfirmButton: false,
        customClass: {
          popup: 'swal-custom-popup'
        }
      }).then(() => {
        router.push('/admin')
      })
    }
  }
}
</script>

<style scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  width: 100%;
  overflow-x: hidden;
  position: relative;
}

/* Sidebar */
.admin-sidebar {
  width: 280px;
  background: linear-gradient(180deg, #1e3c72 0%, #2a5298 50%, #1e3c72 100%);
  color: white;
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  overflow-y: auto;
  overflow-x: hidden;
  z-index: 1040;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 4px 0 20px rgba(0, 0, 0, 0.15);
}

.admin-sidebar.collapsed {
  width: 70px;
}

.sidebar-header {
  padding: 1.5rem 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 80px;
  background: rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.admin-sidebar.collapsed .sidebar-header {
  padding: 1rem 0.5rem;
  justify-content: center;
}

.sidebar-header h5 {
  color: white;
  font-weight: 700;
  font-size: 1.15rem;
  white-space: nowrap;
  letter-spacing: 0.5px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.sidebar-user {
  padding: 1.5rem 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  gap: 1rem;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
}

.user-avatar {
  font-size: 2.75rem;
  color: #fff;
  line-height: 1;
  flex-shrink: 0;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.user-info {
  flex: 1;
  overflow: hidden;
}

.user-info h6 {
  color: white;
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.user-info small {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.8rem;
}

.sidebar-user-collapsed {
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.05);
}

.user-avatar-small {
  font-size: 2.25rem;
  color: #fff;
  line-height: 1;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.sidebar-nav {
  padding: 1rem 0;
}

.sidebar-nav .nav {
  list-style: none;
  padding: 0;
  margin: 0;
}

.sidebar-nav .nav-item {
  margin: 0.25rem 0.5rem;
}

.sidebar-nav .nav-link {
  color: rgba(255, 255, 255, 0.9);
  padding: 0.875rem 1.25rem;
  transition: all 0.3s ease;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.875rem;
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  font-weight: 500;
}

.admin-sidebar.collapsed .nav-item {
  margin: 0.25rem 0.25rem;
}

.admin-sidebar.collapsed .nav-link {
  padding: 0.875rem;
  justify-content: center;
  gap: 0;
}

.sidebar-nav .nav-link::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 0;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.1), transparent);
  transition: width 0.3s ease;
  z-index: 0;
}

.sidebar-nav .nav-link:hover::before {
  width: 100%;
}

.sidebar-nav .nav-link > * {
  position: relative;
  z-index: 1;
}

.sidebar-nav .nav-link i {
  font-size: 1.35rem;
  min-width: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sidebar-nav .nav-link:hover {
  background: rgba(255, 255, 255, 0.15);
  color: white;
  transform: translateX(4px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.admin-sidebar.collapsed .nav-link:hover {
  transform: none;
}

.sidebar-nav .nav-link.active {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.15));
  color: white;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.sidebar-nav .nav-link.active::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 70%;
  background: white;
  border-radius: 2px 0 0 2px;
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.5);
}

.admin-sidebar.collapsed .nav-link.active::after {
  display: none;
}

.sidebar-nav .nav-link.text-danger:hover {
  background: rgba(231, 76, 60, 0.2);
  transform: translateX(4px);
}

.nav-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.15);
  margin: 0.75rem 1rem;
  list-style: none;
}

/* Mobile Sidebar */
@media (max-width: 991.98px) {
  .admin-sidebar {
    transform: translateX(-100%);
  }

  .admin-sidebar.show {
    transform: translateX(0);
  }

  .admin-sidebar.collapsed {
    width: 280px;
    transform: translateX(-100%);
  }

  .admin-sidebar.collapsed.show {
    transform: translateX(0);
  }
}

.sidebar-overlay {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1030;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.sidebar-overlay.show {
  display: block;
  opacity: 1;
}

/* Main Content */
.admin-main {
  flex: 1;
  margin-left: 280px;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: calc(100% - 280px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.admin-main.expanded {
  margin-left: 70px;
  width: calc(100% - 70px);
}

@media (max-width: 991.98px) {
  .admin-main {
    margin-left: 0;
    width: 100%;
  }

  .admin-main.expanded {
    margin-left: 0;
    width: 100%;
  }
}

/* Top Navbar */
.admin-navbar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  position: sticky;
  top: 0;
  z-index: 1030;
  min-height: 80px;
  position: relative;
  overflow: visible;
}

.navbar-gradient-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, 
    rgba(102, 126, 234, 0.1) 0%, 
    rgba(118, 75, 162, 0.1) 100%);
  pointer-events: none;
}

.navbar-content {
  position: relative;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  z-index: 1;
  overflow: visible;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 1rem;
  color: white;
}

.brand-icon {
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: white;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.brand-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: white;
  letter-spacing: 0.5px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  line-height: 1.2;
}

.brand-subtitle {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 500;
  margin-top: 2px;
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  position: relative;
}

.btn-navbar {
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.btn-navbar:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  color: white;
}

.btn-navbar:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.3);
}

.quick-stats {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: white;
  font-size: 0.875rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 0.5rem;
  backdrop-filter: blur(10px);
  white-space: nowrap;
}

.stat-item i {
  font-size: 1.1rem;
}

.user-menu-btn {
  padding: 0.5rem 0.75rem !important;
  min-width: auto;
  position: relative;
}

.user-menu-btn[aria-expanded="true"] {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.4);
}

.user-avatar-nav {
  font-size: 1.75rem;
  line-height: 1;
  color: white;
}

.user-info-nav {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-left: 0.5rem;
  text-align: left;
}

.user-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: white;
  line-height: 1.2;
  white-space: nowrap;
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.2;
}

@media (max-width: 767.98px) {
  .navbar-content {
    padding: 0.875rem 1rem;
  }

  .brand-icon {
    width: 40px;
    height: 40px;
    font-size: 1.25rem;
  }

  .brand-text {
    gap: 0;
  }

  .brand-title {
    font-size: 1rem;
    letter-spacing: 0.3px;
  }

  .brand-subtitle {
    font-size: 0.7rem;
    margin-top: 1px;
  }

  .navbar-actions {
    gap: 0.5rem;
  }

  .admin-navbar {
    min-height: 70px;
    overflow: visible;
  }

  .user-menu-btn {
    padding: 0.5rem !important;
  }

  .user-avatar-nav {
    font-size: 1.5rem;
  }
}

@media (max-width: 575.98px) {
  .navbar-content {
    padding: 0.75rem 0.875rem;
    overflow: visible;
  }

  .brand-icon {
    width: 36px;
    height: 36px;
    font-size: 1.1rem;
    border-radius: 10px;
  }

  .brand-title {
    font-size: 0.95rem;
  }

  .brand-subtitle {
    font-size: 0.65rem;
  }

  .navbar-brand {
    gap: 0.75rem;
  }

  .admin-navbar {
    min-height: 65px;
    overflow: visible;
  }
}

/* Content Area */
.admin-content {
  flex: 1;
  padding: 2rem;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%);
  min-height: calc(100vh - 80px);
  width: 100%;
}

@media (max-width: 991.98px) {
  .admin-content {
    padding: 1.5rem;
  }
}

@media (max-width: 767.98px) {
  .admin-content {
    padding: 1rem;
    min-height: calc(100vh - 70px);
  }
}

@media (max-width: 575.98px) {
  .admin-content {
    padding: 0.75rem;
    min-height: calc(100vh - 65px);
  }
}

/* Scrollbar Styling */
.admin-sidebar::-webkit-scrollbar {
  width: 6px;
}

.admin-sidebar::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.15);
}

.admin-sidebar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.4);
  border-radius: 3px;
}

.admin-sidebar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.6);
}

/* Button Styling */
.btn-link {
  text-decoration: none;
  border: none;
  background: none;
  cursor: pointer;
  padding: 0.5rem;
}

.btn-link:hover {
  opacity: 0.8;
}

.btn-link:focus {
  box-shadow: none;
  outline: none;
}

/* Dropdown */
.dropdown {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  min-width: 320px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2), 
              0 0 0 1px rgba(0, 0, 0, 0.05);
  border: none;
  border-radius: 1rem;
  margin-top: 0.75rem;
  padding: 0.5rem;
  background: white;
  list-style: none;
  z-index: 1050;
  display: none;
  opacity: 0;
  transform: translateY(-15px) scale(0.95);
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  backdrop-filter: blur(20px);
  overflow: hidden;
}

.dropdown-menu::before {
  content: '';
  position: absolute;
  top: -6px;
  right: 20px;
  width: 12px;
  height: 12px;
  background: white;
  transform: rotate(45deg);
  box-shadow: -2px -2px 5px rgba(0, 0, 0, 0.05);
  z-index: -1;
}

.dropdown-menu li {
  list-style: none;
  margin: 0;
  padding: 0;
}

.dropdown-menu.show {
  display: block;
  opacity: 1;
  transform: translateY(0) scale(1);
  animation: dropdownSlideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes dropdownSlideIn {
  0% {
    opacity: 0;
    transform: translateY(-15px) scale(0.95);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.dropdown-menu-end {
  right: 0;
  left: auto;
}

.user-dropdown {
  min-width: 340px;
}

/* Chevron rotation animation */
.bi-chevron-down {
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: inline-block;
}

.bi-chevron-down.rotate-180 {
  transform: rotate(180deg);
}

.dropdown-chevron {
  font-size: 0.85rem;
  opacity: 0.9;
}

@media (max-width: 767.98px) {
  .dropdown-chevron {
    font-size: 0.75rem;
  }
}

/* Mobile Responsive Dropdown */
@media (max-width: 767.98px) {
  .dropdown-menu {
    min-width: 300px;
    max-width: calc(100vw - 2rem);
    margin-top: 0.5rem;
    right: -0.5rem;
  }

  .dropdown-menu::before {
    right: 15px;
  }

  .user-dropdown {
    min-width: 300px;
    max-width: calc(100vw - 2rem);
  }
}

@media (max-width: 575.98px) {
  .dropdown-menu {
    min-width: 280px;
    max-width: calc(100vw - 1.5rem);
    margin-top: 0.5rem;
    right: -0.25rem;
    padding: 0.375rem;
  }

  .dropdown-menu::before {
    right: 12px;
  }

  .user-dropdown {
    min-width: 280px;
    max-width: calc(100vw - 1.5rem);
  }
}

@media (max-width: 400px) {
  .dropdown-menu {
    min-width: 260px;
    max-width: calc(100vw - 1rem);
    right: -0.125rem;
  }

  .user-dropdown {
    min-width: 260px;
    max-width: calc(100vw - 1rem);
  }
}

@media (max-width: 360px) {
  .dropdown-menu {
    min-width: 240px;
  }

  .user-dropdown {
    min-width: 240px;
  }
}

.dropdown-header {
  padding: 1.5rem 1.25rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  margin: -0.5rem -0.5rem 0.5rem -0.5rem;
  border: none;
  border-radius: 0.75rem 0.75rem 0 0;
  position: relative;
  overflow: hidden;
}

.dropdown-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, 
    rgba(255, 255, 255, 0.1) 0%, 
    rgba(255, 255, 255, 0.05) 100%);
  pointer-events: none;
}

@media (max-width: 575.98px) {
  .dropdown-header {
    padding: 1.25rem 1rem;
    margin: -0.375rem -0.375rem 0.375rem -0.375rem;
  }
}

.user-info-dropdown {
  display: flex;
  align-items: center;
  gap: 1rem;
  color: white;
  position: relative;
}

@media (max-width: 575.98px) {
  .user-info-dropdown {
    gap: 0.875rem;
  }
}

.user-avatar-large {
  font-size: 3rem;
  line-height: 1;
  color: white;
  filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.3));
  flex-shrink: 0;
  animation: avatarFloat 3s ease-in-out infinite;
}

@keyframes avatarFloat {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-3px);
  }
}

@media (max-width: 575.98px) {
  .user-avatar-large {
    font-size: 2.5rem;
  }
}

.user-details {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  position: relative;
}

.user-info-dropdown strong {
  display: block;
  font-size: 1.1rem;
  font-weight: 700;
  color: white;
  word-break: break-word;
  line-height: 1.3;
  letter-spacing: 0.3px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

@media (max-width: 575.98px) {
  .user-info-dropdown strong {
    font-size: 1rem;
  }
}

.user-email {
  display: block;
  color: rgba(255, 255, 255, 0.95);
  font-size: 0.85rem;
  word-break: break-word;
  line-height: 1.4;
  font-weight: 400;
  letter-spacing: 0.2px;
  background: rgba(255, 255, 255, 0.1);
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  backdrop-filter: blur(10px);
  display: inline-block;
  max-width: 100%;
  margin-bottom: 0.5rem;
}

.user-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: rgba(255, 255, 255, 0.95);
  color: #667eea;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  animation: badgePulse 2s ease-in-out infinite;
}

@keyframes badgePulse {
  0%, 100% {
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  50% {
    box-shadow: 0 2px 8px rgba(255, 255, 255, 0.3);
  }
}

@media (max-width: 575.98px) {
  .user-email {
    font-size: 0.8rem;
    padding: 0.2rem 0.4rem;
  }
}

.dropdown-item {
  padding: 0.875rem 1rem;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 1rem;
  width: 100%;
  text-align: left;
  border: none;
  background: none;
  color: #2c3e50;
  text-decoration: none;
  border-radius: 0.625rem;
  font-weight: 500;
  font-size: 0.95rem;
  border-left: 3px solid transparent;
  position: relative;
  overflow: hidden;
  margin: 0.125rem 0;
}

.dropdown-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 0;
  background: linear-gradient(90deg, rgba(102, 126, 234, 0.1), transparent);
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: -1;
}

.dropdown-item:hover::before {
  width: 100%;
}

@media (max-width: 575.98px) {
  .dropdown-item {
    padding: 0.75rem 0.875rem;
    font-size: 0.9rem;
    gap: 0.875rem;
  }
}

@media (max-width: 400px) {
  .dropdown-item {
    padding: 0.7rem 0.75rem;
    font-size: 0.875rem;
    gap: 0.75rem;
  }
}

.dropdown-item i {
  font-size: 1.3rem;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.05));
  border-radius: 0.5rem;
  transition: all 0.25s ease;
}

@media (max-width: 575.98px) {
  .dropdown-item i {
    font-size: 1.2rem;
    width: 26px;
    height: 26px;
  }
}

@media (max-width: 400px) {
  .dropdown-item i {
    font-size: 1.1rem;
    width: 24px;
    height: 24px;
  }
}

.dropdown-item span {
  flex: 1;
  position: relative;
  z-index: 1;
}

.dropdown-item:hover {
  background: linear-gradient(90deg, rgba(102, 126, 234, 0.12) 0%, rgba(118, 75, 162, 0.08) 100%);
  color: #5a6fd8;
  border-left-color: #667eea;
  transform: translateX(3px);
}

.dropdown-item:hover i {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.1));
  color: #5a6fd8;
  transform: scale(1.1) rotate(5deg);
}

.dropdown-item:active {
  background: linear-gradient(90deg, rgba(102, 126, 234, 0.18) 0%, rgba(118, 75, 162, 0.12) 100%);
  transform: translateX(2px) scale(0.98);
}

.dropdown-item-logout {
  color: #e74c3c;
  margin-top: 0.25rem;
}

.dropdown-item-logout i {
  color: #e74c3c;
  background: rgba(231, 76, 60, 0.1);
}

.dropdown-item-logout:hover {
  background: linear-gradient(90deg, rgba(231, 76, 60, 0.12) 0%, rgba(192, 57, 43, 0.08) 100%);
  color: #c0392b;
  border-left-color: #e74c3c;
}

.dropdown-item-logout:hover i {
  color: #c0392b;
  background: rgba(231, 76, 60, 0.2);
  transform: scale(1.1) rotate(-5deg);
}

.dropdown-divider {
  height: 0;
  margin: 0.5rem 0;
  overflow: hidden;
  border-top: 2px solid rgba(0, 0, 0, 0.06);
  border-radius: 1px;
}

/* Tooltip for collapsed sidebar - Desktop only */
@media (min-width: 992px) {
  .admin-sidebar.collapsed .nav-link {
    position: relative;
  }

  .admin-sidebar.collapsed .nav-link:hover::after {
    content: attr(title);
    position: absolute;
    left: 100%;
    top: 50%;
    transform: translateY(-50%);
    background: #1e3c72;
    color: white;
    padding: 0.625rem 1rem;
    border-radius: 0.5rem;
    white-space: nowrap;
    margin-left: 0.75rem;
    z-index: 1050;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
    font-size: 0.875rem;
    font-weight: 500;
    animation: fadeIn 0.2s ease;
  }

  .admin-sidebar.collapsed .nav-link[title=""]:hover::after {
    display: none;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-50%) translateX(-5px);
  }
  to {
    opacity: 1;
    transform: translateY(-50%) translateX(0);
  }
}

/* Additional utility classes */
.d-flex {
  display: flex !important;
}

.align-items-center {
  align-items: center !important;
}

.justify-content-between {
  justify-content: space-between !important;
}

.gap-2 {
  gap: 0.5rem !important;
}

.gap-3 {
  gap: 1rem !important;
}

.ms-auto {
  margin-left: auto !important;
}

.me-2 {
  margin-right: 0.5rem !important;
}

.mb-0 {
  margin-bottom: 0 !important;
}

.p-2 {
  padding: 0.5rem !important;
}

.py-3 {
  padding-top: 1rem !important;
  padding-bottom: 1rem !important;
}

.w-100 {
  width: 100% !important;
}

.text-start {
  text-align: left !important;
}

.text-center {
  text-align: center !important;
}

.text-muted {
  color: #6c757d !important;
}

.text-white {
  color: white !important;
}

.text-dark {
  color: #212529 !important;
}

.text-danger {
  color: #dc3545 !important;
}

.border-0 {
  border: 0 !important;
}

.bg-transparent {
  background-color: transparent !important;
}

.d-none {
  display: none !important;
}

.d-block {
  display: block !important;
}

@media (min-width: 992px) {
  .d-lg-none {
    display: none !important;
  }
  
  .d-lg-block {
    display: block !important;
  }
}

@media (max-width: 991.98px) {
  .d-lg-none {
    display: block !important;
  }
  
  .d-lg-block {
    display: none !important;
  }
}

@media (min-width: 768px) {
  .d-md-inline {
    display: inline !important;
  }
  
  .d-md-block {
    display: block !important;
  }
}

@media (max-width: 767.98px) {
  .d-md-inline {
    display: none !important;
  }
  
  .d-md-block {
    display: none !important;
  }
}

@media (min-width: 992px) {
  .d-lg-flex {
    display: flex !important;
  }
}

@media (max-width: 991.98px) {
  .d-lg-flex {
    display: none !important;
  }
}

.small {
  font-size: 0.875rem;
}

.fs-4 {
  font-size: 1.5rem !important;
}

.fs-5 {
  font-size: 1.25rem !important;
}

/* SweetAlert2 Custom Styles */
:deep(.swal-custom-popup) {
  border-radius: 1rem !important;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2) !important;
  font-family: inherit !important;
}

:deep(.swal-custom-title) {
  font-weight: 700 !important;
  color: #2c3e50 !important;
  font-size: 1.75rem !important;
}

:deep(.swal-custom-confirm) {
  border-radius: 0.5rem !important;
  padding: 0.625rem 1.5rem !important;
  font-weight: 600 !important;
  font-size: 1rem !important;
  transition: all 0.3s ease !important;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4) !important;
}

:deep(.swal-custom-confirm:hover) {
  transform: translateY(-2px) !important;
  box-shadow: 0 6px 16px rgba(102, 126, 234, 0.5) !important;
}

:deep(.swal-custom-cancel) {
  border-radius: 0.5rem !important;
  padding: 0.625rem 1.5rem !important;
  font-weight: 600 !important;
  font-size: 1rem !important;
  transition: all 0.3s ease !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) !important;
}

:deep(.swal-custom-cancel:hover) {
  transform: translateY(-2px) !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15) !important;
}

:deep(.swal2-icon) {
  border-width: 3px !important;
}

:deep(.swal2-styled) {
  outline: none !important;
}

:deep(.swal2-styled:focus) {
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.3) !important;
}

:deep(.swal2-html-container) {
  font-size: 1rem !important;
  color: #555 !important;
}

</style>