param(
  [int]$Timeout = 1800
)

$ErrorActionPreference = 'Stop'
$out = 'C:\lab\setup_out'
New-Item -ItemType Directory -Force -Path $out | Out-Null
$status = 'error'
$steamExe = 'C:\steamlab\steam.exe'
$loginPath = 'C:\steamlab\config\loginusers.vdf'
$startSw = [System.Diagnostics.Stopwatch]::StartNew()
$richer = [ordered]@{
  install_exit_code = $null
  install_seconds = $null
  steam_started_seconds = $null
  login_detected_seconds = $null
  login_detected = $false
  remember_password = $false
  offline_flags_set = $false
  steam_shutdown_seconds = $null
  remembered_accounts = 0
  license_cache_present = $false
  client_files = [ordered]@{}
  last_error = $null
}

try { Start-Transcript -Path "$out\setup_boot.log" -Force | Out-Null } catch { }

function Write-SetupStatus {
  param([string]$State)
  try {
    $obj = [ordered]@{
      status = $State
      timeout_seconds = $Timeout
      timings = $richer
      finished_at = (Get-Date).ToString('o')
    }
    [System.IO.File]::WriteAllText("$out\setup_status.json", ($obj | ConvertTo-Json -Depth 6), (New-Object System.Text.UTF8Encoding($false)))
  } catch { "write setup status failed: $($_.Exception.Message)" }
}

function Read-LoginUsers {
  param([string]$Path)
  if (-not (Test-Path -LiteralPath $Path)) { return @() }
  try { $text = [System.IO.File]::ReadAllText($Path) } catch { return @() }
  $entries = @()
  $rx = '(?s)"(?<id>\d{17})"\s*\{(?<body>[^{}]*)\}'
  foreach ($m in [regex]::Matches($text, $rx)) {
    $fields = @{}
    foreach ($fm in [regex]::Matches($m.Groups['body'].Value, '"([^"]+)"\s+"([^"]*)"')) {
      $fields[$fm.Groups[1].Value] = $fm.Groups[2].Value
    }
    $entries += [pscustomobject]@{ SteamId = $m.Groups['id'].Value; Fields = $fields }
  }
  return $entries
}

function Set-VdfValue {
  param([string]$Text, [string]$Key, [string]$Value)
  $pattern = '(?m)^([ \t]*)"' + [regex]::Escape($Key) + '"[ \t]+"[^"]*"[ \t]*(\r?)$'
  if ([regex]::IsMatch($Text, $pattern)) {
    return [regex]::Replace($Text, $pattern, ('$1"' + $Key + '" "' + $Value + '"$2'))
  }
  $anchor = '(?m)^([ \t]*"RememberPassword"[ \t]+"1"[ \t]*)(\r?)$'
  if ([regex]::IsMatch($Text, $anchor)) {
    return [regex]::Replace($Text, $anchor, ('$1' + "`r`n`t`t" + '"' + $Key + '" "' + $Value + '"' + '$2'))
  }
  return $Text
}

function Update-OfflineFlags {
  param([string]$Value)
  if (-not (Test-Path -LiteralPath $loginPath)) { return $false }
  $text = [System.IO.File]::ReadAllText($loginPath)
  $text = Set-VdfValue $text 'WantsOfflineMode' $Value
  $text = Set-VdfValue $text 'SkipOfflineModeWarning' $Value
  [System.IO.File]::WriteAllText($loginPath, $text, (New-Object System.Text.UTF8Encoding($false)))
  return $true
}

function Get-ClientFileInfo {
  $names = @(
    'config\loginusers.vdf',
    'config\config.vdf',
    'appcache\packageinfo.vdf',
    'appcache\appinfo.vdf',
    'logs\connection_log.txt',
    'logs\content_log.txt',
    'steamapps\libraryfolders.vdf'
  )
  $result = [ordered]@{}
  foreach ($rel in $names) {
    $path = Join-Path 'C:\steamlab' $rel
    if (Test-Path -LiteralPath $path) {
      $item = Get-Item -LiteralPath $path -ErrorAction SilentlyContinue
      if ($item) {
        $result[$rel] = @{
          bytes = $item.Length
          modified = $item.LastWriteTimeUtc.ToString('o')
        }
      }
    }
  }
  return $result
}

function Start-SteamShutdown {
  if (-not (Get-Process -Name steam -ErrorAction SilentlyContinue)) { return [double]0 }
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  try {
    Start-Process -FilePath $steamExe -ArgumentList '-shutdown' -WorkingDirectory 'C:\steamlab' -WindowStyle Hidden | Out-Null
  } catch { Write-Host "steam -shutdown launch failed: $($_.Exception.Message)" }
  while ($sw.Elapsed.TotalSeconds -lt 45) {
    Start-Sleep -Milliseconds 500
    if (-not (Get-Process -Name steam -ErrorAction SilentlyContinue)) { break }
  }
  $left = @(Get-Process -Name steam -ErrorAction SilentlyContinue)
  if ($left.Count -gt 0) {
    Write-Host "warning: steam still running after -shutdown: $($left.Id -join ',')"
    return [math]::Round($sw.Elapsed.TotalSeconds, 2)
  }
  Write-Host "Steam shut down cleanly in $([math]::Round($sw.Elapsed.TotalSeconds, 2))s"
  return [math]::Round($sw.Elapsed.TotalSeconds, 2)
}

Add-Type -AssemblyName System.Drawing, System.Windows.Forms
function Shot {
  param([string]$Name)
  try {
    $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
    $bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    try {
      $g.CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size)
      $bmp.Save("$out\$Name.png")
    } finally { $g.Dispose(); $bmp.Dispose() }
  } catch { "shot $Name failed: $($_.Exception.Message)" }
}

$steamLaunched = $false
try {
  "Steam setup boot started: $(Get-Date -Format o); timeout ${Timeout}s"
  New-Item -ItemType Directory -Force -Path 'C:\steamlab' | Out-Null

  # Copy runtime DLLs (same release set as the game run) so Steam can start.
  if (Test-Path 'C:\lab\runtime') {
    Get-ChildItem 'C:\lab\runtime' -Filter '*.dll' | ForEach-Object {
      try { Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $env:SystemRoot 'System32') -Force -ErrorAction Stop } catch { }
    }
  }

  # Install Steam once into the writable mapped lab folder.
  if (-not (Test-Path -LiteralPath $steamExe)) {
    if (-not (Test-Path -LiteralPath 'C:\lab\SteamSetup.exe')) { throw 'C:\lab\SteamSetup.exe is missing' }
    $installSw = [System.Diagnostics.Stopwatch]::StartNew()
    "installing Steam silently: C:\lab\SteamSetup.exe /S /D=C:\steamlab"
    $setupProc = Start-Process -FilePath 'C:\lab\SteamSetup.exe' -ArgumentList '/S', '/D=C:\steamlab' -PassThru -Wait
    try { $setupProc.Refresh(); $richer.install_exit_code = $setupProc.ExitCode } catch { }
    $installSw.Stop()
    $richer.install_seconds = [math]::Round($installSw.Elapsed.TotalSeconds, 2)
    "SteamSetup exited with $($richer.install_exit_code) in $($richer.install_seconds)s"
    for ($i = 0; $i -lt 60 -and -not (Test-Path -LiteralPath $steamExe); $i++) { Start-Sleep -Milliseconds 500 }
    if (-not (Test-Path -LiteralPath $steamExe)) { throw "SteamSetup did not create $steamExe (exit $($richer.install_exit_code))" }
  } else {
    "Steam already installed at $steamExe"
  }

  # Ensure setup starts online so the login UI is shown.
  if (Test-Path -LiteralPath $loginPath) {
    try { Update-OfflineFlags '0' | Out-Null } catch { "could not clear previous offline flags: $($_.Exception.Message)" }
  }

  "starting Steam GUI for one-time login"
  Start-Process -FilePath $steamExe -WorkingDirectory 'C:\steamlab' | Out-Null
  $steamLaunched = $true
  $richer.steam_started_seconds = [math]::Round($startSw.Elapsed.TotalSeconds, 2)

  $loginDetectedAt = $null
  $lastReport = 0
  $lastShot = 0
  while ($true) {
    Start-Sleep -Seconds 1
    $elapsed = [math]::Round($startSw.Elapsed.TotalSeconds, 1)
    $steamProcs = @(Get-Process -Name steam -ErrorAction SilentlyContinue)
    $accounts = @(Read-LoginUsers $loginPath)
    $remembered = @($accounts | Where-Object { $_.Fields['RememberPassword'] -eq '1' })
    $richer.remembered_accounts = $remembered.Count
    $richer.license_cache_present = Test-Path -LiteralPath 'C:\steamlab\appcache\packageinfo.vdf'

    if ($null -eq $loginDetectedAt -and $remembered.Count -gt 0) {
      $loginDetectedAt = $elapsed
      $richer.login_detected = $true
      $richer.login_detected_seconds = $elapsed
      $richer.remember_password = $true
      "login detected in loginusers.vdf: RememberPassword=1 account(s)=$($remembered.Count); waiting 20s for client license sync"
    }

    if ($null -ne $loginDetectedAt -and $elapsed -ge ($loginDetectedAt + 20)) {
      "login and client settle complete; client cache present: $($richer.license_cache_present)"
      break
    }

    if (-not $steamProcs -and $elapsed -gt 15 -and $null -eq $loginDetectedAt) {
      throw "Steam exited before login was saved (elapsed ${elapsed}s)"
    }

    if ($elapsed -ge $Timeout) {
      $titles = @($steamProcs | ForEach-Object { $_.MainWindowTitle } | Where-Object { $_ }) -join ' | '
      throw "Steam login timeout after $Timeout s (accounts=$($accounts.Count), remembered=$($remembered.Count), steam_processes=$($steamProcs.Count), windows=[$titles])"
    }

    if (($elapsed - $lastReport) -ge 15) {
      $lastReport = $elapsed
      $titles = @($steamProcs | ForEach-Object { $_.MainWindowTitle } | Where-Object { $_ }) -join ' | '
      "waiting ${elapsed}s: steam_processes=$($steamProcs.Count) loginusers_accounts=$($accounts.Count) remembered=$($remembered.Count) packageinfo=$(Test-Path -LiteralPath 'C:\steamlab\appcache\packageinfo.vdf') windows=[$titles]"
    }
    if (($elapsed - $lastShot) -ge 60) {
      $lastShot = $elapsed
      Shot "setup_t$([int]$elapsed)"
    }
  }

  Shot 'setup_logged_in'
  $richer.client_files = Get-ClientFileInfo

  # Shut down cleanly, then persist offline flags for hidden run mode.
  $shutdownSeconds = Start-SteamShutdown
  $richer.steam_shutdown_seconds = $shutdownSeconds
  $left = @(Get-Process -Name steam -ErrorAction SilentlyContinue)
  if ($left.Count -gt 0) { throw "Steam did not exit cleanly during setup shutdown" }

  if (-not (Update-OfflineFlags '1')) { throw 'loginusers.vdf missing after Steam shutdown' }
  $text = [System.IO.File]::ReadAllText($loginPath)
  $accounts = @(Read-LoginUsers $loginPath)
  $remembered = @($accounts | Where-Object { $_.Fields['RememberPassword'] -eq '1' })
  $offlineOk = $false
  foreach ($acct in $remembered) {
    if ($acct.Fields['WantsOfflineMode'] -eq '1' -and $acct.Fields['SkipOfflineModeWarning'] -eq '1') { $offlineOk = $true }
  }
  $richer.offline_flags_set = $offlineOk
  $richer.remembered_accounts = $remembered.Count
  $richer.license_cache_present = Test-Path -LiteralPath 'C:\steamlab\appcache\packageinfo.vdf'
  $richer.client_files = Get-ClientFileInfo
  if (-not $offlineOk) { throw 'offline flags were not persisted in loginusers.vdf' }
  "offline flags persisted for $($remembered.Count) remembered account(s)"
  $status = 'ready'
  Write-SetupStatus $status
  "setup complete: status=$status"
}
catch {
  $status = 'setup_error'
  $richer.last_error = "$($_.Exception.Message)"
  "setup error: $($_.Exception.Message)"
  try { Shot 'setup_error' } catch { }
  try { if ($steamLaunched) { Start-SteamShutdown | Out-Null } } catch { }
  Write-SetupStatus $status
}
finally {
  try { $richer.client_files = Get-ClientFileInfo } catch { }
  try { if ($status -eq 'ready') { Write-SetupStatus $status } } catch { }
  try { Stop-Transcript | Out-Null } catch { }
  New-Item -ItemType File -Force -Path "$out\DONE" | Out-Null
  Stop-Computer -Force
}
