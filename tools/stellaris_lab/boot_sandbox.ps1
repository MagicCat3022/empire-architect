param(
  [int]$GameTimeout = 480,
  [switch]$Session,
  [string]$Cases = '',
  [int]$CaseTimeout = 120,
  [switch]$DebugMode,
  [switch]$UseSteam,
  [switch]$CheckSecondInstance,
  [int]$SecondInstanceSeconds = 300,
  [switch]$AcceptStartupInfo,
  [switch]$Shots,
  [switch]$Scenario,
  [int]$ScenarioDays = 0,
  [string]$SaveA = 'lab_scenario_a',
  [string]$SaveB = 'lab_scenario_b',
  [switch]$Capture,
  [int]$CaptureIdleSeconds = 900,
  [int]$CaptureWidth = 0,
  [int]$CaptureHeight = 0
)

$ErrorActionPreference = 'Stop'
$out = 'C:\lab\out'
New-Item -ItemType Directory -Force -Path $out | Out-Null
$totalSw = [System.Diagnostics.Stopwatch]::StartNew()
$status = 'unknown'
$timings = [ordered]@{}
$p = $null
$udd = $null
$logPath = $null
$gameExitCode = $null
$sawLabStart = $false
$sawLabApplied = $false
$sawLabBuilt = $false
$sawLabDone = $false
$sawLabLoaded = $false
$sawSessionDone = $false
$steamStarted = $false
$caseList = @()
if ($Cases) { $caseList = @($Cases -split ',' | Where-Object { $_ }) }
$caseTimings = @()
$batchInfo = $null
$secondInstance = $null
$secondInstanceDone = $false
$guestInfo = [ordered]@{}
$consoleInfo = [ordered]@{
  command = 'effect_file'
  open_key = 'VK_OEM_3 (backquote/tilde)'
  typing = 'VkKeyScanW + keybd_event'
  opened_at_after_game_start_seconds = $null
}
$scenarioInfo = [ordered]@{
  status = 'not_started'
  days = $ScenarioDays
  save_a = $SaveA
  save_b = $SaveB
  date_before = $null
  date_reached = $null
  reload_hook_seen = $false
  save_a_file = $null
  save_b_file = $null
  save_a_bytes = $null
  save_b_bytes = $null
  steps = @()
}
$captureReady = $false
$captureInfo = [ordered]@{
  status = 'not_started'
  idle_seconds = $CaptureIdleSeconds
  ready_at_after_game_start_seconds = $null
  client = $null
  batches = 0
  commands = 0
  errors = 0
  last_seq = 0
  last_error = $null
}
# Capture mode writes no continue_game.json, so -continuelastsave has nothing to load and the
# game stays at the main menu.
$gameArgs = @('-continuelastsave')
if ($DebugMode) { $gameArgs += '-debug_mode' }

try { Start-Transcript -Path "$out\boot.log" -Force | Out-Null } catch { }

function Write-BootStatus {
  param([string]$State)
  try {
    $gamePid = $null
    if ($p) { $gamePid = $p.Id }
    $obj = [ordered]@{
      status = $State
      game_timeout_seconds = $GameTimeout
      game_pid = $gamePid
      game_exit_code = $gameExitCode
      saw_lab_start = $sawLabStart
      saw_lab_applied = $sawLabApplied
      saw_lab_built = $sawLabBuilt
      saw_lab_done = $sawLabDone
      session = [bool]$Session
      saw_load_hook = $sawLabLoaded
      saw_session_done = $sawSessionDone
      game_args = $gameArgs
      cases_requested = $caseList
      cases = $caseTimings
      batch = $batchInfo
      console = $consoleInfo
      scenario = $scenarioInfo
      capture = $captureInfo
      second_instance = $secondInstance
      guest = $guestInfo
      timings = $timings
      finished_at = (Get-Date).ToString('o')
    }
    $json = $obj | ConvertTo-Json -Depth 6
    [System.IO.File]::WriteAllText("$out\boot_status.json", $json, (New-Object System.Text.UTF8Encoding($false)))
  } catch { "write boot status failed: $($_.Exception.Message)" }
}

function Read-GameLog {
  param([string]$Path)
  if (-not (Test-Path -LiteralPath $Path)) { return '' }
  try {
    $fs = [System.IO.File]::Open($Path, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
    try {
      $sr = New-Object System.IO.StreamReader($fs)
      try { return $sr.ReadToEnd() } finally { $sr.Dispose() }
    } finally { $fs.Dispose() }
  } catch { return '' }
}

# Returns the complete lines written to game.log since $Tail.Offset and moves the offset past
# them. A line the engine is still writing stays unread until a later call.
function Read-LogTail {
  param($Tail)
  try {
    $fs = [System.IO.File]::Open($Tail.Path, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
  } catch { return '' }
  try {
    $count = $fs.Length - $Tail.Offset
    if ($count -le 0) { return '' }
    $buf = New-Object byte[] $count
    $fs.Position = $Tail.Offset
    $read = 0
    while ($read -lt $count) {
      $n = $fs.Read($buf, $read, $count - $read)
      if ($n -le 0) { break }
      $read += $n
    }
  } finally { $fs.Dispose() }
  if ($read -le 0) { return '' }
  $lastNewline = [Array]::LastIndexOf($buf, [byte]10, $read - 1)
  if ($lastNewline -lt 0) { return '' }
  $Tail.Offset += $lastNewline + 1
  return [System.Text.Encoding]::UTF8.GetString($buf, 0, $lastNewline + 1)
}

# Runs the cases through one console effect_file command. The case files from $SourceDir are
# joined in order into $BatchName in the user folder. Waits up to $TimeoutSeconds for the last
# case's LAB_CASE_END and records when each marker line was read and its engine clock.
function Invoke-CaseBatch {
  param([string[]]$Ids, [string]$SourceDir, [string]$BatchName, [int]$TimeoutSeconds, $Tail, [scriptblock]$OnPoll)
  $text = New-Object System.Text.StringBuilder
  foreach ($id in $Ids) {
    [void]$text.Append([System.IO.File]::ReadAllText((Join-Path $SourceDir "lab_case_$id.txt")))
    [void]$text.Append("`n")
  }
  $batchPath = Join-Path $udd $BatchName
  [System.IO.File]::WriteAllText($batchPath, $text.ToString(), (New-Object System.Text.UTF8Encoding($false)))
  $cases = [ordered]@{}
  foreach ($id in $Ids) {
    $cases[$id] = [ordered]@{
      id = $id
      status = 'pending'
      begin_at_after_game_start_seconds = $null
      end_at_after_game_start_seconds = $null
      duration_seconds = $null
      engine_begin_clock = $null
      engine_end_clock = $null
    }
  }
  [void](Read-LogTail $Tail)
  $command = "effect_file $BatchName"
  $batch = [ordered]@{
    command = $command
    file_bytes = (Get-Item -LiteralPath $batchPath).Length
    case_count = $Ids.Count
    timeout_seconds = $TimeoutSeconds
    status = 'sent'
    sent_at_after_game_start_seconds = [math]::Round($gameSw.Elapsed.TotalSeconds, 2)
    enter_at_after_game_start_seconds = $null
    enter_clock = $null
    first_begin_at_after_game_start_seconds = $null
    last_end_at_after_game_start_seconds = $null
    log_start_offset = $Tail.Offset
    log_end_offset = $null
  }
  try {
    $hwnd = [SandboxUi]::FindGameWindow($p.Id)
    if ($hwnd -eq [IntPtr]::Zero) { throw 'game window not found' }
    $batch.typed = [SandboxUi]::TypeText($hwnd, $command)
    Start-Sleep -Milliseconds 150
    if ($Shots) { Shot 'session_batch_typed' }
    $batch.enter = [SandboxUi]::PressEnterKey($hwnd)
    $batch.enter_at_after_game_start_seconds = [math]::Round($gameSw.Elapsed.TotalSeconds, 2)
    $batch.enter_clock = (Get-Date).ToString('HH:mm:ss.fff')
  } catch {
    $batch.status = 'send_error'
    $batch.error = $_.Exception.Message
  }
  if ($batch.status -eq 'sent') {
    $lastId = $Ids[$Ids.Count - 1]
    $waitSw = [System.Diagnostics.Stopwatch]::StartNew()
    while ($true) {
      Start-Sleep -Milliseconds 100
      $chunk = Read-LogTail $Tail
      if ($chunk) {
        $now = [math]::Round($gameSw.Elapsed.TotalSeconds, 2)
        foreach ($line in $chunk.Split("`n")) {
          $at = $line.IndexOf('LAB_CASE_')
          if ($at -lt 0) { continue }
          $parts = $line.Substring($at).Trim().Split('|')
          if ($parts.Count -lt 2) { continue }
          $record = $cases[$parts[1].Trim()]
          if ($null -eq $record) { continue }
          $clock = $null
          if ($line.StartsWith('[') -and $line.Length -ge 10) { $clock = $line.Substring(1, 8) }
          if ($parts[0] -eq 'LAB_CASE_BEGIN' -and $null -eq $record.begin_at_after_game_start_seconds) {
            $record.begin_at_after_game_start_seconds = $now
            $record.engine_begin_clock = $clock
            if ($null -eq $batch.first_begin_at_after_game_start_seconds) { $batch.first_begin_at_after_game_start_seconds = $now }
          } elseif ($parts[0] -eq 'LAB_CASE_END' -and $record.status -ne 'done') {
            $record.status = 'done'
            $record.end_at_after_game_start_seconds = $now
            $record.engine_end_clock = $clock
            if ($null -ne $record.begin_at_after_game_start_seconds) {
              $record.duration_seconds = [math]::Round($now - $record.begin_at_after_game_start_seconds, 2)
            }
            $batch.last_end_at_after_game_start_seconds = $now
          }
        }
      }
      if ($cases[$lastId].status -eq 'done') { $batch.status = 'done'; break }
      if ($p.HasExited) { $batch.status = 'game_exited'; break }
      if ($waitSw.Elapsed.TotalSeconds -ge $TimeoutSeconds) { $batch.status = 'timeout'; break }
      if ($OnPoll) { & $OnPoll }
    }
    $batch.log_end_offset = $Tail.Offset
    if ($Shots) { Shot 'session_batch_done' }
  }
  $rows = @()
  foreach ($record in $cases.Values) {
    if ($record.status -eq 'pending') { $record.status = if ($batch.status -eq 'done') { 'missing' } else { $batch.status } }
    $rows += [pscustomobject]$record
  }
  $batch.cases = $rows
  return $batch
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
function Save-ScreenRect {
  param([string]$Path, [int]$X, [int]$Y, [int]$W, [int]$H)
  $bmp = New-Object System.Drawing.Bitmap $W, $H
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  try {
    $g.CopyFromScreen($X, $Y, 0, 0, (New-Object System.Drawing.Size $W, $H))
    $bmp.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
  } finally { $g.Dispose(); $bmp.Dispose() }
  return "shot $([System.IO.Path]::GetFileName($Path)) ${W}x${H}"
}
# One line of the capture command loop. Coordinates are client pixels of the game window.
function Invoke-CaptureCommand {
  param([IntPtr]$Hwnd, [string]$Line, [string]$ShotDir)
  $a = @($Line -split '\s+')
  switch ($a[0]) {
    'move' { return [SandboxUi]::MoveTo($Hwnd, [int]$a[1], [int]$a[2]) }
    'click' { return [SandboxUi]::Button($Hwnd, [int]$a[1], [int]$a[2], 0, $true, $true) }
    'rclick' { return [SandboxUi]::Button($Hwnd, [int]$a[1], [int]$a[2], 1, $true, $true) }
    'mclick' { return [SandboxUi]::Button($Hwnd, [int]$a[1], [int]$a[2], 2, $true, $true) }
    'down' { return [SandboxUi]::Button($Hwnd, [int]$a[1], [int]$a[2], 0, $true, $false) }
    'up' { return [SandboxUi]::Button($Hwnd, [int]$a[1], [int]$a[2], 0, $false, $true) }
    'wheel' { return [SandboxUi]::Wheel($Hwnd, [int]$a[1], [int]$a[2], [int]$a[3]) }
    'key' { return [SandboxUi]::Key([Convert]::ToInt32($a[1], 16)) }
    'type' { return [SandboxUi]::TypeText($Hwnd, $Line.Substring(5)) }
    'sleep' { Start-Sleep -Milliseconds ([int]$a[1]); return "slept $($a[1])" }
    'shot' {
      $origin = [SandboxUi]::ClientOrigin($Hwnd)
      $rect = [SandboxUi]::ClientRect($Hwnd)
      $x = 0; $y = 0; $w = $rect.Right; $h = $rect.Bottom
      if ($a.Count -ge 6) { $x = [int]$a[2]; $y = [int]$a[3]; $w = [int]$a[4]; $h = [int]$a[5] }
      return Save-ScreenRect -Path (Join-Path $ShotDir "$($a[1]).png") -X ($origin.X + $x) -Y ($origin.Y + $y) -W $w -H $h
    }
    'screen' {
      $size = [SandboxUi]::ScreenSize() -split 'x'
      return Save-ScreenRect -Path (Join-Path $ShotDir "$($a[1]).png") -X 0 -Y 0 -W ([int]$size[0]) -H ([int]$size[1])
    }
    'focus' { [SandboxUi]::Focus($Hwnd); return "focused fg=[$([SandboxUi]::Title([SandboxUi]::GetForegroundWindow()))]" }
    'cursor' { return [SandboxUi]::CursorClient($Hwnd) }
    'windows' { return [SandboxUi]::WindowList() }
    'logs' {
      Copy-TreeFast (Join-Path $udd 'logs') 'C:\lab\ctl\logs' -Clean
      return 'copied logs to C:\lab\ctl\logs'
    }
    'mem' {
      $free = [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1KB)
      $game = Get-Process -Id $p.Id -ErrorAction SilentlyContinue
      return "free_mb=$free game_ws_mb=$(if ($game) { [math]::Round($game.WorkingSet64 / 1MB) })"
    }
    'quit' { return 'quit' }
    default { throw "unknown command [$($a[0])]" }
  }
}
function Get-ScreenCenterStats {
  try {
    $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
    $w = [int]($b.Width * 0.3)
    $h = [int]($b.Height * 0.3)
    $x = [int](($b.Width - $w) / 2)
    $y = [int](($b.Height - $h) / 2)
    $bmp = New-Object System.Drawing.Bitmap $w, $h
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    try {
      $g.CopyFromScreen($x, $y, 0, 0, (New-Object System.Drawing.Size $w, $h))
      $sum = 0.0
      $sumsq = 0.0
      $count = 0
      for ($py = 0; $py -lt $h; $py += 12) {
        for ($px = 0; $px -lt $w; $px += 12) {
          $c = $bmp.GetPixel($px, $py)
          $v = ($c.R + $c.G + $c.B) / 3.0
          $sum += $v
          $sumsq += $v * $v
          $count += 1
        }
      }
      $n = [math]::Max(1, $count)
      $avg = $sum / $n
      $variance = [math]::Max(0.0, ($sumsq / $n) - ($avg * $avg))
      return [pscustomobject]@{ Avg = [math]::Round($avg, 1); Std = [math]::Round([math]::Sqrt($variance), 1) }
    } finally { $g.Dispose(); $bmp.Dispose() }
  } catch { return $null }
}
function Copy-TreeFast {
  param([string]$Source, [string]$Dest, [switch]$Clean)
  $robocopy = Get-Command robocopy.exe -ErrorAction SilentlyContinue
  if ($Clean -and (Test-Path -LiteralPath $Dest)) {
    Remove-Item -LiteralPath $Dest -Recurse -Force -ErrorAction SilentlyContinue
  }
  if ($robocopy) {
    $roboExe = $robocopy.Source
    $null = & $roboExe $Source $Dest /E /NFL /NDL /NJH /NJS /NP /R:1 /W:1 /MT:8 2>&1
    if ($LASTEXITCODE -ge 8) { throw "robocopy failed with exit $LASTEXITCODE copying $Source to $Dest" }
  } else {
    if (Test-Path -LiteralPath $Dest) { Remove-Item -LiteralPath $Dest -Recurse -Force -ErrorAction SilentlyContinue }
    Copy-Item -LiteralPath $Source -Destination $Dest -Recurse -Force -ErrorAction Stop
  }
}
function Send-ConsoleLine {
  param([IntPtr]$Hwnd, [string]$Line)
  $typed = [SandboxUi]::TypeText($Hwnd, $Line)
  Start-Sleep -Milliseconds 150
  $enter = [SandboxUi]::PressEnterKey($Hwnd)
  return "$typed; $enter"
}
function Get-ScenarioDate {
  param([string]$Text)
  $matches = [regex]::Matches($Text, 'LAB_SCENARIO_DATE\|\\?(\d+)')
  if ($matches.Count -eq 0) { return $null }
  return [int]$matches[$matches.Count - 1].Groups[1].Value
}

try {
  "boot started: $(Get-Date -Format o); game timeout: ${GameTimeout}s"
  $gpu = (Get-CimInstance Win32_VideoController -ErrorAction SilentlyContinue | ForEach-Object Name) -join '; '
  "gpu: $gpu"

  # Keep Game Bar from spawning the "We can't open this 'ms-gamingoverlay' link" dialog.
  try {
    foreach ($reg in @(
      @{ Path = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\GameDVR'; Name = 'AppCaptureEnabled' },
      @{ Path = 'HKCU:\System\GameConfigStore'; Name = 'GameDVR_Enabled' },
      @{ Path = 'HKCU:\Software\Microsoft\GameBar'; Name = 'ShowStartupPanel' }
    )) {
      if (-not (Test-Path $reg.Path)) { New-Item -Path $reg.Path -Force | Out-Null }
      New-ItemProperty -Path $reg.Path -Name $reg.Name -Value 0 -PropertyType DWord -Force | Out-Null
    }
    "disabled Game Bar / GameDVR overlay"
  } catch { "gamebar disable failed: $($_.Exception.Message)" }

  # Smart App Control in the guest blocks the game's unsigned DLLs (PDXSDK.dll, nakama-sdk.dll,
  # steam_api64.dll) with "Bad Image" 0xc0e90002 (guest image of 2026-12-20, state 1). Switch it
  # off in this disposable guest.
  try {
    $ciKey = 'HKLM:\SYSTEM\CurrentControlSet\Control\CI\Policy'
    $sacBefore = (Get-ItemProperty -Path $ciKey -Name VerifiedAndReputablePolicyState -ErrorAction SilentlyContinue).VerifiedAndReputablePolicyState
    $sacRefresh = ''
    if ($sacBefore -ne 0) {
      Set-ItemProperty -Path $ciKey -Name VerifiedAndReputablePolicyState -Value 0 -Type DWord
      $sacRefresh = (& CiTool.exe --refresh 2>&1 | Out-String).Trim() -replace '\s+', ' '
    }
    $guestInfo.smart_app_control_before = $sacBefore
    "smart app control: state before=$sacBefore; CiTool refresh: $sacRefresh"
  } catch { "smart app control off failed: $($_.Exception.Message)" }

  # The guest's sound reaches the host speakers; capture mode mutes the default render endpoint
  # so a system sound in the guest cannot play on the host.
  if ($Capture) {
    try {
      Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
[Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioEndpointVolume {
    int RegisterControlChangeNotify(IntPtr pNotify);
    int UnregisterControlChangeNotify(IntPtr pNotify);
    int GetChannelCount(out int pnChannelCount);
    int SetMasterVolumeLevel(float fLevelDB, ref Guid pguidEventContext);
    int SetMasterVolumeLevelScalar(float fLevel, ref Guid pguidEventContext);
    int GetMasterVolumeLevel(out float pfLevelDB);
    int GetMasterVolumeLevelScalar(out float pfLevel);
    int SetChannelVolumeLevel(uint nChannel, float fLevelDB, ref Guid pguidEventContext);
    int SetChannelVolumeLevelScalar(uint nChannel, float fLevel, ref Guid pguidEventContext);
    int GetChannelVolumeLevel(uint nChannel, out float pfLevelDB);
    int GetChannelVolumeLevelScalar(uint nChannel, out float pfLevel);
    int SetMute([MarshalAs(UnmanagedType.Bool)] bool bMute, ref Guid pguidEventContext);
    int GetMute([MarshalAs(UnmanagedType.Bool)] out bool pbMute);
}
[Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDevice {
    int Activate(ref Guid iid, int dwClsCtx, IntPtr pActivationParams, [MarshalAs(UnmanagedType.IUnknown)] out object ppInterface);
}
[Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDeviceEnumerator {
    int EnumAudioEndpoints(int dataFlow, int dwStateMask, out IntPtr ppDevices);
    int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice ppEndpoint);
}
[ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]
class MMDeviceEnumeratorComObject { }
public static class GuestAudio {
    public static string Mute() {
        var enumerator = (IMMDeviceEnumerator)(new MMDeviceEnumeratorComObject());
        IMMDevice device;
        int hr = enumerator.GetDefaultAudioEndpoint(0, 1, out device);
        if (hr != 0) return "no default render endpoint (hr=0x" + hr.ToString("X8") + ")";
        Guid iid = typeof(IAudioEndpointVolume).GUID;
        object obj;
        Marshal.ThrowExceptionForHR(device.Activate(ref iid, 23, IntPtr.Zero, out obj));
        var volume = (IAudioEndpointVolume)obj;
        Guid context = Guid.Empty;
        Marshal.ThrowExceptionForHR(volume.SetMasterVolumeLevelScalar(0f, ref context));
        Marshal.ThrowExceptionForHR(volume.SetMute(true, ref context));
        bool muted;
        volume.GetMute(out muted);
        return "muted=" + muted;
    }
}
"@
      "guest audio: $([GuestAudio]::Mute())"
    } catch { "guest audio mute failed: $($_.Exception.Message)" }
  }

  Add-Type -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
public static class SandboxUi {
    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
    [DllImport("user32.dll")] public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassName(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);
    [DllImport("user32.dll")] public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);
    [DllImport("user32.dll")] public static extern uint MapVirtualKey(uint uCode, uint uMapType);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern short VkKeyScanW(char ch);
    [DllImport("user32.dll")] public static extern bool SetCursorPos(int X, int Y);
    [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr hWnd, ref POINT lpPoint);
    [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr hWnd, out RECT lpRect);
    [DllImport("user32.dll")] public static extern void mouse_event(uint dwFlags, uint dx, uint dy, uint dwData, UIntPtr dwExtraInfo);
    public struct POINT { public int X; public int Y; }
    public struct RECT { public int Left; public int Top; public int Right; public int Bottom; }
    [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
    [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);
    [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool GetCursorPos(out POINT lpPoint);
    [DllImport("user32.dll")] public static extern bool ScreenToClient(IntPtr hWnd, ref POINT lpPoint);
    [DllImport("user32.dll")] public static extern int GetSystemMetrics(int nIndex);
    public static string ScreenSize() { return GetSystemMetrics(0) + "x" + GetSystemMetrics(1); }
    public static string Title(IntPtr hWnd) {
        var sb = new StringBuilder(512);
        GetWindowText(hWnd, sb, sb.Capacity);
        return sb.ToString();
    }
    public static string ClassName(IntPtr hWnd) {
        var sb = new StringBuilder(256);
        GetClassName(hWnd, sb, sb.Capacity);
        return sb.ToString();
    }
    public static List<IntPtr> Windows() {
        var list = new List<IntPtr>();
        EnumWindows((h, l) => { if (IsWindowVisible(h)) list.Add(h); return true; }, IntPtr.Zero);
        return list;
    }
    public static IntPtr FindTitleContains(string needle) {
        foreach (var h in Windows()) {
            string t = Title(h);
            if (t.IndexOf(needle, StringComparison.OrdinalIgnoreCase) >= 0) return h;
        }
        return IntPtr.Zero;
    }
    public static IntPtr FindGameWindow(int pid) {
        IntPtr best = IntPtr.Zero;
        foreach (var h in Windows()) {
            uint wp;
            GetWindowThreadProcessId(h, out wp);
            if ((int)wp == pid) {
                string t = Title(h);
                if (t.Length > 0) { best = h; if (t == "Stellaris") return h; }
            }
        }
        return best;
    }
    public static string WindowList() {
        var sb = new StringBuilder();
        foreach (var h in Windows()) {
            uint wp;
            GetWindowThreadProcessId(h, out wp);
            string t = Title(h);
            if (t.Length > 0) sb.AppendFormat("[pid={0} class={1} title={2}] ", wp, ClassName(h), t);
        }
        return sb.ToString();
    }
    public static string WindowsForPid(int pid) {
        var sb = new StringBuilder();
        EnumWindows((h, l) => {
            uint wp;
            GetWindowThreadProcessId(h, out wp);
            if ((int)wp == pid && IsWindowVisible(h)) {
                sb.AppendFormat("[class={0} title={1}] ", ClassName(h), Title(h));
            }
            return true;
        }, IntPtr.Zero);
        return sb.ToString().Trim();
    }
    public static void Focus(IntPtr hWnd) {
        uint fgPid;
        IntPtr fg = GetForegroundWindow();
        uint fgThread = fg != IntPtr.Zero ? GetWindowThreadProcessId(fg, out fgPid) : 0;
        uint cur = GetCurrentThreadId();
        if (fgThread != 0) AttachThreadInput(cur, fgThread, true);
        ShowWindow(hWnd, 9);
        BringWindowToTop(hWnd);
        SetForegroundWindow(hWnd);
        Thread.Sleep(150);
        if (fgThread != 0) AttachThreadInput(cur, fgThread, false);
    }
    public static string SendEscape(IntPtr hWnd) {
        IntPtr fgBefore = GetForegroundWindow();
        Focus(hWnd);
        IntPtr fgAfter = GetForegroundWindow();
        uint scan = MapVirtualKey(0x1B, 0) & 0xFF;
        string result = "fg before=[" + Title(fgBefore) + "] after=[" + Title(fgAfter) + "] target=[" + Title(hWnd) + "] scan=" + scan;
        if (fgAfter != hWnd) {
            PostMessage(hWnd, 0x0100, (IntPtr)0x1B, (IntPtr)(1 | ((int)scan << 16)));
            Thread.Sleep(40);
            PostMessage(hWnd, 0x0101, (IntPtr)0x1B, (IntPtr)(unchecked((int)0xC0000001) | ((int)scan << 16)));
            result += " (direct WM_KEYDOWN fallback)";
        } else {
            keybd_event(0x1B, (byte)scan, 0, UIntPtr.Zero);
            Thread.Sleep(60);
            keybd_event(0x1B, (byte)scan, 2, UIntPtr.Zero);
        }
        return result;
    }
    public static string PostEscape(IntPtr hWnd) {
        uint scan = MapVirtualKey(0x1B, 0) & 0xFF;
        PostMessage(hWnd, 0x0100, (IntPtr)0x1B, (IntPtr)(1 | ((int)scan << 16)));
        Thread.Sleep(40);
        PostMessage(hWnd, 0x0101, (IntPtr)0x1B, (IntPtr)(unchecked((int)0xC0000001) | ((int)scan << 16)));
        return "post WM_KEYDOWN/WM_KEYUP Escape scan=" + scan;
    }
    public static void SendEnter(IntPtr hWnd) {
        Focus(hWnd);
        uint scan = MapVirtualKey(0x0D, 0) & 0xFF;
        keybd_event(0x0D, (byte)scan, 0, UIntPtr.Zero);
        Thread.Sleep(60);
        keybd_event(0x0D, (byte)scan, 2, UIntPtr.Zero);
    }
    public static string SendSpace(IntPtr hWnd) {
        Focus(hWnd);
        uint scan = MapVirtualKey(0x20, 0) & 0xFF;
        keybd_event(0x20, (byte)scan, 0, UIntPtr.Zero);
        Thread.Sleep(60);
        keybd_event(0x20, (byte)scan, 2, UIntPtr.Zero);
        return "sent Space scan=" + scan + " fg=[" + Title(GetForegroundWindow()) + "]";
    }
    public static string PressConsoleKey(IntPtr hWnd) {
        Focus(hWnd);
        uint vk = 0xC0;
        uint scan = MapVirtualKey(vk, 0) & 0xFF;
        keybd_event((byte)vk, (byte)scan, 0, UIntPtr.Zero);
        Thread.Sleep(60);
        keybd_event((byte)vk, (byte)scan, 2, UIntPtr.Zero);
        Thread.Sleep(80);
        return "pressed VK_OEM_3 scan=" + scan + " fg=[" + Title(GetForegroundWindow()) + "]";
    }
    public static string TypeText(IntPtr hWnd, string text) {
        Focus(hWnd);
        int typed = 0;
        foreach (char ch in text) {
            short vkScan = VkKeyScanW(ch);
            if (vkScan == -1) return "cannot map char [" + ch + "] after " + typed;
            byte vk = (byte)(vkScan & 0xFF);
            bool shift = ((vkScan >> 8) & 1) != 0;
            byte scan = (byte)(MapVirtualKey(vk, 0) & 0xFF);
            if (vk == 0 || scan == 0) return "bad key for char [" + ch + "]";
            byte shiftScan = (byte)(MapVirtualKey(0x10, 0) & 0xFF);
            if (shift) keybd_event(0x10, shiftScan, 0, UIntPtr.Zero);
            keybd_event(vk, scan, 0, UIntPtr.Zero);
            Thread.Sleep(12);
            keybd_event(vk, scan, 2, UIntPtr.Zero);
            if (shift) keybd_event(0x10, shiftScan, 2, UIntPtr.Zero);
            Thread.Sleep(12);
            typed++;
        }
        return "typed " + typed + " chars fg=[" + Title(GetForegroundWindow()) + "]";
    }
    public static string ReplaceText(IntPtr hWnd, string text) {
        Focus(hWnd);
        byte ctrlScan = (byte)(MapVirtualKey(0x11, 0) & 0xFF);
        byte aScan = (byte)(MapVirtualKey(0x41, 0) & 0xFF);
        byte bsScan = (byte)(MapVirtualKey(0x08, 0) & 0xFF);
        keybd_event(0x11, ctrlScan, 0, UIntPtr.Zero);
        keybd_event(0x41, aScan, 0, UIntPtr.Zero);
        Thread.Sleep(40);
        keybd_event(0x41, aScan, 2, UIntPtr.Zero);
        keybd_event(0x11, ctrlScan, 2, UIntPtr.Zero);
        Thread.Sleep(60);
        keybd_event(0x08, bsScan, 0, UIntPtr.Zero);
        Thread.Sleep(40);
        keybd_event(0x08, bsScan, 2, UIntPtr.Zero);
        Thread.Sleep(60);
        return TypeText(hWnd, text);
    }
    public static string PressEnterKey(IntPtr hWnd) {
        Focus(hWnd);
        uint vk = 0x0D;
        uint scan = MapVirtualKey(vk, 0) & 0xFF;
        keybd_event((byte)vk, (byte)scan, 0, UIntPtr.Zero);
        Thread.Sleep(50);
        keybd_event((byte)vk, (byte)scan, 2, UIntPtr.Zero);
        Thread.Sleep(80);
        return "pressed Enter scan=" + scan + " fg=[" + Title(GetForegroundWindow()) + "]";
    }
    public static string ClickClient(IntPtr hWnd, int x, int y) {
        Focus(hWnd);
        POINT p = new POINT();
        p.X = x; p.Y = y;
        if (!ClientToScreen(hWnd, ref p)) return "ClientToScreen failed";
        SetCursorPos(p.X, p.Y);
        Thread.Sleep(100);
        mouse_event(0x0002, 0, 0, 0, UIntPtr.Zero);
        Thread.Sleep(70);
        mouse_event(0x0004, 0, 0, 0, UIntPtr.Zero);
        Thread.Sleep(100);
        return "clicked client (" + x + "," + y + ") at screen (" + p.X + "," + p.Y + ") fg=[" + Title(GetForegroundWindow()) + "]";
    }
    // Capture-mode input: no Focus call, so a batch of hovers does not pay its 150 ms each time.
    public static POINT ClientOrigin(IntPtr hWnd) { POINT p = new POINT(); ClientToScreen(hWnd, ref p); return p; }
    public static RECT ClientRect(IntPtr hWnd) { RECT r; GetClientRect(hWnd, out r); return r; }
    public static string MoveTo(IntPtr hWnd, int x, int y) {
        POINT p = new POINT();
        p.X = x; p.Y = y;
        if (!ClientToScreen(hWnd, ref p)) return "ClientToScreen failed";
        SetCursorPos(p.X, p.Y);
        mouse_event(0x0001, 0, 0, 0, UIntPtr.Zero);
        return "moved (" + x + "," + y + ")";
    }
    public static string Button(IntPtr hWnd, int x, int y, int button, bool down, bool up) {
        MoveTo(hWnd, x, y);
        Thread.Sleep(60);
        uint downFlag = button == 1 ? 0x0008u : (button == 2 ? 0x0020u : 0x0002u);
        uint upFlag = button == 1 ? 0x0010u : (button == 2 ? 0x0040u : 0x0004u);
        if (down) mouse_event(downFlag, 0, 0, 0, UIntPtr.Zero);
        if (down && up) Thread.Sleep(70);
        if (up) mouse_event(upFlag, 0, 0, 0, UIntPtr.Zero);
        return "button " + button + (down ? " down" : "") + (up ? " up" : "") + " (" + x + "," + y + ")";
    }
    public static string Wheel(IntPtr hWnd, int x, int y, int delta) {
        MoveTo(hWnd, x, y);
        Thread.Sleep(40);
        mouse_event(0x0800, 0, 0, unchecked((uint)delta), UIntPtr.Zero);
        return "wheel " + delta + " (" + x + "," + y + ")";
    }
    public static string Key(int vk) {
        uint scan = MapVirtualKey((uint)vk, 0) & 0xFF;
        keybd_event((byte)vk, (byte)scan, 0, UIntPtr.Zero);
        Thread.Sleep(50);
        keybd_event((byte)vk, (byte)scan, 2, UIntPtr.Zero);
        return "key 0x" + vk.ToString("X2");
    }
    public static string CursorClient(IntPtr hWnd) {
        POINT p;
        GetCursorPos(out p);
        ScreenToClient(hWnd, ref p);
        return p.X + "," + p.Y;
    }
    public static void CloseWindow(IntPtr hWnd) { PostMessage(hWnd, 0x0010, IntPtr.Zero, IntPtr.Zero); }
}
"@

  # Guest resources and Defender state.
  function Get-DefenderState {
    try {
      $mp = Get-MpComputerStatus -ErrorAction Stop
      return [ordered]@{
        realtime_protection = [bool]$mp.RealTimeProtectionEnabled
        on_access_protection = [bool]$mp.OnAccessProtectionEnabled
        antivirus = [bool]$mp.AntivirusEnabled
        tamper_protected = [bool]$mp.IsTamperProtected
        running_mode = [string]$mp.AMRunningMode
      }
    } catch { return [ordered]@{ error = $_.Exception.Message } }
  }
  try {
    $cs = Get-CimInstance Win32_ComputerSystem -ErrorAction Stop
    $guestInfo.memory_mb = [math]::Round($cs.TotalPhysicalMemory / 1MB)
    $guestInfo.logical_processors = [int]$cs.NumberOfLogicalProcessors
  } catch { "guest resource query failed: $($_.Exception.Message)" }
  $guestInfo.defender = Get-DefenderState
  "guest: memory=$($guestInfo.memory_mb)MB logical_processors=$($guestInfo.logical_processors) defender: $(($guestInfo.defender.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" }) -join ' ')"

  # Writes one row per stellaris.exe every 5 s until out\DONE: CPU, working set and I/O counters,
  # with Defender CPU, idle CPU (all processors) and free guest memory. Seconds count from boot start.
  $sampler = [powershell]::Create()
  [void]$sampler.AddScript({
    param([string]$Path, [string]$DonePath, [double]$Offset)
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    [System.IO.File]::WriteAllText($Path, "seconds,pid,cpu_s,ws_mb,read_ops,read_mb,other_ops,defender_cpu_s,idle_cpu_s,free_mb`r`n")
    while (-not [System.IO.File]::Exists($DonePath)) {
      $t = [math]::Round($Offset + $sw.Elapsed.TotalSeconds, 1)
      try {
        $procs = @(Get-CimInstance Win32_Process -Property Name, ProcessId, KernelModeTime, UserModeTime, WorkingSetSize, ReadOperationCount, ReadTransferCount, OtherOperationCount)
        $freeMb = [math]::Round((Get-CimInstance Win32_OperatingSystem -Property FreePhysicalMemory).FreePhysicalMemory / 1KB)
        $idle = @($procs | Where-Object { $_.ProcessId -eq 0 })
        $defender = @($procs | Where-Object { $_.Name -eq 'MsMpEng.exe' })
        $idleCpu = if ($idle.Count) { [math]::Round(($idle[0].KernelModeTime + $idle[0].UserModeTime) / 1e7, 1) } else { '' }
        $defenderCpu = if ($defender.Count) { [math]::Round(($defender[0].KernelModeTime + $defender[0].UserModeTime) / 1e7, 1) } else { '' }
        $rows = @($procs | Where-Object { $_.Name -eq 'stellaris.exe' } | ForEach-Object {
          "$t,$($_.ProcessId),$([math]::Round(($_.KernelModeTime + $_.UserModeTime) / 1e7, 1)),$([math]::Round($_.WorkingSetSize / 1MB)),$($_.ReadOperationCount),$([math]::Round($_.ReadTransferCount / 1MB, 1)),$($_.OtherOperationCount),$defenderCpu,$idleCpu,$freeMb"
        })
        if ($rows.Count -eq 0) { $rows = @("$t,,,,,,,$defenderCpu,$idleCpu,$freeMb") }
        [System.IO.File]::AppendAllText($Path, ($rows -join "`r`n") + "`r`n")
      } catch { }
      Start-Sleep -Seconds 5
    }
  }).AddArgument("$out\guest_samples.csv").AddArgument("$out\DONE").AddArgument($totalSw.Elapsed.TotalSeconds)
  [void]$sampler.BeginInvoke()

  # Copy runtime DLLs before starting the game.
  $runtimeSw = [System.Diagnostics.Stopwatch]::StartNew()
  $copied = 0
  $failed = 0
  if (Test-Path 'C:\lab\runtime') {
    Get-ChildItem 'C:\lab\runtime' -Filter '*.dll' | ForEach-Object {
      try {
        Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $env:SystemRoot 'System32') -Force -ErrorAction Stop
        $copied++
      } catch {
        $failed++
        "runtime copy failed: $($_.Name): $($_.Exception.Message)"
      }
    }
  }
  $runtimeSw.Stop()
  $timings.runtime_copy_seconds = [math]::Round($runtimeSw.Elapsed.TotalSeconds, 2)
  "runtime copied: $copied files, $failed failed, in $($timings.runtime_copy_seconds)s; msvcp140 present: $(Test-Path "$env:SystemRoot\System32\msvcp140.dll"); d3dx9_43 present: $(Test-Path "$env:SystemRoot\System32\d3dx9_43.dll"); d3dcompiler_43 present: $(Test-Path "$env:SystemRoot\System32\d3dcompiler_43.dll")"

  # Populate the sandbox's default Stellaris user folder. No --userdir is passed.
  $prepareSw = [System.Diagnostics.Stopwatch]::StartNew()
  $udd = Join-Path $env:USERPROFILE 'Documents\Paradox Interactive\Stellaris'
  New-Item -ItemType Directory -Force -Path $udd | Out-Null
  New-Item -ItemType Directory -Force -Path (Join-Path $udd 'mod') | Out-Null
  New-Item -ItemType Directory -Force -Path (Join-Path $udd 'save games') | Out-Null
  Copy-Item 'C:\lab\settings.txt' (Join-Path $udd 'settings.txt') -Force
  Copy-Item 'C:\lab\dlc_load.json' (Join-Path $udd 'dlc_load.json') -Force
  if (Test-Path 'C:\lab\continue_game.json') { Copy-Item 'C:\lab\continue_game.json' (Join-Path $udd 'continue_game.json') -Force }
  if (Test-Path 'C:\lab\user_empire_designs_v3.4.txt') { Copy-Item 'C:\lab\user_empire_designs_v3.4.txt' (Join-Path $udd 'user_empire_designs_v3.4.txt') -Force }
  if (Test-Path 'C:\lab\mod') {
    # Copies the descriptors and the mod folders they place in this user folder (the lab mod).
    # Local and user mods have C:/lab/mod paths and are copied to C:\mods below.
    $uddMod = Join-Path $udd 'mod'
    $uddModPattern = '(?i)path\s*=\s*"' + [regex]::Escape($uddMod.Replace('\', '/')) + '/([^"/]+)"'
    foreach ($descriptor in @(Get-ChildItem -LiteralPath 'C:\lab\mod' -Filter '*.mod' -File)) {
      Copy-Item -LiteralPath $descriptor.FullName -Destination $uddMod -Force
      $m = [regex]::Match([System.IO.File]::ReadAllText($descriptor.FullName), $uddModPattern)
      if ($m.Success) { Copy-Item -LiteralPath (Join-Path 'C:\lab\mod' $m.Groups[1].Value) -Destination $uddMod -Recurse -Force }
    }
  }
  if (Test-Path 'C:\lab\save games') {
    Copy-Item 'C:\lab\save games\*' (Join-Path $udd 'save games') -Recurse -Force
  }
  $caseFileCount = 0
  if (Test-Path 'C:\lab\cases') {
    Get-ChildItem 'C:\lab\cases' -Filter 'lab_case_*.txt' | ForEach-Object {
      Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $udd $_.Name) -Force
      $caseFileCount++
    }
    Get-ChildItem 'C:\lab\cases' -Filter 'lab_scenario_*.txt' | ForEach-Object {
      Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $udd $_.Name) -Force
      $caseFileCount++
    }
  }
  $cacheSw = [System.Diagnostics.Stopwatch]::StartNew()
  if (Test-Path 'C:\lab\cache\shadercache') {
    $cacheTarget = Join-Path $udd 'shadercache'
    Copy-TreeFast 'C:\lab\cache\shadercache' $cacheTarget -Clean
  }
  $cacheSw.Stop()
  $timings.cache_copy_seconds = [math]::Round($cacheSw.Elapsed.TotalSeconds, 2)
  $prepareSw.Stop()
  $timings.prepare_userdir_seconds = [math]::Round($prepareSw.Elapsed.TotalSeconds, 2)
  $modCount = @(Get-ChildItem (Join-Path $udd 'mod') -ErrorAction SilentlyContinue).Count
  $saveCount = @(Get-ChildItem (Join-Path $udd 'save games') -Recurse -Filter '*.sav' -ErrorAction SilentlyContinue).Count
  "prepared userdir $udd in $($timings.prepare_userdir_seconds)s (cache copy $($timings.cache_copy_seconds)s); mods=$modCount saves=$saveCount case_files=$caseFileCount"

  # Copies each mod on a mapped folder (C:\workshop or C:\lab\mod) to the guest disk and points its
  # guest descriptor there. Engine startup is bound by per-file latency on mapped folders; gfx,
  # sound and music stay on the mapping through junctions.
  $modCopySw = [System.Diagnostics.Stopwatch]::StartNew()
  $modCopy = [ordered]@{ mods = 0; files = 0; mb = 0.0; junctions = 0 }
  foreach ($descriptor in @(Get-ChildItem -LiteralPath (Join-Path $udd 'mod') -Filter '*.mod' -File)) {
    $text = [System.IO.File]::ReadAllText($descriptor.FullName)
    $m = [regex]::Match($text, 'path\s*=\s*"(C:/workshop|C:/lab/mod)/([^"/]+)"')
    if (-not $m.Success) { continue }
    $src = "$($m.Groups[1].Value)/$($m.Groups[2].Value)".Replace('/', '\')
    $dst = "C:\mods\$($m.Groups[2].Value)"
    $assetDirs = @(@('gfx', 'sound', 'music') | Where-Object { Test-Path -LiteralPath (Join-Path $src $_) -PathType Container })
    $roboArgs = @($src, $dst, '/E', '/NFL', '/NDL', '/NJH', '/NJS', '/NP', '/R:1', '/W:1', '/MT:16')
    if ($assetDirs.Count) { $roboArgs += '/XD'; $roboArgs += @($assetDirs | ForEach-Object { Join-Path $src $_ }) }
    $null = & robocopy.exe @roboArgs 2>&1
    if ($LASTEXITCODE -ge 8) { throw "robocopy failed with exit $LASTEXITCODE copying $src to $dst" }
    $copied = [System.IO.Directory]::GetFiles($dst, '*', [System.IO.SearchOption]::AllDirectories)
    $modCopy.files += $copied.Count
    $modCopy.mb += [math]::Round((($copied | ForEach-Object { ([System.IO.FileInfo]$_).Length }) | Measure-Object -Sum).Sum / 1MB, 1)
    foreach ($assetDir in $assetDirs) {
      $link = Join-Path $dst $assetDir
      New-Item -ItemType Directory -Force -Path (Split-Path $link) | Out-Null
      New-Item -ItemType Junction -Path $link -Target (Join-Path $src $assetDir) -ErrorAction Stop | Out-Null
      $modCopy.junctions++
    }
    [System.IO.File]::WriteAllText($descriptor.FullName, $text.Replace($m.Value, "path=`"C:/mods/$($m.Groups[2].Value)`""), (New-Object System.Text.UTF8Encoding($false)))
    $modCopy.mods++
  }
  $modCopySw.Stop()
  $modCopy.seconds = [math]::Round($modCopySw.Elapsed.TotalSeconds, 2)
  $timings.mod_copy_seconds = $modCopy.seconds
  $guestInfo.mod_copy = $modCopy
  "mod copy: $($modCopy.mods) mods, $($modCopy.files) files, $($modCopy.mb) MB copied to C:\mods in $($modCopy.seconds)s; $($modCopy.junctions) asset junctions"

  if ($UseSteam) {
    # Opt-in Steam mode: start the persistent lab Steam client silently, then wait for it.
    $steamExe = 'C:\steamlab\steam.exe'
    $steamLoginPath = 'C:\steamlab\config\loginusers.vdf'
    if (-not (Test-Path -LiteralPath $steamExe)) { throw "Steam is not installed at $steamExe; run --setup-steam first" }
    $steamSw = [System.Diagnostics.Stopwatch]::StartNew()
    $timings.steam_launch_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
    $steamProc = Start-Process -FilePath $steamExe -ArgumentList '-silent' -WorkingDirectory 'C:\steamlab' -PassThru
    $steamStarted = $true
    "started Steam pid $($steamProc.Id) with -silent at $($timings.steam_launch_seconds)s"
    $steamReady = $false
    $steamSeen = 0
    $webSeen = 0
    $remembered = $false
    $offline = $false
    while ($steamSw.Elapsed.TotalSeconds -lt 90) {
      Start-Sleep -Milliseconds 500
      $steamProcs = @(Get-Process -Name steam -ErrorAction SilentlyContinue)
      $webProcs = @(Get-Process -Name steamwebhelper -ErrorAction SilentlyContinue)
      $loginText = ''
      if (Test-Path -LiteralPath $steamLoginPath) {
        try { $loginText = [System.IO.File]::ReadAllText($steamLoginPath) } catch { }
      }
      $remembered = [regex]::IsMatch($loginText, '(?m)^[ \t]*"RememberPassword"[ \t]+"1"[ \t]*\r?$')
      $offline = [regex]::IsMatch($loginText, '(?m)^[ \t]*"WantsOfflineMode"[ \t]+"1"[ \t]*\r?$') -and
        [regex]::IsMatch($loginText, '(?m)^[ \t]*"SkipOfflineModeWarning"[ \t]+"1"[ \t]*\r?$')
      $steamSeen = $steamProcs.Count
      $webSeen = $webProcs.Count
      if ($steamSeen -gt 0 -and $webSeen -gt 0 -and $remembered -and $offline) {
        $steamReady = $true
        break
      }
    }
    if (-not $steamReady) {
      throw "Steam did not become ready in 90s (steam=$steamSeen, webhelper=$webSeen, remembered=$remembered, offline=$offline)"
    }
    Start-Sleep -Seconds 8
    $timings.steam_ready_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
    $timings.steam_startup_seconds = [math]::Round($steamSw.Elapsed.TotalSeconds, 2)
    "Steam client ready at $($timings.steam_ready_seconds)s (startup $($timings.steam_startup_seconds)s; steam=$steamSeen webhelper=$webSeen remembered=$remembered offline=$offline)"
  } else {
    $timings.steam_enabled = $false
    "Steam: opt-in not enabled; using guest DLC setup"
  }

  $gameExe = 'C:\Stellaris\stellaris.exe'
  $gameDir = 'C:\Stellaris'
  if (-not $UseSteam) {
    $setupSw = [System.Diagnostics.Stopwatch]::StartNew()
    $setupScript = 'C:\lab\dlc_setup.ps1'
    if (-not (Test-Path -LiteralPath $setupScript)) { throw "DLC setup script missing: $setupScript" }
    $setupResult = & $setupScript -Source 'C:\Stellaris' -GameDir 'C:\game' -Tools 'C:\lab\tools'
    $setupResult | ForEach-Object { "DLC setup: $_" }
    if (-not (Test-Path -LiteralPath 'C:\game\stellaris.exe')) { throw 'DLC setup did not produce C:\game\stellaris.exe' }
    $gameExe = 'C:\game\stellaris.exe'
    $gameDir = 'C:\game'
    $setupSw.Stop()
    $timings.dlc_setup_seconds = [math]::Round($setupSw.Elapsed.TotalSeconds, 2)
  }

  $logPath = Join-Path $udd 'logs\game.log'

  if ($Capture -and $CaptureWidth -gt 0) {
    # The host sizes the sandbox window; the borderless game takes the screen size it sees at start.
    $screenSw = [System.Diagnostics.Stopwatch]::StartNew()
    $wanted = "${CaptureWidth}x${CaptureHeight}"
    while ([SandboxUi]::ScreenSize() -ne $wanted -and $screenSw.Elapsed.TotalSeconds -lt 60) { Start-Sleep -Milliseconds 500 }
    $captureInfo.screen = [SandboxUi]::ScreenSize()
    "capture: guest screen $($captureInfo.screen) (wanted $wanted) after $([math]::Round($screenSw.Elapsed.TotalSeconds, 1))s"
  }

  # Launch the game; the sandbox user folder is the game's default one.
  $gameSw = [System.Diagnostics.Stopwatch]::StartNew()
  $timings.boot_prepare_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
  $p = Start-Process $gameExe -ArgumentList $gameArgs -WorkingDirectory $gameDir -PassThru
  "started game pid $($p.Id) with [$($gameArgs -join ' ')] after $($timings.boot_prepare_seconds)s"
  $timings.game_start_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)

  $nextLog = 0
  $stallChecked = $false
  $shotTimes = @(15, 60, 120, 180, 240, 300, 360)
  $lastShotBucket = -1
  $escSent = $false
  $escAt = $null
  $spaceSent = $false
  $labBuiltAt = $null
  $spaceCount = 0
  $lastSpaceAt = $null
  $uiStage = 0
  $uiStageAt = 0.0
  $idleCpuBefore = $null
  $loadClickCpuBefore = $null
  $lastCpu = $null
  $cpuStableSince = $null
  $nextUiCheck = 0.0
  $menuReady = $false
  $startupRelaunches = @()
  while ($true) {
    Start-Sleep -Milliseconds 1000
    $elapsed = $gameSw.Elapsed.TotalSeconds
    $text = Read-GameLog $logPath
    if ($Session -and -not $sawLabLoaded -and $text.Contains('LAB_HOOK|on_single_player_save_game_load')) {
      $sawLabLoaded = $true
      $timings.save_load_after_game_start_seconds = [math]::Round($elapsed, 2)
      $timings.save_loaded_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
      "LAB_HOOK seen at $($timings.save_load_after_game_start_seconds)s after game start; save loaded for session cases"
      break
    }
    if (-not $sawLabStart -and $text.Contains('LAB_START')) {
      $sawLabStart = $true
      $timings.save_load_after_game_start_seconds = [math]::Round($elapsed, 2)
      $timings.lab_start_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
      "LAB_START seen at $($timings.save_load_after_game_start_seconds)s after game start"
    }
    if (-not $sawLabApplied -and $text.Contains('LAB_APPLIED')) {
      $sawLabApplied = $true
      $timings.lab_applied_after_game_start_seconds = [math]::Round($elapsed, 2)
      $timings.lab_applied_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
      "LAB_APPLIED seen at $($timings.lab_applied_after_game_start_seconds)s after game start"
    }
    if (-not $sawLabBuilt -and $text.Contains('LAB_BUILT')) {
      $sawLabBuilt = $true
      $labBuiltAt = $elapsed
      $timings.lab_built_after_game_start_seconds = [math]::Round($elapsed, 2)
      "LAB_BUILT seen at $($timings.lab_built_after_game_start_seconds)s after game start; waiting for monthly resource log"
    }
    if ($text.Contains('LAB_DONE')) {
      $sawLabDone = $true
      $timings.lab_done_after_game_start_seconds = [math]::Round($elapsed, 2)
      $timings.lab_done_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
      $status = 'done'
      "LAB_DONE seen at $($timings.lab_done_after_game_start_seconds)s after game start"
      break
    }
    $proc = Get-Process -Id $p.Id -ErrorAction SilentlyContinue
    if (-not $proc) {
      try { $p.Refresh(); $gameExitCode = $p.ExitCode } catch { }
      # Stellaris 4.6.2 sometimes crashes with an access violation in the last seconds of engine
      # startup, while it logs unresolved references in mod scripts. The prepared guest is reused
      # for up to two more starts.
      if (-not $menuReady -and $startupRelaunches.Count -lt 2) {
        $startupRelaunches += [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
        $timings.startup_crash_relaunch_seconds = $startupRelaunches
        "game exited during engine startup at $([math]::Round($elapsed, 2))s after game start, exit code $gameExitCode; starting it again ($($startupRelaunches.Count) of 2)"
        $p = Start-Process $gameExe -ArgumentList $gameArgs -WorkingDirectory $gameDir -PassThru
        "started game pid $($p.Id) at $($startupRelaunches[-1])s"
        $gameSw.Restart()
        $nextLog = 0
        $stallChecked = $false
        $lastCpu = $null
        $cpuStableSince = $null
        $nextUiCheck = 0.0
        continue
      }
      $status = 'game_exited_before_lab_done'
      "game exited before LAB_DONE, exit code $gameExitCode"
      break
    }
    if ($CheckSecondInstance -and -not $secondInstanceDone -and $elapsed -ge 5) {
      $secondInstanceDone = $true
      $secondProc = $null
      try {
        # The second game gets its own guest-local user folder with the first game's settings, mod list and shader cache.
        $secondUserDir = 'C:\second_userdir'
        New-Item -ItemType Directory -Force -Path (Join-Path $secondUserDir 'mod') | Out-Null
        Copy-Item -LiteralPath (Join-Path $udd 'settings.txt'), (Join-Path $udd 'dlc_load.json') -Destination $secondUserDir -Force
        Copy-Item -Path (Join-Path $udd 'mod\*.mod') -Destination (Join-Path $secondUserDir 'mod') -Force
        if (Test-Path 'C:\lab\cache\shadercache') { Copy-TreeFast 'C:\lab\cache\shadercache' (Join-Path $secondUserDir 'shadercache') -Clean }
        $firstTimeLog = Join-Path $udd 'logs\time.log'
        $secondTimeLog = Join-Path $secondUserDir 'logs\time.log'
        $psi = New-Object System.Diagnostics.ProcessStartInfo
        $psi.FileName = $gameExe
        $psi.Arguments = "--userdir=$secondUserDir"
        $psi.WorkingDirectory = $gameDir
        $psi.UseShellExecute = $false
        $psi.RedirectStandardOutput = $true
        $psi.RedirectStandardError = $true
        $secondLaunchedAt = [math]::Round($gameSw.Elapsed.TotalSeconds, 2)
        $secondSw = [System.Diagnostics.Stopwatch]::StartNew()
        $secondProc = [System.Diagnostics.Process]::Start($psi)
        $stdoutTask = $secondProc.StandardOutput.ReadToEndAsync()
        $stderrTask = $secondProc.StandardError.ReadToEndAsync()
        "second stellaris.exe pid $($secondProc.Id) started at ${secondLaunchedAt}s after game start with --userdir=$secondUserDir; window ${SecondInstanceSeconds}s"
        $firstStartup = $null
        $secondStartup = $null
        $samples = @()
        $sampleTimes = @(@(10, 30, 60, 120, 180, 240, 300) | Where-Object { $_ -lt $SecondInstanceSeconds }) + $SecondInstanceSeconds
        foreach ($at in $sampleTimes) {
          while ($secondSw.Elapsed.TotalSeconds -lt $at -and -not $secondProc.HasExited) {
            Start-Sleep -Milliseconds 1000
            if (-not $firstStartup) {
              $m = [regex]::Match((Read-GameLog $firstTimeLog), 'Startup real time: (\d+) ms')
              if ($m.Success) { $firstStartup = [ordered]@{ startup_ms = [int]$m.Groups[1].Value; seen_at_after_game_start_seconds = [math]::Round($gameSw.Elapsed.TotalSeconds, 1) } }
            }
            if (-not $secondStartup) {
              $m = [regex]::Match((Read-GameLog $secondTimeLog), 'Startup real time: (\d+) ms')
              if ($m.Success) { $secondStartup = [ordered]@{ startup_ms = [int]$m.Groups[1].Value; seen_at_after_launch_seconds = [math]::Round($secondSw.Elapsed.TotalSeconds, 1) } }
            }
          }
          $sample = [ordered]@{
            at_seconds = $at
            wall_seconds = [math]::Round($secondSw.Elapsed.TotalSeconds, 2)
            exited = [bool]$secondProc.HasExited
            cpu_seconds = $null
            working_set_mb = $null
            main_window_title = ''
            windows = ''
            first_cpu_seconds = $null
            first_working_set_mb = $null
            free_memory_mb = $null
          }
          if ($secondProc.HasExited) {
            try { $sample.exit_code = $secondProc.ExitCode } catch { }
          } else {
            try {
              $sp = Get-Process -Id $secondProc.Id -ErrorAction SilentlyContinue
              if ($sp) {
                $sample.cpu_seconds = [math]::Round($sp.CPU, 2)
                $sample.working_set_mb = [math]::Round($sp.WorkingSet64 / 1MB, 1)
                $sample.main_window_title = $sp.MainWindowTitle
              }
            } catch { }
            try { $sample.windows = [SandboxUi]::WindowsForPid($secondProc.Id) } catch { }
          }
          try {
            $fp = Get-Process -Id $p.Id -ErrorAction SilentlyContinue
            if ($fp) {
              $sample.first_cpu_seconds = [math]::Round($fp.CPU, 2)
              $sample.first_working_set_mb = [math]::Round($fp.WorkingSet64 / 1MB, 1)
            }
            $sample.free_memory_mb = [math]::Round((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1KB)
          } catch { }
          $samples += $sample
          "second stellaris.exe at ${at}s: exited=$($sample.exited) cpu=$($sample.cpu_seconds)s ws=$($sample.working_set_mb)MB title=[$($sample.main_window_title)]; first game cpu=$($sample.first_cpu_seconds)s ws=$($sample.first_working_set_mb)MB; guest free=$($sample.free_memory_mb)MB; menu reached: first=$([bool]$firstStartup) second=$([bool]$secondStartup)"
          if ($sample.exited -or $secondStartup) { break }
        }
        Shot 'second_instance_end'
        $secondExited = [bool]$secondProc.HasExited
        $secondExitCode = $null
        if ($secondExited) {
          try { $secondExitCode = $secondProc.ExitCode } catch { }
        } else {
          "terminating second stellaris.exe pid $($secondProc.Id) so the session continues"
          try { $secondProc.Kill() } catch { }
          try { [void]$secondProc.WaitForExit(5000) } catch { }
          try { if ($secondProc.HasExited) { $secondExitCode = $secondProc.ExitCode } } catch { }
        }
        $secondSw.Stop()
        $secondStdout = ''
        $secondStderr = ''
        try { $secondStdout = $stdoutTask.Result; $secondStderr = $stderrTask.Result } catch { }
        try { Copy-TreeFast (Join-Path $secondUserDir 'logs') "$out\second_instance_logs" -Clean } catch { "second instance log copy failed: $($_.Exception.Message)" }
        $secondInstance = [ordered]@{
          first_game_pid = $p.Id
          second_pid = $secondProc.Id
          arguments = "--userdir=$secondUserDir"
          userdir = $secondUserDir
          launched_at_after_game_start_seconds = $secondLaunchedAt
          window_seconds = $SecondInstanceSeconds
          samples = $samples
          reached_menu = [bool]$secondStartup
          startup = $secondStartup
          first_startup = $firstStartup
          screenshot = 'second_instance_end.png'
          logs = 'second_instance_logs'
          exited_before_kill = $secondExited
          exit_code = $secondExitCode
          terminated_by_lab = (-not $secondExited)
          elapsed_ms = [math]::Round($secondSw.Elapsed.TotalMilliseconds, 0)
          stdout = $secondStdout.Trim()
          stderr = $secondStderr.Trim()
        }
        "second stellaris.exe summary: reached_menu=$([bool]$secondStartup) startup_ms=$($secondStartup.startup_ms) first_startup_ms=$($firstStartup.startup_ms) exited_before_kill=$secondExited exit_code=$secondExitCode stdout=[$($secondStdout.Trim())] stderr=[$($secondStderr.Trim())]"
      } catch {
        if ($secondProc -and -not $secondProc.HasExited) { try { $secondProc.Kill() } catch { } }
        $secondInstance = [ordered]@{ error = $_.Exception.Message; first_game_pid = $p.Id }
        "second stellaris.exe test error: $($_.Exception.Message)"
      }
    }
    if ($elapsed -ge $nextUiCheck) {
      $nextUiCheck = $elapsed + 1
      try {
        $dlg = [SandboxUi]::FindTitleContains('ms-gamingoverlay')
        if ($dlg -ne [IntPtr]::Zero) {
          "ui: found shell dialog [$([SandboxUi]::Title($dlg))], closing"
          [SandboxUi]::CloseWindow($dlg)
        }
        # The engine writes 'Startup real time' to time.log once the main menu is up.
        if (-not $escSent -and -not $menuReady) { $menuReady = (Read-GameLog (Join-Path $udd 'logs\time.log')).Contains('Startup real time') }
        if (-not $escSent -and $menuReady) {
          $cpuNow = $proc.CPU
          if ($null -ne $lastCpu -and $null -ne $cpuNow) {
            if (($cpuNow - $lastCpu) -lt 0.2) {
              if ($null -eq $cpuStableSince) { $cpuStableSince = $elapsed }
              elseif (($elapsed - $cpuStableSince) -ge 4) {
                $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
                if ($Capture -and $gameHwnd -ne [IntPtr]::Zero) {
                  # The startup dialog's Close button moves with the screen size; the host
                  # closes it through the command loop.
                  "ui: game idle at ${elapsed}s; capture mode starts the command loop; windows: $([SandboxUi]::WindowList())"
                  $captureReady = $true
                } elseif ($gameHwnd -ne [IntPtr]::Zero) {
                  "ui: game idle at ${elapsed}s; windows: $([SandboxUi]::WindowList())"
                  if ($Shots) { Shot 'before_close' }
                  $proc.Refresh()
                  $idleCpuBefore = $proc.CPU
                  if ($AcceptStartupInfo) {
                    $checkResult = [SandboxUi]::ClickClient($gameHwnd, 74, 674)
                    "ui: clicked startup info 'Don't show again' checkbox: $checkResult"
                    Start-Sleep -Milliseconds 250
                    if ($Shots) { Shot 'startup_info_checked' }
                  }
                  $closeResult = [SandboxUi]::ClickClient($gameHwnd, 1156, 672)
                  $escSent = $true
                  $escAt = $elapsed
                  $uiStage = 1
                  "ui: clicked startup Close button: $closeResult"
                  Start-Sleep -Milliseconds 450
                  if ($Shots) { Shot 'after_close' }
                  $uiStageAt = $gameSw.Elapsed.TotalSeconds
                  $nextUiCheck = $uiStageAt + 0.4
                }
              }
            } else {
              $cpuStableSince = $null
            }
          }
          $lastCpu = $cpuNow
        }
      } catch { "ui handling error: $($_.Exception.Message)" }
      if ($uiStage -eq 1 -and ($elapsed - $uiStageAt) -ge 0.9) {
        try {
          $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
          if ($gameHwnd -ne [IntPtr]::Zero) {
            $proc.Refresh()
            $closeDelta = $proc.CPU - $idleCpuBefore
            "ui: $([math]::Round($elapsed - $escAt, 1))s after Close click CPU delta $([math]::Round($closeDelta, 2))s; no LAB_START=$(-not $sawLabStart)"
            if ($closeDelta -lt 1.0 -and -not $sawLabStart) {
              $clickResult = [SandboxUi]::ClickClient($gameHwnd, 150, 265)
              "ui: clicked main menu Load Game: $clickResult"
              Start-Sleep -Milliseconds 550
              if ($Shots) { Shot 'load_screen' }
              $uiStage = 2
              $uiStageAt = $gameSw.Elapsed.TotalSeconds
              $nextUiCheck = $uiStageAt + 0.3
            } else {
              "ui: auto-load appears active after startup Close click"
              $uiStage = 5
              $uiStageAt = $elapsed
            }
          }
        } catch { "ui stage1 error: $($_.Exception.Message)" }
      } elseif ($uiStage -eq 2 -and ($elapsed - $uiStageAt) -ge 0.5) {
        try {
          $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
          if ($gameHwnd -ne [IntPtr]::Zero) {
            $clickResult = [SandboxUi]::ClickClient($gameHwnd, 930, 385)
            "ui: clicked save entry in right panel: $clickResult"
            Start-Sleep -Milliseconds 350
            if ($Shots) { Shot 'save_row_selected' }
            $uiStage = 3
            $uiStageAt = $gameSw.Elapsed.TotalSeconds
            $nextUiCheck = $uiStageAt + 0.3
          }
        } catch { "ui stage2 error: $($_.Exception.Message)" }
      } elseif ($uiStage -eq 3 -and ($elapsed - $uiStageAt) -ge 0.4) {
        try {
          $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
          if ($gameHwnd -ne [IntPtr]::Zero) {
            $proc.Refresh()
            $loadClickCpuBefore = $proc.CPU
            $clickResult = [SandboxUi]::ClickClient($gameHwnd, 1144, 672)
            "ui: clicked Load Selected: $clickResult"
            Start-Sleep -Milliseconds 400
            if ($Shots) { Shot 'load_selected_clicked' }
            $uiStage = 4
            $uiStageAt = $gameSw.Elapsed.TotalSeconds
            $nextUiCheck = $uiStageAt + 0.3
          }
        } catch { "ui stage3 error: $($_.Exception.Message)" }
      } elseif ($uiStage -eq 4 -and ($elapsed - $uiStageAt) -ge 0.9) {
        try {
          $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
          $proc.Refresh()
          $loadDelta = $proc.CPU - $loadClickCpuBefore
          if ($loadDelta -lt 0.5 -and -not $sawLabStart -and $gameHwnd -ne [IntPtr]::Zero) {
            "ui: CPU delta after Load Selected click $([math]::Round($loadDelta, 2))s; confirming with Enter"
            [SandboxUi]::SendEnter($gameHwnd)
            Start-Sleep -Milliseconds 400
            if ($Shots) { Shot 'load_confirmed' }
          } else {
            "ui: CPU delta after Load Selected click $([math]::Round($loadDelta, 2))s; load appears active"
          }
          $uiStage = 5
          $uiStageAt = $elapsed
        } catch { "ui stage4 error: $($_.Exception.Message)" }
      }
      if ($captureReady) { break }
      if (-not $Session) {
        $spaceDue = $false
        if ($sawLabBuilt -and -not $sawLabDone) {
          if ($null -eq $lastSpaceAt -and $null -ne $labBuiltAt -and ($elapsed - $labBuiltAt) -ge 20) {
            $spaceDue = $true
          } elseif ($null -ne $lastSpaceAt -and ($elapsed - $lastSpaceAt) -ge 45 -and $spaceCount -lt 3) {
            $spaceDue = $true
          }
        } elseif (-not $sawLabBuilt -and $escSent -and ($elapsed - $escAt) -ge 45 -and $null -eq $lastSpaceAt) {
          $spaceDue = $true
        }
        if ($spaceDue) {
          $spaceSent = $true
          $spaceCount += 1
          $lastSpaceAt = $elapsed
          try {
            $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
            if ($gameHwnd -ne [IntPtr]::Zero) {
              "ui: ${elapsed}s no LAB_DONE; Space #$spaceCount to unpause: $([SandboxUi]::SendSpace($gameHwnd))"
            }
          } catch { "ui space error: $($_.Exception.Message)" }
        }
      }
    }
    # A start that never gets past a blocking dialog uses almost no CPU.
    if (-not $stallChecked -and $elapsed -ge 60) {
      $stallChecked = $true
      try { $cpu = $proc.CPU } catch { $cpu = $null }
      if ($null -ne $cpu -and $cpu -lt 2) {
        $status = 'stalled'
        "stalled: only ${cpu}s CPU after 60s; windows: $([SandboxUi]::WindowList())"
        Shot 'stalled'
        try {
          foreach ($name in @('PDXSDK.dll', 'stellaris.exe', 'steam_api64.dll')) {
            $guestFile = Join-Path $gameDir $name
            $hostFile = Join-Path 'C:\Stellaris' $name
            $sig = Get-AuthenticodeSignature -LiteralPath $guestFile
            "stall check ${name}: guest $((Get-Item -LiteralPath $guestFile).Length) bytes $((Get-FileHash -LiteralPath $guestFile).Hash.Substring(0, 12)); mapped $((Get-Item -LiteralPath $hostFile).Length) bytes $((Get-FileHash -LiteralPath $hostFile).Hash.Substring(0, 12)); signature $($sig.Status); streams $((Get-Item -LiteralPath $guestFile -Stream * | ForEach-Object Stream) -join ',')"
          }
          Get-WinEvent -LogName 'Microsoft-Windows-CodeIntegrity/Operational' -MaxEvents 15 -ErrorAction Stop | ForEach-Object { "code integrity: $($_.TimeCreated.ToString('HH:mm:ss')) $($_.Id) $(($_.Message -split "`n")[0])" }
        } catch { "stall check failed: $($_.Exception.Message)" }
        break
      }
    }
    $bucket = [int][math]::Floor($elapsed / 15) * 15
    if ($Shots -and ($shotTimes -contains $bucket) -and ($bucket -ne $lastShotBucket)) {
      Shot "t$bucket"
      $lastShotBucket = $bucket
    }
    if ($elapsed -ge $GameTimeout) {
      $status = 'game_timeout'
      "game timeout after $GameTimeout s without LAB_DONE"
      break
    }
    if ($elapsed -ge $nextLog) {
      $ws = 0
      $cpu = 0
      $title = ''
      try {
        $proc.Refresh()
        $ws = [math]::Round($proc.WorkingSet64 / 1MB)
        $cpu = [math]::Round($proc.CPU, 1)
        $title = $proc.MainWindowTitle
      } catch { }
      "{0,5}s alive pid={1} cpu={2}s ws={3}MB title=[{4}]" -f ([math]::Round($elapsed)), $p.Id, $cpu, $ws, $title
      $nextLog = $elapsed + 15
    }
  }

  if ($Capture -and $captureReady) {
    # The host rewrites C:\lab\ctl\cmd.txt ("seq N", command lines, "end"); each new seq runs
    # once, in order, and res.txt gets "seq N", one result line per command, "end".
    $status = 'capture_running'
    $cmdPath = 'C:\lab\ctl\cmd.txt'
    $resPath = 'C:\lab\ctl\res.txt'
    $shotDir = 'C:\lab\ctl\shots'
    New-Item -ItemType Directory -Force -Path $shotDir | Out-Null
    $utf8 = New-Object System.Text.UTF8Encoding($false)
    $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
    if ($gameHwnd -eq [IntPtr]::Zero) { throw 'capture mode: game window not found' }
    [SandboxUi]::Focus($gameHwnd)
    $rect = [SandboxUi]::ClientRect($gameHwnd)
    $captureInfo.client = "$($rect.Right)x$($rect.Bottom)"
    $captureInfo.ready_at_after_game_start_seconds = [math]::Round($gameSw.Elapsed.TotalSeconds, 2)
    $captureInfo.status = 'ready'
    Write-BootStatus $status
    [System.IO.File]::WriteAllText($resPath, "seq 0`nready client=$($captureInfo.client)`nend`n", $utf8)
    "capture: command loop ready at $($captureInfo.ready_at_after_game_start_seconds)s after game start; client $($captureInfo.client)"
    $lastSeq = 0
    $idleSw = [System.Diagnostics.Stopwatch]::StartNew()
    while ($true) {
      Start-Sleep -Milliseconds 30
      if ($p.HasExited) { $captureInfo.status = 'game_exited'; break }
      if ($idleSw.Elapsed.TotalSeconds -ge $CaptureIdleSeconds) { $captureInfo.status = 'idle_timeout'; break }
      $lines = @((Read-GameLog $cmdPath) -split "`r?`n" | ForEach-Object { $_.Trim() } | Where-Object { $_ })
      if ($lines.Count -lt 2 -or $lines[$lines.Count - 1] -ne 'end' -or -not $lines[0].StartsWith('seq ')) { continue }
      $seq = 0
      if (-not [int]::TryParse($lines[0].Substring(4), [ref]$seq) -or $seq -le $lastSeq) { continue }
      $lastSeq = $seq
      $captureInfo.last_seq = $seq
      $captureInfo.batches += 1
      $results = New-Object System.Collections.Generic.List[string]
      $quit = $false
      for ($i = 1; $i -lt $lines.Count - 1; $i++) {
        $line = $lines[$i]
        $captureInfo.commands += 1
        try {
          $r = Invoke-CaptureCommand -Hwnd $gameHwnd -Line $line -ShotDir $shotDir
        } catch {
          $r = "error: $($_.Exception.Message)"
          $captureInfo.errors += 1
          $captureInfo.last_error = "$line -> $($_.Exception.Message)"
        }
        $results.Add(("$r" -replace "`r?`n", ' '))
        if ($line -eq 'quit') { $quit = $true; break }
      }
      [System.IO.File]::WriteAllText($resPath, "seq $seq`n" + ($results -join "`n") + "`nend`n", $utf8)
      $idleSw.Restart()
      if ($quit) { $captureInfo.status = 'quit'; break }
    }
    $status = if ($captureInfo.status -eq 'quit') { 'done' } else { "capture_$($captureInfo.status)" }
    "capture: loop ended ($($captureInfo.status)) after $($captureInfo.batches) batches, $($captureInfo.commands) commands, $($captureInfo.errors) errors"
  }

  if ($Session -and $sawLabLoaded -and ($caseList.Count -gt 0 -or $Scenario)) {
    # The rendered map is dark with spread in the screen centre; the loading artwork is
    # bright. Three such samples in a row end the wait, and 6 s ends it in any case.
    $loadSw = [System.Diagnostics.Stopwatch]::StartNew()
    $loadReady = $false
    $loadStats = $null
    $loadStreak = 0
    $loadSamples = 0
    while ($loadSw.Elapsed.TotalSeconds -lt 6) {
      Start-Sleep -Milliseconds 500
      $loadSamples += 1
      $loadStats = Get-ScreenCenterStats
      if ($null -ne $loadStats -and $loadStats.Avg -lt 55 -and $loadStats.Std -ge 8) {
        $loadStreak += 1
        if ($loadStreak -ge 3) { $loadReady = $true; break }
      } else {
        $loadStreak = 0
      }
    }
    if ($loadReady) { Start-Sleep -Milliseconds 500 }
    $timings.load_screen_wait_seconds = [math]::Round($loadSw.Elapsed.TotalSeconds, 2)
    $timings.load_screen_ready = $loadReady
    $timings.console_input_start_after_game_start_seconds = [math]::Round($gameSw.Elapsed.TotalSeconds, 2)
    "load screen wait: $($timings.load_screen_wait_seconds)s after LAB_HOOK (ready=$loadReady samples=$loadSamples center_avg=$($loadStats.Avg) center_std=$($loadStats.Std)); console input starts at $($timings.console_input_start_after_game_start_seconds)s after game start"
    $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
    if ($gameHwnd -eq [IntPtr]::Zero) { throw "session mode: game window not found for console input" }
    $status = 'session_running_cases'
    if ($Shots) { Shot 'session_before_open' }
    $openResult = [SandboxUi]::PressConsoleKey($gameHwnd)
    $consoleInfo.opened_at_after_game_start_seconds = [math]::Round($gameSw.Elapsed.TotalSeconds, 2)
    $consoleInfo.open_result = $openResult
    "console: open attempt at $($consoleInfo.opened_at_after_game_start_seconds)s after game start: $openResult"
    Start-Sleep -Milliseconds 1000
    Start-Sleep -Milliseconds 700
    if ($Shots) { Shot 'session_console_open' }
    if ($Scenario) {
      try {
        $scenarioInfo.status = 'running'
        $dateLine = Send-ConsoleLine -Hwnd $gameHwnd -Line 'effect_file lab_scenario_date.txt'
        "scenario: date probe: $dateLine"
        $dateBefore = $null
        $probeSw = [System.Diagnostics.Stopwatch]::StartNew()
        while ($probeSw.Elapsed.TotalSeconds -lt 14) {
          Start-Sleep -Milliseconds 200
          $dateBefore = Get-ScenarioDate (Read-GameLog $logPath)
          if ($null -ne $dateBefore) { break }
        }
        if ($null -eq $dateBefore) { throw "date probe produced no LAB_SCENARIO_DATE line" }
        $scenarioInfo.date_before = $dateBefore
        "scenario: date_before=$dateBefore; sending fast_forward $ScenarioDays"
        $ffLine = Send-ConsoleLine -Hwnd $gameHwnd -Line "fast_forward $ScenarioDays"
        "scenario: fast_forward command: $ffLine"
        $targetDays = $dateBefore + $ScenarioDays
        $ffSw = [System.Diagnostics.Stopwatch]::StartNew()
        $dateNow = $dateBefore
        while ($ffSw.Elapsed.TotalSeconds -lt ([math]::Max(60, $ScenarioDays * 3 + 60))) {
          Start-Sleep -Milliseconds 600
          $probeLine = Send-ConsoleLine -Hwnd $gameHwnd -Line 'effect_file lab_scenario_date.txt'
          Start-Sleep -Milliseconds 250
          $dateNow = Get-ScenarioDate (Read-GameLog $logPath)
          "scenario: day probe -> $dateNow (target $targetDays)"
          if ($null -ne $dateNow -and $dateNow -ge $targetDays) { break }
          $alive = Get-Process -Id $p.Id -ErrorAction SilentlyContinue
          if (-not $alive) { throw "game exited during fast_forward" }
        }
        if ($null -eq $dateNow -or $dateNow -lt $targetDays) {
          throw "fast_forward did not reach day $targetDays (last $dateNow)"
        }
        $scenarioInfo.date_reached = $dateNow
        $pauseLine = Send-ConsoleLine -Hwnd $gameHwnd -Line 'game_paused true'
        "scenario: pause command: $pauseLine"
        Start-Sleep -Milliseconds 400
        $closeConsole = [SandboxUi]::PressConsoleKey($gameHwnd)
        "scenario: close console: $closeConsole"
        Start-Sleep -Milliseconds 450
        $escResult = [SandboxUi]::SendEscape($gameHwnd)
        "scenario: open escape menu: $escResult"
        Start-Sleep -Milliseconds 700
        if ($Shots) { Shot 'scenario_escape_menu' }
        $clickSave = [SandboxUi]::ClickClient($gameHwnd, 630, 120)
        "scenario: click Save Game entry: $clickSave"
        Start-Sleep -Milliseconds 800
        if ($Shots) { Shot 'scenario_save_dialog' }
        $editClick = [SandboxUi]::ClickClient($gameHwnd, 555, 409)
        "scenario: click save filename editbox: $editClick"
        Start-Sleep -Milliseconds 250
        $replace = [SandboxUi]::ReplaceText($gameHwnd, $SaveA)
        "scenario: type save A name: $replace"
        Start-Sleep -Milliseconds 200
        if ($Shots) { Shot 'scenario_save_a_typed' }
        $enter = [SandboxUi]::PressEnterKey($gameHwnd)
        "scenario: submit save A: $enter"
        $saveRoot = Join-Path $udd 'save games'
        $findSave = {
          param([string]$Name)
          Get-ChildItem -LiteralPath $saveRoot -Recurse -Filter '*.sav' -ErrorAction SilentlyContinue |
            Where-Object { $_.BaseName -eq $Name -or $_.BaseName -like "$Name*" } |
            Sort-Object LastWriteTime -Descending | Select-Object -First 1
        }
        $fileA = $null
        $saveSw = [System.Diagnostics.Stopwatch]::StartNew()
        while ($saveSw.Elapsed.TotalSeconds -lt 25) {
          Start-Sleep -Milliseconds 300
          $fileA = & $findSave $SaveA
          if ($fileA) { break }
        }
        if ($Shots) { Shot 'scenario_after_save_a' }
        if (-not $fileA) { throw "save A file $SaveA.sav not found after 25s" }
        $scenarioInfo.save_a_file = $fileA.Name
        $scenarioInfo.save_a_bytes = $fileA.Length
        "scenario: save A file $($fileA.FullName) bytes=$($fileA.Length)"
        Start-Sleep -Milliseconds 500
        if ($Shots) { Shot 'scenario_after_save_a_stable' }
        # Saving returns to the still-open escape menu; click Load Game there.
        if ($Shots) { Shot 'scenario_reload_menu' }
        $clickLoad = [SandboxUi]::ClickClient($gameHwnd, 630, 190)
        "scenario: click Load Game entry: $clickLoad"
        Start-Sleep -Milliseconds 800
        if ($Shots) { Shot 'scenario_reload_dialog' }
        $clickRow = [SandboxUi]::ClickClient($gameHwnd, 930, 385)
        "scenario: click save row in load dialog: $clickRow"
        Start-Sleep -Milliseconds 450
        if ($Shots) { Shot 'scenario_reload_row' }
        $clickLoadSel = [SandboxUi]::ClickClient($gameHwnd, 1144, 672)
        "scenario: click Load Selected: $clickLoadSel"
        Start-Sleep -Milliseconds 1200
        if ($Shots) { Shot 'scenario_reload_confirmed' }
        $hookSw = [System.Diagnostics.Stopwatch]::StartNew()
        $sawSecondHook = $false
        while ($hookSw.Elapsed.TotalSeconds -lt 45) {
          Start-Sleep -Milliseconds 300
          $htext = Read-GameLog $logPath
          $hookCount = ([regex]::Matches($htext, 'LAB_HOOK\|on_single_player_save_game_load')).Count
          if ($hookCount -ge 2) { $sawSecondHook = $true; break }
          $alive = Get-Process -Id $p.Id -ErrorAction SilentlyContinue
          if (-not $alive) { throw "game exited while reloading save A" }
        }
        $scenarioInfo.reload_hook_seen = $sawSecondHook
        if (-not $sawSecondHook) { throw "second LAB_HOOK not seen after reload" }
        "scenario: reload hook seen at $([math]::Round($gameSw.Elapsed.TotalSeconds, 2))s after game start"
        # Poll readiness after the second LAB_HOOK: the loading screen (bright artwork) or a
        # dark transition clears to the rendered map (dark with spread); require three
        # consecutive samples. Game log output from script effects stops after the reload,
        # so save B's zip meta date is verified on the host.
        $reloadWaitSw = [System.Diagnostics.Stopwatch]::StartNew()
        $reloadReady = $false
        $stats = $null
        $darkStreak = 0
        $samples = 0
        while ($reloadWaitSw.Elapsed.TotalSeconds -lt 90) {
          Start-Sleep -Milliseconds 500
          $samples += 1
          $stats = Get-ScreenCenterStats
          if ($null -ne $stats -and $stats.Avg -lt 55 -and $stats.Std -ge 8) {
            $darkStreak += 1
            if ($darkStreak -ge 3) { $reloadReady = $true; break }
          } else {
            $darkStreak = 0
          }
        }
        $timings.scenario_reload_wait_seconds = [math]::Round($reloadWaitSw.Elapsed.TotalSeconds, 2)
        "scenario: reload wait ready=$reloadReady center_avg=$($stats.Avg) center_std=$($stats.Std) samples=$samples after $($timings.scenario_reload_wait_seconds)s"
        if (-not $reloadReady) { throw "reload load screen did not clear within 90s" }
        $scenarioInfo.steps += "reload_wait=$($timings.scenario_reload_wait_seconds)s"
        $scenarioInfo.reload_ready_at_after_game_start_seconds = [math]::Round($gameSw.Elapsed.TotalSeconds, 2)
        Start-Sleep -Milliseconds 1200
        if ($Shots) { Shot 'scenario_after_reload' }
        $esc3 = [SandboxUi]::SendEscape($gameHwnd)
        "scenario: open escape menu for save B: $esc3"
        Start-Sleep -Milliseconds 700
        $clickSaveB = [SandboxUi]::ClickClient($gameHwnd, 630, 120)
        "scenario: click Save Game entry for B: $clickSaveB"
        Start-Sleep -Milliseconds 800
        if ($Shots) { Shot 'scenario_save_b_dialog' }
        $editClickB = [SandboxUi]::ClickClient($gameHwnd, 555, 409)
        "scenario: click save B filename editbox: $editClickB"
        Start-Sleep -Milliseconds 250
        $replaceB = [SandboxUi]::ReplaceText($gameHwnd, $SaveB)
        "scenario: type save B name: $replaceB"
        Start-Sleep -Milliseconds 200
        if ($Shots) { Shot 'scenario_save_b_typed' }
        $enterB = [SandboxUi]::PressEnterKey($gameHwnd)
        "scenario: submit save B: $enterB"
        $fileB = $null
        $saveBSw = [System.Diagnostics.Stopwatch]::StartNew()
        while ($saveBSw.Elapsed.TotalSeconds -lt 25) {
          Start-Sleep -Milliseconds 300
          $fileB = & $findSave $SaveB
          if ($fileB) { break }
        }
        if ($Shots) { Shot 'scenario_after_save_b' }
        if (-not $fileB) { throw "save B file $SaveB.sav not found after 25s" }
        $scenarioInfo.save_b_file = $fileB.Name
        $scenarioInfo.save_b_bytes = $fileB.Length
        $scenarioInfo.status = 'done'
        $sawSessionDone = $true
        $status = 'done'
        $timings.scenario_done_after_game_start_seconds = [math]::Round($gameSw.Elapsed.TotalSeconds, 2)
        $timings.session_cases_done_after_game_start_seconds = $timings.scenario_done_after_game_start_seconds
        $timings.session_cases_done_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
        "scenario: done save_a=$($fileA.Name) ($($fileA.Length) bytes) save_b=$($fileB.Name) ($($fileB.Length) bytes) at $($timings.scenario_done_after_game_start_seconds)s after game start"
      } catch {
        $scenarioInfo.status = "error: $($_.Exception.Message)"
        $status = 'scenario_failed'
        "scenario error: $($_.Exception.Message)"
      }
    } else {
      $logTail = [pscustomobject]@{ Path = $logPath; Offset = 0L }
      $batchInfo = Invoke-CaseBatch -Ids $caseList -SourceDir $udd -BatchName 'lab_batch.txt' -TimeoutSeconds ($CaseTimeout * $caseList.Count) -Tail $logTail
      $caseTimings = @($batchInfo.cases)
      "batch: $($batchInfo.status) [$($batchInfo.command)] $($batchInfo.file_bytes) bytes; enter at $($batchInfo.enter_at_after_game_start_seconds)s ($($batchInfo.enter_clock)); first begin $($batchInfo.first_begin_at_after_game_start_seconds)s; last end $($batchInfo.last_end_at_after_game_start_seconds)s; $($batchInfo.typed); $($batchInfo.enter) $($batchInfo.error)"
      foreach ($caseRow in $caseTimings) {
        "case $($caseRow.id): $($caseRow.status) begin=$($caseRow.begin_at_after_game_start_seconds)s end=$($caseRow.end_at_after_game_start_seconds)s engine=$($caseRow.engine_begin_clock)-$($caseRow.engine_end_clock)"
      }
      $doneCases = @($caseTimings | Where-Object { $_.status -eq 'done' })
      if ($doneCases.Count -eq $caseList.Count) {
        $sawSessionDone = $true
        $status = 'done'
        $timings.session_cases_done_after_game_start_seconds = [math]::Round($gameSw.Elapsed.TotalSeconds, 2)
        $timings.session_cases_done_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
        "session: all $($caseList.Count) cases done at $($timings.session_cases_done_after_game_start_seconds)s after game start"
      } else {
        $status = 'cases_incomplete'
        "session: cases incomplete ($($doneCases.Count)/$($caseList.Count)); batch $($batchInfo.status)"
      }
    }
  }
} catch {
  $status = "boot_error: $($_.Exception.Message)"
  "boot error: $($_.Exception.Message)"
} finally {
  if ($Shots) { try { Shot 'final' } catch { } }
  if ($p) {
    try {
      $alive = Get-Process -Id $p.Id -ErrorAction SilentlyContinue
      if ($alive) {
        $timings.game_running_at_finish_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
        Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
        try { $p.WaitForExit(5000) | Out-Null } catch { }
        "stopped own game pid $($p.Id)"
      }
    } catch { "stop own game failed: $($_.Exception.Message)" }
  }
  if ($udd) {
    try {
      Get-ChildItem -LiteralPath $udd -Recurse -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName.Substring($udd.Length) } | Set-Content "$out\userdir_files.txt" -Encoding UTF8
    } catch { }
    try {
      if (Test-Path (Join-Path $udd 'console_history.txt')) { Copy-Item (Join-Path $udd 'console_history.txt') "$out\console_history.txt" -Force }
    } catch { "copy console_history failed: $($_.Exception.Message)" }
    try {
      if (Test-Path (Join-Path $udd 'settings.txt')) { Copy-Item (Join-Path $udd 'settings.txt') "$out\sandbox_user_settings.txt" -Force }
    } catch { "copy user settings failed: $($_.Exception.Message)" }
    try {
      if (Test-Path (Join-Path $udd 'logs')) {
        if (Test-Path "$out\logs") { Remove-Item "$out\logs" -Recurse -Force -ErrorAction SilentlyContinue }
        Copy-Item (Join-Path $udd 'logs') "$out\logs" -Recurse -Force -ErrorAction Stop
      }
    } catch { "copy logs failed: $($_.Exception.Message)" }
    try {
      if (Test-Path (Join-Path $udd 'crashes')) {
        if (Test-Path "$out\crashes") { Remove-Item "$out\crashes" -Recurse -Force -ErrorAction SilentlyContinue }
        Copy-Item (Join-Path $udd 'crashes') "$out\crashes" -Recurse -Force -ErrorAction Stop
      }
    } catch { "copy crashes failed: $($_.Exception.Message)" }
    try {
      if (Test-Path (Join-Path $udd 'shadercache')) {
        $cacheDest = 'C:\lab\cache\shadercache'
        New-Item -ItemType Directory -Force -Path 'C:\lab\cache' | Out-Null
        Copy-TreeFast (Join-Path $udd 'shadercache') $cacheDest
        "saved shadercache for later runs"
      }
    } catch { "copy shadercache out failed: $($_.Exception.Message)" }
    try {
      if ($Scenario) {
        $saveRoot = Join-Path $udd 'save games'
        $saveOut = Join-Path $out 'saves'
        New-Item -ItemType Directory -Force -Path $saveOut | Out-Null
        if (Test-Path -LiteralPath $saveRoot) {
          $wanted = @($SaveA, $SaveB)
          Get-ChildItem -LiteralPath $saveRoot -Recurse -Filter '*.sav' -ErrorAction SilentlyContinue | Where-Object {
            $base = $_.BaseName
            $base -eq $SaveA -or $base -eq $SaveB -or $base -like "$SaveA*" -or $base -like "$SaveB*"
          } | ForEach-Object {
            Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $saveOut $_.Name) -Force
            "copied scenario save $($_.Name) ($($_.Length) bytes) from $($_.DirectoryName)"
          }
        }
      }
    } catch { "copy scenario saves out failed: $($_.Exception.Message)" }
  }
  try {
    Get-WinEvent -LogName Application -MaxEvents 30 -ErrorAction SilentlyContinue | Where-Object { $_.LevelDisplayName -eq 'Error' } | ForEach-Object { "$($_.TimeCreated) $($_.ProviderName): $($_.Message)" } | Set-Content "$out\app_errors.txt" -Encoding UTF8
  } catch { }
  if ($steamStarted) {
    try {
      $steamShutdownSw = [System.Diagnostics.Stopwatch]::StartNew()
      Start-Process -FilePath 'C:\steamlab\steam.exe' -ArgumentList '-shutdown' -WorkingDirectory 'C:\steamlab' -WindowStyle Hidden -ErrorAction SilentlyContinue | Out-Null
      while ($steamShutdownSw.Elapsed.TotalSeconds -lt 30) {
        Start-Sleep -Milliseconds 500
        if (-not (Get-Process -Name steam -ErrorAction SilentlyContinue)) { break }
      }
      $steamLeft = @(Get-Process -Name steam -ErrorAction SilentlyContinue)
      $timings.steam_shutdown_seconds = [math]::Round($steamShutdownSw.Elapsed.TotalSeconds, 2)
      if ($steamLeft.Count -gt 0) { "warning: steam still running after -shutdown: $($steamLeft.Id -join ',')" }
      else { "steam shut down cleanly in $($timings.steam_shutdown_seconds)s" }
    } catch { "steam shutdown failed: $($_.Exception.Message)" }
  }
  $timings.total_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
  Write-BootStatus $status
  try { Stop-Transcript | Out-Null } catch { }
  New-Item -ItemType File -Force -Path "$out\DONE" | Out-Null
  Stop-Computer -Force
}
