import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import KandidatView from '../views/KandidatView.vue'
import PesertaView from '../views/PesertaView.vue'
import KpumPanwasView from '../views/KpumPanwasView.vue'
import TimelineView from '../views/TimelineView.vue'
import TataCaraView from '../views/TataCaraView.vue'
import QuickCountView from '../views/QuickCountView.vue'
import RealCountView from '../views/RealCountView.vue'
import VerifikasiView from '../views/VerifikasiView.vue'
import FaqView from '../views/FaqView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import AdminLoginView from '../views/AdminLoginView.vue'
import AdminLayout from '../components/layout/AdminLayout.vue'
import AdminDashboardView from '../views/AdminDashboardView.vue'
import MahasiswaDashboardView from '../views/mahasiswa/MahasiswaDashboardView.vue'
import { isAuthenticated, isAdmin } from '@/api/authService'
import { isAuthenticated as isMahasiswaAuthenticated } from '@/api/mahasiswaAuthService'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: 'Beranda - PEMIRA Fasilkom Unsika' }
    },
    {
      path: '/kandidat',
      name: 'kandidat',
      component: KandidatView,
      meta: { title: 'Kandidat - PEMIRA Fasilkom Unsika' }
    },
    {
      path: '/peserta',
      name: 'peserta',
      component: PesertaView,
      meta: { title: 'Data Peserta - PEMIRA Fasilkom Unsika' }
    },
    {
      path: '/kpum-panwas',
      name: 'kpum-panwas',
      component: KpumPanwasView,
      meta: { title: 'KPUM & Panwas - PEMIRA Fasilkom Unsika' }
    },
    {
      path: '/timeline',
      name: 'timeline',
      component: TimelineView,
      meta: { title: 'Timeline - PEMIRA Fasilkom Unsika' }
    },
    {
      path: '/tata-cara',
      name: 'tata-cara',
      component: TataCaraView,
      meta: { title: 'Tata Cara - PEMIRA Fasilkom Unsika' }
    },
    {
      path: '/quick-count',
      name: 'quick-count',
      component: QuickCountView,
      meta: { title: 'Quick Count - PEMIRA Fasilkom Unsika' }
    },
    {
      path: '/real-count',
      name: 'real-count',
      component: RealCountView,
      meta: { title: 'Real Count - PEMIRA Fasilkom Unsika' }
    },
    {
      path: '/verifikasi',
      name: 'verifikasi',
      component: VerifikasiView,
      meta: { title: 'Verifikasi E-Receipt - PEMIRA Fasilkom Unsika' }
    },
    {
      path: '/faq',
      name: 'faq',
      component: FaqView,
      meta: { title: 'FAQ - PEMIRA Fasilkom Unsika' }
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { title: 'Login - PEMIRA Fasilkom Unsika' },
      beforeEnter: (to, from, next) => {
        // Redirect to dashboard if already logged in
        if (isMahasiswaAuthenticated()) {
          next('/mahasiswa/dashboard')
        } else {
          next()
        }
      }
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { title: 'Registrasi - PEMIRA Fasilkom Unsika' }
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('../views/ForgotPasswordView.vue'),
      meta: { title: 'Lupa Password - PEMIRA Fasilkom Unsika' }
    },
    {
      path: '/admin',
      name: 'admin-login',
      component: AdminLoginView,
      meta: { 
        title: 'Admin Login - PEMIRA Fasilkom Unsika',
        isAdminLogin: true
      }
    },
    {
      path: '/mahasiswa/dashboard',
      name: 'mahasiswa-dashboard',
      component: MahasiswaDashboardView,
      meta: { 
        title: 'Dashboard - PEMIRA Fasilkom Unsika',
        requiresMahasiswaAuth: true
      }
    },
    {
      path: '/admin',
      component: AdminLayout,
      meta: { requiresAuth: true, requiresAdmin: true },
      children: [
        {
          path: 'dashboard',
          name: 'admin-dashboard',
          component: AdminDashboardView,
          meta: { 
            title: 'Dashboard Admin - PEMIRA Fasilkom Unsika',
            requiresAuth: true,
            requiresAdmin: true,
            allowedRoles: ['superadmin', 'kpum', 'panwas']
          }
        },
        {
          path: 'candidates',
          name: 'admin-candidates',
          component: () => import('../views/admin/AdminCandidatesView.vue'),
          meta: { 
            title: 'Kelola Kandidat - Admin PEMIRA',
            requiresAuth: true,
            requiresAdmin: true,
            allowedRoles: ['superadmin', 'kpum']
          }
        },
        {
          path: 'mahasiswa',
          name: 'admin-mahasiswa',
          component: () => import('../views/admin/AdminMahasiswaView.vue'),
          meta: { 
            title: 'Data Mahasiswa - Admin PEMIRA',
            requiresAuth: true,
            requiresAdmin: true,
            allowedRoles: ['superadmin', 'kpum']
          }
        },
        {
          path: 'schedules',
          name: 'admin-schedules',
          component: () => import('../views/admin/AdminSchedulesView.vue'),
          meta: { 
            title: 'Jadwal - Admin PEMIRA',
            requiresAuth: true,
            requiresAdmin: true,
            allowedRoles: ['superadmin', 'kpum']
          }
        },
        {
          path: 'voting',
          name: 'admin-voting',
          component: () => import('../views/admin/AdminVotingView.vue'),
          meta: { 
            title: 'Voting - Admin PEMIRA',
            requiresAuth: true,
            requiresAdmin: true,
            allowedRoles: ['superadmin', 'kpum']
          }
        },
        {
          path: 'reports',
          name: 'admin-reports',
          component: () => import('../views/admin/AdminReportsView.vue'),
          meta: { 
            title: 'Laporan - Admin PEMIRA',
            requiresAuth: true,
            requiresAdmin: true,
            allowedRoles: ['superadmin', 'panwas']
          }
        },
        {
          path: 'users',
          name: 'admin-users',
          component: () => import('../views/admin/AdminUsersView.vue'),
          meta: { 
            title: 'Kelola Admin - Admin PEMIRA',
            requiresAuth: true,
            requiresAdmin: true,
            requiresSuperAdmin: true,
            allowedRoles: ['superadmin']
          }
        },
        {
          path: 'audit-logs',
          name: 'admin-audit-logs',
          component: () => import('../views/admin/AdminAuditLogsView.vue'),
          meta: { 
            title: 'Audit Logs - Admin PEMIRA',
            requiresAuth: true,
            requiresAdmin: true,
            allowedRoles: ['superadmin', 'panwas']
          }
        },
        {
          path: 'profile',
          name: 'admin-profile',
          component: () => import('../views/admin/AdminProfileView.vue'),
          meta: { 
            title: 'Profile - Admin PEMIRA',
            requiresAuth: true,
            requiresAdmin: true
          }
        }
      ]
    },
    // {
    //   path: '/about',
    //   name: 'about',
    //   component: () => import('../views/AboutView.vue'),
    //   meta: { title: 'About - PEMIRA Fasilkom Unsika' }
    // },
        // Error Pages
    {
      path: '/401',
      name: 'unauthorized',
      component: () => import('../views/error/Error401View.vue'),
      meta: { 
        title: '401 - Unauthorized',
        hideNavbar: true,
        hideFooter: true
      }
    },
    {
      path: '/403',
      name: 'forbidden',
      component: () => import('../views/error/Error403View.vue'),
      meta: { 
        title: '403 - Akses Ditolak',
        hideNavbar: true,
        hideFooter: true
      }
    },
    // 404 Not Found - Must be last
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/error/Error404View.vue'),
      meta: { 
        title: '404 - Halaman Tidak Ditemukan',
        hideNavbar: true,
        hideFooter: true
      }
    }
  ],
  scrollBehavior(to, from, savedPosition) {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (savedPosition) {
          resolve(savedPosition)
        } else if (to.hash) {
          resolve({
            el: to.hash,
            behavior: 'smooth',
            top: 80
          })
        } else {
          // Force scroll to top
          window.scrollTo(0, 0)
          document.documentElement.scrollTop = 0
          document.body.scrollTop = 0
          resolve({ top: 0, left: 0 })
        }
      }, 0)
    })
  }
})

// Navigation guard
router.beforeEach(async (to, from, next) => {
  // Force scroll to top immediately
  window.scrollTo(0, 0)
  document.documentElement.scrollTop = 0
  document.body.scrollTop = 0
  
  // Set document title
  document.title = to.meta.title || 'PEMIRA Fasilkom Unsika'
  
  // Skip auth check for error pages
  if (to.path === '/401' || to.path === '/403' || to.path === '/404') {
    next()
    return
  }
  
  // Check mahasiswa authentication
  if (to.meta.requiresMahasiswaAuth) {
    // Use checkAuth for silent refresh capability
    const { checkAuth } = await import('@/api/mahasiswaAuthService')
    const isAuth = await checkAuth()
    
    if (!isAuth) {
      // Not authenticated as mahasiswa, redirect to login
      next('/login')
      return
    }
  }
  
  // Skip auth check for admin login page
  if (to.path === '/admin' && to.name === 'admin-login') {
    // If already authenticated, redirect to dashboard
    if (isAuthenticated() && isAdmin()) {
      next('/admin/dashboard')
      return
    }
    next()
    return
  }
  
  // Check authentication for protected routes
  if (to.meta.requiresAuth) {
    if (!isAuthenticated()) {
      // Not authenticated, redirect to 401 page
      next('/401')
      return
    }
    
    // Check if route requires admin role
    if (to.meta.requiresAdmin && !isAdmin()) {
      // Not an admin, redirect to 403 forbidden page
      next('/403')
      return
    }
    
    // Check if route requires super admin
    if (to.meta.requiresSuperAdmin) {
      try {
        const userStr = localStorage.getItem('admin_user') || 
                       sessionStorage.getItem('admin_user')
        
        if (!userStr) {
          next('/403')
          return
        }
        
        const user = JSON.parse(userStr)
        
        if (user.role !== 'superadmin') {
          // Not a super admin, redirect to 403 forbidden page
          next('/403')
          return
        }
      } catch (error) {
        console.error('Error checking super admin status:', error)
        next('/403')
        return
      }
    }
    
    // Check if route has specific role requirements
    if (to.meta.allowedRoles && Array.isArray(to.meta.allowedRoles)) {
      try {
        const userStr = localStorage.getItem('admin_user') || 
                       sessionStorage.getItem('admin_user')
        
        if (!userStr) {
          next('/403')
          return
        }
        
        const user = JSON.parse(userStr)
        
        // Check if user's role is in the allowed roles
        if (!to.meta.allowedRoles.includes(user.role)) {
          // User doesn't have required role, redirect to 403 forbidden page
          console.warn(`Access denied: User role '${user.role}' not in allowed roles:`, to.meta.allowedRoles)
          next('/403')
          return
        }
      } catch (error) {
        console.error('Error checking role access:', error)
        next('/403')
        return
      }
    }
  }
  
  // Close mobile sidebar on route change
  document.body.style.overflow = ''
  
  next()
})

// After navigation
router.afterEach((to, from) => {
  // Force scroll to top dengan multiple methods untuk memastikan berhasil
  setTimeout(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, 0)
  
  // Close any open Bootstrap dropdowns
  const dropdowns = document.querySelectorAll('.dropdown-menu.show')
  dropdowns.forEach(dropdown => {
    dropdown.classList.remove('show')
  })
})

export default router