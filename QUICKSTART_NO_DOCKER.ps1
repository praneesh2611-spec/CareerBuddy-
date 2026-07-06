# Career Buddy! Quick Start (No Docker)
# Run in PowerShell from D:\career-buddy\

Write-Host ""
Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  Career Buddy! - Quick Start Setup     ║" -ForegroundColor Cyan
Write-Host "║  (No Docker - just Node.js + npm)      ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
Write-Host "[1/5] Checking Node.js..." -ForegroundColor Yellow
if (-Not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ ERROR: Node.js is not installed!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Download and install from: https://nodejs.org" -ForegroundColor Cyan
    Write-Host "- Choose the LTS version (Long Term Support)" -ForegroundColor Gray
    Write-Host "- Run the installer" -ForegroundColor Gray
    Write-Host "- Restart your computer" -ForegroundColor Gray
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}
$nodeVer = node --version
Write-Host "✓ Node.js found: $nodeVer" -ForegroundColor Green
Write-Host ""

# Check npm
if (-Not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ ERROR: npm not found!" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
$npmVer = npm --version
Write-Host "✓ npm found: $npmVer" -ForegroundColor Green
Write-Host ""

# Neon check
Write-Host "[2/5] Database setup" -ForegroundColor Yellow
Write-Host ""
Write-Host "Do you have a Neon Postgres database set up?" -ForegroundColor Cyan
Write-Host "(https://console.neon.tech)" -ForegroundColor Gray
Write-Host ""
$haveNeon = Read-Host "Enter 'y' if yes, 'n' if not"
if ($haveNeon -ne 'y') {
    Write-Host ""
    Write-Host "Please:" -ForegroundColor Cyan
    Write-Host "1. Go to https://console.neon.tech" -ForegroundColor Gray
    Write-Host "2. Create a free account" -ForegroundColor Gray
    Write-Host "3. Create a new project" -ForegroundColor Gray
    Write-Host "4. Copy the connection string" -ForegroundColor Gray
    Write-Host "5. Run this script again" -ForegroundColor Gray
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 0
}
Write-Host "✓ Neon database ready" -ForegroundColor Green
Write-Host ""

# Groq check
Write-Host "[3/5] Groq API key" -ForegroundColor Yellow
Write-Host ""
Write-Host "Do you have a Groq API key?" -ForegroundColor Cyan
Write-Host "(https://console.groq.com/keys)" -ForegroundColor Gray
Write-Host ""
$haveGroq = Read-Host "Enter 'y' if yes, 'n' if not"
if ($haveGroq -ne 'y') {
    Write-Host ""
    Write-Host "Please:" -ForegroundColor Cyan
    Write-Host "1. Go to https://console.groq.com/keys" -ForegroundColor Gray
    Write-Host "2. Create a free account" -ForegroundColor Gray
    Write-Host "3. Generate an API key" -ForegroundColor Gray
    Write-Host "4. Run this script again" -ForegroundColor Gray
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 0
}
Write-Host "✓ Groq API key ready" -ForegroundColor Green
Write-Host ""

# Backend setup
Write-Host "[4/5] Setting up Backend" -ForegroundColor Yellow
Write-Host ""
Set-Location backend
if (-Not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Host "✓ Created .env file" -ForegroundColor Green
    }
}
Write-Host ""
Write-Host "IMPORTANT: Edit backend\.env with Notepad" -ForegroundColor Cyan
Write-Host "You need to fill in:" -ForegroundColor Gray
Write-Host "  - GROQ_API_KEY (from console.groq.com)" -ForegroundColor Gray
Write-Host "  - DATABASE_URL (from console.neon.tech)" -ForegroundColor Gray
Write-Host "  - JWT_SECRET (any random string)" -ForegroundColor Gray
Write-Host ""
$editEnv = Read-Host "Edit .env now? (y/n)"
if ($editEnv -eq 'y') {
    Start-Process notepad ".env" -Wait
}
Write-Host ""

# Install backend deps
if (-Not (Test-Path "node_modules")) {
    Write-Host "Installing backend dependencies (this may take 1-2 minutes)..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ npm install failed!" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host "✓ Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✓ Backend dependencies already installed" -ForegroundColor Green
}
Write-Host ""

# Frontend setup
Write-Host "[5/5] Setting up Frontend" -ForegroundColor Yellow
Write-Host ""
Set-Location ..\frontend
if (-Not (Test-Path "node_modules")) {
    Write-Host "Installing frontend dependencies (this may take 1-2 minutes)..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ npm install failed!" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host "✓ Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✓ Frontend dependencies already installed" -ForegroundColor Green
}
Write-Host ""

# Done
Clear-Host
Write-Host ""
Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║  ✓ Setup Complete!                     ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
Write-Host "Next: Start the servers" -ForegroundColor Cyan
Write-Host ""
Write-Host "Terminal 1 - Backend:" -ForegroundColor Yellow
Write-Host "  cd D:\career-buddy\backend" -ForegroundColor Gray
Write-Host "  npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "Terminal 2 - Frontend:" -ForegroundColor Yellow
Write-Host "  cd D:\career-buddy\frontend" -ForegroundColor Gray
Write-Host "  npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "Then open: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
Read-Host "Press Enter when ready"
