# Cat-Jam Sync - installer (no admin needed)
# Usage:
#   iwr -useb https://raw.githubusercontent.com/dd-ttt/spicetify-catjam-sync/main/install.ps1 | iex

& {
  $ErrorActionPreference = 'Stop'
  $fileName = 'catjam-sync.js'
  $url = 'https://raw.githubusercontent.com/dd-ttt/spicetify-catjam-sync/main/catjam-sync.js'

  # Windows PowerShell 5.1 may default to old TLS versions
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

  if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) {
    Write-Host 'Spicetify was not found. Install it first: https://spicetify.app' -ForegroundColor Red
    return
  }

  # "spicetify -c" prints the path of config-xpui.ini; Extensions sits next to it
  $configPath = (spicetify -c | Out-String).Trim()
  if (-not $configPath) {
    Write-Host 'Could not read the Spicetify config path (spicetify -c).' -ForegroundColor Red
    return
  }
  $extDir = Join-Path (Split-Path $configPath -Parent) 'Extensions'
  New-Item -ItemType Directory -Force -Path $extDir | Out-Null

  $dest = Join-Path $extDir $fileName
  Write-Host "Downloading $fileName to $extDir ..."
  Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $dest

  Write-Host 'Enabling the extension...'
  spicetify config extensions $fileName
  if ($LASTEXITCODE -ne 0) { Write-Host 'spicetify config failed.' -ForegroundColor Red; return }

  Write-Host 'Applying (Spotify will restart)...'
  spicetify apply
  if ($LASTEXITCODE -ne 0) { Write-Host 'spicetify apply failed.' -ForegroundColor Red; return }

  Write-Host 'Cat-Jam Sync installed!' -ForegroundColor Green
}
