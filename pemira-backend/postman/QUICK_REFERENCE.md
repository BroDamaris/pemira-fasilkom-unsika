# 📮 Postman Quick Reference Card

## 🎯 Import (1 Line)
```
Postman → Import → Drag 3 JSON files → Select "Local Development" env
```

## 🔑 Endpoints Cheat Sheet

### Authentication
```
POST /api/mahasiswa/auth/login     → Mahasiswa login (auto-save token)
POST /api/auth/login               → Panwas login (auto-save token)
```

### Mahasiswa Routes (Bearer: mahasiswa_token)
```
POST   /api/reports/upload-evidence     → Upload file bukti
POST   /api/reports                      → Buat laporan
GET    /api/reports                      → Lihat laporan saya
GET    /api/reports/:id                  → Detail laporan
DELETE /api/reports/:id                  → Hapus laporan (pending only)
```

### Admin Routes (Bearer: panwas_token)
```
GET    /api/reports/admin/all            → Semua laporan
GET    /api/reports/admin/statistics     → Statistik laporan
PUT    /api/reports/admin/:id/status     → Update status
DELETE /api/reports/admin/:id            → Hapus laporan (any status)
```

## 📊 Variables Auto-Saved

| Variable | When | Use In |
|----------|------|--------|
| `{{mahasiswa_token}}` | After mahasiswa login | All mahasiswa requests |
| `{{panwas_token}}` | After panwas login | All admin requests |
| `{{report_id}}` | After create report | Get/Update/Delete report |
| `{{evidence_urls}}` | After upload evidence | Create report body |

## ⚡ Quick Test Flow

### Flow 1: Create Report (Mahasiswa)
```
1. Login Mahasiswa
2. Create Report
3. Get My Reports
✅ Done!
```

### Flow 2: Manage Reports (Panwas)
```
1. Login Panwas
2. Get All Reports
3. Update Report Status
✅ Done!
```

## 🎨 Request Body Examples

### Create Report
```json
{
  "whatsapp_number": "081234567890",
  "incident_datetime": "2025-10-22T10:30:00Z",
  "incident_location": "Gedung Fasilkom Lantai 3",
  "violator_name": "John Doe",
  "witnesses": ["Jane", "Bob"],
  "chronology": "Pada tanggal 22 Oktober...",
  "evidence_urls": ["https://...jpg", "https://...mp4"],
  "declaration_confirmed": true
}
```

### Update Status
```json
{
  "status": "in_review",
  "admin_notes": "Sedang dalam investigasi"
}
```

## 🔍 Query Parameters

### Get Reports (Pagination + Filter)
```
?page=1&limit=10&status=pending
```

**Status values:**
- `pending` → Menunggu review
- `in_review` → Dalam investigasi
- `resolved` → Selesai
- `rejected` → Ditolak

## 🎯 Status Codes

| Code | Meaning |
|------|---------|
| 200 | ✅ Success |
| 201 | ✅ Created |
| 400 | ❌ Validation error |
| 401 | ❌ Unauthorized (invalid token) |
| 403 | ❌ Forbidden (no permission) |
| 404 | ❌ Not found |
| 500 | ❌ Server error |

## 📁 File Upload Support

| Type | Formats | Max |
|------|---------|-----|
| Images | JPG, PNG, WEBP, GIF | 10 MB |
| Videos | MP4, WEBM, OGG, MOV, AVI | 50 MB |
| Audio | MP3, WAV, OGG, AAC, M4A | 50 MB |
| Docs | PDF, DOC, DOCX, XLS, XLSX, TXT | 10 MB |

## ⚠️ Common Errors

### Token Invalid
```json
{"success": false, "message": "Token tidak valid"}
```
**Fix:** Login ulang

### Validation Error
```json
{
  "success": false,
  "message": "Data tidak valid",
  "errors": {"whatsapp_number": "Harus 10-15 digit"}
}
```
**Fix:** Perbaiki input sesuai error message

### Forbidden
```json
{"success": false, "message": "Tidak punya akses"}
```
**Fix:** Cek role atau ownership

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| Token tidak tersimpan | Cek Test Scripts di request Login |
| 401 Unauthorized | Login ulang untuk refresh token |
| 404 Not Found | Cek `report_id` di variables |
| Upload gagal | Cek file size & format |
| CORS error | Gunakan Postman Desktop |

## 💡 Pro Tips

1. **Use Collection Runner** → Test semua endpoint sekaligus
2. **Check Console** → Lihat request/response details
3. **Save responses** → Save as example untuk dokumentasi
4. **Environment variables** → Switch local ↔ production mudah
5. **Duplicate requests** → Customize tanpa ubah original

## 📚 Documentation Links

- `QUICKSTART.md` → 30-second setup guide
- `README.md` → Complete documentation
- `SUMMARY.md` → Feature overview
- `../REPORTS_API_DOCS.md` → Full API specs

---

**Print this card for quick reference! 📄**
