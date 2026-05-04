<template>
  <div class="timeline-page">
    <!-- Page Header - International Standard -->
    <section class="page-header">
      <div class="hero-overlay"></div>
      <div class="container hero-container">
        <div class="row justify-content-center">
          <div class="col-lg-8 text-center">
            <span class="hero-eyebrow d-inline-block mb-3">
              <i class="bi bi-calendar-event me-2"></i>Jadwal PEMIRA
            </span>
            <h1 class="hero-title display-2 fw-bold mb-3">
              Timeline <span class="text-gradient">PEMIRA</span>
            </h1>
            <p class="hero-description lead mb-0">
              Pantau jadwal lengkap pelaksanaan PEMIRA dari awal hingga akhir
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Loading State -->
    <section v-if="loading" class="py-5">
      <div class="container">
        <div class="row">
          <div class="col-lg-8 mx-auto text-center">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-3 text-muted">Memuat jadwal...</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Error State -->
    <section v-else-if="error" class="py-5">
      <div class="container">
        <div class="row">
          <div class="col-lg-8 mx-auto">
            <div class="alert alert-danger" role="alert">
              <i class="bi bi-exclamation-triangle-fill me-2"></i>
              {{ error }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Timeline Content -->
    <section v-else class="py-5">
      <div class="container">
        <div class="row">
          <div class="col-lg-8 mx-auto">
            <!-- Empty State -->
            <div v-if="schedules.length === 0" class="text-center py-5">
              <i class="bi bi-calendar-x fs-1 text-muted"></i>
              <p class="text-muted mt-3">Belum ada jadwal tersedia</p>
            </div>

            <!-- Timeline Items from API -->
            <div 
              v-for="(schedule, index) in sortedSchedules" 
              :key="schedule.id"
              class="timeline-item mb-4"
              :class="{ 'last-item': index === sortedSchedules.length - 1 }"
            >
              <div 
                class="card border-0 shadow-sm"
                :class="{
                  'border-primary': schedule.status === 'active',
                  'bg-primary text-white': schedule.type === 'voting'
                }"
                :style="schedule.status === 'active' ? 'border-width: 2px !important;' : ''"
              >
                <div class="card-body p-4">
                  <div class="d-flex">
                    <div 
                      class="timeline-marker rounded-circle d-flex align-items-center justify-content-center me-3" 
                      :class="getMarkerClass(schedule)"
                      style="width: 50px; height: 50px; min-width: 50px;"
                    >
                      <span class="fw-bold fs-4">{{ index + 1 }}</span>
                    </div>
                    <div class="flex-grow-1">
                      <div class="d-flex justify-content-between align-items-start mb-2">
                        <h5 class="fw-bold mb-0">{{ schedule.title }}</h5>
                        <span 
                          class="badge"
                          :class="getStatusBadgeClass(schedule)"
                        >
                          {{ getStatusText(schedule.status) }}
                        </span>
                      </div>
                      <p 
                        class="mb-2"
                        :class="schedule.type === 'voting' ? 'opacity-75' : 'text-muted'"
                      >
                        <i class="bi bi-calendar3 me-2"></i>{{ formatDateRange(schedule.startTime, schedule.endTime) }}
                      </p>
                      <p 
                        class="mb-0"
                        :class="schedule.type === 'voting' ? 'opacity-75' : ''"
                        v-if="schedule.notes"
                      >
                        {{ schedule.notes }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import schedulesAPI from '@/api/schedules'

// State
const schedules = ref([])
const loading = ref(true)
const error = ref(null)

// Fetch schedules from API
const fetchSchedules = async () => {
  try {
    loading.value = true
    error.value = null
    const response = await schedulesAPI.getAll()
    
    if (response.data.success) {
      schedules.value = response.data.data
    } else {
      error.value = 'Gagal memuat jadwal'
    }
  } catch (err) {
    console.error('Error fetching schedules:', err)
    error.value = 'Terjadi kesalahan saat memuat jadwal. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}

// Sort schedules by startTime
const sortedSchedules = computed(() => {
  return [...schedules.value].sort((a, b) => {
    return new Date(a.startTime) - new Date(b.startTime)
  })
})

// Get status badge class
const getStatusBadgeClass = (schedule) => {
  switch (schedule.status) {
    case 'pending':
      return 'bg-secondary'
    case 'active':
      return 'bg-warning text-dark'
    case 'finished':
      return 'bg-success'
    default:
      return 'bg-secondary'
  }
}

// Get marker class based on status
const getMarkerClass = (schedule) => {
  if (schedule.type === 'voting') {
    return 'bg-white text-primary'
  }
  
  switch (schedule.status) {
    case 'active':
      return 'bg-warning text-dark'
    case 'finished':
      return 'bg-primary text-white'
    case 'pending':
      return 'bg-secondary text-white'
    default:
      return 'bg-secondary text-white'
  }
}

// Get status text in Indonesian
const getStatusText = (status) => {
  const statusMap = {
    pending: 'Mendatang',
    active: 'Berlangsung',
    finished: 'Selesai'
  }
  return statusMap[status] || status
}

// Format date range
const formatDateRange = (startTime, endTime) => {
  if (!startTime || !endTime) return '-'
  
  // Handle both ISO string and Unix timestamp
  let start, end
  if (typeof startTime === 'string') {
    start = new Date(startTime)
  } else {
    start = new Date(startTime * 1000)
  }
  
  if (typeof endTime === 'string') {
    end = new Date(endTime)
  } else {
    end = new Date(endTime * 1000)
  }
  
  // Check if dates are valid
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return '-'
  
  const options = { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta'
  }
  
  const dateOptions = { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric',
    timeZone: 'Asia/Jakarta'
  }
  
  const timeOptions = {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta'
  }
  
  const startDate = start.toLocaleDateString('id-ID', dateOptions)
  const endDate = end.toLocaleDateString('id-ID', dateOptions)
  const startTimeStr = start.toLocaleTimeString('id-ID', timeOptions)
  const endTimeStr = end.toLocaleTimeString('id-ID', timeOptions)
  
  // If same day, show: "1 Januari 2025 | 08:00 - 16:00 WIB"
  if (startDate === endDate) {
    return `${startDate} | ${startTimeStr} - ${endTimeStr} WIB`
  }
  
  // If different days, show: "1 - 5 Januari 2025"
  return `${start.getDate()} - ${end.getDate()} ${end.toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })}`
}

// Fetch data on component mount
onMounted(() => {
  fetchSchedules()
})
</script>

<style scoped>
/* Page Header - International Standard */
.page-header {
  position: relative;
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #003d82 0%, #0052a8 50%, #003d82 100%);
  background-size: cover;
  background-position: center;
  overflow: hidden;
}

.page-header::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('@/assets/images/UNSIKA.jpg') center/cover no-repeat;
  opacity: 0.15;
  z-index: 0;
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    135deg,
    rgba(0, 61, 130, 0.95) 0%,
    rgba(0, 82, 168, 0.92) 50%,
    rgba(212, 175, 55, 0.15) 100%
  );
  z-index: 1;
}

.hero-container {
  position: relative;
  z-index: 2;
  padding-top: 60px;
  padding-bottom: 60px;
}

.hero-eyebrow {
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 2px;
  color: #d4af37;
  background: rgba(212, 175, 55, 0.1);
  padding: 8px 20px;
  border-radius: 50px;
  border: 1px solid rgba(212, 175, 55, 0.3);
  backdrop-filter: blur(10px);
}

.hero-title {
  font-size: clamp(2rem, 6vw, 3.5rem);
  font-weight: 900;
  line-height: 1.2;
  color: white;
  text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  letter-spacing: -1px;
}

.text-gradient {
  background: linear-gradient(135deg, #d4af37 0%, #f4d03f 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-description {
  color: rgba(255, 255, 255, 0.9);
  font-size: 1.125rem;
  max-width: 600px;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .page-header {
    min-height: 40vh;
  }
  
  .hero-container {
    padding-top: 40px;
    padding-bottom: 40px;
  }
}

.timeline-item .card {
  transition: all 0.3s ease;
}

.timeline-item .card:hover {
  transform: translateX(5px);
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
}
</style>
