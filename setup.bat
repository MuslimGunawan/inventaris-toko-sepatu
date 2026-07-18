@echo off
title Launcher Setup Inventaris Toko Sepatu
echo ===================================================
echo  MENJALANKAN SETUP VIA POWERSHELL BYPASS POLICY
echo ===================================================
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup.ps1"
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Gagal menjalankan instalasi otomatis.
    pause
)
