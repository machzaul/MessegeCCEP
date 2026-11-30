@echo off
title Word Wall 3D Server
cd /d "%~dp0\.."
echo [INFO] Menjalankan Server Node.js dan SQLite lokal pada port 3001...
call npm.cmd start
pause
