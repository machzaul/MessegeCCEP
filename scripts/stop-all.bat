@echo off
title Stop Word Wall Installation
echo [INFO] Menghentikan proses node server Word Wall...
taskkill /F /FI "WINDOWTITLE eq CocaCola-WordWall-Server*" /T >nul 2>nul
taskkill /F /FI "WINDOWTITLE eq WordWall-Server*" /T >nul 2>nul

for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3001" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>nul
)

echo [INFO] Seluruh proses server berhasil dihentikan.
ping 127.0.0.1 -n 2 >nul
