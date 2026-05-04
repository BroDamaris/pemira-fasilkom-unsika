# 📮 Postman Collection - Reports API

Complete Postman Collection untuk testing **Laporan Pelanggaran Pemira Fasilkom UNSIKA API**.

## 📦 Package Contents

| File | Size | Purpose |
|------|------|---------|
| `Reports_API.postman_collection.json` | ~25 KB | **Main collection** - 17 endpoints ready to use |
| `Local_Environment.postman_environment.json` | ~1 KB | Local dev configuration |
| `Production_Environment.postman_environment.json` | ~1 KB | Production configuration |
| `QUICKSTART.md` | ~1 KB | ⚡ **Start here!** 30-second setup |
| `README.md` | ~15 KB | 📖 Complete guide + examples |
| `SUMMARY.md` | ~5 KB | Feature overview |
| `QUICK_REFERENCE.md` | ~3 KB | Cheat sheet for daily use |
| `TESTING_CHECKLIST.md` | ~8 KB | Complete testing checklist |

**Total:** 8 files, ~60 KB

## 🚀 Quick Start (30 Seconds)

```
1. Open Postman
2. Import → Drag 3 JSON files
3. Select "Local Development" environment
4. Run "Login Mahasiswa"
5. Run "Create Report"
✅ Done!
```

📖 **Full Guide:** See `QUICKSTART.md`

## 📚 Documentation Guide

### 🆕 New to Postman?
Start here:
1. `QUICKSTART.md` - 30-second setup
2. Run first test
3. Read `README.md` for details

### ⚡ Quick Testing?
1. `QUICK_REFERENCE.md` - Endpoint cheat sheet
2. Import collection
3. Run tests

### 🧪 Complete Testing?
1. `TESTING_CHECKLIST.md` - Full test plan
2. Follow checklist step by step
3. Document results

### 📖 Full Documentation?
1. `README.md` - Complete guide
2. `SUMMARY.md` - Feature overview
3. `../REPORTS_API_DOCS.md` - API specs

## 🎯 What's Included

### Endpoints (17 Total)
- ✅ **2** Authentication endpoints
- ✅ **5** Mahasiswa endpoints
- ✅ **5** Admin/Panwas endpoints
- ✅ **4** Validation test cases
- ✅ **1** File upload endpoint

### Features
- ✅ Auto-save tokens after login
- ✅ Auto-save report IDs
- ✅ Auto-save evidence URLs
- ✅ Test scripts for validation
- ✅ Console logging
- ✅ 2 environments (Local + Production)
- ✅ Complete documentation
- ✅ Testing checklist

## 📁 File Details

### 1. `Reports_API.postman_collection.json`
**Main collection** with all endpoints organized in folders:
- Auth (2 endpoints)
- Mahasiswa - Reports (5 endpoints)
- Admin/Panwas - Reports (5 endpoints)
- Test Cases (4 endpoints)

### 2. `Local_Environment.postman_environment.json`
Configuration for local development:
```
base_url: http://localhost:8787
mahasiswa_email: budi.santoso@student.unsika.ac.id
panwas_email: panwas@fasilkom.unsika.ac.id
```

### 3. `Production_Environment.postman_environment.json`
Configuration for production:
```
base_url: https://pemira-backend.anugrahdamarishakim.workers.dev
```

### 4. `QUICKSTART.md` ⚡
**Start here if you want to test immediately!**
- 30-second import guide
- 2-minute quick test flow
- Minimal reading, maximum action

### 5. `README.md` 📖
**Complete documentation** including:
- Import guide
- Testing workflows
- Request examples
- Response examples
- Error handling
- Tips & tricks
- Troubleshooting

### 6. `SUMMARY.md`
**Feature overview** with:
- What's included
- Coverage matrix
- Test scenarios
- Documentation index

### 7. `QUICK_REFERENCE.md`
**Cheat sheet** for daily use:
- All endpoints in one page
- Request body examples
- Query parameters
- Status codes
- Error fixes

### 8. `TESTING_CHECKLIST.md` ✅
**Complete testing plan** covering:
- Pre-testing setup
- Authentication tests (8 checks)
- Upload evidence tests (9 checks)
- Create report tests (15 checks)
- Get reports tests (12 checks)
- Update status tests (8 checks)
- Delete report tests (10 checks)
- Statistics tests (4 checks)
- Integration scenarios (3 workflows)
- Edge cases (15 tests)
- Final summary template

**Total:** 100+ test checks!

## 🎯 Use Cases

### For Developers
- Quick endpoint testing during development
- Regression testing after changes
- API exploration
- Integration testing

### For QA/Testers
- Complete functional testing
- Validation testing
- Authorization testing
- Performance testing
- Bug reproduction

### For Frontend Developers
- API contract verification
- Sample request/response
- Error handling examples
- Integration reference

### For Panwas/Admin
- Manual testing of admin features
- Report management workflow
- Statistics verification
- Data validation

## 📊 Coverage

| Feature | Endpoints | Tests |
|---------|-----------|-------|
| Authentication | 2 | 8 |
| Upload Evidence | 1 | 9 |
| Create Report | 1 | 15 |
| Get Reports | 2 | 12 |
| Get Report Detail | 1 | 6 |
| Update Status | 1 | 8 |
| Delete Report | 2 | 10 |
| Statistics | 1 | 4 |
| **Total** | **11** | **72+** |

## 🔗 Related Documentation

### In This Repo
- `../REPORTS_README.md` - Feature overview
- `../REPORTS_API_DOCS.md` - Full API documentation
- `../UPLOAD_EVIDENCE_GUIDE.md` - File upload guide
- `../CHANGELOG_REPORTS_UPDATE.md` - Change history
- `../test-reports.ps1` - PowerShell test script

### External
- [Postman Docs](https://learning.postman.com/)
- [Postman Collection Format](https://schema.postman.com/)

## 💡 Pro Tips

1. **Import all 3 JSON files at once** - Drag & drop together
2. **Use Collection Runner** - Test all endpoints in one click
3. **Check Console logs** - See request/response details
4. **Save example responses** - For documentation
5. **Duplicate requests** - Test variations without editing originals
6. **Environment switching** - Easy local ↔ production switch
7. **Share collection** - Export & share with team
8. **Version control** - Commit collection to Git

## 🆘 Need Help?

### Quick Questions
See `QUICK_REFERENCE.md` for cheat sheet

### Setup Issues
See `QUICKSTART.md` for step-by-step guide

### Detailed Info
See `README.md` for complete documentation

### Testing Guide
See `TESTING_CHECKLIST.md` for test plan

### API Questions
See `../REPORTS_API_DOCS.md` for API specs

## 📝 Version Info

- **Collection Version:** 1.0.0
- **Postman Schema:** v2.1.0
- **Last Updated:** October 22, 2025
- **Endpoints:** 17
- **Test Cases:** 72+
- **Environments:** 2

## ✨ Highlights

- 🚀 **Ready to use** - No manual configuration
- 🔐 **Auto-save tokens** - Login once, use everywhere
- 📊 **Test scripts** - Auto-validation included
- 📁 **Organized** - Easy navigation with folders
- 🌍 **Multi-environment** - Local + Production
- 📖 **Well documented** - 8 documentation files
- ✅ **Test coverage** - 100+ test checks
- 🎯 **Complete** - All CRUD operations
- 🔧 **Flexible** - Easy to customize
- 🤝 **Shareable** - Export & share with team

---

## 🎉 Ready to Start?

### Option 1: Quick Start (30 seconds)
```
📖 Read: QUICKSTART.md
```

### Option 2: Full Guide (5 minutes)
```
📖 Read: README.md
```

### Option 3: Just Import & Run
```
1. Import 3 JSON files
2. Select environment
3. Run "Login Mahasiswa"
4. Run "Create Report"
```

---

**Happy Testing! 🚀**

*For questions or issues, check the documentation files above or contact the backend team.*
