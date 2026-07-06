@echo off
REM Career Buddy! Backend Starter
REM Run this from D:\career-buddy\backend\

echo.
echo ========================================
echo   Career Buddy! Backend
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

REM Check if .env exists
if not exist ".env" (
    echo.
    echo Creating .env file from template...
    if exist ".env.example" (
        copy .env.example .env
        echo.
        echo *** IMPORTANT: Edit .env with Notepad ***
        echo Run: notepad .env
        echo.
        echo Fill in:
        echo   - GROQ_API_KEY (from console.groq.com/keys)
        echo   - DATABASE_URL (from console.neon.tech)
        echo   - JWT_SECRET (any random string)
        echo.
        pause
    ) else (
        echo ERROR: .env.example not found!
        pause
        exit /b 1
    )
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

REM Start the backend
echo.
echo ========================================
echo   Starting backend...
echo ========================================
echo.
echo Backend URL: http://localhost:5000
echo Press Ctrl+C to stop
echo.

call npm run dev

