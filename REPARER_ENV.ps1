# ============================================================
# Script de réparation MaBoutique / DevSecOps
# À lancer en PowerShell ADMINISTRATEUR (clic droit → Exécuter en tant qu'admin)
# ============================================================

Write-Host "=== 1) Activation Virtual Machine Platform (Docker/WSL) ===" -ForegroundColor Cyan
Enable-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform -All -NoRestart
Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux -All -NoRestart

Write-Host ""
Write-Host "=== 2) Etat des services ===" -ForegroundColor Cyan
Get-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform | Format-List FeatureName,State

Write-Host ""
Write-Host "IMPORTANT: Redemarrez Windows maintenant pour finaliser Docker." -ForegroundColor Yellow
Write-Host "Apres redemarrage:" -ForegroundColor Yellow
Write-Host "  1. Ouvrir Docker Desktop"
Write-Host "  2. cd C:\Users\yakin\Desktop\ecomerce\monitoring ; docker compose up -d"
Write-Host "  3. cd C:\Users\yakin\Desktop\ecomerce ; docker compose up -d postgres"
Write-Host ""
$r = Read-Host "Redemarrer Windows maintenant ? (o/n)"
if ($r -eq 'o' -or $r -eq 'O') {
  Restart-Computer -Force
}
