@echo off
setlocal
title Interactive Word Wall 3D - Offline Launcher

echo ========================================================
echo   INTERACTIVE WORD WALL 3D - OFFLINE PRODUCTION START
echo ========================================================

cd /d "%~dp0\.."

REM 1. Check if dist exists, if not build it
if not exist "dist\index.html" (
    echo [INFO] Berkas produksi 'dist' belum ditemukan. Melakukan build klien...
    call npm.cmd run build
    if errorlevel 1 (
        echo [ERROR] Gagal melakukan build klien!
        pause
        exit /b 1
    )
)

REM 2. Start server in a background window
echo [INFO] Menjalankan Server Node.js dan SQLite lokal...
start "WordWall-Server" cmd /c "npm.cmd start"

REM 3. Launch dual-screen kiosk windows
echo [INFO] Menyiapkan peluncuran dual-monitor kiosk...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0\launch-kiosk-displays.ps1"

echo ========================================================
echo   APLIKASI TELAH BERJALAN LENGKAP DALAM MODE OFFLINE!
echo ========================================================
