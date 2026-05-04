# 📮 Postman Collection Summary

## ✅ What's Included

### 📦 Files (4 files)
```
postman/
├── Reports_API.postman_collection.json          ← Main collection
├── Local_Environment.postman_environment.json   ← Local dev config
├── Production_Environment.postman_environment.json  ← Production config
├── QUICKSTART.md                                 ← 30-second setup
└── README.md                                     ← Full guide (you are here)
```

### 📡 Endpoints (17 Total)

#### Auth (2)
- ✅ Login Mahasiswa → Auto-save `mahasiswa_token`
- ✅ Login Panwas → Auto-save `panwas_token`

#### Mahasiswa - Reports (5)
- ✅ Upload Evidence → Upload files (images/videos/audio/docs)
- ✅ Create Report → Buat laporan pelanggaran
- ✅ Get My Reports → Lihat laporan saya (pagination + filter)
- ✅ Get Report by ID → Detail laporan
- ✅ Delete My Report → Hapus laporan (only pending)

#### Admin/Panwas - Reports (5)
- ✅ Get All Reports (Admin) → Semua laporan dari semua mahasiswa
- ✅ Get Report by ID (Admin) → Detail laporan (akses semua)
- ✅ Get Report Statistics → Statistik (total, pending, in_review, dll)
- ✅ Update Report Status → Update status + admin notes
- ✅ Delete Report (Panwas) → Hapus laporan apapun

#### Test Cases (4)
- ✅ Create Report - Invalid WhatsApp → Validation test
- ✅ Create Report - No Evidence → Validation test
- ✅ Create Report - Declaration Not Confirmed → Validation test
- ✅ Delete Report - Wrong Owner → Authorization test

### 🔧 Features

#### Auto-Save Variables
- ✅ `mahasiswa_token` → Saved after mahasiswa login
- ✅ `panwas_token` → Saved after panwas login
- ✅ `report_id` → Saved after create report
- ✅ `evidence_urls` → Saved after upload evidence
- ✅ `mahasiswa_id` → Saved after mahasiswa login

#### Test Scripts
- ✅ Automatic token extraction
- ✅ Auto-save report IDs
- ✅ Console logging untuk debugging
- ✅ Response validation

#### Environments
- ✅ **Local Development** → `http://localhost:8787`
- ✅ **Production** → `https://pemira-backend.anugrahdamarishakim.workers.dev`

## 🚀 Usage

### Import (30 Seconds)
1. Open Postman
2. Click **Import**
3. Drag all 3 JSON files
4. Done! ✅

### Quick Test (2 Minutes)
1. Select **"Local Development"** environment
2. Run **"Login Mahasiswa"**
3. Run **"Create Report"**
4. Run **"Get My Reports"**
5. Done! ✅

### Full Testing (5 Minutes)
1. Run **Collection Runner**
2. Select **"Reports API"** collection
3. Click **"Run Reports API"**
4. Watch automated testing ✅

## 📊 Coverage

| Feature | Mahasiswa | Panwas | Test Cases |
|---------|-----------|--------|------------|
| **Auth** | ✅ Login | ✅ Login | - |
| **Create Report** | ✅ | - | ✅ Validation |
| **Upload Evidence** | ✅ | - | - |
| **View Reports** | ✅ Own only | ✅ All reports | - |
| **View Detail** | ✅ Own only | ✅ Any report | - |
| **Update Status** | - | ✅ | - |
| **Delete Report** | ✅ Pending only | ✅ Any status | ✅ Authorization |
| **Statistics** | - | ✅ | - |

## 🎯 Test Scenarios

### ✅ Scenario 1: Happy Path (Mahasiswa)
```
Login → Upload Evidence → Create Report → View Reports → View Detail
```

### ✅ Scenario 2: Admin Management (Panwas)
```
Login → View All Reports → View Statistics → Update Status → Delete Invalid
```

### ✅ Scenario 3: Validation Testing
```
Invalid WhatsApp → No Evidence → Declaration Not Confirmed → Wrong Owner Delete
```

## 📝 Documentation

| File | Purpose | Size |
|------|---------|------|
| `QUICKSTART.md` | 30-second setup | 1 KB |
| `README.md` | Full guide + examples | 15 KB |
| `Reports_API.postman_collection.json` | Collection | 25 KB |
| `Local_Environment.postman_environment.json` | Local config | 1 KB |
| `Production_Environment.postman_environment.json` | Prod config | 1 KB |

## 🔗 Related Docs

- `../REPORTS_README.md` → Feature overview
- `../REPORTS_API_DOCS.md` → Full API documentation
- `../UPLOAD_EVIDENCE_GUIDE.md` → Upload guide
- `../CHANGELOG_REPORTS_UPDATE.md` → Change history

## 💡 Pro Tips

1. **Use Runner for regression testing** → Run all 17 requests in one click
2. **Check Console logs** → All responses logged for debugging
3. **Test Cases folder** → Validate error handling
4. **Environment switching** → Easy switch between local/production
5. **Auto-saved variables** → No need to copy-paste tokens/IDs

## ✨ Highlights

- 🚀 **17 pre-configured requests** → No manual setup
- 🔐 **Auto-save tokens** → Login once, use everywhere
- 📊 **Test scripts included** → Auto-validation
- 📁 **Organized folders** → Easy navigation
- 🌍 **2 environments** → Local + Production ready
- 📖 **Full documentation** → Examples + guides
- ✅ **Test cases** → Validation coverage

---

**Ready to test? Import now and start in 30 seconds! 🎉**

See `QUICKSTART.md` for fastest setup or `README.md` for full guide.
