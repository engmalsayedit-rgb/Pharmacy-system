@echo off
title Pharmacy ERP System Launcher
echo ========================================
echo Starting Pharmacy ERP System...
echo ========================================

:: Start the Next.js server in a new window
start "Pharmacy ERP Server" cmd /k "npm run dev"

echo Waiting for the server to initialize (10 seconds)...
timeout /t 10 /nobreak > nul

echo Launching Google Chrome with Silent Direct Printing...
:: Launch Chrome pointing to POS with kiosk-printing enabled and ignoring self-signed cert errors
start chrome --kiosk-printing --ignore-certificate-errors --app=https://localhost:3000/pos

echo.
echo ========================================
echo System is now running! 
echo Keep the "Pharmacy ERP Server" window open.
echo ========================================
pause
