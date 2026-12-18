# Cat-Jam Sync - uninstaller (no admin needed)
# Usage:
#   iwr -useb https://raw.githubusercontent.com/dd-ttt/spicetify-catjam-sync/main/uninstall.ps1 | iex

& {
  $ErrorActionPreference = 'Stop'
  $fileName = 'catjam-sync.js'

  if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) {
    Write-Host 'Spicetify was not found.' -ForegroundColor Red
    return
  }

  # Remove the extension from the config (the trailing "-" means remove)
  Write-Host 'Disabling the extension...'
  spicetify config extensions "${fileName}-"
  if ($LASTEXITCODE -ne 0) { Write-Host 'spicetify config failed.' -ForegroundColor Red; return }

  # Delete the file from the Extensions folder (next to config-xpui.ini)
  $configPath = (spicetify -c | Out-String).Trim()
  if ($configPath) {
    $dest = Join-Path (Join-Path (Split-Path $configPath -Parent) 'Extensions') $fileName
    if (Test-Path $dest) { Remove-Item $dest -Force; Write-Host "Deleted $dest" }
  }

  Write-Host 'Applying (Spotify will restart)...'
  spicetify apply
  if ($LASTEXITCODE -ne 0) { Write-Host 'spicetify apply failed.' -ForegroundColor Red; return }

  Write-Host 'Cat-Jam Sync uninstalled.' -ForegroundColor Green
}
