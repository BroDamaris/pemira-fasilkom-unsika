# ✅ Postman Testing Checklist

Gunakan checklist ini untuk memastikan semua fitur Reports API sudah ditest dengan benar.

## 📋 Pre-Testing Setup

- [ ] Postman installed (Desktop atau Web)
- [ ] Collection imported
- [ ] Environment imported (Local atau Production)
- [ ] Environment selected (cek pojok kanan atas)
- [ ] Development server running (`npm run dev`)
- [ ] Database migration sudah dijalankan

---

## 🔐 Authentication Tests

### Mahasiswa Authentication
- [ ] Login mahasiswa dengan credentials valid
  - [ ] Response status: 200
  - [ ] Token tersimpan di variable `{{mahasiswa_token}}`
  - [ ] Mahasiswa ID tersimpan di variable `{{mahasiswa_id}}`
  - [ ] Token format valid (JWT)

- [ ] Login mahasiswa dengan credentials invalid
  - [ ] Response status: 401
  - [ ] Error message sesuai

### Panwas Authentication
- [ ] Login panwas dengan credentials valid
  - [ ] Response status: 200
  - [ ] Token tersimpan di variable `{{panwas_token}}`
  - [ ] User role: `panwas` atau `superadmin`

- [ ] Login panwas dengan credentials invalid
  - [ ] Response status: 401
  - [ ] Error message sesuai

---

## 📤 Upload Evidence Tests

### Valid Uploads
- [ ] Upload image file (JPG/PNG/WEBP/GIF)
  - [ ] File size < 10 MB
  - [ ] Response status: 200
  - [ ] URL tersimpan di `{{evidence_urls}}`
  - [ ] URL accessible (bisa dibuka di browser)

- [ ] Upload video file (MP4/WEBM)
  - [ ] File size < 50 MB
  - [ ] Response status: 200
  - [ ] URL valid

- [ ] Upload audio file (MP3/WAV)
  - [ ] File size < 50 MB
  - [ ] Response status: 200
  - [ ] URL valid

- [ ] Upload document file (PDF/DOC)
  - [ ] File size < 10 MB
  - [ ] Response status: 200
  - [ ] URL valid

### Invalid Uploads
- [ ] Upload file too large
  - [ ] Response status: 400
  - [ ] Error message: "File too large"

- [ ] Upload unsupported file type
  - [ ] Response status: 400
  - [ ] Error message: "Unsupported file type"

- [ ] Upload without authentication
  - [ ] Response status: 401
  - [ ] Error message: "Unauthorized"

---

## 📝 Create Report Tests (Mahasiswa)

### Valid Report Creation
- [ ] Create report dengan data lengkap
  - [ ] Response status: 201
  - [ ] Report ID tersimpan di `{{report_id}}`
  - [ ] Status: `pending`
  - [ ] All fields terisi dengan benar
  - [ ] Timestamps (created_at, updated_at) ada
  - [ ] Mahasiswa info (name, npm, email) ada

- [ ] Create report dengan witnesses null
  - [ ] Response status: 201
  - [ ] Witnesses field: null

- [ ] Create report dengan violator_name null
  - [ ] Response status: 201
  - [ ] Violator_name field: null

### Invalid Report Creation (Validation Errors)
- [ ] WhatsApp number invalid (< 10 digit)
  - [ ] Response status: 400
  - [ ] Error message sesuai

- [ ] WhatsApp number invalid (> 15 digit)
  - [ ] Response status: 400
  - [ ] Error message sesuai

- [ ] Incident location too short (< 3 chars)
  - [ ] Response status: 400
  - [ ] Error message sesuai

- [ ] Chronology too short (< 20 chars)
  - [ ] Response status: 400
  - [ ] Error message sesuai

- [ ] Evidence URLs empty array
  - [ ] Response status: 400
  - [ ] Error message: "Minimal 1 bukti"

- [ ] Declaration not confirmed (false)
  - [ ] Response status: 400
  - [ ] Error message sesuai

- [ ] Invalid datetime format
  - [ ] Response status: 400
  - [ ] Error message sesuai

### Authorization Tests
- [ ] Create report without token
  - [ ] Response status: 401
  - [ ] Error message: "Unauthorized"

- [ ] Create report with invalid token
  - [ ] Response status: 401
  - [ ] Error message: "Token tidak valid"

---

## 📋 Get Reports Tests

### Mahasiswa - Get My Reports
- [ ] Get reports dengan pagination
  - [ ] Response status: 200
  - [ ] Total count benar
  - [ ] Pagination metadata ada
  - [ ] Hanya reports milik mahasiswa yang login

- [ ] Filter by status: `pending`
  - [ ] Response status: 200
  - [ ] Semua reports status `pending`

- [ ] Filter by status: `in_review`
  - [ ] Response status: 200
  - [ ] Semua reports status `in_review`

- [ ] Filter by status: `resolved`
  - [ ] Response status: 200
  - [ ] Semua reports status `resolved`

- [ ] Filter by status: `rejected`
  - [ ] Response status: 200
  - [ ] Semua reports status `rejected`

- [ ] Pagination: page=2, limit=5
  - [ ] Response status: 200
  - [ ] Returns correct page
  - [ ] Total pages calculated correctly

### Admin - Get All Reports
- [ ] Get all reports (panwas token)
  - [ ] Response status: 200
  - [ ] Reports dari semua mahasiswa
  - [ ] Pagination works

- [ ] Get all reports dengan filter status
  - [ ] Response status: 200
  - [ ] Filter applied correctly

---

## 🔍 Get Report by ID Tests

### Mahasiswa Access
- [ ] Get own report by ID
  - [ ] Response status: 200
  - [ ] All fields ada
  - [ ] Evidence URLs array parsed correctly
  - [ ] Witnesses array parsed correctly (or null)
  - [ ] Declaration_confirmed: boolean

- [ ] Get other mahasiswa's report
  - [ ] Response status: 404 (or 403)
  - [ ] Error message: "Tidak ditemukan"

- [ ] Get report with invalid ID
  - [ ] Response status: 404
  - [ ] Error message sesuai

### Admin Access
- [ ] Get any report by ID (panwas token)
  - [ ] Response status: 200
  - [ ] Can access any mahasiswa's report

---

## ✏️ Update Report Status Tests (Admin Only)

### Valid Updates
- [ ] Update status: `pending` → `in_review`
  - [ ] Response status: 200
  - [ ] Status updated
  - [ ] Admin notes saved
  - [ ] updated_at changed

- [ ] Update status: `in_review` → `resolved`
  - [ ] Response status: 200
  - [ ] Status updated

- [ ] Update status: `in_review` → `rejected`
  - [ ] Response status: 200
  - [ ] Status updated

- [ ] Update with admin notes only (no status change)
  - [ ] Response status: 200
  - [ ] Admin notes saved

### Invalid Updates
- [ ] Update status with invalid value
  - [ ] Response status: 400
  - [ ] Error message sesuai

- [ ] Update with admin notes too short (< 10 chars)
  - [ ] Response status: 400
  - [ ] Error message sesuai

- [ ] Update without authentication
  - [ ] Response status: 401

- [ ] Update with mahasiswa token (not admin)
  - [ ] Response status: 403
  - [ ] Error message: "Forbidden"

---

## 🗑️ Delete Report Tests

### Mahasiswa Delete
- [ ] Delete own report (status: `pending`)
  - [ ] Response status: 200
  - [ ] Report deleted from database
  - [ ] Success message

- [ ] Try delete own report (status: `in_review`)
  - [ ] Response status: 403
  - [ ] Error: "Hanya bisa hapus laporan pending"

- [ ] Try delete own report (status: `resolved`)
  - [ ] Response status: 403
  - [ ] Error sesuai

- [ ] Try delete other mahasiswa's report
  - [ ] Response status: 404 (or 403)
  - [ ] Error message sesuai

### Admin Delete
- [ ] Delete any report (status: `pending`)
  - [ ] Response status: 200
  - [ ] Report deleted

- [ ] Delete any report (status: `in_review`)
  - [ ] Response status: 200
  - [ ] Report deleted (panwas can delete any status)

- [ ] Delete any report (status: `resolved`)
  - [ ] Response status: 200
  - [ ] Report deleted

- [ ] Delete any report (status: `rejected`)
  - [ ] Response status: 200
  - [ ] Report deleted

---

## 📊 Statistics Tests (Admin Only)

### Valid Requests
- [ ] Get report statistics
  - [ ] Response status: 200
  - [ ] Total count correct
  - [ ] Pending count correct
  - [ ] In_review count correct
  - [ ] Resolved count correct
  - [ ] Rejected count correct
  - [ ] Sum of all statuses = total

### Authorization
- [ ] Get statistics without authentication
  - [ ] Response status: 401

- [ ] Get statistics with mahasiswa token
  - [ ] Response status: 403
  - [ ] Error: "Forbidden"

---

## 🔄 Integration Tests (End-to-End)

### Scenario 1: Complete Mahasiswa Workflow
- [ ] 1. Login mahasiswa
- [ ] 2. Upload 2 evidence files
- [ ] 3. Create report dengan evidence URLs
- [ ] 4. Get my reports (verify created)
- [ ] 5. Get report by ID (verify details)
- [ ] 6. Delete report (status should be pending)
- [ ] 7. Verify report deleted (404 on get)

### Scenario 2: Complete Admin Workflow
- [ ] 1. Login mahasiswa & create report
- [ ] 2. Login panwas
- [ ] 3. Get all reports (verify new report ada)
- [ ] 4. Get statistics (verify counts)
- [ ] 5. Update report status to `in_review`
- [ ] 6. Add admin notes
- [ ] 7. Update status to `resolved`
- [ ] 8. Get report by ID (verify updates)

### Scenario 3: Multi-User Scenario
- [ ] 1. Login mahasiswa A → create report A
- [ ] 2. Login mahasiswa B → create report B
- [ ] 3. Mahasiswa A: Get my reports (only see report A)
- [ ] 4. Mahasiswa B: Get my reports (only see report B)
- [ ] 5. Login panwas: Get all reports (see both)
- [ ] 6. Panwas: Update both reports
- [ ] 7. Verify both mahasiswa see updated status

---

## 🧪 Edge Cases & Stress Tests

### Pagination Edge Cases
- [ ] Page = 0 (should default to 1)
- [ ] Page > total_pages (should return empty)
- [ ] Limit = 0 (should use default)
- [ ] Limit > 100 (should cap at 100)
- [ ] Limit = 1 (single item per page)

### Data Edge Cases
- [ ] WhatsApp exactly 10 digits
- [ ] WhatsApp exactly 15 digits
- [ ] Chronology exactly 20 chars
- [ ] Evidence URLs = 1 (minimum)
- [ ] Evidence URLs = 10+ (many files)
- [ ] Witnesses = 0 (empty array or null)
- [ ] Witnesses = 10+ (many witnesses)

### Performance Tests
- [ ] Create 50+ reports
- [ ] Get reports with limit=100
- [ ] Upload 5 files consecutively
- [ ] Get statistics with large dataset

---

## 📱 Cross-Environment Tests

### Local Environment
- [ ] All tests pass on `http://localhost:8787`
- [ ] File uploads work
- [ ] Database queries fast

### Production Environment
- [ ] All tests pass on production URL
- [ ] File uploads work (R2 storage)
- [ ] CORS configured correctly
- [ ] SSL certificate valid

---

## ✅ Final Checklist

- [ ] All endpoint tests passed
- [ ] All validation tests passed
- [ ] All authorization tests passed
- [ ] Integration scenarios completed
- [ ] Edge cases tested
- [ ] No console errors
- [ ] Response times acceptable (< 1s)
- [ ] Documentation matches API behavior

---

## 📝 Test Results Summary

**Date Tested:** _______________  
**Environment:** ⬜ Local ⬜ Production  
**Tested By:** _______________

| Category | Total | Passed | Failed | Skipped |
|----------|-------|--------|--------|---------|
| Authentication | | | | |
| Upload Evidence | | | | |
| Create Report | | | | |
| Get Reports | | | | |
| Get by ID | | | | |
| Update Status | | | | |
| Delete Report | | | | |
| Statistics | | | | |
| Integration | | | | |
| Edge Cases | | | | |
| **TOTAL** | | | | |

**Notes:**
```
[Space untuk catatan bugs, issues, atau improvement suggestions]




```

---

**Testing Complete! 🎉**
