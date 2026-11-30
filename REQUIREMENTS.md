# Spesifikasi & Kebutuhan Sistem (System Requirements)
## Coca-Cola Interactive Word Wall & Kiosk System

Dokumen ini berisi panduan spesifikasi perangkat keras (hardware), perangkat lunak (software), konfigurasi jaringan, serta panduan instalasi 1-klik (*seamless installation*) untuk operator dan tim teknis di lokasi acara (*event*).

---

## 1. Spesifikasi Perangkat Keras (Hardware)

### A. Komputer Server / Laptop Operator
| Komponen | Spesifikasi Minimum | Rekomendasi (Optimal) |
| :--- | :--- | :--- |
| **Sistem Operasi** | Windows 10 (64-bit) Version 21H2+ | Windows 11 (64-bit) |
| **Prosesor (CPU)** | Intel Core i5 Gen 10 / AMD Ryzen 5 3000 Series | Intel Core i7 Gen 11+ / AMD Ryzen 7 5000+ |
| **Memori (RAM)** | 8 GB DDR4 | 16 GB DDR4/DDR5 |
| **Kartu Grafis (GPU)** | Integrated Intel Iris Xe / AMD Radeon Graphics | Dedicated GPU (NVIDIA GTX 1650 / RTX 3050 ke atas) |
| **Penyimpanan (SSD)** | Minimal 5 GB ruang kosong | SSD NVMe M.2 |
| **Output Video** | 1 Port HDMI / DisplayPort | 2 Port HDMI / DisplayPort (untuk Dual-Screen) |

### B. Konfigurasi Layar (Display Setup)
Sistem ini dirancang mendukung mode tampilan tunggal (*single monitor*) maupun dua layar (*dual-screen kiosk*):

1. **Layar 1 — Kiosk Input Pengunjung (`/input`):**
   - **Tipe:** Monitor Touchscreen (Layar Sentuh) atau Monitor Interaktif Kiosk.
   - **Resolusi Standar:** 1920 × 1080 (Full HD, 16:9).
   - **Fungsi:** Mengisi nama pengunjung dan memilih kata inspirasi Coca-Cola.

2. **Layar 2 — Message Wall Display (`/wall`):**
   - **Tipe:** LED Wall Display (melalui Video Processor seperti Novastar/Colorlight) atau TV Display Panggung.
   - **Resolusi Target yang Didukung Penuh:**
     - `5906 × 2362 px` : **LED Wall 5 × 2 Meter** *(Aspect ratio 2.5 : 1)*
     - `5376 × 1536 px` : **LED Wall 5 × 3 Meter** *(Aspect ratio 3.5 : 1)*
     - `1920 × 1152 px` : **LED Display 5 : 3**
     - `1920 × 1080 px` : **Standard Full HD 16 : 9**
     - `Auto` : Responsif mengikuti resolusi layar monitor apa pun.

---

## 2. Spesifikasi Perangkat Lunak (Software)

| Perangkat Lunak | Versi yang Dibutuhkan | Keterangan |
| :--- | :--- | :--- |
| **Node.js** | v18.0.0 atau lebih baru (Disarankan LTS v20 / v22) | Menjalankan backend server Express & runtime Vite |
| **NPM** | v9.0.0 atau lebih baru | Terinstall otomatis bersamaan dengan Node.js |
| **Web Browser** | Google Chrome atau Microsoft Edge | Digunakan untuk mode Fullscreen Kiosk tanpa frame browser |

> **Catatan:** Jika komputer belum memiliki Node.js, file `install.bat` akan otomatis mengunduh dan memandu pemasangannya secara instan.

---

## 3. Spesifikasi Jaringan & Hotspot (100% Offline Ready)

Sistem dirancang **100% Offline (Local Area Network)** dan **TIDAK MEMERLUKAN KONEKSI INTERNET** sama sekali selama acara berlangsung:

1. **Pilihan Sumber Jaringan:**
   - **Opsi A (Rekomendasi):** Router Wi-Fi fisik lokal (TP-Link / Tenda / Asus) tanpa kabel internet.
   - **Opsi B:** Mobile Hotspot langsung dari Laptop Server Windows (dapat diaktifkan via *Windows Settings > Network & Internet > Mobile hotspot*).
2. **Kredensial Wi-Fi Standar Acara:**
   - **SSID (Nama Wi-Fi):** `ccep-shakeshake`
   - **Password (Sandi):** `ccep12345678`
3. **Port Komunikasi Lokal:**
   - **Port `3001`:** Backend REST API, SQLite Database, & WebSocket Socket.IO (Sinkronisasi kata masuk secara *real-time*).
   - **Port `5173`:** Frontend Web Application (Vite Dev Server).
4. **QR Code Jaringan:**
   - Pengunjung dapat memindai QR Code di layar (tekan tombol `P`) untuk membuka halaman input langsung dari browser HP (*smartphone*) mereka tanpa perlu instalasi aplikasi tambahan.

---

## 4. Berkas Otomasi Instalasi & Operasional 1-Klik (`.bat`)

Untuk memastikan operator lapangan dapat mengoperasikan sistem dengan mudah tanpa perlu mengetik perintah terminal:

| File Batch | Fungsi & Cara Penggunaan |
| :--- | :--- |
| **`check-requirements.bat`** | **Pemeriksaan Diagnostik Otomatis:** Memeriksa apakah Windows, RAM, Node.js, Chrome, Port, dan Monitor sudah siap digunakan. |
| **`install.bat`** | **Instalasi Mandiri 1-Klik:** Mengunduh dependensi (`npm install`), membuat aset produksi (`npm run build`), dan menyiapkan database. |
| **`start.bat`** | **Menjalankan Sistem (Mode Standar):** Menjalankan server dan otomatis membuka browser ke Layar Wall (`/wall`) dan Layar Input (`/input`). |
| **`start-dual-screen.bat`** | **Menjalankan Sistem (Mode Event Kiosk):** Otomatis mendeteksi 2 monitor dan membuka Layar 1 di Touchscreen dan Layar 2 di LED Wall secara *fullscreen kiosk*. |
| **`stop.bat`** | **Menghentikan Seluruh Sistem:** Mematikan server Node.js & Vite, menutup port, dan membersihkan memori dengan aman. |

---

## 5. Panduan Langkah Demi Langkah (*Step-by-Step*)

### Langkah 1: Pengecekan Kesiapan
1. Klik dua kali pada **`check-requirements.bat`**.
2. Perhatikan hasil diagnostik di layar:
   - Jika status berwarna hijau (`[OK] READY TO RUN`), lanjutkan ke Langkah 3.
   - Jika ada keterangan butuh instalasi, lanjutkan ke Langkah 2.

### Langkah 2: Instalasi Pertama Kali
1. Klik dua kali pada **`install.bat`**.
2. Tunggu proses instalasi dependensi dan build selesai hingga muncul pesan:  
   `[OK] INSTALLASI SELESAI & SISTEM 100% SIAP DIGUNAKAN!`

### Langkah 3: Menjalankan Acara
- **Untuk Gladi Resik / Preview 1 Monitor:** Klik dua kali **`start.bat`**.
- **Untuk Event Sebenarnya (2 Monitor Terhubung):** Klik dua kali **`start-dual-screen.bat`**.

---

## 6. Shortcut Keyboard Operator pada Layar Wall

| Tombol | Fungsi |
| :---: | :--- |
| **`T`** | Menampilkan / menyembunyikan **Toolbar Operator** (untuk mengganti resolusi preset LED 5×2m / 5×3m atau skenario pengujian). |
| **`P`** | Membuka / menutup jendela **QR Code Jaringan & Wi-Fi Kiosk** untuk pengunjung. |
| **`F`** / *Double-Click* | Masuk / keluar dari mode **Fullscreen Layar Penuh**. |
| **`S`** atau *Spasi* | Menjalankan **Simulasi Kata Baru Masuk** secara instan. |
| **`Shift + D`** | Menampilkan telemetri teknisi (*Resolution, Scale Factor, Word Count*). |
