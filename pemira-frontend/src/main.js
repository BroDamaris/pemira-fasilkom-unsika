import './assets/main.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { setupAxiosInterceptor } from './api/authService'
import { setupMahasiswaAxiosInterceptor } from './api/mahasiswaAuthService'

// Setup axios interceptors for automatic token refresh
setupAxiosInterceptor() // Admin auth
setupMahasiswaAxiosInterceptor() // Mahasiswa auth

const app = createApp(App)

app.use(router)

// Global router hook untuk memastikan scroll ke atas
router.isReady().then(() => {
  router.afterEach(() => {
    // Triple force scroll to top
    requestAnimationFrame(() => {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    })
  })
})

app.mount('#app')
