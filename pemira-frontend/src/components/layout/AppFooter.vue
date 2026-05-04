<template>
  <footer class="bg-dark text-white mt-5">
    <div class="container py-5">
      <div class="row g-4">
        <!-- Kolom 1: Info Pemira -->
        <div class="col-lg-4 col-md-6">
          <h5 class="fw-bold mb-3">PEMIRA FASILKOM UNSIKA</h5>
          <p class="text-white-50">
            Pemilihan Umum Raya Fakultas Ilmu Komputer 
            Universitas Singaperbangsa Karawang
          </p>
          <div class="d-flex gap-2 mt-3">
            <!-- <a href="#" class="btn btn-outline-light btn-sm rounded-circle" style="width: 40px; height: 40px; padding: 0; display: flex; align-items: center; justify-content: center;">
              <i class="bi bi-facebook"></i>
            </a> -->
            <a href="https://www.instagram.com/kpumfasilkomunsika/" class="btn btn-outline-light btn-sm rounded-circle" style="width: 40px; height: 40px; padding: 0; display: flex; align-items: center; justify-content: center;">
              <i class="bi bi-instagram"></i>
            </a>
            <a href="https://wa.me/6285156894053" class="btn btn-outline-light btn-sm rounded-circle" style="width: 40px; height: 40px; padding: 0; display: flex; align-items: center; justify-content: center;">
              <i class="bi bi-whatsapp"></i>
            </a>
            <a href="mailto:contact.kpumfasilkom@gmail.com" class="btn btn-outline-light btn-sm rounded-circle" style="width: 40px; height: 40px; padding: 0; display: flex; align-items: center; justify-content: center;">
              <i class="bi bi-envelope"></i>
            </a>
            <!-- <a href="#" class="btn btn-outline-light btn-sm rounded-circle" style="width: 40px; height: 40px; padding: 0; display: flex; align-items: center; justify-content: center;">
              <i class="bi bi-twitter"></i>
            </a> -->
          </div>
        </div>

        <!-- Kolom 2: Quick Links -->
        <div class="col-lg-2 col-md-6">
          <h5 class="fw-bold mb-3">Menu</h5>
          <ul class="list-unstyled">
            <li class="mb-2">
              <router-link to="/" class="text-white-50 text-decoration-none hover-link">Beranda</router-link>
            </li>
            <li class="mb-2">
              <router-link to="/kandidat" class="text-white-50 text-decoration-none hover-link">Kandidat</router-link>
            </li>
            <li class="mb-2">
              <router-link to="/peserta" class="text-white-50 text-decoration-none hover-link">Data Peserta</router-link>
            </li>
            <li class="mb-2">
              <router-link to="/kpum-panwas" class="text-white-50 text-decoration-none hover-link">KPUM & Panwas</router-link>
            </li>
            <li class="mb-2">
              <router-link to="/timeline" class="text-white-50 text-decoration-none hover-link">Timeline</router-link>
            </li>
            <li class="mb-2">
              <router-link to="/tata-cara" class="text-white-50 text-decoration-none hover-link">Tata Cara</router-link>
            </li>
          </ul>
        </div>

        <!-- Kolom 3: Informasi -->
        <div class="col-lg-3 col-md-6">
          <h5 class="fw-bold mb-3">Informasi</h5>
          <ul class="list-unstyled">
            <li class="mb-2">
              <router-link to="/quick-count" class="text-white-50 text-decoration-none hover-link">Quick Count</router-link>
            </li>
            <li class="mb-2">
              <router-link to="/real-count" class="text-white-50 text-decoration-none hover-link">Real Count</router-link>
            </li>
            <li class="mb-2">
              <router-link to="/verifikasi" class="text-white-50 text-decoration-none hover-link">Verifikasi E-Receipt</router-link>
            </li>
            <li class="mb-2">
              <router-link to="/faq" class="text-white-50 text-decoration-none hover-link">FAQ</router-link>
            </li>
            <li class="mb-2">
              <router-link to="/login" class="text-white-50 text-decoration-none hover-link">Login Mahasiswa</router-link>
            </li>
            <li class="mb-2">
              <router-link to="/register" class="text-white-50 text-decoration-none hover-link">Registrasi</router-link>
            </li>
          </ul>
        </div>

        <!-- Kolom 4: Kontak -->
        <div class="col-lg-3 col-md-6">
          <h5 class="fw-bold mb-3">Kontak</h5>
          <ul class="list-unstyled text-white-50">
            <li class="mb-2">
              <i class="bi bi-geo-alt-fill me-2"></i>
              Universitas Singaperbangsa Karawang,
              Jl. HS. Ronggowaluyo, Telukjambe
              Timur, Karawang 41361
            </li>
            <li class="mb-2">
              <i class="bi bi-envelope-fill me-2"></i>
              contact.kpumfasilkom@gmail.com
            </li>
            <li class="mb-2">
              <i class="bi bi-phone-fill me-2"></i>
              +62 851-5689-4053
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Copyright -->
    <div class="border-top border-secondary py-3">
      <div class="container">
        <div class="row">
          <div class="col-md-6 text-center text-md-start text-white-50 small">
            Copyright &copy; {{ currentYear }} BLM Fasilkom Unsika
          </div>
          <div class="col-md-6 text-center text-md-end text-white-50 small">
            Pemira Fasilkom Unsika
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue'

const currentYear = computed(() => new Date().getFullYear())
</script>

<style scoped>
.hover-link {
  transition: all 0.3s ease;
}

.hover-link:hover {
  color: white !important;
  padding-left: 5px;
}

footer a.btn:hover {
  background-color: white;
  color: #212529;
}
</style>
