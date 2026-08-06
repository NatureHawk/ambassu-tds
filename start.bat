@echo off
echo ====================================
echo Starting Ambassu TDS...
echo ====================================

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo Please download and install Node.js from https://nodejs.org/
    pause
    exit /b
)

if not exist ".next" (
    echo [ERROR] Application not built! Please run setup.bat first.
    pause
    exit /b
)

start http://localhost:3000
call npm start

pause
