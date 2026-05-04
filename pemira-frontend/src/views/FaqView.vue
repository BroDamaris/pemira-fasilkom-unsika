<template>
  <div class="faq-page">
    <!-- Page Header - International Standard -->
    <section class="page-header">
      <div class="hero-overlay"></div>
      <div class="container hero-container">
        <div class="row justify-content-center">
          <div class="col-lg-8 text-center">
            <span class="hero-eyebrow d-inline-block mb-3">
              <i class="bi bi-question-circle me-2"></i>Bantuan & Informasi
            </span>
            <h1 class="hero-title display-2 fw-bold mb-3">
              
              <span class="text-gradient">Frequently Asked</span>
              Questions
            </h1>
            <p class="hero-description lead mb-0">
              Pertanyaan yang Sering Diajukan - Temukan jawaban atas pertanyaan Anda seputar PEMIRA
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Content -->
    <section class="py-5">
      <div class="container">
        <!-- Search Box -->
        <!-- <div class="row mb-5">
          <div class="col-lg-8 mx-auto">
            <div class="card border-0 shadow-sm">
              <div class="card-body p-4">
                <div class="input-group input-group-lg">
                  <span class="input-group-text bg-white border-end-0">
                    <i class="bi bi-search"></i>
                  </span>
                  <input 
                    type="text" 
                    class="form-control border-start-0" 
                    placeholder="Cari pertanyaan..."
                    v-model="searchQuery"
                  >
                </div>
              </div>
            </div>
          </div>
        </div> -->

        <!-- FAQ Categories -->
        <div class="row g-4">
          <!-- Umum -->
          <div class="col-lg-6">
            <div class="card border-0 shadow-sm h-100">
              <div class="card-header text-white" style="background: #003d82;">
                <h5 class="mb-0">
                  <i class="bi bi-info-circle me-2"></i>Umum
                </h5>
              </div>
              <div class="card-body">
                <div class="accordion" id="accordionUmum">
                  <!-- FAQ 1 -->
                  <div class="accordion-item border-0 mb-2">
                    <h2 class="accordion-header">
                      <button class="accordion-button" type="button" data-bs-toggle="collapse" 
                              data-bs-target="#faq1" aria-expanded="true">
                        Apa itu PEMIRA Fasilkom Unsika?
                      </button>
                    </h2>
                    <div id="faq1" class="accordion-collapse collapse show" data-bs-parent="#accordionUmum">
                      <div class="accordion-body text-muted">
                        PEMIRA (Pemilihan Umum Raya) Fasilkom Unsika adalah pemilihan ketua 
                        dan wakil ketua organisasi kemahasiswaan di lingkungan Fakultas Ilmu 
                        Komputer Universitas Singaperbangsa Karawang yang dilakukan secara demokratis 
                        oleh seluruh mahasiswa aktif.
                      </div>
                    </div>
                  </div>

                  <!-- FAQ 2 -->
                  <div class="accordion-item border-0 mb-2">
                    <h2 class="accordion-header">
                      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" 
                              data-bs-target="#faq2">
                        Siapa yang berhak memilih?
                      </button>
                    </h2>
                    <div id="faq2" class="accordion-collapse collapse" data-bs-parent="#accordionUmum">
                      <div class="accordion-body text-muted">
                        Semua mahasiswa aktif Fakultas Ilmu Komputer Unsika yang terdaftar dalam 
                        Daftar Pemilih Tetap (DPT) dan tidak sedang menjalani sanksi akademik 
                        berhak untuk memilih dalam PEMIRA.
                      </div>
                    </div>
                  </div>

                  <!-- FAQ 3 -->
                  <div class="accordion-item border-0">
                    <h2 class="accordion-header">
                      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" 
                              data-bs-target="#faq3">
                        Kapan pelaksanaan PEMIRA?
                      </button>
                    </h2>
                    <div id="faq3" class="accordion-collapse collapse" data-bs-parent="#accordionUmum">
                      <div class="accordion-body text-muted">
                        PEMIRA Fasilkom Unsika 2025 akan dilaksanakan pada tanggal 13 Desember 2025, 
                        pukul 06:00 - 17:00 WIB secara elektronik (e-voting) melalui sistem yang 
                        telah disediakan.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Teknis E-Voting -->
          <div class="col-lg-6">
            <div class="card border-0 shadow-sm h-100">
              <div class="card-header text-white" style="background: #d4af37; color: #212529 !important;">
                <h5 class="mb-0" style="color: #212529 !important;">
                  <i class="bi bi-laptop me-2"></i>Teknis E-Voting
                </h5>
              </div>
              <div class="card-body">
                <div class="accordion" id="accordionTeknis">
                  <!-- FAQ 4 -->
                  <div class="accordion-item border-0 mb-2">
                    <h2 class="accordion-header">
                      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" 
                              data-bs-target="#faq4">
                        Bagaimana cara login ke sistem e-voting?
                      </button>
                    </h2>
                    <div id="faq4" class="accordion-collapse collapse" data-bs-parent="#accordionTeknis">
                      <div class="accordion-body text-muted">
                        Registrasi menggunakan email mahasiswa (@student.unsika.ac.id) dan password yang 
                        telah didaftarkan. Setelah login, sistem akan mengirimkan kode OTP ke email 
                        Anda untuk verifikasi keamanan. Setelah itu Login menggunakan email dan password 
                        yang telah terdaftar.
                      </div>
                    </div>
                  </div>

                  <!-- FAQ 5 -->
                  <div class="accordion-item border-0 mb-2">
                    <h2 class="accordion-header">
                      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" 
                              data-bs-target="#faq5">
                        Apakah bisa voting lebih dari satu kali?
                      </button>
                    </h2>
                    <div id="faq5" class="accordion-collapse collapse" data-bs-parent="#accordionTeknis">
                      <div class="accordion-body text-muted">
                        Tidak. Sistem e-voting dirancang untuk memastikan setiap pemilih hanya dapat 
                        memberikan suara satu kali. Setelah Anda melakukan voting dan mengkonfirmasi 
                        pilihan, Anda tidak dapat melakukan voting ulang.
                      </div>
                    </div>
                  </div>

                  <!-- FAQ 6 -->
                  <div class="accordion-item border-0">
                    <h2 class="accordion-header">
                      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" 
                              data-bs-target="#faq6">
                        Apa itu E-Receipt dan fungsinya?
                      </button>
                    </h2>
                    <div id="faq6" class="accordion-collapse collapse" data-bs-parent="#accordionTeknis">
                      <div class="accordion-body text-muted">
                        E-Receipt adalah bukti elektronik bahwa Anda telah melakukan voting. 
                        E-Receipt berisi kode unik yang dapat diverifikasi untuk memastikan suara 
                        Anda tercatat dengan benar dalam sistem, tanpa menampilkan pilihan kandidat Anda.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Keamanan & Privasi -->
          <div class="col-lg-6">
            <div class="card border-0 shadow-sm h-100">
              <div class="card-header text-white" style="background: #003d82;">
                <h5 class="mb-0">
                  <i class="bi bi-shield-lock me-2"></i>Keamanan & Privasi
                </h5>
              </div>
              <div class="card-body">
                <div class="accordion" id="accordionKeamanan">
                  <!-- FAQ 7 -->
                  <div class="accordion-item border-0 mb-2">
                    <h2 class="accordion-header">
                      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" 
                              data-bs-target="#faq7">
                        Apakah pilihan saya aman dan rahasia?
                      </button>
                    </h2>
                    <div id="faq7" class="accordion-collapse collapse" data-bs-parent="#accordionKeamanan">
                      <div class="accordion-body text-muted">
                        Ya, sangat aman. Sistem e-voting menggunakan enkripsi tingkat tinggi untuk 
                        melindungi privasi Anda. Pilihan kandidat Anda terenkripsi dan tidak dapat 
                        dilihat oleh siapapun termasuk panitia. Yang tercatat hanya bahwa Anda telah 
                        melakukan voting.
                      </div>
                    </div>
                  </div>

                  <!-- FAQ 8 -->
                  <div class="accordion-item border-0 mb-2">
                    <h2 class="accordion-header">
                      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" 
                              data-bs-target="#faq8">
                        Bisakah orang lain mengetahui pilihan saya?
                      </button>
                    </h2>
                    <div id="faq8" class="accordion-collapse collapse" data-bs-parent="#accordionKeamanan">
                      <div class="accordion-body text-muted">
                        Tidak. Sistem dirancang dengan prinsip rahasia pemilihan. Tidak ada pihak 
                        manapun yang dapat mengetahui pilihan kandidat Anda, bahkan administrator 
                        sistem sekalipun. Hanya hasil akhir perhitungan suara yang dipublikasikan.
                      </div>
                    </div>
                  </div>

                  <!-- FAQ 9 -->
                  <div class="accordion-item border-0">
                    <h2 class="accordion-header">
                      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" 
                              data-bs-target="#faq9">
                        Bagaimana jika lupa password?
                      </button>
                    </h2>
                    <div id="faq9" class="accordion-collapse collapse" data-bs-parent="#accordionKeamanan">
                      <div class="accordion-body text-muted">
                        Anda dapat menggunakan fitur "Lupa Password" pada halaman login. Sebelumnya, anda harus menghubungi KPUM untuk meminta reset password
                        setelah itu masuk ke "Lupa Password" untuk reset password dengan menginputkan email dan npm. Setelah itu buat password baru.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Troubleshooting -->
          <div class="col-lg-6">
            <div class="card border-0 shadow-sm h-100">
              <div class="card-header text-white" style="background: #d4af37; color: #212529 !important;">
                <h5 class="mb-0" style="color: #212529 !important;">
                  <i class="bi bi-tools me-2"></i>Troubleshooting
                </h5>
              </div>
              <div class="card-body">
                <div class="accordion" id="accordionTrouble">
                  <!-- FAQ 10 -->
                  <div class="accordion-item border-0 mb-2">
                    <h2 class="accordion-header">
                      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" 
                              data-bs-target="#faq10">
                        Kode OTP tidak masuk ke email, bagaimana?
                      </button>
                    </h2>
                    <div id="faq10" class="accordion-collapse collapse" data-bs-parent="#accordionTrouble">
                      <div class="accordion-body text-muted">
                        Cek folder spam/junk di email Anda. Jika masih tidak ada, tunggu beberapa menit 
                        lalu request OTP ulang. Pastikan email yang digunakan adalah email mahasiswa 
                        (@student.unsika.ac.id) yang terdaftar. Jika masih bermasalah, hubungi helpdesk.
                      </div>
                    </div>
                  </div>

                  <!-- FAQ 11 -->
                  <div class="accordion-item border-0 mb-2">
                    <h2 class="accordion-header">
                      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" 
                              data-bs-target="#faq11">
                        Sistem error saat voting, apa yang harus dilakukan?
                      </button>
                    </h2>
                    <div id="faq11" class="accordion-collapse collapse" data-bs-parent="#accordionTrouble">
                      <div class="accordion-body text-muted">
                        Jangan panik. Refresh halaman dan coba login kembali. Jika error masih terjadi, 
                        screenshot pesan error dan hubungi tim helpdesk melalui email atau kontak yang 
                        tersedia. Tim akan membantu menyelesaikan masalah Anda.
                      </div>
                    </div>
                  </div>

                  <!-- FAQ 12 -->
                  <!-- <div class="accordion-item border-0">
                    <h2 class="accordion-header">
                      <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" 
                              data-bs-target="#faq12">
                        Bagaimana cara mengunduh ulang E-Receipt?
                      </button>
                    </h2>
                    <div id="faq12" class="accordion-collapse collapse" data-bs-parent="#accordionTrouble">
                      <div class="accordion-body text-muted">
                        Login ke sistem e-voting, lalu masuk ke menu "E-Receipt" atau "Riwayat Voting". 
                        Anda dapat mengunduh ulang E-Receipt kapanpun selama periode yang ditentukan. 
                        Jika mengalami kesulitan, hubungi helpdesk dengan menyertakan NIM dan nama lengkap.
                      </div>
                    </div>
                  </div> -->
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Contact Section -->
        <div class="row mt-5">
          <div class="col-12">
            <div class="card border-0 shadow-lg">
              <div class="card-body p-5 text-center">
                <h3 class="fw-bold mb-3">Masih Punya Pertanyaan?</h3>
                <p class="text-muted mb-4">
                  Tim helpdesk kami siap membantu Anda. Jangan ragu untuk menghubungi kami.
                </p>
                <div class="row g-3 justify-content-center">
                  <div class="col-lg-3 col-md-6">
                    <div class="p-3 bg-light rounded">
                      <i class="bi bi-envelope-fill text-primary fs-3 mb-2 d-block"></i>
                      <small class="d-block text-muted mb-1">Email</small>
                      <a href="mailto:contact.kpumfasilkom@gmail.com" class="text-decoration-none">
                        contact.kpumfasilkom@gmail.com
                      </a>
                    </div>
                  </div>
                  <div class="col-lg-3 col-md-6">
                    <div class="p-3 bg-light rounded">
                      <i class="bi bi-whatsapp text-success fs-3 mb-2 d-block"></i>
                      <small class="d-block text-muted mb-1">WhatsApp</small>
                      <a href="https://wa.me/6285156894053" class="text-decoration-none">
                        +62 851-5689-4053
                      </a>
                    </div>
                  </div>
                  <div class="col-lg-3 col-md-6">
                    <div class="p-3 bg-light rounded">
                      <i class="bi bi-instagram text-danger fs-3 mb-2 d-block"></i>
                      <small class="d-block text-muted mb-1">Instagram</small>
                      <a href="https://www.instagram.com/kpumfasilkomunsika/" class="text-decoration-none">
                        @kpumfasilkomunsika
                      </a>
                    </div>
                  </div>
                  <div class="col-lg-3 col-md-6">
                    <div class="p-3 bg-light rounded">
                      <i class="bi bi-clock-fill text-warning fs-3 mb-2 d-block"></i>
                      <small class="d-block text-muted mb-1">Jam Operasional</small>
                      <strong>08:00 - 17:00 WIB</strong>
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
import { ref } from 'vue'

const searchQuery = ref('')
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
  max-width: 700px;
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

.accordion-button:not(.collapsed) {
  background-color: #f8f9fa;
  color: #212529;
}

.accordion-button:focus {
  box-shadow: none;
  border-color: rgba(0,0,0,.125);
}
</style>
