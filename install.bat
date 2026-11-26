@echo off
setlocal
title Coca-Cola Message Wall - Installer
cd /d "%~dp0"

echo ========================================================
echo   COCA-COLA INTERACTIVE WORD WALL - SETUP & INSTALL
echo ========================================================
echo.

REM 1. Periksa apakah Node.js terpasang
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js belum terinstall di komputer ini!
    echo Silakan download dan install Node.js (LTS version) dari:
    echo https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [1/3] Node.js terdeteksi:
node -v
npm -v
echo.

REM 2. Install Dependencies
echo [2/3] Menginstall dependensi paket (npm install)...
call npm.cmd install
if %errorlevel% neq 0 (
    echo [ERROR] Gagal menginstall dependensi! Pastikan koneksi internet aktif.
    pause
    exit /b 1
)

REM 3. Build Aset Klien
echo.
echo [3/3] Melakukan build aset produksi klien (npm run build)...
call npm.cmd run build
if %errorlevel% neq 0 (
    echo [ERROR] Gagal melakukan build klien!
    pause
    exit /b 1
)

echo.
echo ========================================================
echo   INSTALLASI SELESAI & SUKSES!
echo ========================================================
echo Anda sekarang dapat menjalankan aplikasi dengan mudah:
echo   - start.bat             (Mode Standar / Single Display)
echo   - start-dual-screen.bat (Mode Event / Dual Screen Kiosk)
echo   - stop.bat              (Menghentikan semua proses)
echo ========================================================
echo.
pause
