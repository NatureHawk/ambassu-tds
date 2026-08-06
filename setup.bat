@echo off
echo ====================================
echo Ambassu TDS - Initial Setup
echo ====================================

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo Please download and install Node.js from https://nodejs.org/
    pause
    exit /b
)

echo Installing dependencies...
call npm install

echo Setting up database...
call npm run db:setup

echo Building application...
call npm run build

echo.
echo ====================================
echo Setup complete! You can now run start.bat
echo ====================================
pause
