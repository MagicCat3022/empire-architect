"""Installs the packaged app in Windows Sandbox, a clean Windows without Python or Node, and starts it.

Usage: flock C:/Users/Magic/AppData/Local/Temp/eac-sandbox.lock python desktop/tools/sandbox_check.py

The sandbox maps the Stellaris folder, the Workshop mods and the local mods read-only at their host
paths, so the copied playset descriptors resolve. Inside, boot.ps1 logs the WebView2 runtime, runs the
NSIS installer silently, starts the installed app and waits for the planner. The sandbox has no
network, so the installer cannot download WebView2. The lab out folder receives boot.log, app.log,
generator.log and screenshots. The sandbox starts on a hidden desktop through the Stellaris lab's
launcher, so no window reaches the user's screen.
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
USER_DIR = Path(r"C:\Users\Magic\Documents\Paradox Interactive\Stellaris")
READ_ONLY = [
    lab.DEFAULT_GAME_DIR,
    lab.DEFAULT_WORKSHOP_DIR,
    USER_DIR / "mod",
]

BOOT = r"""
$out = 'C:\lab\out'
New-Item -ItemType Directory -Force $out | Out-Null
function Log($text) { "$(Get-Date -Format o) $text" | Add-Content "$out\boot.log" }
function Shot($name) {
  Add-Type -AssemblyName System.Drawing, System.Windows.Forms
  $bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
  $bitmap = New-Object System.Drawing.Bitmap $bounds.Width, $bounds.Height
  [System.Drawing.Graphics]::FromImage($bitmap).CopyFromScreen($bounds.Location, [System.Drawing.Point]::Empty, $bounds.Size)
  $bitmap.Save("$out\$name")
}
Log "Windows $([Environment]::OSVersion.VersionString)"
foreach ($tool in 'python', 'python3', 'py', 'node', 'npm') {
  $found = Get-Command $tool -ErrorAction SilentlyContinue
  Log "$tool on PATH: $(if ($found) { $found.Source } else { 'no' })"
}
Log "Python install folders: $(@(Get-ChildItem "$env:LOCALAPPDATA\Programs\Python", 'C:\Program Files\Python*' -ErrorAction SilentlyContinue).Count)"
$webview = 'SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'
foreach ($hive in 'HKLM:', 'HKCU:') {
  Log "WebView2 runtime in $($hive): $((Get-ItemProperty "$hive\$webview" -ErrorAction SilentlyContinue).pv)"
}
Log "WebView2 folders: $((Get-ChildItem 'C:\Program Files (x86)\Microsoft\EdgeWebView\Application' -ErrorAction SilentlyContinue).Name -join ', ')"
$policy = 'HKLM:\SYSTEM\CurrentControlSet\Control\CI\Policy'
Log "Smart App Control state (0 off, 1 on, 2 evaluation): $((Get-ItemProperty $policy -ErrorAction SilentlyContinue).VerifiedAndReputablePolicyState)"
# Smart App Control blocks unsigned programs. The sandbox is thrown away, so the check turns it off there.
Set-ItemProperty $policy VerifiedAndReputablePolicyState 0
$refresh = & "$env:SystemRoot\System32\CiTool.exe" --refresh --json 2>&1
Log "Smart App Control turned off; CiTool refresh: $($refresh -join ' ')"
function Blocks {
  Get-WinEvent -LogName 'Microsoft-Windows-CodeIntegrity/Operational' -MaxEvents 200 -ErrorAction SilentlyContinue |
    Where-Object { $_.Id -in 3033, 3034, 3076, 3077, 3089 } | Select-Object -First 6 |
    ForEach-Object { Log "code integrity event $($_.Id): $(($_.Message -split [Environment]::NewLine)[0])" }
}

$user = "$env:USERPROFILE\Documents\Paradox Interactive\Stellaris"
New-Item -ItemType Directory -Force "$user\mod" | Out-Null
Copy-Item 'C:\lab\userdir\dlc_load.json', 'C:\lab\userdir\user_empire_designs_v3.4.txt' $user
Copy-Item 'C:\lab\userdir\mod\*.mod' "$user\mod"

Copy-Item 'C:\lab\setup.exe' "$env:TEMP\setup.exe"
$started = Get-Date
$setup = Start-Process "$env:TEMP\setup.exe" -ArgumentList '/S' -PassThru
$null = $setup.Handle
$setup.WaitForExit()
Log "setup exit $($setup.ExitCode) after $([int]((Get-Date) - $started).TotalSeconds) s"
$install = "$env:LOCALAPPDATA\Stellaris Empire Planner"
$exe = "$install\stellaris-empire-planner.exe"
for ($i = 0; $i -lt 60 -and -not (Test-Path $exe); $i++) { Start-Sleep 1 }
Log "installed after $([int]((Get-Date) - $started).TotalSeconds) s: $(Test-Path $exe)"
Log "installed files: $([math]::Round((Get-ChildItem $install -Recurse -File -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum / 1MB, 1)) MB"
Log "processes: $((Get-Process | Where-Object { $_.Name -match 'setup|stellaris|un_' }).Name -join ', ')"
Shot 'setup.png'

$data = "$env:LOCALAPPDATA\local.stellaris-empire-planner"
try { Start-Process $exe -ErrorAction Stop } catch { Log "start failed: $_" }
Start-Sleep 8
Shot 'progress.png'
Log "app processes after 8 s: $((Get-Process 'stellaris-empire-planner', 'planner-core', 'msedgewebview2' -ErrorAction SilentlyContinue | Group-Object Name | ForEach-Object { "$($_.Name) $($_.Count)" }) -join ', ')"
Blocks
for ($i = 0; $i -lt 600; $i++) {
  if ((Test-Path "$data\app.log") -and (Select-String -Path "$data\app.log" -Pattern 'Planner loaded|Build failed' -Quiet)) { break }
  if ($i -gt 60 -and -not (Get-Process 'stellaris-empire-planner' -ErrorAction SilentlyContinue)) { Log 'the app is not running'; break }
  Start-Sleep 1
}
Start-Sleep 4
Shot 'planner.png'
Copy-Item "$data\app.log", "$data\generator.log", "$data\current.json" $out -ErrorAction SilentlyContinue
Log 'done'
'done' | Set-Content "$out\DONE"
Stop-Computer -Force
"""


def write_lab() -> Path:
    out = LAB / "out"
    shutil.rmtree(out, ignore_errors=True)
    shutil.rmtree(LAB / "userdir", ignore_errors=True)
    (LAB / "userdir" / "mod").mkdir(parents=True)
    out.mkdir()
    for name in ("dlc_load.json", "user_empire_designs_v3.4.txt"):
        shutil.copy2(USER_DIR / name, LAB / "userdir" / name)
    for descriptor in (USER_DIR / "mod").glob("*.mod"):
        shutil.copy2(descriptor, LAB / "userdir" / "mod" / descriptor.name)
    shutil.copy2(next(INSTALLERS.glob("*-setup.exe")), LAB / "setup.exe")
    (LAB / "boot.ps1").write_text(BOOT, encoding="utf-8-sig")
    folders = [(LAB, r"C:\lab", False)] + [(folder, folder, True) for folder in READ_ONLY]
    mapped = "".join(
        f"<MappedFolder><HostFolder>{host}</HostFolder><SandboxFolder>{inside}</SandboxFolder>"
        f"<ReadOnly>{str(read_only).lower()}</ReadOnly></MappedFolder>"
        for host, inside, read_only in folders
    )
    wsb = LAB / "check.wsb"
    wsb.write_text(
        "<Configuration><vGPU>Enable</vGPU><Networking>Disable</Networking>"
        "<AudioInput>Disable</AudioInput><VideoInput>Disable</VideoInput>"
        "<ClipboardRedirection>Disable</ClipboardRedirection><PrinterRedirection>Disable</PrinterRedirection>"
        f"<MappedFolders>{mapped}</MappedFolders>"
        r"<LogonCommand><Command>powershell -ExecutionPolicy Bypass -File C:\lab\boot.ps1</Command></LogonCommand>"
        "</Configuration>",
        encoding="utf-8",
    )
    return wsb


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--timeout", type=float, default=1200, help="Seconds before the host stops the sandbox.")
    args = parser.parse_args()
    if lab.running_sandbox_processes():
        raise SystemExit("A Windows Sandbox already runs. Windows allows one at a time.")
    wsb = write_lab()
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
    if not (LAB / "out" / "DONE").exists():
        raise SystemExit("The sandbox stopped before boot.ps1 finished.")


if __name__ == "__main__":
    main()
