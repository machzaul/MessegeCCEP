@echo off
setlocal enabledelayedexpansion
title Coca-Cola Message Wall - One-Click Installer
cd /d "%~dp0"

echo ========================================================
echo   COCA-COLA INTERACTIVE WORD WALL - SETUP & INSTALL
echo ========================================================
echo.

REM 0. Buat folder runtime yang dibutuhkan jika belum ada
if not exist "data\" mkdir data
if not exist "logs\" mkdir logs

REM -------------------------------------------------------------------------------
REM 1. Periksa apakah Node.js terpasang
REM -------------------------------------------------------------------------------
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [INFO] Node.js belum terdeteksi di sistem ini.
    echo [INFO] Menyiapkan unduhan otomatis installer Node.js LTS...
    echo.
    
    set "NODE_MSI=%TEMP%\node-v20-x64.msi"
    powershell -NoProfile -ExecutionPolicy Bypass -Command ^
        "Write-Host 'Mengunduh Node.js LTS dari nodejs.org...' -ForegroundColor Cyan; " ^
        "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; " ^
        "Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.18.0/node-v20.18.0-x64.msi' -OutFile '$env:TEMP\node-v20-x64.msi'"
    
    if exist "%TEMP%\node-v20-x64.msi" (
        echo [INFO] Membuka jendela installer Node.js...
        echo Silakan selesaikan panduan instalasi Node.js di layar Anda (klik Next sampai Finish).
        start /wait msiexec /i "%TEMP%\node-v20-x64.msi"
        
        REM Tambahkan path standar Node.js ke sesi berjalan
        set "PATH=%PATH%;C:\Program Files\nodejs;C:\Program Files (x86)\nodejs;%APPDATA%\npm"
    ) else (
        echo [ERROR] Tidak dapat mengunduh installer otomatis.
        echo Membuka halaman resmi unduh Node.js di browser Anda...
        start "" "https://nodejs.org/en/download"
        echo.
        echo Silakan install Node.js, lalu jalankan kembali 'install.bat'.
        pause
        exit /b 1
    )
)

REM Verifikasi ulang Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js masih belum terdeteksi di PATH.
    echo Jika Anda baru saja selesai menginstall Node.js, silakan tutup jendela ini
    echo dan klik dua kali 'install.bat' kembali.
    pause
    exit /b 1
)

echo [1/3] Node.js terverifikasi aktif:
node -v
call npm.cmd -v
echo.

REM -------------------------------------------------------------------------------
REM 2. Install Dependensi Paket (npm install)
REM -------------------------------------------------------------------------------
echo [2/3] Menginstall dependensi paket proyek (npm install)...
echo Proses ini memakan waktu 1-2 menit pada instalasi pertama...
call npm.cmd install --no-audit
if %errorlevel% neq 0 (
    echo [ERROR] Gagal menginstall dependensi! Pastikan koneksi internet aktif.
    pause
    exit /b 1
)

REM -------------------------------------------------------------------------------
REM 3. Build Aset Klien Produksi (npm run build)
REM -------------------------------------------------------------------------------
echo.
echo [3/3] Melakukan build aset klien untuk performa optimal (npm run build)...
call npm.cmd run build
if %errorlevel% neq 0 (
    echo [ERROR] Gagal melakukan build klien!
    pause
    exit /b 1
)

echo.
echo ========================================================
echo   INSTALLASI SELESAI & SISTEM 100%% SIAP DIGUNAKAN!
echo ========================================================
echo.
echo Langkah selanjutnya untuk menjalankan aplikasi:
echo   1. check-requirements.bat : Cek kesiapan sistem & jaringan
echo   2. start.bat             : Mode Standar / Single Display
echo   3. start-dual-screen.bat : Mode Event / Dual Screen Kiosk
echo   4. stop.bat              : Menghentikan aplikasi kapan saja
echo ========================================================
echo.
pause
