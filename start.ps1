# Digital Skyboard - Start Script (Docker Compose Version)
# Menjalankan semua container dalam satu grup "digital-skyboard"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Digital Skyboard - Starting..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# 1. Jalankan container dengan Docker Compose
Write-Host "`n[1/3] Starting containers..." -ForegroundColor Yellow
docker-compose up -d --build

if ($LASTEXITCODE -ne 0) {
    Write-Host "Error starting containers." -ForegroundColor Red
    exit 1
}

# 2. Tunggu Database Ready
Write-Host "`n[2/3] Waiting for MySQL..." -ForegroundColor Yellow
Write-Host "  Waiting 20 seconds..." -ForegroundColor Gray
Start-Sleep -Seconds 20

# 3. Setup Aplikasi Laravel (Run once inside the container)
Write-Host "`n[3/3] Configuring Laravel App..." -ForegroundColor Yellow

# Install Composer Dependencies jika belum ada folder vendor
Write-Host "  - Checking dependencies..." -ForegroundColor Gray
docker exec api-skyboard sh -c "if [ ! -d vendor ]; then composer install --no-interaction; fi"

# Setup .env
Write-Host "  - Checking configuration..." -ForegroundColor Gray
docker exec api-skyboard sh -c "if [ ! -f .env ]; then cp .env.example .env && php artisan key:generate; fi"

# Run Migrations & Seeders
Write-Host "  - Migrating database..." -ForegroundColor Gray
docker exec api-skyboard php artisan migrate:fresh --seed --force

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "  Digital Skyboard is READY! 🚀" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "  App     : https://skyboard.local" -ForegroundColor Cyan
Write-Host "  API     : https://skyboard.local/api/documentation" -ForegroundColor Cyan
Write-Host "  Assets  : https://skyboard.local/assets/" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Green
