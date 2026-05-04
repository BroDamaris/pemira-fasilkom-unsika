# 📮 Postman Collection - Reports API

Postman Collection untuk testing **Laporan Pelanggaran Pemira Fasilkom UNSIKA API**.

## 📁 Files

```
postman/
├── Reports_API.postman_collection.json      # Main collection
├── Local_Environment.postman_environment.json     # Local dev environment
├── Production_Environment.postman_environment.json # Production environment
└── README.md                                 # This file
```

## 🚀 Quick Start

### 1. Import Collection ke Postman

1. Buka **Postman Desktop** atau **Postman Web**
2. Klik **Import** (tombol di pojok kiri atas)
3. Drag & drop atau pilih file:
   - `Reports_API.postman_collection.json`
   - `Local_Environment.postman_environment.json`
   - `Production_Environment.postman_environment.json`
4. Klik **Import**

### 2. Pilih Environment

Di pojok kanan atas Postman, pilih environment:
- **Local Development** → untuk testing di `http://localhost:8787`
- **Production** → untuk testing di `https://pemira-backend.anugrahdamarishakim.workers.dev`

### 3. Jalankan Testing

#### **Option 1: Manual Testing (Step by Step)**

1. **Login Mahasiswa** → Simpan token otomatis
2. **Upload Evidence** → Dapatkan URL bukti (optional)
3. **Create Report** → Buat laporan dengan bukti
4. **Get My Reports** → Lihat semua laporan saya
5. **Get Report by ID** → Lihat detail laporan
6. **Login Panwas** → Simpan token admin
7. **Get All Reports (Admin)** → Lihat semua laporan
8. **Update Report Status** → Update status laporan
9. **Delete Report** → Hapus laporan

#### **Option 2: Runner (Automated)**

1. Klik collection **Reports API**
2. Klik tombol **Run** (▶️)
3. Pilih folder atau semua requests
4. Klik **Run Reports API**
5. Lihat hasil testing

## 📚 Collection Structure

### 1️⃣ **Auth**
- `POST` Login Mahasiswa → Auto-save `mahasiswa_token`
- `POST` Login Panwas → Auto-save `panwas_token`

### 2️⃣ **Mahasiswa - Reports**
- `POST` Create Report with Evidence → Upload files + data in ONE request ⚡
- `GET` Get My Reports → Lihat laporan saya (pagination + filter)
- `GET` Get Report by ID → Detail laporan
- `DELETE` Delete My Report → Hapus laporan (hanya status `pending`)

### 3️⃣ **Admin/Panwas - Reports**
- `GET` Get All Reports (Admin) → Lihat semua laporan dari semua mahasiswa
- `GET` Get Report by ID (Admin) → Detail laporan (bisa lihat semua)
- `GET` Get Report Statistics → Statistik laporan (total, pending, in_review, dll)
- `PUT` Update Report Status → Update status + tambah catatan admin
- `DELETE` Delete Report (Panwas) → Hapus laporan apapun (no restrictions)

### 4️⃣ **Test Cases**
- Create Report - Invalid WhatsApp → Expected: 400
- Create Report - No Evidence → Expected: 400
- Create Report - Declaration Not Confirmed → Expected: 400
- Delete Report - Wrong Owner → Expected: 404

## 🔐 Authentication

Collection menggunakan **Bearer Token** authentication:

- **Mahasiswa routes** → Gunakan `{{mahasiswa_token}}`
- **Admin routes** → Gunakan `{{panwas_token}}`

Token otomatis disimpan setelah login berhasil via **Test Scripts**.

## 📊 Variables

Collection menggunakan variables untuk menyimpan data:

| Variable | Description | Auto-saved |
|----------|-------------|------------|
| `base_url` | API base URL | ❌ Manual |
| `mahasiswa_token` | Mahasiswa access token | ✅ After login |
| `panwas_token` | Panwas access token | ✅ After login |
| `report_id` | Last created report ID | ✅ After create |
| `evidence_urls` | Uploaded evidence URLs | ✅ After upload |
| `mahasiswa_id` | Logged-in mahasiswa ID | ✅ After login |

## 🎯 Testing Workflow

### **Scenario 1: Mahasiswa Membuat Laporan**

```
1. Login Mahasiswa
   ↓
2. Create Report with Evidence (upload files + data in ONE step) ⚡
   ↓ (save report_id automatically)
3. Get My Reports (verify created)
   ↓
4. Get Report by ID (check details)
```

### **Scenario 2: Panwas Mengelola Laporan**

```
1. Login Panwas
   ↓
2. Get All Reports (lihat semua laporan)
   ↓
3. Get Report Statistics (lihat statistik)
   ↓
4. Update Report Status (in_review → resolved)
   ↓
5. (Optional) Delete Report jika invalid
```

### **Scenario 3: Mahasiswa Menghapus Laporan**

```
1. Login Mahasiswa
   ↓
2. Create Report
   ↓ (report status = pending)
3. Delete My Report ✅ (allowed)
   ↓
4. Try Delete After Status Changed ❌ (forbidden)
```

## 📝 Request Examples

### Create Report with Evidence

```http
POST /api/reports
Authorization: Bearer {{mahasiswa_token}}
Content-Type: multipart/form-data

Form Data:
  whatsapp_number: 081234567890
  incident_datetime: 2025-10-22T10:30:00Z
  incident_location: Gedung Fasilkom Lantai 3
  violator_name: Andi Wijaya
  witnesses: ["Siti Nurhaliza", "Bambang"]
  chronology: Pada tanggal 22 Oktober 2025...
  declaration_confirmed: true
  evidence_files: [Select file - photo.jpg]
  evidence_files: [Select file - video.mp4]
  evidence_files: [Select file - doc.pdf]
```

**Response:**
```json
{
  "success": true,
  "message": "Laporan pelanggaran berhasil dibuat dengan 3 bukti",
  "data": {
    "id": "abc123xyz",
    "mahasiswa_name": "Budi Santoso",
    "mahasiswa_npm": "2210631170001",
    "status": "pending",
    "whatsapp_number": "081234567890",
    "incident_datetime": "2025-10-22T10:30:00.000Z",
    "incident_location": "Gedung Fasilkom Lantai 3",
    "violator_name": "Andi Wijaya",
    "witnesses": ["Siti Nurhaliza", "Bambang"],
    "chronology": "Pada tanggal 22 Oktober...",
    "evidence_urls": [
      "https://pub-xxx.r2.dev/evidence/photo123.jpg",
      "https://pub-xxx.r2.dev/evidence/video456.mp4",
      "https://pub-xxx.r2.dev/evidence/doc789.pdf"
    ],
    "declaration_confirmed": true,
    "admin_notes": null,
    "created_at": "2025-10-22T03:00:00.000Z"
  }
}
```

### Get All Reports (Mahasiswa)

```http
GET /api/reports?page=1&limit=10&status=pending
Authorization: Bearer {{mahasiswa_token}}
```

**Response:**
```json
{
  "success": true,
  "message": "Reports berhasil diambil",
  "data": {
    "reports": [ /* array of reports */ ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 5,
      "totalPages": 1
    },
    "total": 5
  }
}
```

### Update Report Status (Panwas)

```http
PUT /api/reports/admin/{{report_id}}/status
Authorization: Bearer {{panwas_token}}
Content-Type: application/json

{
  "status": "in_review",
  "admin_notes": "Laporan sedang dalam proses investigasi"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Status laporan berhasil diupdate",
  "data": {
    "id": "abc123xyz",
    "status": "in_review",
    "admin_notes": "Laporan sedang dalam proses investigasi",
    "updated_at": "2025-10-22T04:00:00.000Z"
  }
}
```

## 🎨 File Upload Support

| Type | Formats | Max Size |
|------|---------|----------|
| **Images** | JPG, PNG, WEBP, GIF | 10 MB |
| **Videos** | MP4, WEBM, OGG, MOV, AVI | 50 MB |
| **Audio** | MP3, WAV, OGG, AAC, M4A | 50 MB |
| **Documents** | PDF, DOC, DOCX, XLS, XLSX, TXT | 10 MB |

## ⚠️ Common Errors

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Token tidak valid atau sudah expired",
  "error": "Unauthorized"
}
```
**Solution:** Login ulang untuk mendapatkan token baru

### 400 Bad Request - Validation Error
```json
{
  "success": false,
  "message": "Data laporan tidak valid",
  "errors": {
    "whatsapp_number": "WhatsApp number harus 10-15 digit",
    "evidence_urls": "Minimal 1 bukti harus diupload"
  }
}
```
**Solution:** Perbaiki data sesuai validation rules

### 403 Forbidden
```json
{
  "success": false,
  "message": "Anda tidak punya akses untuk menghapus laporan ini",
  "error": "Forbidden"
}
```
**Solution:** Mahasiswa hanya bisa hapus laporan sendiri dengan status pending

### 404 Not Found
```json
{
  "success": false,
  "message": "Laporan tidak ditemukan",
  "error": "Not Found"
}
```
**Solution:** Cek `report_id` yang digunakan

## 📱 Tips & Tricks

### 1. Auto-save Evidence URLs
Saat upload evidence, URL otomatis tersimpan di variable `evidence_urls`. Anda bisa paste manual atau gunakan script:

```javascript
// Ambil evidence URLs dari collection variable
const evidenceUrls = JSON.parse(pm.collectionVariables.get("evidence_urls") || "[]");
```

### 2. Test Multiple Files
Untuk upload multiple files, jalankan request **Upload Evidence** beberapa kali. Setiap URL akan ditambahkan ke array.

### 3. Reset Variables
Jika ingin reset testing, clear variables:
```javascript
pm.collectionVariables.set("evidence_urls", "[]");
pm.collectionVariables.set("report_id", "");
```

### 4. Filter by Status
Gunakan query parameter `status` untuk filter:
- `?status=pending` → Laporan menunggu review
- `?status=in_review` → Sedang diinvestigasi
- `?status=resolved` → Selesai
- `?status=rejected` → Ditolak

### 5. Pagination
Untuk testing pagination:
```
?page=1&limit=5  → Get 5 reports pertama
?page=2&limit=5  → Get 5 reports berikutnya
```

## 🔄 Environment Setup

### Local Development
```json
{
  "base_url": "http://localhost:8787",
  "mahasiswa_email": "budi.santoso@student.unsika.ac.id",
  "mahasiswa_password": "Password123!",
  "panwas_email": "panwas@fasilkom.unsika.ac.id",
  "panwas_password": "Panwas123!"
}
```

### Production
```json
{
  "base_url": "https://pemira-backend.anugrahdamarishakim.workers.dev",
  "mahasiswa_email": "your-email@student.unsika.ac.id",
  "mahasiswa_password": "YourPassword",
  "panwas_email": "panwas@fasilkom.unsika.ac.id",
  "panwas_password": "PanwasPassword"
}
```

## 🐛 Troubleshooting

### Collection tidak bisa diimport
- Pastikan file `.json` tidak corrupt
- Gunakan Postman versi terbaru (v10+)
- Coba import satu per satu (collection → environments)

### Token tidak tersimpan setelah login
- Cek **Test Scripts** di request Login
- Pastikan response success (status 200)
- Lihat Console log untuk debug

### Upload file gagal (413 Payload Too Large)
- Cek ukuran file (max sesuai tabel di atas)
- Compress file jika terlalu besar
- Gunakan format yang lebih efisien (WEBP untuk image, MP4 untuk video)

### Error CORS di browser
- Gunakan **Postman Desktop** (tidak ada CORS restriction)
- Atau gunakan Postman Web dengan Postman Agent

## 📖 Documentation

Untuk dokumentasi lengkap API, lihat:
- `REPORTS_API_DOCS.md` → Full API documentation
- `REPORTS_README.md` → Feature overview
- `UPLOAD_EVIDENCE_GUIDE.md` → Upload guide

## 🤝 Support

Jika ada pertanyaan atau masalah:
1. Cek error message di response
2. Lihat Console log di Postman
3. Review validation rules di dokumentasi
4. Hubungi backend team

---

**Happy Testing! 🚀**
