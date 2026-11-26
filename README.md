# Coca-Cola Interactive Word Wall
## Production-Ready, Fully Offline, Dual-Screen Installation

An interactive spatial word installation designed for Coca-Cola brand activations on Windows Mini PCs with dual extended displays. Built with **React 18**, **Three.js / HTML5 Canvas**, **Tailwind CSS**, **Node.js Express**, **Socket.IO**, and **SQLite**.

---

### 🌟 Fitur Utama (Key Features)

- **100% Fully Offline:** Berjalan mandiri tanpa koneksi internet di lokasi acara. Font lokal, ikon lokal, aset vektor Coca-Cola, dan database persisten SQLite (mode WAL).
- **Brand Art Direction & Design System:**
  - Palet resmi Coca-Cola: Red (`#F40009`), Deep Obsidian (`#090909`), Charcoal (`#171717`), Warm White (`#F7F4EE`), dan Neutral Slate (`#8C8C8C`).
  - Antarmuka taktil 2.5D physical key-cap dengan specular bevels, recessed wells, dan Web Audio feedback.
- **Layar 1 — Kiosk Input (`/input`):**
  - Layar Selamat Datang interaktif dengan logo resmi Coca-Cola dan instruksi "How it works".
  - Keyboard virtual taktil di layar (touchscreen) dan mendukung keyboard fisik.
  - 50 kata inspiratif terkurasi dalam kategori khusus dengan navigasi swipe/touch responsif.
  - Konfirmasi visual nama pengunjung di atas kata pilihan sebelum dikirim.
  - Layar sukses dengan QR Code klaim poin dan reset otomatis.
- **Layar 2 — 3D Century Message Wall LED (`/wall`):**
  - Tata letak grid dinamis (30 kata aktif) proporsional untuk rasio layar besar LED Wall (resolusi optimal hingga 5376×1536 px / 5×3 meter).
  - Background aura merah dinamis dengan tekstur bercak otentik.
  - Nama pengunjung diposisikan tepat dan presisi di atas kata.
  - Animasi real-time saat ada kontribusi baru masuk via Socket.IO (<10 ms).
  - Tampilan bersih tanpa gangguan UI tombol layar. Seluruh kontrol diakses melalui shortcut keyboard.
- **Panel Operator (`/operator`):**
  - Diamankan dengan PIN Operator.
  - 100% responsif mobile (bisa diakses via smartphone operator di lokasi).
  - Kontrol Jeda (Pause) dan Lanjutkan (Resume) tampilan Wall secara real-time.
  - Fitur "Bersihkan Tampilan Visual" (mengosongkan kanvas tanpa menghapus database).
  - Moderasi instan (sembunyikan/tampilkan kata/nama pengunjung).
  - Kelola ketersediaan 50 kata.
  - Ekspor seluruh data kontribusi pengunjung ke CSV (Excel).
  - Backup & Restore database SQLite lokal.

---

### 🚀 Cara Menjalankan untuk Operator (1-Click Seamless)

Untuk kemudahan tim operasional di lokasi acara, seluruh sistem dapat dijalankan dengan **klik ganda (double-click)** berkas `.bat` di folder utama:

1. **`install.bat`**
   - Jalankan pertama kali saat setup di PC/laptop baru.
   - Otomatis memeriksa Node.js, mengunduh seluruh dependensi (`npm install`), dan membuat build produksi (`npm run build`).
2. **`start.bat`**
   - Menjalankan server lokal (backend & frontend) dan otomatis membuka browser ke layar **3D Word Wall** (`/wall`) dan **Kiosk Input** (`/input`).
3. **`start-dual-screen.bat`**
   - Mode Event: Otomatis mendeteksi 2 monitor yang terhubung ke PC Windows, membuka Kiosk Input di Monitor 1 (Touchscreen) dan 3D Word Wall di Monitor 2 (LED Wall) secara otomatis dalam mode fullscreen kiosk tanpa frame browser.
4. **`stop.bat`**
   - Menghentikan seluruh proses server dan membersihkan port dengan aman setelah acara selesai.

---

### ⌨️ Shortcut Keyboard pada Layar Wall (`/wall`)

* **`F`** *(atau double-click)*: Masuk / keluar mode Fullscreen Layar Penuh.
* **`P`**: Membuka / menutup pop-up **QR Code Jaringan & Wi-Fi Kiosk** (untuk scan HP pengunjung).
* **`T`**: Menampilkan / menyembunyikan Toolbar Operator.
* **`Space`** atau **`S`**: Memicu simulasi kata baru masuk secara manual.
* **`M`**: Toggle frame mockup bezel TV LED.
* **`Shift + D`**: Menampilkan telemetry HUD teknis.

---

### 💻 Manual Command Line Guide (Developer)

#### 1. Development Mode (Hot Reload)
```cmd
npm run dev
```
Backend berjalan pada `http://localhost:3001` dan Frontend Vite pada `http://localhost:5173`.

#### 2. Production Build
```cmd
npm run build
```
Mengompilasi aset klien ke folder `dist/`.

#### 3. Run Production Server
```cmd
npm start
```
Menjalankan server offline standalone pada `http://localhost:3001`.

#### 4. Run Automated Tests
```cmd
npm test
```
Menjalankan seluruh 26 unit & integration test suites via Vitest.
