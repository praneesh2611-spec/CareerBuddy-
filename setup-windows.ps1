# Career Buddy! - Windows Setup Script
# Run as Administrator in PowerShell

Write-Host "🎯 Career Buddy! Windows Setup" -ForegroundColor Cyan
Write-Host ""

# Check Docker
Write-Host "Checking Docker..." -ForegroundColor Yellow
if (-Not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Docker not found. Please install Docker Desktop:" -ForegroundColor Red
    Write-Host "   https://docker.com/products/docker-desktop"
    exit 1
}
Write-Host "✓ Docker found" -ForegroundColor Green

# Check if .env exists
if (-Not (Test-Path ".env")) {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    Copy-Item ".env.docker" ".env" -ErrorAction SilentlyContinue
    if (Test-Path ".env") {
        Write-Host "✓ .env created. Please edit with your keys:" -ForegroundColor Green
        Write-Host "   GROQ_API_KEY=your_key"
        Write-Host "   DATABASE_URL=your_neon_connection"
        Write-Host "   JWT_SECRET=random_secret"
        Write-Host ""
        Read-Host "Press Enter once you've edited .env"
    }
} else {
    Write-Host "✓ .env already exists" -ForegroundColor Green
}

# Start containers
Write-Host "Starting containers..." -ForegroundColor Yellow
docker compose up --build

Write-Host ""
Write-Host "✓ Career Buddy is running!" -ForegroundColor Green
Write-Host "  Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "  Backend:  http://localhost:5000/api/health" -ForegroundColor Cyan
