<template>
  <div class="about">
    <section class="page-header text-white py-5">
      <div class="container">
        <h1 class="display-5 fw-bold mb-2">Tentang PEMIRA</h1>
        <p class="lead mb-0">Pemilihan Raya Mahasiswa Fakultas Ilmu Komputer</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-header {
  background: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('@/assets/images/UNSIKA.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

@media (min-width: 1024px) {
  .about {
    min-height: 100vh;
  }
}
</style>
