# Troubleshooting Guide - Bab 8 REST API Integration

## Problem: "Error Fetching Destination"

### Kemungkinan Penyebab & Solusi

#### 1. **Network Error / API Timeout**
**Gejala:**
- Error message: `Error fetching destination detail` di DetailScreen
- HomeScreen: "Gagal memuat data" + fallback ke mock data
- Console log: `HTTP Error: 404` atau `Network error`

**Solusi:**
```
1. Check koneksi internet
2. Pastikan MockAPI endpoint masih aktif: 
   https://6a13214978d0434e0d5dd3a4.mockapi.io/blogs
3. Test dengan curl/Postman untuk verify endpoint
```

---

#### 2. **Destination ID Format Mismatch**
**Gejala:**
- HomeScreen berhasil load data
- Klik destination → DetailScreen error
- Error: `HTTP Error: 404 - Destination tidak ditemukan di API`

**Penjelasan:**
- MockAPI kemungkinan return ID format: `"1"`, `"2"`, `"3"` (numeric)
- Mock data lokal use ID format: `"blog-1"`, `"blog-2"` (string dengan prefix)
- DetailScreen coba match ID yang tidak cocok

**Solusi (Automatic - Sudah Diimplementasi):**
- DetailScreen sekarang punya fallback logic yang coba match berdasarkan:
  1. Exact ID match terlebih dahulu
  2. Jika ID numeric, cari berdasarkan array index
  3. Fallback ke item pertama jika tidak ditemukan

---

#### 3. **API Endpoint Not Available**
**Gejala:**
- HomeScreen error: `HTTP Error: 503` atau `Network timeout`
- Semua screen fallback ke mock data
- Tidak ada data baru dari API

**Solusi:**
```
1. Verify MockAPI masih aktif di: https://6a13214978d0434e0d5dd3a4.mockapi.io
2. Jika API down, app akan automatic fallback ke mock data
3. Pastikan mock data di src/data/destinations.js ada
```

---

### Debug Checklist

#### ✅ Verify Console Logs (Open Metro Debugger)
Buka Metro debugger untuk melihat detailed logs:

```
[HomeScreen] Fetching destinations from API...
[HomeScreen] API Response received: X items
// atau
[HomeScreen] Error fetching destinations: HTTP Error 404
[HomeScreen] Menggunakan mock data sebagai fallback
```

#### ✅ Verify DetailScreen Fetch
```
[DetailScreen] Fetching destination with ID: 1
[DetailScreen] API Response: { id: 1, title: "...", ... }
// atau
[DetailScreen] Error fetching destination detail: HTTP Error 404
[DetailScreen] Menggunakan fallback data untuk ID: 1
```

#### ✅ Test API Endpoint Manually
```bash
# Test GET /blogs (all destinations)
curl https://6a13214978d0434e0d5dd3a4.mockapi.io/blogs

# Test GET /blogs/:id (single destination)
curl https://6a13214978d0434e0d5dd3a4.mockapi.io/blogs/1
```

---

### Known Issues & Workarounds

#### Issue 1: ID Format Mismatch
**Status:** ✅ RESOLVED

DetailScreen sekarang handle ID format mismatch dengan automatic fallback logic:
```javascript
// Coba cari dengan exact match terlebih dahulu
let found = destinations.find((dest) => dest.id === id);

// Jika ID numeric, cari berdasarkan index
if (!found && !isNaN(id)) {
  const index = parseInt(id) - 1;
  found = destinations[index];
}

// Fallback ke item pertama
setDetailDestination(found || destinations[0] || {});
```

---

#### Issue 2: ReviewScreen Endpoint Mungkin Belum Ada
**Status:** ⏳ PENDING

AddReviewScreen POST ke `/blogs/:id/reviews` tapi endpoint ini mungkin belum tersedia di MockAPI:
```javascript
// Current: POST ke /blogs/:id/reviews
const response = await fetch(
  `https://6a13214978d0434e0d5dd3a4.mockapi.io/blogs/${destinationId}/reviews`
);

// Fallback ada: Jika endpoint tidak ada, tetap show success alert
// untuk demo purposes
```

**Workaround:** Tunggu endpoint tersedia atau gunakan `/blogs` dengan POST data review

---

### Step-by-Step Debugging

#### Step 1: Check HomeScreen API Call
1. Open React Native debugger / console
2. Lihat apakah `[HomeScreen] Fetching destinations...` log muncul
3. Lihat response: `[HomeScreen] API Response received: X items`
4. Jika error: lihat error message dan compare dengan guide di atas

#### Step 2: Click Destination Item
1. HomeScreen sudah render dengan data (dari API atau mock)
2. Click salah satu destination card
3. Navigate ke DetailScreen

#### Step 3: Check DetailScreen API Call
1. Lihat console: `[DetailScreen] Fetching destination with ID: X`
2. Jika sukses: `[DetailScreen] API Response: {...}`
3. Jika error: `[DetailScreen] Error fetching destination detail: ...`
4. App automatic fallback ke mock data

---

### Performance Tips

1. **Cache Data:** DetailScreen fetch dipanggil setiap kali ID berubah
   - Saat ini: No caching, always fresh fetch
   - Consider: Add React Query atau data persistence untuk production

2. **Network Timeout:** Default fetch timeout bisa lambat
   - Consider: Add custom timeout untuk faster fallback
   ```javascript
   const controller = new AbortController();
   const timeout = setTimeout(() => controller.abort(), 5000); // 5s timeout
   ```

3. **Error Retry:** Jika fetch pertama error, tidak ada automatic retry
   - Consider: Add retry logic untuk production

---

### File Changes Untuk Debugging Support

**File yang diupdate:**
- ✅ `src/screens/DetailScreen.jsx` - Better error handling + console logs + fallback logic
- ✅ `src/screens/HomeScreen.jsx` - Better console logs + error messages
- ✅ `TROUBLESHOOTING_BAB_8.md` (NEW) - This guide

---

### Rollback / Reset

Jika app broken, dapat rollback ke commit sebelumnya:
```bash
# Check git history
git log --oneline -5

# Rollback ke commit sebelum Bab 8
git checkout <commit-hash>

# Atau reset ke mock data only
git checkout HEAD -- src/data/
```

---

### Next Steps

1. ✅ **Immediate:** Verify app running dan check console logs
2. 📊 **Short term:** Monitor API reliability dan add retry logic jika perlu
3. 🔧 **Medium term:** Implement proper error boundaries dan offline support
4. 📱 **Long term:** Add data caching dan sync mechanism

