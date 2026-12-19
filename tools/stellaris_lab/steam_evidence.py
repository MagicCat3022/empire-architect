#!/usr/bin/env python3
"""Report DLC ownership from the lab Steam client's local caches.

Reads the read-only game DLC descriptors, the engine's LAB_DLC lines and Steam's
packageinfo.vdf (owned/free packages seen by the signed-in client) and librarycache.
"""

import argparse
import json
from pathlib import Path
import re
import struct
import sys


def _cstring(buf, pos):
    end = buf.index(b"\x00", pos)
    return buf[pos:end].decode("utf-8", errors="replace"), end + 1


def _wstring(buf, pos):
    end = pos
    while end + 1 < len(buf) and not (buf[end] == 0 and buf[end + 1] == 0):
        end += 2
    value = buf[pos:end].decode("utf-16le", errors="replace")
    return value, end + 2


def read_binary_vdf_object(buf, pos=0):
    result = {}
    while True:
        if pos >= len(buf):
            raise ValueError(f"unexpected end of binary VDF at {pos}")
        typ = buf[pos]
        pos += 1
        if typ == 0x08:
            return result, pos
        key, pos = _cstring(buf, pos)
        if typ == 0x00:
            value, pos = read_binary_vdf_object(buf, pos)
        elif typ == 0x01:
            value, pos = _cstring(buf, pos)
        elif typ == 0x02:
            value = struct.unpack_from("<i", buf, pos)[0]
            pos += 4
        elif typ == 0x03:
            value = struct.unpack_from("<f", buf, pos)[0]
            pos += 4
        elif typ == 0x04:
            value = struct.unpack_from("<I", buf, pos)[0]
            pos += 4
        elif typ == 0x05:
            value, pos = _wstring(buf, pos)
        elif typ == 0x06:
            value = buf[pos:pos + 4].hex()
            pos += 4
        elif typ == 0x07:
            value = struct.unpack_from("<Q", buf, pos)[0]
            pos += 8
        elif typ == 0x0A:
            value = struct.unpack_from("<q", buf, pos)[0]
            pos += 8
        else:
            raise ValueError(f"unknown binary VDF type 0x{typ:02x} for key {key!r} at {pos - 1}")
        result[key] = value


def parse_packageinfo(path):
    """Parse packageinfo.vdf packages and their appids/depotids."""
    data = Path(path).read_bytes()
    if len(data) < 8:
        raise ValueError("packageinfo.vdf too short")
    magic = data[:4]
    if magic[1:4] != b"UV\x06" or magic[0] not in (0x27, 0x28, 0x29):
        raise ValueError(f"unexpected packageinfo magic {magic!r}")
    has_token = magic[0] >= 0x28
    pos = 8  # magic + universe
    packages = []
    while pos + 4 <= len(data):
        package_id = struct.unpack_from("<I", data, pos)[0]
        pos += 4
        if package_id == 0xFFFFFFFF:
            break
        if pos + 20 + 4 + (8 if has_token else 0) > len(data):
            raise ValueError(f"truncated package entry {package_id}")
        pos += 20 + 4 + (8 if has_token else 0)
        root, pos = read_binary_vdf_object(data, pos)
        top = next(iter(root.values()), {}) if isinstance(root, dict) else {}
        if isinstance(top, dict) and top:
            package = top
        else:
            package = root

        def ids(key):
            values = package.get(key) if isinstance(package, dict) else None
            if not isinstance(values, dict):
                return []
            result = []
            for raw in values.values():
                try:
                    result.append(int(raw))
                except (TypeError, ValueError):
                    pass
            return sorted(set(result))

        packages.append({
            "packageid": package_id,
            "appids": ids("appids"),
            "depotids": ids("depotids"),
            "billingtype": package.get("billingtype") if isinstance(package, dict) else None,
            "licensetype": package.get("licensetype") if isinstance(package, dict) else None,
        })
    return {"magic": magic.hex(), "has_token": has_token, "packages": packages}


def read_owned_evidence(steam_dir):
    steam_dir = Path(steam_dir)
    source = {
        "packageinfo_path": str(steam_dir / "appcache" / "packageinfo.vdf"),
        "packageinfo_present": False,
        "packageinfo_error": None,
        "package_count": 0,
        "package_appids": [],
        "librarycache_appids": [],
    }
    path = steam_dir / "appcache" / "packageinfo.vdf"
    if path.is_file():
        source["packageinfo_present"] = True
        try:
            parsed = parse_packageinfo(path)
            appids = set()
            for package in parsed["packages"]:
                appids.update(package["appids"])
            source["package_count"] = len(parsed["packages"])
            source["package_appids"] = sorted(appids)
        except Exception as exc:
            source["packageinfo_error"] = str(exc)

    cache_dir = steam_dir / "appcache" / "librarycache"
    cache_appids = []
    if cache_dir.is_dir():
        try:
            cache_appids = sorted(
                int(item.name) for item in cache_dir.iterdir()
                if item.is_dir() and item.name.isdigit()
            )
        except OSError as exc:
            source["librarycache_error"] = str(exc)
    source["librarycache_appids"] = cache_appids
    source["owned_appids"] = sorted(set(source["package_appids"]) | set(cache_appids))
    return source


def read_dlc_defs(game_dir):
    defs = []
    for path in sorted((Path(game_dir) / "dlc").glob("*/*.dlc")):
        text = path.read_text(encoding="utf-8", errors="replace")
        name_match = re.search(r'(?m)^\s*name\s*=\s*"([^"]+)"', text)
        id_match = re.search(r"(?m)^\s*steam_id\s*=\s*(\d+)", text)
        if name_match and id_match:
            defs.append({
                "name": name_match.group(1),
                "steam_id": int(id_match.group(1)),
                "path": str(path),
            })
    return sorted(defs, key=lambda item: item["name"])


def read_engine_dlc(game_log):
    result = {}
    for raw in Path(game_log).read_text(encoding="utf-8", errors="replace").splitlines():
        at = raw.find("LAB_DLC|")
        if at < 0:
            continue
        parts = [part.strip() for part in raw[at:].strip().split("|")]
        if len(parts) >= 3 and parts[2] in ("yes", "no"):
            result[parts[1]] = parts[2] == "yes"
    return result


def build_report(lab_root, game_dir=None, game_log=None):
    lab_root = Path(lab_root)
    repo = Path(__file__).resolve().parents[2]
    if game_dir is None:
        game_dir = Path(r"C:\Program Files (x86)\Steam\steamapps\common\Stellaris")
    if game_log is None:
        game_log = lab_root / "out" / "logs" / "game.log"
    steam = read_owned_evidence(lab_root / "steam")
    engine = read_engine_dlc(game_log)
    owned_appids = set(steam["owned_appids"])
    rows = []
    for dlc in read_dlc_defs(game_dir):
        engine_value = engine.get(dlc["name"])
        account_owned = dlc["steam_id"] in owned_appids
        if engine_value is None:
            agreement = "engine_missing"
        else:
            agreement = "yes" if engine_value == account_owned else "no"
        rows.append({
            "name": dlc["name"],
            "steam_id": dlc["steam_id"],
            "engine_lab_dlc": engine_value,
            "account_owned": account_owned,
            "agreement": agreement,
        })
    return {
        "steam_source": steam,
        "game_log": str(game_log),
        "rows": rows,
        "summary": {
            "dlc_defs": len(rows),
            "engine_yes": sum(1 for row in rows if row["engine_lab_dlc"] is True),
            "account_owned_yes": sum(1 for row in rows if row["account_owned"]),
            "agreement_yes": sum(1 for row in rows if row["agreement"] == "yes"),
            "agreement_no": sum(1 for row in rows if row["agreement"] == "no"),
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lab-root", type=Path, required=True)
    parser.add_argument("--game-dir", type=Path, default=None)
    parser.add_argument("--game-log", type=Path, default=None)
    parser.add_argument("--output", type=Path, default=None)
    args = parser.parse_args()
    report = build_report(args.lab_root, args.game_dir, args.game_log)
    text = json.dumps(report, indent=2)
    if args.output:
        args.output.write_text(text + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
