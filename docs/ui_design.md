# UI/UX Flow & Design Specification — PacePals

This document defines the screen-by-screen UI/UX design and navigation flow for the PacePals application.

---

## 1. Halaman Utama (Main Tracking Screen)

**Nama Layar**: `HomeScreen`
**Tujuan**: Memulai, memantau, dan menyelesaikan aktivitas lari atau bersepeda secara offline.

### Elemen Visual & Interaksi
* **Peta Minimalis**: Menggunakan peta skema pastel terang (mint/grey) dengan beban memori rendah. Menampilkan posisi pengguna saat ini dan garis rute aktif (neon green) secara dinamis.
* **Floating Stats Card**: Panel melayang semi-transparan yang memuat metrik utama secara real-time:
  * **Distance**: Total jarak dalam kilometer (misal: `5.24 km`).
  * **Pace**: Kecepatan rata-rata menit per kilometer (misal: `5:12 /km`).
  * **Time**: Durasi waktu berjalan dengan format `MM:SS` atau `HH:MM:SS`.
* **Action Button**: Tombol bulat hijau pastel bertuliskan **START RUN** atau **STOP** dengan transisi micro-animation halus saat ditekan.

### Preview Desain
![Home Screen Mockup](design/home_mockup.png)

---

## 2. Halaman Hasil & Berbagi (Story Canvas Screen)

**Nama Layar**: `ShareScreen`
**Tujuan**: Mengintegrasikan data rute dengan gambar kustom untuk diekspor ke Instagram Stories dan TikTok.

### Elemen Visual & Interaksi
* **Instagram Story Preview (9:16 Canvas)**:
  * **Latar Belakang**: Gambar selfie atau foto pemandangan dari galeri ponsel pengguna.
  * **Overlay Transparan (Glassmorphism)**: Kartu dengan efek *blur* di belakang rute olahraga, memberikan kontras tinggi bagi data statistik agar mudah dibaca di atas foto latar belakang apapun.
  * **Data Rute**: Gambar garis rute GPS yang disederhanakan (smoothed path) berwarna neon hijau pastel.
  * **Watermark**: Logo minimalis "PacePals" di sudut kanan bawah kartu.
* **Tombol Aksi**:
  * **Select Photo**: Membuka galeri foto lokal perangkat.
  * **Paste Overlay**: Mengambil data rute terbaru untuk ditempelkan ke atas foto.
  * **Share to Instagram**: Tombol gradien premium untuk memicu native share sheet sistem ke Instagram Stories.

### Preview Desain
![Share Screen Mockup](design/share_mockup.png)

---

## 3. Alur Navigasi Antar Layar (App Flow)

```mermaid
flowchart LR
    A[Buka Aplikasi] --> B[HomeScreen]
    B -->|Tekan Start Run| C[Merekam Aktivitas]
    C -->|Tekan Stop & Save| D[Detail & ShareScreen]
    D -->|Pilih Foto & Ekspor| E[Instagram / TikTok Sharing]
    D -->|Kembali| B
```
