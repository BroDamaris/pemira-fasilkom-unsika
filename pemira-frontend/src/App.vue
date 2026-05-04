<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from './components/layout/AppHeader.vue'
import AppFooter from './components/layout/AppFooter.vue'
import { setupMahasiswaAxiosInterceptor } from '@/api/mahasiswaAuthService'

const route = useRoute()

// Setup axios interceptor for automatic token refresh (one-time)
onMounted(() => {
  setupMahasiswaAxiosInterceptor()
})

// Hide header/footer for admin pages
const isAdminPage = computed(() => {
  return route.path.startsWith('/admin') && route.path !== '/admin'
})

// Hide header/footer for error pages
const shouldHideLayout = computed(() => {
  return isAdminPage.value || route.meta.hideNavbar || route.meta.hideFooter
})
</script>

<template>
  <div id="app" class="app-wrapper">
    <AppHeader v-if="!shouldHideLayout" />
    
    <main class="main-content">
      <RouterView />
    </main>
    
    <AppFooter v-if="!shouldHideLayout" />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  width: 100%;
  margin: 0;
  padding: 0;
  overflow-x: hidden;
}

#app {
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
}

/* Layout untuk landing pages (non-admin) */
.app-wrapper {
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  width: 100%;
}

/* Prevent horizontal scroll */
body {
  overflow-x: hidden;
  position: relative;
}
</style>