param(
  [string]$Source = 'C:\Stellaris',
  [string]$GameDir = 'C:\game',
  [string]$Tools = 'C:\lab\tools'
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath (Join-Path $Source 'stellaris.exe') -PathType Leaf)) {
  throw "stellaris.exe not found under $Source"
}

# Build the DLC support files inside the disposable guest. Host antivirus quarantines the archive.
$dlcKitUrl = 'https://github.com/Detanup01/gbe_fork/releases/download/release-2026_09_27/emu-win-release-vs22.7z'
$dlcKitRoot = 'C:\dlc_setup'
$dlcKitArchive = Join-Path $dlcKitRoot 'emu-win-release-vs22.7z'
$dlcKitExtract = Join-Path $dlcKitRoot 'extract'
$dlcKitDll = Join-Path $dlcKitExtract 'release\regular\x64\steam_api64.dll'
if (-not (Test-Path -LiteralPath $dlcKitDll -PathType Leaf)) {
  New-Item -ItemType Directory -Force -Path $dlcKitRoot | Out-Null
  $wc = New-Object System.Net.WebClient
  try {
    $wc.Headers.Add('User-Agent', 'Stellaris-Lab')
    $wc.DownloadFile($dlcKitUrl, $dlcKitArchive)
  } finally {
    $wc.Dispose()
  }
  $sevenZip = Join-Path $Tools '7z.exe'
  if (Test-Path -LiteralPath $sevenZip -PathType Leaf) {
    & $sevenZip x -y "-o$dlcKitExtract" $dlcKitArchive | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "7z extraction failed with exit code $LASTEXITCODE" }
  } else {
    New-Item -ItemType Directory -Force -Path $dlcKitExtract | Out-Null
    & tar.exe -xf $dlcKitArchive -C $dlcKitExtract
    if ($LASTEXITCODE -ne 0) { throw "tar extraction failed with exit code $LASTEXITCODE" }
  }
}
if (-not (Test-Path -LiteralPath $dlcKitDll -PathType Leaf)) {
  throw "DLC setup steam_api64.dll not found after extraction: $dlcKitDll"
}

if (Test-Path -LiteralPath $GameDir) {
  Get-ChildItem -LiteralPath $GameDir -Force | ForEach-Object {
    if ($_.Attributes -band [System.IO.FileAttributes]::ReparsePoint) {
      & cmd.exe /c rmdir "`"$($_.FullName)`"" | Out-Null
    } elseif ($_.PSIsContainer) {
      Remove-Item -LiteralPath $_.FullName -Recurse -Force
    } else {
      Remove-Item -LiteralPath $_.FullName -Force
    }
  }
  Remove-Item -LiteralPath $GameDir -Force
}
New-Item -ItemType Directory -Force -Path $GameDir | Out-Null

$rootCopied = 0
Get-ChildItem -LiteralPath $Source -File | Where-Object { $_.Name -notmatch '^launcher-installer-' } | ForEach-Object {
  Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $GameDir $_.Name) -Force
  $rootCopied++
}

# The folders the engine reads at startup are copied to the guest disk, because engine startup is
# bound by per-file latency on the mapped C:\Stellaris. Every other folder is a junction to $Source.
$copyDirs = @('common', 'dlc', 'dlc_metadata', 'events', 'fonts', 'interface', 'localisation', 'locales', 'map', 'prescripted_countries')
$linked = 0
$copiedDirs = 0
$copiedFiles = 0
$copiedBytes = 0
$copySw = New-Object System.Diagnostics.Stopwatch
Get-ChildItem -LiteralPath $Source -Directory | ForEach-Object {
  $link = Join-Path $GameDir $_.Name
  if ($copyDirs -contains $_.Name) {
    $copySw.Start()
    $null = & robocopy.exe $_.FullName $link /E /NFL /NDL /NJH /NJS /NP /R:1 /W:1 /MT:16 2>&1
    if ($LASTEXITCODE -ge 8) { throw "robocopy failed with exit $LASTEXITCODE copying $($_.FullName) to $link" }
    $files = [System.IO.Directory]::GetFiles($link, '*', [System.IO.SearchOption]::AllDirectories)
    $copySw.Stop()
    $copiedFiles += $files.Count
    $copiedBytes += ($files | ForEach-Object { ([System.IO.FileInfo]$_).Length } | Measure-Object -Sum).Sum
    $copiedDirs++
  } else {
    New-Item -ItemType Junction -Path $link -Target $_.FullName -ErrorAction Stop | Out-Null
    $linked++
  }
}

Copy-Item -LiteralPath $dlcKitDll -Destination (Join-Path $GameDir 'steam_api64.dll') -Force

$settingsDir = Join-Path $GameDir 'steam_settings'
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

$exe = Join-Path $GameDir 'stellaris.exe'
if (-not (Test-Path -LiteralPath $exe -PathType Leaf)) { throw "DLC setup stellaris.exe missing: $exe" }
if (-not (Test-Path -LiteralPath (Join-Path $GameDir 'dlc'))) { throw "DLC setup dlc folder missing" }
if ($dlcs.Count -lt 1) { throw 'no DLC metadata found under dlc/*/*.dlc' }

try {
  & netsh.exe advfirewall firewall add rule name='Stellaris lab DLC setup' dir=in action=allow program="$exe" enable=yes profile=any | Out-Null
  if ($LASTEXITCODE -ne 0) { Write-Output "DLC_SETUP firewall rule exit=$LASTEXITCODE" }
  else { Write-Output "DLC_SETUP firewall rule added for $exe" }
} catch {
  Write-Output "DLC_SETUP firewall rule failed: $($_.Exception.Message)"
}

Write-Output "DLC_SETUP|exe=$exe|root_files=$rootCopied|junctions=$linked|copied_dirs=$copiedDirs|copied_files=$copiedFiles|copied_mb=$([math]::Round($copiedBytes / 1MB, 1))|copy_seconds=$([math]::Round($copySw.Elapsed.TotalSeconds, 2))|mode=guest|dlcs=$($dlcs.Count)"
