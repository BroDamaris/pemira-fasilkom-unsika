# 🚀 Quick Start - Postman Testing

## 📥 Import ke Postman (30 Detik)

### Step 1: Buka Postman
- Desktop App atau Web: https://postman.com

### Step 2: Import Files
1. Klik **Import** (pojok kiri atas)
2. Drag & drop 3 files ini sekaligus:
   ```
   ✅ Reports_API.postman_collection.json
   ✅ Local_Environment.postman_environment.json
   ✅ Production_Environment.postman_environment.json
   ```
3. Klik **Import**

### Step 3: Pilih Environment
- Pojok kanan atas: Pilih **"Local Development"**

## ⚡ Test Sekarang (2 Menit)

### 1️⃣ Login Mahasiswa
```
Auth → Login Mahasiswa → Send
```
✅ Token otomatis tersimpan!

### 2️⃣ Buat Laporan
```
Mahasiswa - Reports → Create Report → Send
```
✅ Report ID otomatis tersimpan!

### 3️⃣ Lihat Laporan
```
Mahasiswa - Reports → Get My Reports → Send
```
✅ Data muncul!

### 4️⃣ Login Panwas
```
Auth → Login Panwas → Send
```
✅ Admin token tersimpan!

### 5️⃣ Lihat Semua Laporan (Admin)
```
Admin/Panwas - Reports → Get All Reports (Admin) → Send
```
✅ Lihat semua laporan dari semua mahasiswa!

### 6️⃣ Update Status
```
Admin/Panwas - Reports → Update Report Status → Send
```
✅ Status berubah dari `pending` → `in_review`!

## 🎯 Testing Complete!

**Next:**
- Coba test cases lainnya di folder **Test Cases**
- Upload evidence files di **Upload Evidence**
- Lihat statistik di **Get Report Statistics**

## 📚 Full Documentation
Lihat `postman/README.md` untuk guide lengkap!

---
**Selamat Testing! 🎉**
