@echo off
title Stop Coca-Cola Word Wall
echo ========================================================
echo   MENGHENTIKAN COCA-COLA WORD WALL...
echo ========================================================
echo.

REM Hentikan window server berdasarkan judul
taskkill /F /FI "WINDOWTITLE eq CocaCola-WordWall-Server*" /T >nul 2>nul
taskkill /F /FI "WINDOWTITLE eq WordWall-Server*" /T >nul 2>nul

REM Hentikan proses yang memegang port 3001 (backend) & 5173 (frontend)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3001" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>nul
)

echo [OK] Seluruh proses server dan port telah dihentikan dengan aman.
echo ========================================================
ping 127.0.0.1 -n 2 >nul
