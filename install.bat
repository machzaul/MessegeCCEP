@echo off
setlocal
title Coca-Cola Message Wall - One-Click Installer
cd /d "%~dp0"

echo ========================================================
echo   COCA-COLA INTERACTIVE WORD WALL - SETUP DAN INSTALL
echo ========================================================
echo.

REM 0. Buat folder runtime yang dibutuhkan jika belum ada
if not exist "data\" mkdir data
if not exist "logs\" mkdir logs

REM -------------------------------------------------------------------------------
REM 1. Periksa ketersediaan Node.js
REM -------------------------------------------------------------------------------
echo [1/3] Memeriksa ketersediaan Node.js dan NPM...
where node >nul 2>nul
if errorlevel 1 goto :node_missing
goto :node_ok

:node_missing
echo [INFO] Node.js belum terdeteksi di komputer ini.
echo [INFO] Membuka pengunduh otomatis Node.js LTS...
echo.

powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.18.0/node-v20.18.0-x64.msi' -OutFile '$env:TEMP\node-v20-x64.msi'"

if exist "%TEMP%\node-v20-x64.msi" (
    echo [INFO] Membuka jendela installer Node.js...
    echo Silakan ikuti petunjuk installer di layar sampai selesai (klik Next sampai Finish).
    start /wait msiexec /i "%TEMP%\node-v20-x64.msi"
    set "PATH=%PATH%;C:\Program Files\nodejs;C:\Program Files (x86)\nodejs;%APPDATA%\npm"
) else (
    echo [ERROR] Gagal mengunduh installer Node.js secara otomatis.
    echo Membuka halaman unduh resmi di browser Anda...
    start "" "https://nodejs.org/en/download"
    echo.
    echo Silakan unduh dan install Node.js (LTS), lalu jalankan kembali 'install.bat'.
    echo.
    pause
    exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js belum terdeteksi setelah instalasi.
    echo Silakan tutup jendela ini dan jalankan kembali 'install.bat'.
    echo.
    pause
    exit /b 1
)

:node_ok
echo [OK] Node.js terverifikasi:
node -v
call npm.cmd -v
echo.

REM -------------------------------------------------------------------------------
REM 2. Install Dependensi Paket (npm install)
REM -------------------------------------------------------------------------------
echo [2/3] Menginstall dependensi paket proyek (npm install)...
echo Mohon tunggu sebentar, proses ini berlangsung sekitar 1-2 menit...
echo.

REM Bersihkan sisa modul C++ lama jika ada dari instalasi sebelumnya
if exist "node_modules\better-sqlite3" rmdir /s /q "node_modules\better-sqlite3" >nul 2>nul

call npm.cmd install --no-audit
if errorlevel 1 (
    echo.
    echo [ERROR] Gagal menginstall dependensi paket!
    echo Pastikan komputer terhubung ke internet saat proses instalasi pertama kali.
    echo.
    pause
    exit /b 1
)

REM -------------------------------------------------------------------------------
REM 3. Build Aset Klien Produksi (npm run build)
REM -------------------------------------------------------------------------------
echo.
echo [3/3] Melakukan kompilasi aset klien produksi (npm run build)...
call npm.cmd run build
if errorlevel 1 (
    echo.
    echo [ERROR] Gagal melakukan build aset klien!
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================================
echo   INSTALLASI SELESAI DAN SISTEM 100%% SIAP DIGUNAKAN!
echo ========================================================
echo.
echo Panduan menjalankan aplikasi:
echo   1. check-requirements.bat : Cek kesiapan sistem dan jaringan
echo   2. start.bat             : Jalankan server dan buka browser
echo   3. start-dual-screen.bat : Jalankan mode event kiosk 2 layar
echo   4. stop.bat              : Hentikan aplikasi kapan saja
echo ========================================================
echo.
echo Tekan tombol apa saja untuk menutup jendela ini...
pause >nul
