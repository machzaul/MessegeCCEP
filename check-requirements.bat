@echo off
setlocal
title Coca-Cola Message Wall - Requirements Checker
cd /d "%~dp0"

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\check-system.ps1"

echo.
pause
