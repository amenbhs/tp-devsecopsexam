# Genere du trafic sur l'API pour remplir Grafana rapidement
$base = "http://127.0.0.1:8083"
Write-Host "Warmup metriques MaBoutique -> Grafana..." -ForegroundColor Cyan
for ($i = 1; $i -le 30; $i++) {
  try { Invoke-WebRequest "$base/actuator/health" -UseBasicParsing -TimeoutSec 2 | Out-Null } catch {}
  try { Invoke-WebRequest "$base/actuator/prometheus" -UseBasicParsing -TimeoutSec 2 | Out-Null } catch {}
  try { Invoke-WebRequest "$base/api/products" -UseBasicParsing -TimeoutSec 2 | Out-Null } catch {}
  try { Invoke-WebRequest "$base/api/products/popular" -UseBasicParsing -TimeoutSec 2 | Out-Null } catch {}
  try { Invoke-WebRequest "$base/api/categories?activeOnly=true" -UseBasicParsing -TimeoutSec 2 | Out-Null } catch {}
  Start-Sleep -Milliseconds 400
}
Write-Host "OK - recharge Grafana (Last 15 minutes)" -ForegroundColor Green
