# Demarre Prometheus + Grafana (liens locaux)
# Grafana   : http://127.0.0.1:3001  (admin / admin)
# Prometheus: http://127.0.0.1:9090/targets

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host "Demarrage monitoring..." -ForegroundColor Cyan
docker compose down 2>$null
docker compose up -d

Write-Host "Attente Grafana..."
for ($i = 1; $i -le 40; $i++) {
  try {
    $h = Invoke-RestMethod -Uri "http://127.0.0.1:3001/api/health" -TimeoutSec 2
    if ($h.database -eq "ok") {
      Write-Host "Grafana OK" -ForegroundColor Green
      break
    }
  } catch {
    Start-Sleep -Seconds 2
  }
}

Write-Host ""
Write-Host "Ouvre ces liens :" -ForegroundColor Yellow
Write-Host "  Grafana    : http://127.0.0.1:3001"
Write-Host "  Login      : admin / admin"
Write-Host "  Dashboard  : folder MaBoutique -> MaBoutique - JVM / Spring Boot"
Write-Host "  Prometheus : http://127.0.0.1:9090/targets"
Write-Host ""
Write-Host "Le backend doit tourner (ex: port 8083) pour que la target soit UP."
Write-Host "  curl http://127.0.0.1:8083/actuator/prometheus"
