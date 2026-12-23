"""Installs the packaged app in Windows Sandbox, a clean Windows without Python or Node, and checks it.

Usage:
  flock C:/Users/Magic/AppData/Local/Temp/eac-sandbox.lock python desktop/tools/sandbox_check.py
  flock C:/Users/Magic/AppData/Local/Temp/eac-sandbox.lock python desktop/tools/sandbox_check.py --scenario crash

Scenarios:
  main      installer pages, first run, About, window memory, second run, uninstall
  upgrade   installs the build passed as --previous, makes a build in it, installs the current one
            over it, checks the copy of the builds before and after an edit, and counts the data builds
  crash     replaces the planner core with a crashing program and checks the error screen
  missing   starts without a Stellaris user folder and checks the missing-folder screen
  readonly  makes the data folder read-only and checks the error screen
  update    changes the game launcher version and checks the background rebuild
  notfound  starts without a detectable game or user folder, then chooses both folders
  unknown   redirects the planner to an unknown address and checks the 404 page
  steps     steps from Species to Review at the normal and maximized sizes

The sandbox maps the Stellaris folder, the Workshop mods and the local mods read-only at their
host paths, so the copied playset descriptors resolve. It starts on a hidden desktop through the
Stellaris lab's launcher, so no window reaches the user's screen. Screenshots and logs are copied
to the evidence folder.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import shutil
import sys
import time

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO / "tools" / "stellaris_lab"))
import run_sandbox as lab  # noqa: E402

LAB = Path(r"C:\Users\Magic\AppData\Local\eac-desktop-lab")
INSTALLERS = REPO / "desktop" / "src-tauri" / "target" / "release" / "bundle" / "nsis"
EVIDENCE = Path(r"C:\Users\Magic\AppData\Local\Temp\eac-desktop-release")
USER_DIR = Path(r"C:\Users\Magic\Documents\Paradox Interactive\Stellaris")
READ_ONLY = [
    lab.DEFAULT_GAME_DIR,
    lab.DEFAULT_WORKSHOP_DIR,
    USER_DIR / "mod",
]

WEBVIEW = Path(r"C:\Program Files (x86)\Microsoft\EdgeWebView\Application")


def host_webview() -> Path:
    """The newest WebView2 runtime of this PC. An Edge update can delete the version the sandbox image names."""
    versions = [path for path in WEBVIEW.iterdir() if (path / "msedgewebview2.exe").is_file()]
    if not versions:
        raise SystemExit(f"No WebView2 runtime in {WEBVIEW}")
    return max(versions, key=lambda path: [int(part) for part in path.name.split(".")])


INTRO = r"""
$env:WEBVIEW2_BROWSER_EXECUTABLE_FOLDER = 'C:\webview2'
# The installer restarts the app through the shell, which reads the user's variables.
[Environment]::SetEnvironmentVariable('WEBVIEW2_BROWSER_EXECUTABLE_FOLDER', 'C:\webview2', 'User')
$out = 'C:\lab\out'
New-Item -ItemType Directory -Force $out | Out-Null
Add-Type -AssemblyName System.Drawing, System.Windows.Forms
Add-Type @"
using System;
using System.Text;
using System.Runtime.InteropServices;
public class Win {
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int Left, Top, Right, Bottom; }
  public delegate bool EnumProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr hWnd, int X, int Y, int w, int h, bool repaint);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);
  [DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr parent, EnumProc cb, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr lParam);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowText(IntPtr hWnd, StringBuilder sb, int max);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassName(IntPtr hWnd, StringBuilder sb, int max);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern bool SetWindowText(IntPtr hWnd, string text);
  [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr hWnd, uint msg, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] public static extern IntPtr GetMenu(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern IntPtr GetSubMenu(IntPtr hMenu, int nPos);
  [DllImport("user32.dll")] public static extern int GetMenuItemCount(IntPtr hMenu);
  [DllImport("user32.dll")] public static extern uint GetMenuItemID(IntPtr hMenu, int nPos);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetMenuString(IntPtr hMenu, uint uID, StringBuilder sb, int max, uint flags);
  [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr hWnd, uint msg, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool IsWindowEnabled(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int X, int Y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint flags, uint dx, uint dy, uint data, UIntPtr extraInfo);
  public static void ClickAt(int x, int y) {
    SetCursorPos(x, y);
    System.Threading.Thread.Sleep(120);
    mouse_event(0x0002, 0, 0, 0, UIntPtr.Zero);
    System.Threading.Thread.Sleep(40);
    mouse_event(0x0004, 0, 0, 0, UIntPtr.Zero);
  }
  public static bool ClickButton(IntPtr parent, string label) {
    IntPtr found = IntPtr.Zero;
    EnumChildWindows(parent, delegate(IntPtr h, IntPtr l) {
      if (!IsWindowVisible(h) || !IsWindowEnabled(h)) return true;
      var sb = new StringBuilder(128);
      GetWindowText(h, sb, 128);
      if (sb.ToString().Replace("&", "").ToLowerInvariant().Contains(label.ToLowerInvariant())) {
        found = h;
        return false;
      }
      return true;
    }, IntPtr.Zero);
    if (found == IntPtr.Zero) return false;
    return PostMessage(found, 0x00F5, IntPtr.Zero, IntPtr.Zero);
  }
  public static bool ClickMenu(IntPtr window, string label) {
    IntPtr menu = GetMenu(window);
    if (menu == IntPtr.Zero) return false;
    int subs = GetMenuItemCount(menu);
    for (int i = 0; i < subs; i++) {
      IntPtr sub = GetSubMenu(menu, i);
      if (sub == IntPtr.Zero) continue;
      int items = GetMenuItemCount(sub);
      for (int j = 0; j < items; j++) {
        uint id = GetMenuItemID(sub, j);
        var sb = new StringBuilder(128);
        GetMenuString(sub, id, sb, 128, 0x0400);
        if (sb.ToString().Replace("&", "").ToLowerInvariant().Contains(label.ToLowerInvariant())) {
          PostMessage(window, 0x0111, (IntPtr)id, IntPtr.Zero);
          return true;
        }
      }
    }
    return false;
  }
  public static IntPtr FindChildByText(IntPtr parent, string text) {
    IntPtr found = IntPtr.Zero;
    EnumChildWindows(parent, delegate(IntPtr h, IntPtr l) {
      if (!IsWindowVisible(h) || !IsWindowEnabled(h)) return true;
      var sb = new StringBuilder(128);
      GetWindowText(h, sb, 128);
      if (sb.ToString().Replace("&", "").ToLowerInvariant().Contains(text.ToLowerInvariant())) {
        found = h;
        return false;
      }
      return true;
    }, IntPtr.Zero);
    return found;
  }
  public static IntPtr FindBottomEdit(IntPtr parent) {
    IntPtr found = IntPtr.Zero;
    int best = -1;
    EnumChildWindows(parent, delegate(IntPtr h, IntPtr l) {
      if (!IsWindowVisible(h) || !IsWindowEnabled(h)) return true;
      var sb = new StringBuilder(128);
      GetClassName(h, sb, 128);
      if (sb.ToString() != "Edit") return true;
      RECT rect;
      if (!GetWindowRect(h, out rect)) return true;
      if (rect.Top > best) { best = rect.Top; found = h; }
      return true;
    }, IntPtr.Zero);
    return found;
  }
  public static IntPtr FindTopWindow(string title) {
    IntPtr found = IntPtr.Zero;
    EnumWindows(delegate(IntPtr h, IntPtr l) {
      if (!IsWindowVisible(h)) return true;
      var sb = new StringBuilder(256);
      GetWindowText(h, sb, 256);
      if (sb.ToString() == title) { found = h; return false; }
      return true;
    }, IntPtr.Zero);
    return found;
  }
  public static void TypeInto(IntPtr edit, string text) {
    SetWindowText(edit, "");
    foreach (char c in text) SendMessage(edit, 0x0102, (IntPtr)c, (IntPtr)1);
  }
  public static void Wheel(int delta) {
    mouse_event(0x0800, 0, 0, unchecked((uint)delta), UIntPtr.Zero);
  }
  public static void PressF1(IntPtr window) {
    PostMessage(window, 0x0100, (IntPtr)0x70, IntPtr.Zero);
    PostMessage(window, 0x0101, (IntPtr)0x70, IntPtr.Zero);
  }
}
"@
function Log($text) { "$(Get-Date -Format o) $text" | Add-Content "$out\boot.log" }
function UiaButton($label, [switch]$Exact) {
  Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes -ErrorAction SilentlyContinue
  $root = [System.Windows.Automation.AutomationElement]::RootElement
  $buttonCondition = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::Button)
  $menuItemCondition = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::MenuItem)
  $linkCondition = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::Hyperlink)
  $condition = New-Object System.Windows.Automation.OrCondition($buttonCondition, $menuItemCondition, $linkCondition)
  $buttons = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, $condition)
  foreach ($button in $buttons) {
    if ($Exact) {
      if ($button.Current.Name -eq $label) { return $button }
    } elseif ($button.Current.Name -eq $label -or $button.Current.Name -like "*$label*") { return $button }
  }
  return $null
}
function UiaClick($label, [switch]$Exact) {
  for ($attempt = 0; $attempt -lt 20; $attempt++) {
    $button = UiaButton $label -Exact:$Exact
    if ($null -ne $button) {
      Log "UIA click: $($button.Current.ControlType.ProgrammaticName)|$($button.Current.Name)"
      try {
        $pattern = $button.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern)
        $pattern.Invoke()
        return $true
      } catch {
        Log "UIA click error: $($_.Exception.Message)"
        $rect = $button.Current.BoundingRectangle
        if (-not $rect.IsEmpty -and $rect.Width -gt 0 -and $rect.Height -gt 0) {
          $x = [int]($rect.Left + $rect.Width / 2)
          $y = [int]($rect.Top + $rect.Height / 2)
          [Win]::ClickAt($x, $y)
          Log "UIA mouse click at $x,$y"
          return $true
        }
      }
    }
    Start-Sleep -Milliseconds 500
  }
  Log "UIA button missing: $label"
  return $false
}
function UiaClickInWindow($hwnd, $label) {
  Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes -ErrorAction SilentlyContinue
  $root = [System.Windows.Automation.AutomationElement]::FromHandle($hwnd)
  if ($null -eq $root) { return $false }
  $condition = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::Button)
  for ($attempt = 0; $attempt -lt 20; $attempt++) {
    $buttons = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, $condition)
    foreach ($b in $buttons) {
      if ($b.Current.Name -ne $label) { continue }
      Log "UIA window click: $($b.Current.ControlType.ProgrammaticName)|$($b.Current.Name)"
      try {
        $pattern = $b.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern)
        $pattern.Invoke()
        return $true
      } catch {
        Log "UIA window click error: $($_.Exception.Message)"
        $rect = $b.Current.BoundingRectangle
        if (-not $rect.IsEmpty -and $rect.Width -gt 0 -and $rect.Height -gt 0) {
          $x = [int]($rect.Left + $rect.Width / 2)
          $y = [int]($rect.Top + $rect.Height / 2)
          [Win]::ClickAt($x, $y)
          Log "UIA window mouse click at $x,$y"
          return $true
        }
      }
    }
    Start-Sleep -Milliseconds 500
  }
  Log "UIA window button missing: $label"
  return $false
}
function SetFolder($title, $path) {
  $dlg = [IntPtr]::Zero
  for ($i = 0; $i -lt 20 -and $dlg -eq [IntPtr]::Zero; $i++) {
    $dlg = [Win]::FindTopWindow($title)
    if ($dlg -eq [IntPtr]::Zero) { Start-Sleep -Milliseconds 500 }
  }
  if ($dlg -eq [IntPtr]::Zero) { Log "folder dialog not found: $title"; return $false }
  Start-Sleep -Milliseconds 500
  $edit = [Win]::FindBottomEdit($dlg)
  $button = [Win]::FindChildByText($dlg, 'Select Folder')
  if ($edit -eq [IntPtr]::Zero -or $button -eq [IntPtr]::Zero) {
    Log "folder dialog controls missing: edit=$edit button=$button"
    return $false
  }
  [Win]::TypeInto($edit, $path)
  Start-Sleep -Milliseconds 300
  Log "folder typed: title=$title edit=$edit button=$button path=$path"
  [Win]::PostMessage($edit, 0x0100, [IntPtr]13, [IntPtr]::Zero) | Out-Null
  [Win]::PostMessage($edit, 0x0101, [IntPtr]13, [IntPtr]::Zero) | Out-Null
  Start-Sleep -Milliseconds 500
  if ([Win]::FindTopWindow($title) -eq [IntPtr]::Zero) {
    Log 'folder picker closed after Enter'
    return $true
  }
  $clicked = [Win]::ClickButton($dlg, 'Select Folder')
  Log "folder select click: $clicked"
  return $clicked
}
function Shot($name) {
  $bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $bitmap = New-Object System.Drawing.Bitmap $bounds.Width, $bounds.Height
  [System.Drawing.Graphics]::FromImage($bitmap).CopyFromScreen($bounds.Location, [System.Drawing.Point]::Empty, $bounds.Size)
  $bitmap.Save("$out\$name")
}
function Focus($proc) {
  try { (New-Object -ComObject WScript.Shell).AppActivate($proc.Id) | Out-Null } catch {}
  Start-Sleep -Milliseconds 400
}
function WaitWindow($proc, $seconds) {
  for ($i = 0; $i -lt $seconds * 2; $i++) {
    $proc.Refresh()
    if ($proc.MainWindowHandle -ne 0) { return }
    Start-Sleep -Milliseconds 500
  }
}
function WaitLog($path, $pattern, $seconds) {
  for ($i = 0; $i -lt $seconds; $i++) {
    if ((Test-Path $path) -and (Select-String -Path $path -Pattern $pattern -Quiet -ErrorAction SilentlyContinue)) { return $true }
    Start-Sleep 1
  }
  return $false
}
function MatchCount($path, $pattern) {
  if (-not (Test-Path $path)) { return 0 }
  return @(Select-String -Path $path -Pattern $pattern -ErrorAction SilentlyContinue).Count
}
function WaitCount($path, $pattern, $count, $seconds) {
  for ($i = 0; $i -lt $seconds; $i++) {
    if ((MatchCount $path $pattern) -ge $count) { return $true }
    Start-Sleep 1
  }
  return $false
}
function CloseApp {
  Get-Process 'empire-architect' -ErrorAction SilentlyContinue | ForEach-Object { $_.CloseMainWindow() | Out-Null }
  for ($i = 0; $i -lt 20; $i++) {
    if (-not (Get-Process 'empire-architect' -ErrorAction SilentlyContinue)) { return }
    Start-Sleep -Milliseconds 500
  }
  Get-Process 'empire-architect' -ErrorAction SilentlyContinue | Stop-Process -Force
  Start-Sleep 1
}
function Blocks {
  Get-WinEvent -LogName 'Microsoft-Windows-CodeIntegrity/Operational' -MaxEvents 200 -ErrorAction SilentlyContinue |
    Where-Object { $_.Id -in 3033, 3034, 3076, 3077, 3089 } | Select-Object -First 6 |
    ForEach-Object { Log "code integrity event $($_.Id): $(($_.Message -split [Environment]::NewLine)[0])" }
}
function CopyState {
  $data = "$env:LOCALAPPDATA\local.empire-architect"
  foreach ($name in 'app.log', 'generator.log', 'current.json', 'settings.json', 'window.json') {
    Copy-Item "$data\$name" "$out\$name" -ErrorAction SilentlyContinue
  }
  foreach ($name in 'app.log', 'generator.log') {
    Copy-Item "$env:TEMP\Empire Architect\$name" "$out\fallback-$name" -ErrorAction SilentlyContinue
  }
  foreach ($name in 'app.log.1', 'generator.log.1') {
    Copy-Item "$data\$name" "$out\$name" -ErrorAction SilentlyContinue
  }
  $uninstall = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\Empire Architect'
  if (Test-Path $uninstall) {
    $key = Get-ItemProperty $uninstall
    Log "uninstall entry: name=$($key.DisplayName) version=$($key.DisplayVersion) publisher=$($key.Publisher) icon=$($key.DisplayIcon) sizeKB=$($key.EstimatedSize)"
  } else {
    Log 'uninstall entry: missing'
  }
}
function Install($name) {
  $started = Get-Date
  $setup = Start-Process "$env:TEMP\$name" -ArgumentList '/S' -PassThru
  $null = $setup.Handle
  $setup.WaitForExit()
  Log "$name exit $($setup.ExitCode) after $([int]((Get-Date) - $started).TotalSeconds) s"
}
function UserFiles($copy) {
  $user = "$env:USERPROFILE\Documents\Paradox Interactive\Stellaris"
  New-Item -ItemType Directory -Force "$user\mod" | Out-Null
  if ($copy) {
    Copy-Item 'C:\lab\userdir\dlc_load.json', 'C:\lab\userdir\user_empire_designs_v3.4.txt' $user
    Copy-Item 'C:\lab\userdir\mod\*.mod' "$user\mod"
  }
}

$install = "$env:LOCALAPPDATA\Empire Architect"
$exe = "$install\empire-architect.exe"
$data = "$env:LOCALAPPDATA\local.empire-architect"
$appLog = "$data\app.log"
Log "Windows $([Environment]::OSVersion.VersionString)"
foreach ($tool in 'python', 'python3', 'py', 'node', 'npm') {
  $found = Get-Command $tool -ErrorAction SilentlyContinue
  Log "$tool on PATH: $(if ($found) { $found.Source } else { 'no' })"
}
$webview = 'SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'
foreach ($hive in 'HKLM:', 'HKCU:') {
  Log "WebView2 runtime in $($hive): $((Get-ItemProperty "$hive\$webview" -ErrorAction SilentlyContinue).pv)"
}
$policy = 'HKLM:\SYSTEM\CurrentControlSet\Control\CI\Policy'
Log "Smart App Control state (0 off, 1 on, 2 evaluation): $((Get-ItemProperty $policy -ErrorAction SilentlyContinue).VerifiedAndReputablePolicyState)"
Set-ItemProperty $policy VerifiedAndReputablePolicyState 0
$refresh = & "$env:SystemRoot\System32\CiTool.exe" --refresh --json 2>&1
Log "Smart App Control turned off; CiTool refresh: $($refresh -join ' ')"
"""

MAIN = r"""
UserFiles $true
Copy-Item 'C:\lab\setup.exe' "$env:TEMP\setup.exe"
$started = Get-Date
$setup = Start-Process "$env:TEMP\setup.exe" -PassThru
WaitWindow $setup 20
Start-Sleep 2
Shot 'installer-welcome.png'
Log "welcome click: $([Win]::ClickButton($setup.MainWindowHandle, 'Next'))"
Start-Sleep 2
Shot 'installer-folder.png'
Log "folder click: $([Win]::ClickButton($setup.MainWindowHandle, 'Next'))"
Start-Sleep 1
Shot 'installer-installing.png'
Start-Sleep 7
Shot 'installer-complete.png'
$clicked = $false
for ($i = 0; $i -lt 20 -and -not $clicked; $i++) {
  $clicked = [Win]::ClickButton($setup.MainWindowHandle, 'Next')
  if (-not $clicked) { Start-Sleep 1 }
}
Log "complete next click: $clicked"
Start-Sleep 2
Shot 'installer-finish.png'
$clicked = $false
for ($i = 0; $i -lt 20 -and -not $clicked; $i++) {
  $clicked = [Win]::ClickButton($setup.MainWindowHandle, 'Finish')
  if (-not $clicked) { Start-Sleep 1 }
}
Log "finish click: $clicked"
Start-Sleep 1
$setup.Kill()
$setup.WaitForExit(5000)
Log "installer closed after $([int]((Get-Date) - $started).TotalSeconds) s"
for ($i = 0; $i -lt 60 -and -not (Test-Path $exe); $i++) { Start-Sleep 1 }
Log "installed after $([int]((Get-Date) - $started).TotalSeconds) s: $(Test-Path $exe)"
Install 'setup.exe'
Start-Sleep 2
Log "installed files: $([math]::Round((Get-ChildItem $install -Recurse -File -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum / 1MB, 1)) MB"
$vi = (Get-Item $exe).VersionInfo
Log "exe version: file=$($vi.FileVersion) product=$($vi.ProductVersion) description=$($vi.FileDescription) company=$($vi.CompanyName) copyright=$($vi.LegalCopyright) productName=$($vi.ProductName)"
$startLink = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Empire Architect.lnk"
$deskLink = "$env:USERPROFILE\Desktop\Empire Architect.lnk"
Log "start menu shortcut: $(Test-Path $startLink); desktop shortcut: $(Test-Path $deskLink)"
CopyState
Shot 'installed.png'

Start-Process $exe
for ($i = 0; $i -lt 60 -and -not (Get-Process 'empire-architect' -ErrorAction SilentlyContinue); $i++) { Start-Sleep 1 }
Log "app process: $((Get-Process 'empire-architect' -ErrorAction SilentlyContinue | Select-Object -First 1).Id)"
Start-Sleep 8
Shot 'progress.png'
Log "app processes after 8 s: $((Get-Process 'empire-architect', 'planner-core', 'msedgewebview2' -ErrorAction SilentlyContinue | Group-Object Name | ForEach-Object { "$($_.Name) $($_.Count)" }) -join ', ')"
Blocks
WaitLog $appLog 'Planner loaded|Build failed' 600
Start-Sleep 4
Shot 'planner.png'
Log "planner about click: $(UiaClick 'About Empire Architect')"
Start-Sleep 2
Shot 'planner-about.png'
Log "ethics click: $(UiaClick 'Choose ethics')"
Start-Sleep 2
Shot 'ethics-wheel.png'
CopyState

$app = Get-Process 'empire-architect' -ErrorAction SilentlyContinue | Select-Object -First 1
if ($app) {
  $app.Refresh()
  $hwnd = $app.MainWindowHandle
  [Win]::MoveWindow($hwnd, 120, 100, 1180, 760, $true) | Out-Null
  Start-Sleep 1
  $rect = New-Object Win+RECT
  [Win]::GetWindowRect($hwnd, [ref]$rect) | Out-Null
  Log "moved window: $($rect.Left),$($rect.Top) $($rect.Right - $rect.Left)x$($rect.Bottom - $rect.Top)"
  [Win]::PressF1($app.MainWindowHandle)
  Log 'about opened with F1'
  Start-Sleep 3
  Shot 'about.png'
  $about = [Win]::FindTopWindow('About Empire Architect')
  if ($about -ne [IntPtr]::Zero) { $menu = [Win]::GetMenu($about); Log "about window: hwnd=$about menu=$menu items=$([Win]::GetMenuItemCount($menu))" } else { Log 'about window not found' }
  Get-Process 'empire-architect' -ErrorAction SilentlyContinue | ForEach-Object { $_.CloseMainWindow() | Out-Null }
  Start-Sleep 1
}
CloseApp
Start-Sleep 2
Copy-Item "$data\window.json" "$out\window.json" -ErrorAction SilentlyContinue
if (Test-Path $appLog) { Add-Content $appLog ('rotation-test ' + ('x' * 1050000)) }
$a = Start-Process $exe -PassThru
Start-Sleep 4
Shot 'second-run.png'
WaitLog $appLog 'Planner loaded' 120
Log "second run planner loads: $(MatchCount $appLog 'Planner loaded'), app log lines $((Get-Content $appLog).Count), rotated=$(Test-Path "$data\app.log.1")"
$app = Get-Process 'empire-architect' -ErrorAction SilentlyContinue | Select-Object -First 1
if ($app) {
  $app.Refresh()
  $rect = New-Object Win+RECT
  [Win]::GetWindowRect($app.MainWindowHandle, [ref]$rect) | Out-Null
  Log "restored window: $($rect.Left),$($rect.Top) $($rect.Right - $rect.Left)x$($rect.Bottom - $rect.Top)"
}
CloseApp
Start-Sleep 2
$uninstall = "$install\uninstall.exe"
Start-Process $uninstall -ArgumentList '/S' | Out-Null
for ($i = 0; $i -lt 60 -and (Test-Path $exe); $i++) { Start-Sleep 1 }
Start-Sleep 2
Log "after uninstall: exe=$(Test-Path $exe) installDir=$(Test-Path $install) startMenu=$(Test-Path $startLink) desktop=$(Test-Path $deskLink) data=$(Test-Path $data)"
CopyState
"""

UPGRADE = r"""
UserFiles $true
Copy-Item 'C:\lab\setup-pre.exe' "$env:TEMP\setup-pre.exe"
Copy-Item 'C:\lab\setup.exe' "$env:TEMP\setup.exe"
Install 'setup-pre.exe'
Log "pre install exe: $(Test-Path $exe)"
$vi = (Get-Item $exe).VersionInfo
Log "pre exe version: file=$($vi.FileVersion) product=$($vi.ProductVersion)"
CopyState
Start-Process $exe
WaitLog $appLog 'Planner loaded' 600
Start-Sleep 3
Log "pre species click: $(UiaClick 'Humanoid' -Exact)"
Start-Sleep 2
Shot 'pre-build.png'
CloseApp
$copy = "$data\planner-builds\app.json"
Log "pre builds copy: $(Test-Path $copy)"
$preLoads = MatchCount $appLog 'Planner loaded'
Copy-Item "$data\current.json" "$out\pre-current.json" -ErrorAction SilentlyContinue
Set-Content "$data\keep-me.txt" 'user data kept across upgrade'
Log "pre user data: marker=$(Test-Path "$data\keep-me.txt") profile=$(Test-Path "$data\EBWebView") current=$(Test-Path "$data\current.json")"
$preLogs = (Get-Content $appLog -ErrorAction SilentlyContinue).Count
$preBuilds = MatchCount $appLog 'Built '
$preHash = (Get-Content "$data\current.json" -Raw | ConvertFrom-Json).hash
Log "pre builds=$preBuilds hash=$preHash"
Install 'setup.exe'
Log "final install exe: $(Test-Path $exe)"
$vi = (Get-Item $exe).VersionInfo
Log "final exe version: file=$($vi.FileVersion) product=$($vi.ProductVersion)"
CopyState
Log "after upgrade data: marker=$(Test-Path "$data\keep-me.txt") profile=$(Test-Path "$data\EBWebView") current=$(Test-Path "$data\current.json")"
$postHash = (Get-Content "$data\current.json" -Raw | ConvertFrom-Json).hash
Log "pre current json kept: $($preHash -eq $postHash)"
Start-Process $exe
WaitCount $appLog 'Planner loaded' ($preLoads + 1) 600
Start-Sleep 3
Shot 'upgrade-rebuild.png'
Copy-Item $copy "$out\builds-after-upgrade.json" -ErrorAction SilentlyContinue
Log "builds copy after upgrade: $(Test-Path $copy)"
Log "species click: $(UiaClick 'Avian' -Exact)"
Start-Sleep 2
Shot 'upgrade-edited.png'
Copy-Item $copy "$out\builds-after-edit.json" -ErrorAction SilentlyContinue
Log "encyclopedia click: $(UiaClick 'Encyclopedia' -Exact)"
Start-Sleep 3
Shot 'encyclopedia-open.png'
Log "origins click: $(UiaClick 'Origins')"
Start-Sleep 2
Shot 'encyclopedia-origins.png'
Log "review click: $(UiaClick 'Review')"
Start-Sleep 2
Shot 'review.png'
Log "upgrade builds before=$preBuilds after=$((MatchCount $appLog 'Built ')) marker=$(Test-Path "$data\keep-me.txt")"
CopyState
CloseApp
"""

CRASH = r"""
UserFiles $true
Copy-Item 'C:\lab\setup.exe' "$env:TEMP\setup.exe"
Install 'setup.exe'
Copy-Item "$env:SystemRoot\System32\whoami.exe" "$install\core\planner-core.exe" -Force
Start-Process $exe
Start-Sleep 10
Shot 'crash-error.png'
WaitLog $appLog 'Build failed' 30
Start-Sleep 2
Shot 'crash-error-ready.png'
Log "crash app processes: $((Get-Process 'empire-architect', 'planner-core' -ErrorAction SilentlyContinue | Group-Object Name | ForEach-Object { "$($_.Name) $($_.Count)" }) -join ', ')"
CopyState
CloseApp
"""

MISSING = r"""
UserFiles $false
Copy-Item 'C:\lab\setup.exe' "$env:TEMP\setup.exe"
Install 'setup.exe'
Start-Process $exe
Start-Sleep 10
Shot 'missing-user.png'
CopyState
Log "missing app processes: $((Get-Process 'empire-architect' -ErrorAction SilentlyContinue | Group-Object Name | ForEach-Object { "$($_.Name) $($_.Count)" }) -join ', ')"
CloseApp
"""

READONLY = r"""
UserFiles $true
Copy-Item 'C:\lab\setup.exe' "$env:TEMP\setup.exe"
Install 'setup.exe'
New-Item -ItemType Directory -Force $data | Out-Null
$me = "$env:USERDOMAIN\$env:USERNAME"
icacls $data /inheritance:r /grant:r "*S-1-5-32-544:(OI)(CI)F" /grant:r "*S-1-5-18:(OI)(CI)F" /grant:r "${me}:(OI)(CI)RX" /deny "${me}:(OI)(CI)(W,D)" | Out-Null
try {
  Set-Content "$data\probe.txt" 'x' -ErrorAction Stop
  Log 'readonly write probe: allowed'
  Remove-Item "$data\probe.txt" -Force -ErrorAction SilentlyContinue
} catch {
  Log 'readonly write probe: denied'
}
Start-Process $exe
Start-Sleep 10
Shot 'readonly-error.png'
Log "readonly app processes: $((Get-Process 'empire-architect', 'msedgewebview2' -ErrorAction SilentlyContinue | Group-Object Name | ForEach-Object { "$($_.Name) $($_.Count)" }) -join ', ')"
CopyState
CloseApp
"""

NOTFOUND = r"""
Copy-Item 'C:\lab\setup.exe' "$env:TEMP\setup.exe"
Install 'setup.exe'
Log "notfound game folder: $(Test-Path 'C:\Program Files (x86)\Steam\steamapps\common\Stellaris') user file: $(Test-Path "$env:USERPROFILE\Documents\Paradox Interactive\Stellaris\dlc_load.json")"
$seed = "$data\builds\seed"
New-Item -ItemType Directory -Force $seed | Out-Null
Set-Content "$seed\data.js" 'var DATA = { version: "v4.6.2", playset: [] };' -Encoding UTF8
$current = @{
  build = 'seed'; hash = 'seed'; seconds = 1; icons = 0; mods = @();
  gameVersion = 'v4.6.2'; gameRoot = ''; userDir = ''; builtAt = '2026-01-01T00:00:00Z'
} | ConvertTo-Json
Set-Content "$data\current.json" $current -Encoding UTF8
Start-Process $exe
Start-Sleep 8
Shot 'missing-game.png'
CopyState
Log "missing-game app processes: $((Get-Process 'empire-architect', 'msedgewebview2' -ErrorAction SilentlyContinue | Group-Object Name | ForEach-Object { "$($_.Name) $($_.Count)" }) -join ', ')"
Log "sandbox map: game=$(Test-Path 'C:\gamefiles') pop_jobs=$(Test-Path 'C:\gamefiles\common\pop_jobs') exe=$(Test-Path 'C:\gamefiles\stellaris.exe') userdir=$(Test-Path 'C:\lab\userdir\dlc_load.json')"
Log "choose game click: $(UiaClick 'Choose the Stellaris folder')"
$chosenGame = SetFolder 'Choose the Stellaris installation folder' 'C:\gamefiles'
Start-Sleep 2
Shot 'missing-after-game.png'
$settingsAfterGame = Get-Content "$data\settings.json" -Raw -ErrorAction SilentlyContinue
Log "chosen game: $chosenGame settings=$settingsAfterGame"
if ($settingsAfterGame -match 'gamefiles') {
  Log "choose user click: $(UiaClick 'Choose the user folder')"
  $chosenUser = SetFolder 'Choose the Stellaris user folder' 'C:\lab\userdir'
  Start-Sleep 2
  $settingsAfterUser = Get-Content "$data\settings.json" -Raw -ErrorAction SilentlyContinue
  Log "chosen user: $chosenUser settings=$settingsAfterUser"
  if ($settingsAfterUser -match 'userdir') {
    WaitLog $appLog 'Planner loaded|Build failed' 300
    Start-Sleep 4
    Shot 'notfound-recovered.png'
    CopyState
    Log "recovered app log: $(Get-Content $appLog -Raw -ErrorAction SilentlyContinue)"
  }
}
Log "notfound app processes: $((Get-Process 'empire-architect' -ErrorAction SilentlyContinue | Group-Object Name | ForEach-Object { "$($_.Name) $($_.Count)" }) -join ', ')"
CloseApp
"""

UNKNOWN = r"""
UserFiles $true
Copy-Item 'C:\lab\setup.exe' "$env:TEMP\setup.exe"
Install 'setup.exe'
$seed = "$data\builds\seed"
New-Item -ItemType Directory -Force $seed | Out-Null
Set-Content "$seed\data.js" 'var DATA = { version: "v4.6.2", playset: [] };' -Encoding UTF8
$current = @{
  build = 'seed'; hash = 'seed'; seconds = 1; icons = 0; mods = @();
  gameVersion = 'v4.6.2'; gameRoot = ''; userDir = ''; builtAt = '2026-01-01T00:00:00Z'
} | ConvertTo-Json
Set-Content "$data\current.json" $current -Encoding UTF8
Set-Content "$install\planner\index.html" '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=/missing-page"><title>Opening</title>' -Encoding UTF8
Start-Process $exe
Start-Sleep 8
Shot 'not-found.png'
CopyState
Log "unknown app processes: $((Get-Process 'empire-architect', 'msedgewebview2' -ErrorAction SilentlyContinue | Group-Object Name | ForEach-Object { "$($_.Name) $($_.Count)" }) -join ', ')"
CloseApp
"""

UPDATE = r"""
UserFiles $true
Copy-Item 'C:\lab\setup.exe' "$env:TEMP\setup.exe"
Install 'setup.exe'
$gameSrc = 'C:\Program Files (x86)\Steam\steamapps\common\Stellaris'
$gameDst = "$env:LOCALAPPDATA\gamecopy"
New-Item -ItemType Directory -Force $gameDst | Out-Null
Get-ChildItem -Force $gameSrc | ForEach-Object {
  $target = Join-Path $gameDst $_.Name
  if ($_.PSIsContainer) {
    cmd /c mklink /J "`"$target`"" "`"$($_.FullName)`"" | Out-Null
  } else {
    Copy-Item $_.FullName $target -Force
  }
}
Log "game copy launcher: $(Test-Path "$gameDst\launcher-settings.json") common: $(Test-Path "$gameDst\common\pop_jobs") root: $(Get-ChildItem $gameDst | Measure-Object | Select-Object -ExpandProperty Count)"
$env:STELLARIS_GAME_ROOT = $gameDst
Start-Process $exe
WaitLog $appLog 'Planner loaded' 600
Start-Sleep 3
CloseApp
$buildsBefore = MatchCount $appLog 'Built '
$launcher = Get-Content "$gameDst\launcher-settings.json" -Raw | ConvertFrom-Json
$launcher.rawVersion = 'v4.7.0'
$launcher | ConvertTo-Json -Depth 20 | Set-Content "$gameDst\launcher-settings.json" -Encoding UTF8
Log "game launcher updated to v4.7.0; builds before=$buildsBefore"
Start-Process $exe
Start-Sleep 8
Shot 'update-rebuilding.png'
WaitCount $appLog 'Built ' ($buildsBefore + 1) 600
Start-Sleep 3
Shot 'update-rebuilt.png'
Log "after update builds=$((MatchCount $appLog 'Built ')) version=$((Get-Content "$data\current.json" -Raw | ConvertFrom-Json).gameVersion)"
CopyState
CloseApp
"""

CHROME = r"""
UserFiles $true
Copy-Item 'C:\lab\setup.exe' "$env:TEMP\setup.exe"
Install 'setup.exe'
Start-Process $exe
WaitLog $appLog 'Planner loaded' 600
Start-Sleep 4
$app = Get-Process 'empire-architect' -ErrorAction SilentlyContinue | Select-Object -First 1
if ($app) {
  $app.Refresh()
  $hwnd = $app.MainWindowHandle
  $rect = New-Object Win+RECT
  [Win]::GetWindowRect($hwnd, [ref]$rect) | Out-Null
  Log "normal window: $($rect.Left),$($rect.Top) $($rect.Right - $rect.Left)x$($rect.Bottom - $rect.Top)"
}
Shot 'header-normal.png'
Log "app menu click: $(UiaClick 'App menu' -Exact)"
Start-Sleep 1
Shot 'app-menu.png'
Log "menu about click: $(UiaClick 'About' -Exact)"
$about = [IntPtr]::Zero
for ($i = 0; $i -lt 20 -and $about -eq [IntPtr]::Zero; $i++) {
  Start-Sleep -Milliseconds 500
  $about = [Win]::FindTopWindow('About Empire Architect')
}
Log "about window from menu: $about"
if ($about -ne [IntPtr]::Zero) {
  Start-Sleep 1
  Shot 'about-window.png'
  Log "about close click: $(UiaClickInWindow $about 'Close')"
  Start-Sleep 1
  Log "about closed: $([Win]::FindTopWindow('About Empire Architect') -eq [IntPtr]::Zero)"
}
$loadedBefore = MatchCount $appLog 'Planner loaded'
Log "app menu for reload: $(UiaClick 'App menu' -Exact)"
Start-Sleep 1
Log "menu reload click: $(UiaClick 'Reload' -Exact)"
Log "reload logged: $(WaitCount $appLog 'Planner loaded' ($loadedBefore + 1) 20)"
Start-Sleep 2
if ($app) {
  $app.Refresh()
  $hwnd = $app.MainWindowHandle
  $bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  Log "app menu for full screen: $(UiaClick 'App menu' -Exact)"
  Start-Sleep 1
  Log "full screen click: $(UiaClick 'Full screen' -Exact)"
  Start-Sleep 2
  $rect = New-Object Win+RECT
  [Win]::GetWindowRect($hwnd, [ref]$rect) | Out-Null
  Log "full screen window: $($rect.Left),$($rect.Top) $($rect.Right - $rect.Left)x$($rect.Bottom - $rect.Top) screen=$($bounds.Width)x$($bounds.Height)"
  Log "app menu for restore: $(UiaClick 'App menu' -Exact)"
  Start-Sleep 1
  Log "full screen off click: $(UiaClick 'Full screen' -Exact)"
  Start-Sleep 2
  [Win]::GetWindowRect($hwnd, [ref]$rect) | Out-Null
  Log "restored window: $($rect.Left),$($rect.Top) $($rect.Right - $rect.Left)x$($rect.Bottom - $rect.Top)"
  Log "maximize: $([Win]::ShowWindow($hwnd, 3))"
  Start-Sleep 2
  $rect = New-Object Win+RECT
  [Win]::GetWindowRect($hwnd, [ref]$rect) | Out-Null
  $bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  Log "maximized window: $($rect.Left),$($rect.Top) $($rect.Right - $rect.Left)x$($rect.Bottom - $rect.Top) screen=$($bounds.Width)x$($bounds.Height)"
}
Shot 'header-maximized.png'
CopyState
Log "app menu for exit: $(UiaClick 'App menu' -Exact)"
Start-Sleep 1
Log "menu exit click: $(UiaClick 'Exit' -Exact)"
for ($i = 0; $i -lt 20; $i++) {
  if (-not (Get-Process 'empire-architect' -ErrorAction SilentlyContinue)) { Log "app exited from menu after $i half-seconds"; break }
  Start-Sleep -Milliseconds 500
}
Log "app processes after exit: $((Get-Process 'empire-architect', 'planner-core' -ErrorAction SilentlyContinue | Group-Object Name | ForEach-Object { "$($_.Name) $($_.Count)" }) -join ', ')"
Start-Process explorer.exe -ArgumentList 'C:\Windows'
Start-Sleep 3
Shot 'native-app.png'
"""

STEPS = r"""
UserFiles $true
Copy-Item 'C:\lab\setup.exe' "$env:TEMP\setup.exe"
Install 'setup.exe'
function LogWindow($label) {
  $app = Get-Process 'empire-architect' -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($app) {
    $app.Refresh()
    $hwnd = $app.MainWindowHandle
    $rect = New-Object Win+RECT
    [Win]::GetWindowRect($hwnd, [ref]$rect) | Out-Null
    $menu = [Win]::GetMenu($hwnd)
    Log "${label} window: $($rect.Left),$($rect.Top) $($rect.Right - $rect.Left)x$($rect.Bottom - $rect.Top) menu=$menu"
    if ($menu -ne [IntPtr]::Zero) { Log "${label} FAILED: the main window has a native menu bar" }
  }
}
function ListButtons($label) {
  Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes -ErrorAction SilentlyContinue
  $root = [System.Windows.Automation.AutomationElement]::RootElement
  $condition = New-Object System.Windows.Automation.PropertyCondition([System.Windows.Automation.AutomationElement]::ControlTypeProperty, [System.Windows.Automation.ControlType]::Button)
  $buttons = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, $condition)
  $names = @($buttons | ForEach-Object { $_.Current.Name }) -join ' | '
  Log "${label} buttons: $names"
}
function ClickUiaMouse($label) {
  $button = UiaButton $label -Exact
  if ($null -eq $button) { $button = UiaButton $label }
  if ($null -eq $button) { Log "UIA mouse target missing: $label"; return $false }
  $rect = $button.Current.BoundingRectangle
  if ($rect.IsEmpty -or $rect.Width -le 0 -or $rect.Height -le 0) { Log "UIA mouse target empty: $label"; return $false }
  $x = [int]($rect.Left + $rect.Width / 2)
  $y = [int]($rect.Top + $rect.Height / 2)
  Log "UIA mouse click '$label' at $x,$y rect=$($rect.Left),$($rect.Top),$($rect.Width),$($rect.Height)"
  [Win]::ClickAt($x, $y)
  return $true
}
function WalkSteps($prefix) {
  ListButtons $prefix
  Shot "${prefix}-1-species.png"
  UiaClick 'Humanoid' -Exact | Out-Null
  Start-Sleep 1
  $i = 2
  foreach ($label in 'Next: Origin', 'Next: Ethics & authority', 'Next: Civics', 'Next: Review') {
    $clicked = UiaClick $label -Exact
    if (-not $clicked) { $clicked = UiaClick $label }
    Start-Sleep 2
    Log "${prefix} click '$label' -> $clicked"
    if ($label -eq 'Next: Origin') {
      ListButtons "${prefix}-origin"
      UiaClick 'Prosperous Unification' -Exact | Out-Null
      Start-Sleep 1
    }
    if ($label -eq 'Next: Ethics & authority') {
      ListButtons "${prefix}-ethics"
      UiaClick 'Materialist' | Out-Null
      Start-Sleep 1
    }
    if ($label -eq 'Next: Civics') {
      ListButtons "${prefix}-civics"
      UiaClick 'Add Anglers' -Exact | Out-Null
      Start-Sleep 1
      UiaClick 'Add Ascended Meritocracy' -Exact | Out-Null
      Start-Sleep 1
      [Win]::SetCursorPos(700, 400) | Out-Null
      Start-Sleep -Milliseconds 200
      [Win]::Wheel(-600)
      Start-Sleep 1
      Log "${prefix} scrolled civics"
    }
    Shot "${prefix}-$i-after.png"
    $i++
  }
  ListButtons "${prefix}-review"
}
Start-Process $exe
WaitLog $appLog 'Planner loaded' 600
Start-Sleep 4
LogWindow 'steps-normal'
WalkSteps 'steps-normal' $false
LogWindow 'steps-before-maximized'
$app = Get-Process 'empire-architect' -ErrorAction SilentlyContinue | Select-Object -First 1
if ($app) {
  $app.Refresh()
  $hwnd = $app.MainWindowHandle
  [Win]::ShowWindow($hwnd, 3) | Out-Null
  Start-Sleep 2
  LogWindow 'steps-maximized'
  UiaClick '1 Species' | Out-Null
  Start-Sleep 2
  Shot 'steps-maximized-1-species.png'
  $i = 2
  foreach ($label in 'Next: Origin', 'Next: Ethics & authority', 'Next: Civics', 'Next: Review') {
    $clicked = ClickUiaMouse $label
    Start-Sleep 2
    Log "steps-maximized click '$label' -> $clicked"
    Shot "steps-maximized-$i-after.png"
    $i++
  }
  LogWindow 'steps-maximized-end'
}
CopyState
CloseApp
"""

UPDATE_APPLY = r"""
UserFiles $true
Copy-Item 'C:\lab\setup.exe' "$env:TEMP\setup.exe"
$server = @'
$root = 'C:\update'
$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, 8731)
$listener.Start()
while ($true) {
  $client = $listener.AcceptTcpClient()
  try {
    $stream = $client.GetStream()
    $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
    $line = $reader.ReadLine()
    while ($true) { $h = $reader.ReadLine(); if (-not $h) { break } }
    $path = ($line -split ' ')[1].TrimStart('/')
    if ($path.Contains('?')) { $path = $path.Split('?')[0] }
    $file = Join-Path $root $path
    if (Test-Path $file -PathType Leaf) {
      $bytes = [System.IO.File]::ReadAllBytes($file)
      $type = if ($path.EndsWith('.json')) { 'application/json' } else { 'application/octet-stream' }
      $head = "HTTP/1.1 200 OK`r`nContent-Type: $type`r`nContent-Length: $($bytes.Length)`r`nConnection: close`r`n`r`n"
      $hbytes = [System.Text.Encoding]::ASCII.GetBytes($head)
      $stream.Write($hbytes, 0, $hbytes.Length)
      $chunk = 262144
      for ($i = 0; $i -lt $bytes.Length; $i += $chunk) {
        if ($bytes.Length -gt 1000000) { Start-Sleep -Milliseconds 35 }
        $n = [Math]::Min($chunk, $bytes.Length - $i)
        $stream.Write($bytes, $i, $n)
        $stream.Flush()
      }
    } else {
      $body = [System.Text.Encoding]::ASCII.GetBytes('not found')
      $head = "HTTP/1.1 404 Not Found`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
      $hbytes = [System.Text.Encoding]::ASCII.GetBytes($head)
      $stream.Write($hbytes, 0, $hbytes.Length)
      $stream.Write($body, 0, $body.Length)
    }
  } catch {
  } finally {
    if ($client) { $client.Close() }
  }
}
'@
Set-Content "$env:TEMP\eac-http.ps1" $server -Encoding UTF8
Start-Process powershell -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-File',"$env:TEMP\eac-http.ps1" -WindowStyle Hidden
Start-Sleep 2
try {
  $manifest = (Invoke-WebRequest 'http://127.0.0.1:8731/latest.json' -UseBasicParsing -TimeoutSec 5).Content
  Log "local update server: $manifest"
} catch {
  Log "local update server failed: $($_.Exception.Message)"
}
Install 'setup.exe'
$vi = (Get-Item $exe).VersionInfo
Log "installed exe version: file=$($vi.FileVersion) product=$($vi.ProductVersion)"
$env:EMPIRE_ARCHITECT_UPDATE_ENDPOINT = 'http://127.0.0.1:8731/latest.json'
Start-Process $exe
WaitLog $appLog 'Planner loaded' 600
Start-Sleep 2
$app = Get-Process 'empire-architect' -ErrorAction SilentlyContinue | Select-Object -First 1
if ($app) {
  $app.Refresh()
  Log "window resize: $([Win]::MoveWindow($app.MainWindowHandle, 80, 24, 1200, 740, $true))"
}
Start-Sleep 4
Shot 'update-banner.png'
Log "whats new click: $(UiaClick "What's new" -Exact)"
Start-Sleep 1
Shot 'update-notes.png'
Log "update click: $(UiaClick 'Update and restart' -Exact)"
Start-Sleep 1
Shot 'update-progress.png'
$deadline = (Get-Date).AddSeconds(240)
$updated = $false
$target = (Get-Content 'C:\update\latest.json' -Raw | ConvertFrom-Json).version
while ((Get-Date) -lt $deadline) {
  if ((MatchCount $appLog 'Planner loaded') -ge 2 -and (Select-String -Path $appLog -Pattern ("Started " + [regex]::Escape($target)) -Quiet -ErrorAction SilentlyContinue)) {
    $updated = $true
    break
  }
  Start-Sleep 1
}
Log "updated and relaunched: $updated"
Start-Sleep 5
Shot 'update-relaunched.png'
CopyState
$vi = (Get-Item $exe).VersionInfo
Log "after update exe version: file=$($vi.FileVersion) product=$($vi.ProductVersion)"
Log "app log tail: $((Get-Content $appLog -Tail 8) -join ' | ')"
CloseApp
Start-Sleep 2
try {
  $again = (Invoke-WebRequest 'http://127.0.0.1:8731/latest.json' -UseBasicParsing -TimeoutSec 5).StatusCode
  Log "local update server after update: $again"
} catch {
  Log "local update server after update failed: $($_.Exception.Message)"
}
$env:EMPIRE_ARCHITECT_UPDATE_ENDPOINT = 'http://127.0.0.1:8731/latest.json'
$loadedBefore = MatchCount $appLog 'Planner loaded'
Start-Process $exe
Log "relaunched for check: $(WaitCount $appLog 'Planner loaded' ($loadedBefore + 1) 60)"
Start-Sleep 3
Log "app menu for check: $(UiaClick 'App menu' -Exact)"
Start-Sleep 1
Log "check updates click: $(UiaClick 'Check for updates' -Exact)"
Start-Sleep 2
Shot 'update-uptodate.png'
Log "app processes after check: $((Get-Process 'empire-architect', 'planner-core' -ErrorAction SilentlyContinue | Group-Object Name | ForEach-Object { "$($_.Name) $($_.Count)" }) -join ', ')"
CopyState
CloseApp
"""

SCENARIOS = {
    "main": MAIN,
    "chrome": CHROME,
    "steps": STEPS,
    "update-apply": UPDATE_APPLY,
    "upgrade": UPGRADE,
    "crash": CRASH,
    "missing": MISSING,
    "readonly": READONLY,
    "update": UPDATE,
    "notfound": NOTFOUND,
    "unknown": UNKNOWN,
}

OUTRO = r"""
CopyState
Blocks
Log 'done'
'done' | Set-Content "$out\DONE"
Stop-Computer -Force
"""


def find_installer(version: str) -> Path:
    matches = [p for p in INSTALLERS.glob("*-setup.exe") if f"_{version}_" in p.name]
    if not matches:
        raise SystemExit(f"No installer for {version} in {INSTALLERS}")
    return max(matches, key=lambda path: path.stat().st_mtime)


def current_version() -> str:
    config = REPO / "desktop" / "src-tauri" / "tauri.conf.json"
    return json.loads(config.read_text(encoding="utf-8"))["version"]


def write_lab(scenario: str, installer: Path | None = None, previous: Path | None = None) -> Path:
    out = LAB / "out"
    shutil.rmtree(out, ignore_errors=True)
    shutil.rmtree(LAB / "userdir", ignore_errors=True)
    (LAB / "userdir" / "mod").mkdir(parents=True)
    out.mkdir()
    for name in ("dlc_load.json", "user_empire_designs_v3.4.txt"):
        shutil.copy2(USER_DIR / name, LAB / "userdir" / name)
    for descriptor in (USER_DIR / "mod").glob("*.mod"):
        shutil.copy2(descriptor, LAB / "userdir" / "mod" / descriptor.name)
    if scenario == "notfound":
        for folder in (USER_DIR / "mod").iterdir():
            if folder.is_dir():
                shutil.copytree(folder, LAB / "userdir" / "mod" / folder.name)
        local_mod = USER_DIR.as_posix() + "/mod/"
        for descriptor in (LAB / "userdir" / "mod").glob("*.mod"):
            text = descriptor.read_text(encoding="utf-8-sig")
            if local_mod in text:
                descriptor.write_text(text.replace(local_mod, "C:/lab/userdir/mod/"), encoding="utf-8")
    if scenario == "update-apply":
        payload = REPO / "desktop" / "build" / "update-test"
        chosen = installer or (payload / f"setup-{current_version()}-test.exe")
        if not chosen.exists():
            raise SystemExit(f"No update test installer at {chosen}")
        shutil.copy2(chosen, LAB / "setup.exe")
    else:
        shutil.copy2(installer or find_installer(current_version()), LAB / "setup.exe")
    if scenario == "upgrade":
        if previous is None:
            raise SystemExit("--scenario upgrade needs --previous <installer>")
        shutil.copy2(previous, LAB / "setup-pre.exe")
    body = INTRO + SCENARIOS[scenario] + OUTRO
    (LAB / "boot.ps1").write_text(body, encoding="utf-8-sig")
    if scenario == "notfound":
        folders = [
            (LAB, r"C:\lab", False),
            (lab.DEFAULT_GAME_DIR, r"C:\gamefiles", True),
            (lab.DEFAULT_WORKSHOP_DIR, str(lab.DEFAULT_WORKSHOP_DIR), True),
        ]
    elif scenario == "update-apply":
        folders = [(LAB, r"C:\lab", False)] + [(folder, folder, True) for folder in READ_ONLY]
        folders.append((REPO / "desktop" / "build" / "update-test", r"C:\update", True))
    else:
        folders = [(LAB, r"C:\lab", False)] + [(folder, folder, True) for folder in READ_ONLY]
    folders.append((host_webview(), r"C:\webview2", True))
    mapped = "".join(
        f"<MappedFolder><HostFolder>{host}</HostFolder><SandboxFolder>{inside}</SandboxFolder>"
        f"<ReadOnly>{str(read_only).lower()}</ReadOnly></MappedFolder>"
        for host, inside, read_only in folders
    )
    networking = "Enable" if scenario == "update-apply" else "Disable"
    wsb = LAB / "check.wsb"
    wsb.write_text(
        f"<Configuration><vGPU>Enable</vGPU><Networking>{networking}</Networking>"
        "<AudioInput>Disable</AudioInput><VideoInput>Disable</VideoInput>"
        "<ClipboardRedirection>Disable</ClipboardRedirection><PrinterRedirection>Disable</PrinterRedirection>"
        f"<MappedFolders>{mapped}</MappedFolders>"
        r"<LogonCommand><Command>powershell -ExecutionPolicy Bypass -File C:\lab\boot.ps1</Command></LogonCommand>"
        "</Configuration>",
        encoding="utf-8",
    )
    return wsb


def copy_evidence(scenario: str, target: Path) -> None:
    destination = target if scenario == "main" else target / scenario
    destination.mkdir(parents=True, exist_ok=True)
    for file in (LAB / "out").iterdir():
        if file.is_file():
            shutil.copy2(file, destination / file.name)
    print(f"evidence copied to {destination}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--scenario", choices=sorted(SCENARIOS), default="main")
    parser.add_argument("--timeout", type=float, default=1500, help="Seconds before the host stops the sandbox.")
    parser.add_argument("--evidence", type=Path, default=EVIDENCE)
    parser.add_argument("--installer", type=Path, default=None, help="Installer to test instead of the current bundle.")
    parser.add_argument("--previous", type=Path, default=None, help="Older installer that upgrade starts from.")
    args = parser.parse_args()
    if lab.running_sandbox_processes():
        raise SystemExit("A Windows Sandbox already runs. Windows allows one at a time.")
    wsb = write_lab(args.scenario, args.installer, args.previous)
    baseline = {pid for name, pid in lab.process_snapshot() if name in lab.SERVICE_PROCS}
    monitor = lab.HostMonitor()
    desktop, pid, command = lab.launch_on_hidden_desktop(wsb)
    monitor.add_event(f"started {command} as pid {pid}")
    started = time.monotonic()
    done_at = None
    try:
        while True:
            elapsed = time.monotonic() - started
            procs = lab.running_sandbox_processes()
            monitor.tick(procs)
            if done_at is None and (LAB / "out" / "DONE").exists():
                done_at = elapsed
                monitor.add_event(f"{elapsed:6.1f}s out/DONE seen")
            if not procs and elapsed > 30:
                monitor.add_event(f"{elapsed:6.1f}s sandbox processes exited")
                break
            if (done_at is not None and elapsed - done_at > 60) or elapsed > args.timeout:
                monitor.add_event(f"{elapsed:6.1f}s stopping the sandbox")
                lab.terminate_new_sandbox_services(baseline, monitor)
                break
            time.sleep(1)
    finally:
        monitor.finish()
        lab.user32.CloseDesktop(desktop)
    print("\n".join(monitor.events))
    print(json.dumps(monitor.summary()))
    for name in ("boot.log", "app.log"):
        path = LAB / "out" / name
        print(f"== {name}\n{path.read_text(encoding='utf-8-sig', errors='replace') if path.exists() else 'missing'}")
    copy_evidence(args.scenario, args.evidence)
    if not (LAB / "out" / "DONE").exists():
        raise SystemExit("The sandbox stopped before boot.ps1 finished.")


if __name__ == "__main__":
    main()
