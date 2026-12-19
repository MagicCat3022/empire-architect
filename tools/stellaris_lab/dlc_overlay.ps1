param(
  [string]$Source = 'C:\Stellaris',
  [string]$Overlay = 'C:\game',
  [string]$Tools = 'C:\lab\tools'
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath (Join-Path $Source 'stellaris.exe') -PathType Leaf)) {
  throw "stellaris.exe not found under $Source"
}

# Build the Goldberg emulator inside the disposable guest. Host antivirus quarantines its archive.
$gbeUrl = 'https://github.com/Detanup01/gbe_fork/releases/download/release-2026_09_27/emu-win-release-vs22.7z'
$gbeRoot = 'C:\gbe'
$gbeArchive = Join-Path $gbeRoot 'emu-win-release-vs22.7z'
$gbeExtract = Join-Path $gbeRoot 'extract'
$gbeDll = Join-Path $gbeExtract 'release\regular\x64\steam_api64.dll'
if (-not (Test-Path -LiteralPath $gbeDll -PathType Leaf)) {
  New-Item -ItemType Directory -Force -Path $gbeRoot | Out-Null
  $wc = New-Object System.Net.WebClient
  try {
    $wc.Headers.Add('User-Agent', 'Stellaris-Lab')
    $wc.DownloadFile($gbeUrl, $gbeArchive)
  } finally {
    $wc.Dispose()
  }
  $sevenZip = Join-Path $Tools '7z.exe'
  if (Test-Path -LiteralPath $sevenZip -PathType Leaf) {
    & $sevenZip x -y "-o$gbeExtract" $gbeArchive | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "7z extraction failed with exit code $LASTEXITCODE" }
  } else {
    New-Item -ItemType Directory -Force -Path $gbeExtract | Out-Null
    & tar.exe -xf $gbeArchive -C $gbeExtract
    if ($LASTEXITCODE -ne 0) { throw "tar extraction failed with exit code $LASTEXITCODE" }
  }
}
if (-not (Test-Path -LiteralPath $gbeDll -PathType Leaf)) {
  throw "Goldberg steam_api64.dll not found after extraction: $gbeDll"
}

if (Test-Path -LiteralPath $Overlay) {
  Get-ChildItem -LiteralPath $Overlay -Force | ForEach-Object {
    if ($_.Attributes -band [System.IO.FileAttributes]::ReparsePoint) {
      & cmd.exe /c rmdir "`"$($_.FullName)`"" | Out-Null
    } elseif ($_.PSIsContainer) {
      Remove-Item -LiteralPath $_.FullName -Recurse -Force
    } else {
      Remove-Item -LiteralPath $_.FullName -Force
    }
  }
  Remove-Item -LiteralPath $Overlay -Force
}
New-Item -ItemType Directory -Force -Path $Overlay | Out-Null

$rootCopied = 0
Get-ChildItem -LiteralPath $Source -File | Where-Object { $_.Name -notmatch '^launcher-installer-' } | ForEach-Object {
  Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $Overlay $_.Name) -Force
  $rootCopied++
}

$linked = 0
Get-ChildItem -LiteralPath $Source -Directory | ForEach-Object {
  $link = Join-Path $Overlay $_.Name
  New-Item -ItemType Junction -Path $link -Target $_.FullName -ErrorAction Stop | Out-Null
  $linked++
}

Copy-Item -LiteralPath $gbeDll -Destination (Join-Path $Overlay 'steam_api64.dll') -Force

$settingsDir = Join-Path $Overlay 'steam_settings'
New-Item -ItemType Directory -Force -Path $settingsDir | Out-Null
Set-Content -LiteralPath (Join-Path $settingsDir 'steam_appid.txt') -Value '281990' -Encoding ASCII

$dlcs = @{}
Get-ChildItem -LiteralPath (Join-Path $Source 'dlc') -Recurse -Filter '*.dlc' -File | ForEach-Object {
  $text = [System.IO.File]::ReadAllText($_.FullName)
  $idMatch = [regex]::Match($text, '(?m)^\s*steam_id\s*=\s*(\d+)')
  $nameMatch = [regex]::Match($text, '(?m)^\s*name\s*=\s*"([^"]+)"')
  if ($idMatch.Success -and $nameMatch.Success) {
    $id = $idMatch.Groups[1].Value
    if ($id -and $id -ne '0') { $dlcs[$id] = $nameMatch.Groups[1].Value }
  }
}
$configLines = @('[app::dlcs]', 'unlock_all=0')
foreach ($id in ($dlcs.Keys | Sort-Object { [int]$_ })) {
  $configLines += "$id=$($dlcs[$id])"
}
Set-Content -LiteralPath (Join-Path $settingsDir 'configs.app.ini') -Value $configLines -Encoding ASCII

$exe = Join-Path $Overlay 'stellaris.exe'
if (-not (Test-Path -LiteralPath $exe -PathType Leaf)) { throw "overlay stellaris.exe missing: $exe" }
if (-not (Test-Path -LiteralPath (Join-Path $Overlay 'dlc'))) { throw "overlay dlc junction missing" }
if ($dlcs.Count -lt 1) { throw 'no DLC metadata found under dlc/*/*.dlc' }

try {
  & netsh.exe advfirewall firewall add rule name='Stellaris lab DLC overlay' dir=in action=allow program="$exe" enable=yes profile=any | Out-Null
  if ($LASTEXITCODE -ne 0) { Write-Output "DLC_OVERLAY firewall rule exit=$LASTEXITCODE" }
  else { Write-Output "DLC_OVERLAY firewall rule added for $exe" }
} catch {
  Write-Output "DLC_OVERLAY firewall rule failed: $($_.Exception.Message)"
}

Write-Output "DLC_OVERLAY|exe=$exe|root_files=$rootCopied|junctions=$linked|backend=Goldberg|dlcs=$($dlcs.Count)"
