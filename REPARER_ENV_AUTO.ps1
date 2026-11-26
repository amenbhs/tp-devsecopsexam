# Réparation Docker/WSL - active les features Windows (Admin requis)
# N'effectue PAS de redémarrage automatique
$ErrorActionPreference = "Continue"
$log = "C:\Users\yakin\Desktop\ecomerce\REPAIR_RESULT.txt"
"=== Repair $(Get-Date) ===" | Out-File $log -Encoding utf8
try {
  Enable-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform -All -NoRestart | Tee-Object -FilePath $log -Append
  Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux -All -NoRestart | Tee-Object -FilePath $log -Append
  $vmp = Get-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform
  "VMP_STATE=$($vmp.State)" | Tee-Object -FilePath $log -Append
  "OK: Features enabled. Please RESTART Windows manually, then open Docker Desktop." | Tee-Object -FilePath $log -Append
} catch {
  "ERROR: $($_.Exception.Message)" | Tee-Object -FilePath $log -Append
}
