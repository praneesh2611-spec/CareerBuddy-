@echo off
setlocal enabledelayedexpansion
REM Career Buddy! Quick Start (No Docker)
REM Run this from D:\career-buddy\

cls
echo.
echo ╔════════════════════════════════════════╗
echo ║  Career Buddy! - Quick Start Setup     ║
echo ║  (No Docker - just Node.js + npm)      ║
echo ╚════════════════════════════════════════╝
echo.

REM Check Node.js
echo [1/5] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo.
    echo ❌ ERROR: Node.js is not installed!
    echo.
    echo Download and install from: https://nodejs.org
    echo - Choose the LTS version (Long Term Support)
    echo - Run the installer
    echo - Restart your computer
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
echo ✓ Node.js found: %NODE_VER%
echo.

REM Check npm
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: npm not found!
    pause
    exit /b 1
)
for /f "tokens=*" %%i in ('npm --version') do set NPM_VER=%%i
echo ✓ npm found: %NPM_VER%
echo.

REM Neon setup
echo [2/5] Database setup
echo.
echo Do you have a Neon Postgres database set up?
echo (https://console.neon.tech)
echo.
set /p HAVE_NEON="Enter 'y' if yes, 'n' if not: "
if /i "!HAVE_NEON!"=="n" (
    echo.
    echo Please:
    echo 1. Go to https://console.neon.tech
    echo 2. Create a free account
    echo 3. Create a new project
    echo 4. Copy the connection string
    echo 5. Run this script again
    echo.
    pause
    exit /b 0
)
echo ✓ Neon database ready
echo.

REM Groq setup
echo [3/5] Groq API key
echo.
echo Do you have a Groq API key?
echo (https://console.groq.com/keys)
echo.
set /p HAVE_GROQ="Enter 'y' if yes, 'n' if not: "
if /i "!HAVE_GROQ!"=="n" (
    echo.
    echo Please:
    echo 1. Go to https://console.groq.com/keys
    echo 2. Create a free account
    echo 3. Generate an API key
    echo 4. Run this script again
    echo.
    pause
    exit /b 0
)
echo ✓ Groq API key ready
echo.

REM Backend setup
echo [4/5] Setting up Backend
echo.
cd backend
if not exist ".env" (
    if exist ".env.example" (
        copy .env.example .env >nul
        echo ✓ Created .env file
    )
)
echo.
echo IMPORTANT: Edit backend\.env with Notepad
echo You need to fill in:
echo   - GROQ_API_KEY (from console.groq.com)
echo   - DATABASE_URL (from console.neon.tech)
echo   - JWT_SECRET (any random string)
echo.
set /p EDIT_ENV="Edit .env now? (y/n): "
if /i "!EDIT_ENV!"=="y" (
    start notepad .env
    echo Waiting for you to save and close Notepad...
    pause
)
echo.

REM Install backend dependencies
if not exist "node_modules" (
    echo Installing backend dependencies (this may take 1-2 minutes)...
    call npm install
    if errorlevel 1 (
        echo ❌ npm install failed!
        pause
        exit /b 1
    )
    echo ✓ Backend dependencies installed
) else (
    echo ✓ Backend dependencies already installed
)
echo.

REM Frontend setup
echo [5/5] Setting up Frontend
echo.
cd ..\frontend
if not exist "node_modules" (
    echo Installing frontend dependencies (this may take 1-2 minutes)...
    call npm install
    if errorlevel 1 (
        echo ❌ npm install failed!
        pause
        exit /b 1
    )
    echo ✓ Frontend dependencies installed
) else (
    echo ✓ Frontend dependencies already installed
)
echo.

REM Done
cls
echo.
echo ╔════════════════════════════════════════╗
echo ║  ✓ Setup Complete!                     ║
echo ╚════════════════════════════════════════╝
echo.
echo Next: Start the servers
echo.
echo Terminal 1 - Backend:
echo   cd D:\career-buddy\backend
echo   npm run dev
echo.
echo Terminal 2 - Frontend:
echo   cd D:\career-buddy\frontend
echo   npm run dev
echo.
echo Then open: http://localhost:5173
echo.
pause

