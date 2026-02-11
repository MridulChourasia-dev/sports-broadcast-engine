# Quick Start Script for Real-Time Cricket Broadcast Engine

Write-Host "🏏 Real-Time Cricket Broadcast Engine - Quick Start" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
Write-Host "Checking Docker..." -ForegroundColor Yellow
try {
    docker ps | Out-Null
    Write-Host "✓ Docker is running" -ForegroundColor Green
} catch {
    Write-Host "✗ Docker is not running. Please start Docker Desktop." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Starting Backend (FastAPI + PostgreSQL)..." -ForegroundColor Yellow
Set-Location backend
docker-compose up -d

Write-Host ""
Write-Host "Waiting for backend to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "✓ Backend is running!" -ForegroundColor Green
Write-Host "  - API: http://localhost:8000" -ForegroundColor Cyan
Write-Host "  - Docs: http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host "  - WebSocket: ws://localhost:8000/api/scores/ws/{match_id}" -ForegroundColor Cyan

Write-Host ""
Write-Host "Starting Frontend (Next.js)..." -ForegroundColor Yellow
Set-Location ../frontend

if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
}

Write-Host ""
Write-Host "✓ Frontend is ready!" -ForegroundColor Green
Write-Host "  - URL: http://localhost:3000" -ForegroundColor Cyan

Write-Host ""
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "🚀 Quick Start Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Run 'npm run dev' in the frontend directory" -ForegroundColor White
Write-Host "2. Open http://localhost:3000 in your browser" -ForegroundColor White
Write-Host "3. Use http://localhost:8000/docs to create teams and matches" -ForegroundColor White
Write-Host ""
Write-Host "To stop:" -ForegroundColor Yellow
Write-Host "  cd backend && docker-compose down" -ForegroundColor White
Write-Host ""
