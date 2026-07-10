# Product Brief — PacePals

> **Stage 1 of 3 — Documentation Hierarchy**
> Owner: PM / Product Lead | Target Location: `docs/briefs/001_pacepals_brief.md`
> Status: `Approved`
> Approved by: User, 2026-07-10

---

## 1. Problem Statement

**User Pain Point**:
Remaja dan dewasa muda kasual (SMP–Kuliah) yang gemar berlari dan bersepeda menghadapi dinding berbayar (paywall) pada aplikasi pelacak olahraga populer seperti Strava untuk sekadar mengakses dan menampilkan visualisasi peta rute mereka. Di samping itu, aplikasi pelacak yang ada saat ini sering kali terlalu berat, boros baterai, dan memaksa pengguna untuk membuat akun sosial baru di dalam aplikasi tersebut, padahal mereka hanya ingin membagikan rute olahraga mereka secara instan ke Instagram dan TikTok.

**Business Impact**:
Tidak ada retensi bagi pengguna kasual usia muda di aplikasi pelacak olahraga tradisional karena adanya paywall. PacePals mendisrupsi pasar dengan menyediakan utility 100% gratis yang berfokus sebagai *social media enabler*, menangkap pasar muda yang besar sebelum mereka beralih ke aplikasi premium berbayar.

**Current Workarounds**:
1. Menggunakan aplikasi gratis yang memiliki tracking GPS tetapi visualisasi peta rute tidak estetik.
2. Mengambil tangkapan layar (screenshot) peta buram dari aplikasi tracking lalu mengeditnya secara manual menggunakan aplikasi edit foto pihak ketiga sebelum diposting ke Instagram Stories.
3. Membayar langganan bulanan di aplikasi premium hanya untuk fitur kosmetik ekspor rute.

---

## 2. Target Audience

**Primary Persona(s)**:
| Persona | Description | Primary Goal | Pain Point |
|---------|-------------|-------------|------------|
| Pelari & Pesepeda Kasual Muda | Remaja SMP, SMA, hingga mahasiswa Kuliah | Membagikan rute olahraga yang estetik ke media sosial secara instan | Dinding berbayar (paywall), aplikasi boros baterai/kuota, dan paksaan mendaftar akun sosial internal baru |

**Secondary Audience**:
Komunitas olahraga kasual lokal yang ingin mempromosikan rute lari/sepeda mingguan mereka ke platform sosial publik secara visual.

---

## 3. Strategic Alignment

**OKR / Business Goal**:
Mencapai traksi pengguna muda yang tinggi secara organik melalui efek viralitas konten infografis dan animasi rute yang dibagikan pengguna ke Instagram dan TikTok.

**Product Vision Fit**:
PacePals menjadi aplikasi pelacak olahraga hibrida berbasis local-first yang berjalan langsung di atas perangkat HP pengguna (tanpa ketergantungan server eksternal untuk operasional inti) yang berfokus penuh sebagai alat pembantu (*social media enabler*) tanpa memaksa pembuatan jaringan sosial internal baru.

**Priority Justification**:
Saat ini terdapat tren kuat gaya hidup sehat di kalangan anak muda (run clubs, cycling groups) yang sangat berorientasi pada aspek visual dan eksistensi media sosial. Peluang untuk mendisrupsi aplikasi tracking yang kaku dan mahal sangat terbuka lebar.

---

## 4. Success Criteria & KPIs

| KPI | Baseline (Current) | Target | Target Date |
|-----|--------------------|--------|-------------|
| Akurasi Perekaman GPS Lokal | 0% (Baru) | >98% rute terekam tanpa putus | Launch + 1 Bulan |
| Kecepatan Ekspor Kanvas Gambar | N/A | <2 detik di perangkat menengah | Launch + 1 Bulan |
| Kecepatan Render Video Animasi | N/A | <5 detik untuk render video rute 5-detik | Launch + 1 Bulan |
| Penggunaan Baterai | N/A | <8% konsumsi baterai per jam tracking | Launch + 1 Bulan |

**Leading Indicators**:
- [ ] Rasio pembagian gambar/video ekspor ke platform sosial media per total aktivitas olahraga yang disimpan secara lokal.

---

## 5. Constraints

**Technical Constraints**:
- Aplikasi harus berjalan dengan pendekatan local-first (data tersimpan di SQLite/Room internal HP).
- Pembuatan aset gambar dan animasi video trace harus diproses secara lokal di HP pengguna untuk menekan biaya server dan menjaga performa offline.
- Pemilihan framework disepakati menggunakan **React Native (Expo)** untuk aplikasi mobile, dan **Node.js** + **PostgreSQL** untuk backend sinkronisasi opsional.

**Timeline Constraints**:
- MVP harus segera didefinisikan untuk peluncuran cepat ke komunitas kasual muda.

**Budget / Resource Constraints**:
- Solopreneur / Minimal infrastructure budget. Minim komputasi cloud selama perekaman rute.

**Regulatory / Compliance**:
- Kepatuhan GDPR & privasi data lokasi karena aplikasi merekam rute GPS pengguna yang sensitif secara lokal tanpa mengirimkan data ke server luar kecuali diminta oleh pengguna.

---

## 6. Assumptions & Open Questions

**Assumptions**:
- [x] Pengguna lebih peduli pada aspek estetika visual visualisasi rute daripada metrik medis mendalam (seperti VO2 Max atau kalibrasi sensor detak jantung eksternal).
- [x] Pengguna selalu terhubung ke media sosial utama seperti Instagram dan TikTok di ponsel mereka.

**Open Questions**:
- [x] Apakah kita akan menyediakan opsi penyimpanan akun di cloud? *Keputusan: Ya, disiapkan backend Node.js + PostgreSQL opsional untuk backup/sync data rute.*

---

## 7. Scope Boundary (Pre-PRD)

**Likely In Scope**:
- Standalone Core Tracker (Offline-First GPS recording).
- Dynamic Map Rendering & Caching secara offline.
- Static "Story Canvas" Generator untuk Instagram Stories.
- 5-Second Animated Video Trace Generator (animasi garis rute tumbuh).
- Monorepo structure: `/mobile` (React Native Expo) & `/backend` (Node.js + PostgreSQL).

**Likely Out of Scope**:
- Analisis data medis kompleks (VO2 Max, Heart Rate Zones).
- Jejaring sosial internal (tidak ada fitur follow, comment, feed di dalam PacePals).
- Integrasi sensor eksternal (ANT+ sensors, power meters).
- Dukungan jam tangan pintar (smartwatch) di fase awal MVP.

---

## Exit Criterion

**Stakeholder Sign-off Checklist**:
- [x] PM reviewed and agrees on problem statement (User/PM)
- [x] Engineering Lead consulted on constraints (Antigravity/Developer)
- [x] Design Lead consulted on user context (Antigravity/UX)
- [x] External stakeholder approved (User, 2026-07-10)
