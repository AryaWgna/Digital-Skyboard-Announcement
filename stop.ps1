# Digital Skyboard - Stop Script (Docker Compose Version)
# Mematikan seluruh grup container "digital-skyboard"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Digital Skyboard - Stopping..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Stop dan Remove containers menggunakan docker-compose
Write-Host "Stopping all containers..." -ForegroundColor Yellow
docker-compose down

Write-Host "`nAll containers stopped!" -ForegroundColor Green

# Optional: Remove volumes
$removeData = Read-Host "`nRemove database data? (y/N)"
if ($removeData -eq "y" -or $removeData -eq "Y") {
    docker volume rm skyboard_mysql_data 2>$null
    Write-Host "Data volume removed!" -ForegroundColor Green
}
