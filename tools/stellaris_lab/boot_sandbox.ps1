param(
  [int]$GameTimeout = 480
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
      timings = $timings
      finished_at = (Get-Date).ToString('o')
    }
    $json = $obj | ConvertTo-Json -Depth 4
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
    [DllImport("user32.dll")] public static extern bool SetCursorPos(int X, int Y);
    [DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr hWnd, ref POINT lpPoint);
    [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr hWnd, out RECT lpRect);
    [DllImport("user32.dll")] public static extern void mouse_event(uint dwFlags, uint dx, uint dy, uint dwData, UIntPtr dwExtraInfo);
    public struct POINT { public int X; public int Y; }
    public struct RECT { public int Left; public int Top; public int Right; public int Bottom; }
    [DllImport("kernel32.dll")] public static extern uint GetCurrentThreadId();
    [DllImport("user32.dll")] public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);
    [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd);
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
    private static void Focus(IntPtr hWnd) {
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
    public static void CloseWindow(IntPtr hWnd) { PostMessage(hWnd, 0x0010, IntPtr.Zero, IntPtr.Zero); }
}
"@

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
  Copy-Item 'C:\lab\continue_game.json' (Join-Path $udd 'continue_game.json') -Force
  if (Test-Path 'C:\lab\mod') {
    Copy-Item 'C:\lab\mod\*' (Join-Path $udd 'mod') -Recurse -Force
  }
  if (Test-Path 'C:\lab\save games') {
    Copy-Item 'C:\lab\save games\*' (Join-Path $udd 'save games') -Recurse -Force
  }
  $cacheSw = [System.Diagnostics.Stopwatch]::StartNew()
  if (Test-Path 'C:\lab\cache\shadercache') {
    $cacheTarget = Join-Path $udd 'shadercache'
    if (Test-Path $cacheTarget) { Remove-Item $cacheTarget -Recurse -Force -ErrorAction SilentlyContinue }
    Copy-Item 'C:\lab\cache\shadercache' $cacheTarget -Recurse -Force -ErrorAction Stop
  }
  $cacheSw.Stop()
  $timings.cache_copy_seconds = [math]::Round($cacheSw.Elapsed.TotalSeconds, 2)
  $prepareSw.Stop()
  $timings.prepare_userdir_seconds = [math]::Round($prepareSw.Elapsed.TotalSeconds, 2)
  $modCount = @(Get-ChildItem (Join-Path $udd 'mod') -ErrorAction SilentlyContinue).Count
  $saveCount = @(Get-ChildItem (Join-Path $udd 'save games') -Recurse -Filter '*.sav' -ErrorAction SilentlyContinue).Count
  "prepared userdir $udd in $($timings.prepare_userdir_seconds)s (cache copy $($timings.cache_copy_seconds)s); mods=$modCount saves=$saveCount"

  $logPath = Join-Path $udd 'logs\game.log'

  # Launch -continuelastsave; the sandbox user folder is the game's default one.
  $gameSw = [System.Diagnostics.Stopwatch]::StartNew()
  $timings.boot_prepare_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
  $p = Start-Process 'C:\Stellaris\stellaris.exe' -ArgumentList '-continuelastsave' -WorkingDirectory 'C:\Stellaris' -PassThru
  "started game pid $($p.Id) with -continuelastsave after $($timings.boot_prepare_seconds)s"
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
  while ($true) {
    Start-Sleep -Milliseconds 1000
    $elapsed = $gameSw.Elapsed.TotalSeconds
    $text = Read-GameLog $logPath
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
      $status = 'game_exited_before_lab_done'
      "game exited before LAB_DONE, exit code $gameExitCode"
      break
    }
    if ($elapsed -ge $nextUiCheck) {
      $nextUiCheck = $elapsed + 2
      try {
        $dlg = [SandboxUi]::FindTitleContains('ms-gamingoverlay')
        if ($dlg -ne [IntPtr]::Zero) {
          "ui: found shell dialog [$([SandboxUi]::Title($dlg))], closing"
          [SandboxUi]::CloseWindow($dlg)
        }
        if (-not $escSent -and $elapsed -ge 60) {
          $cpuNow = $proc.CPU
          if ($null -ne $lastCpu -and $null -ne $cpuNow) {
            if (($cpuNow - $lastCpu) -lt 0.2) {
              if ($null -eq $cpuStableSince) { $cpuStableSince = $elapsed }
              elseif (($elapsed - $cpuStableSince) -ge 4) {
                $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
                if ($gameHwnd -ne [IntPtr]::Zero) {
                  "ui: game idle at ${elapsed}s; windows: $([SandboxUi]::WindowList())"
                  Shot 'before_close'
                  $proc.Refresh()
                  $idleCpuBefore = $proc.CPU
                  $closeResult = [SandboxUi]::ClickClient($gameHwnd, 1156, 672)
                  $escSent = $true
                  $escAt = $elapsed
                  $uiStage = 1
                  "ui: clicked startup Close button: $closeResult"
                  Start-Sleep -Milliseconds 900
                  Shot 'after_close'
                  $uiStageAt = $gameSw.Elapsed.TotalSeconds
                  $nextUiCheck = $uiStageAt + 1
                }
              }
            } else {
              $cpuStableSince = $null
            }
          }
          $lastCpu = $cpuNow
        }
      } catch { "ui handling error: $($_.Exception.Message)" }
      if ($uiStage -eq 1 -and ($elapsed - $uiStageAt) -ge 3) {
        try {
          $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
          if ($gameHwnd -ne [IntPtr]::Zero) {
            $proc.Refresh()
            $closeDelta = $proc.CPU - $idleCpuBefore
            "ui: $([math]::Round($elapsed - $escAt, 1))s after Close click CPU delta $([math]::Round($closeDelta, 2))s; no LAB_START=$(-not $sawLabStart)"
            if ($closeDelta -lt 1.0 -and -not $sawLabStart) {
              $clickResult = [SandboxUi]::ClickClient($gameHwnd, 150, 265)
              "ui: clicked main menu Load Game: $clickResult"
              Start-Sleep -Milliseconds 1200
              Shot 'load_screen'
              $uiStage = 2
              $uiStageAt = $gameSw.Elapsed.TotalSeconds
              $nextUiCheck = $uiStageAt + 0.5
            } else {
              "ui: auto-load appears active after startup Close click"
              $uiStage = 5
              $uiStageAt = $elapsed
            }
          }
        } catch { "ui stage1 error: $($_.Exception.Message)" }
      } elseif ($uiStage -eq 2 -and ($elapsed - $uiStageAt) -ge 1.2) {
        try {
          $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
          if ($gameHwnd -ne [IntPtr]::Zero) {
            $clickResult = [SandboxUi]::ClickClient($gameHwnd, 930, 385)
            "ui: clicked save entry in right panel: $clickResult"
            Start-Sleep -Milliseconds 800
            Shot 'save_row_selected'
            $uiStage = 3
            $uiStageAt = $gameSw.Elapsed.TotalSeconds
            $nextUiCheck = $uiStageAt + 0.5
          }
        } catch { "ui stage2 error: $($_.Exception.Message)" }
      } elseif ($uiStage -eq 3 -and ($elapsed - $uiStageAt) -ge 1.0) {
        try {
          $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
          if ($gameHwnd -ne [IntPtr]::Zero) {
            $proc.Refresh()
            $loadClickCpuBefore = $proc.CPU
            $clickResult = [SandboxUi]::ClickClient($gameHwnd, 1144, 672)
            "ui: clicked Load Selected: $clickResult"
            Start-Sleep -Milliseconds 800
            Shot 'load_selected_clicked'
            $uiStage = 4
            $uiStageAt = $gameSw.Elapsed.TotalSeconds
            $nextUiCheck = $uiStageAt + 0.5
          }
        } catch { "ui stage3 error: $($_.Exception.Message)" }
      } elseif ($uiStage -eq 4 -and ($elapsed - $uiStageAt) -ge 2.0) {
        try {
          $gameHwnd = [SandboxUi]::FindGameWindow($p.Id)
          $proc.Refresh()
          $loadDelta = $proc.CPU - $loadClickCpuBefore
          if ($loadDelta -lt 0.5 -and -not $sawLabStart -and $gameHwnd -ne [IntPtr]::Zero) {
            "ui: CPU delta after Load Selected click $([math]::Round($loadDelta, 2))s; confirming with Enter"
            [SandboxUi]::SendEnter($gameHwnd)
            Start-Sleep -Milliseconds 800
            Shot 'load_confirmed'
          } else {
            "ui: CPU delta after Load Selected click $([math]::Round($loadDelta, 2))s; load appears active"
          }
          $uiStage = 5
          $uiStageAt = $elapsed
        } catch { "ui stage4 error: $($_.Exception.Message)" }
      }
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
    # A start that never gets past a blocking dialog uses almost no CPU.
    if (-not $stallChecked -and $elapsed -ge 60) {
      $stallChecked = $true
      try { $cpu = $proc.CPU } catch { $cpu = $null }
      if ($null -ne $cpu -and $cpu -lt 2) {
        $status = 'stalled'
        "stalled: only ${cpu}s CPU after 60s"
        break
      }
    }
    $bucket = [int][math]::Floor($elapsed / 15) * 15
    if (($shotTimes -contains $bucket) -and ($bucket -ne $lastShotBucket)) {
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
} catch {
  $status = "boot_error: $($_.Exception.Message)"
  "boot error: $($_.Exception.Message)"
} finally {
  try { Shot 'final' } catch { }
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
        if (Test-Path $cacheDest) { Remove-Item $cacheDest -Recurse -Force -ErrorAction SilentlyContinue }
        Copy-Item (Join-Path $udd 'shadercache') $cacheDest -Recurse -Force -ErrorAction Stop
        "saved shadercache for later runs"
      }
    } catch { "copy shadercache out failed: $($_.Exception.Message)" }
  }
  try {
    Get-WinEvent -LogName Application -MaxEvents 30 -ErrorAction SilentlyContinue | Where-Object { $_.LevelDisplayName -eq 'Error' } | ForEach-Object { "$($_.TimeCreated) $($_.ProviderName): $($_.Message)" } | Set-Content "$out\app_errors.txt" -Encoding UTF8
  } catch { }
  $timings.total_seconds = [math]::Round($totalSw.Elapsed.TotalSeconds, 2)
  Write-BootStatus $status
  try { Stop-Transcript | Out-Null } catch { }
  New-Item -ItemType File -Force -Path "$out\DONE" | Out-Null
  Stop-Computer -Force
}
