@echo off
setlocal
title Coca-Cola Message Wall - Launcher
cd /d "%~dp0"

echo ========================================================
echo   COCA-COLA INTERACTIVE WORD WALL - STARTING...
echo ========================================================
echo.

REM 1. Cek apakah dependensi sudah terinstall
if not exist "node_modules\" (
    echo [INFO] Folder 'node_modules' belum ada. Menjalankan installer otomatis...
    call "%~dp0install.bat"
    if errorlevel 1 exit /b 1
)

REM 2. Hentikan sisa proses lama agar tidak bentrok port (3001/5173)
echo [INFO] Menyiapkan port dan membersihkan proses lama...
taskkill /F /FI "WINDOWTITLE eq CocaCola-WordWall-Server*" /T >nul 2>nul
taskkill /F /FI "WINDOWTITLE eq WordWall-Server*" /T >nul 2>nul
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3001" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>nul
)

REM 3. Jalankan Server Lokal (Backend Express + Frontend Vite)
echo [INFO] Menjalankan Server Node.js & Vite...
start "CocaCola-WordWall-Server" cmd /k "npm.cmd run dev"

REM 4. Tunggu beberapa detik agar server siap
echo [INFO] Menunggu server aktif...
timeout /t 4 /nobreak >nul

REM 5. Buka layar di browser default
echo [INFO] Membuka layar otomatis di browser...
start "" "http://localhost:5173/wall"
start "" "http://localhost:5173/input"

echo.
echo ========================================================
echo   APLIKASI TELAH BERJALAN AKTIF!
echo ========================================================
echo   - Layar 1 (Kiosk Input):      http://localhost:5173/input
echo   - Layar 2 (3D Word Wall):     http://localhost:5173/wall
echo   - Panel Operator:             http://localhost:5173/operator
echo.
echo Shortcut Keyboard pada Layar Wall:
echo   [ F ]           : Fullscreen Layar Penuh
echo   [ P ]           : Tampilkan QR Code Jaringan / Wi-Fi
echo   [ T ]           : Menu Toolbar Operator
echo   [ Space ] / [S] : Simulasi Kata Baru Masuk
echo.
echo Untuk mematikan aplikasi kapan saja, jalankan: stop.bat
echo ========================================================
echo.
pause
