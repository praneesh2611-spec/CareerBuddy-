@echo off
REM Career Buddy! Frontend Starter
REM Run this from D:\career-buddy\frontend\

echo.
echo ========================================
echo   Career Buddy! Frontend
echo ========================================
echo.

REM Check if node is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Download from: https://nodejs.org (LTS version)
    echo Then restart your computer.
    pause
    exit /b 1
)

REM Check if node_modules exists
if not exist "node_modules" (
    echo.
    echo Installing dependencies (first time only)...
    echo This may take 1-2 minutes...
    echo.
    call npm install
    if errorlevel 1 (
        echo ERROR: npm install failed!
        pause
        exit /b 1
    )
)

REM Start the frontend
echo.
echo ========================================
echo   Starting frontend...
echo ========================================
echo.
echo Frontend URL: http://localhost:5173
echo Press Ctrl+C to stop
echo.

call npm run dev

