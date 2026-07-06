@echo off
REM Career Buddy! - Windows Setup (for Command Prompt)
echo 🎯 Career Buddy! Windows Setup
echo.

REM Check Docker
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker not found. Please install Docker Desktop:
    echo    https://docker.com/products/docker-desktop
    pause
    exit /b 1
)
echo ✓ Docker found

REM Check .env
if not exist ".env" (
    echo Creating .env file...
    if exist ".env.docker" (
        copy .env.docker .env
        echo ✓ .env created. Please edit with your keys:
        echo    GROQ_API_KEY=your_key
        echo    DATABASE_URL=your_neon_connection
        echo    JWT_SECRET=random_secret
        echo.
        pause
    )
) else (
    echo ✓ .env already exists
)

REM Start containers
echo Starting containers...
docker compose up --build

echo.
echo ✓ Career Buddy is running!
echo   Frontend: http://localhost:3000
echo   Backend:  http://localhost:5000/api/health
pause
