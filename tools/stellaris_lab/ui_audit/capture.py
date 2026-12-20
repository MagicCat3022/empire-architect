#!/usr/bin/env python3
"""Capture the civic and ethic tooltips of the Stellaris empire designer into game.json.

Drives a running `run_sandbox.py --capture` session (main menu or empire designer) through
designer configurations that together list every civic the designer can show, hovers each civic
row and ethic icon, saves the tooltip, finds its underlined links, hovers each link for its popup
and saves that too. Windows OCR reads every image. Entries are saved as they are captured, and a
rerun skips captured ids.

Screen positions belong to a 1920x1059 game window with UI Overhaul Dynamic.
"""

import argparse
import difflib
import json
import os
from pathlib import Path
import re
import sys
import time

import numpy as np
from PIL import Image

from checklist import load_json_assignment
from guest import Guest
from ocr import Ocr
import vision

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
LAB_BASE = Path(r"C:\Users\Magic\AppData\Local\eac-stellaris-lab")
DATA_ROOT = LAB_BASE / "ui-audit"

SCREEN_HEIGHT = 1059
GUI_SCALE = 1.0
# Largest colour spread along an underline (vision.find_underlines max_std); scale_layout sets it.
UNDERLINE_STD = 18
NEUTRAL = (1000, 1040)
MENU_NEW_GAME = (140, 303)
MENU_CREATE_NEW = (146, 180)
MENU_SELECT = (1316, 963)
MENU_TEXT = (20, 250, 400, 160)
NAV = {"species": (110, 62), "government": (110, 100), "origin": (110, 138)}
NAV_TEXT = (10, 40, 200, 120)
SPECIES_CLASS = {"bio": (500, 468), "machine": (500, 500)}
FIRST_PORTRAIT = (760, 516)
ORIGIN_CAPTIONS = (285, 455, 900, 520)
ORIGIN_WHEEL = (700, 800)
ORIGIN_SELECTED = (1200, 470, 420, 44)
ORIGIN_NAMES = {"default": "Prosperous Unification", "early_space_age": "Early Space Age"}
AUTHORITY = {
    "auth_direct_democratic": (325, 523), "auth_democratic": (384, 523), "auth_oligarchic": (444, 523),
    "auth_dictatorial": (504, 523), "auth_imperial": (563, 523), "auth_corporate": (332, 585),
    "auth_hive_mind": (384, 582), "auth_machine_intelligence": (444, 582),
}
AUTHORITY_TEXT = (940, 538, 320, 40)
ETHIC_ICONS = {
    "ethic_fanatic_green": (716, 602), "ethic_fanatic_egalitarian": (768, 600),
    "ethic_fanatic_militarist": (820, 600), "ethic_fanatic_spiritualist": (682, 632),
    "ethic_green": (737, 632), "ethic_egalitarian": (768, 628), "ethic_militarist": (801, 632),
    "ethic_fanatic_xenophobe": (857, 637), "ethic_spiritualist": (711, 656),
    "ethic_xenophobe": (826, 656), "ethic_fanatic_socialism": (663, 700),
    "ethic_socialism": (694, 700), "ethic_gestalt_consciousness": (769, 700),
    "ethic_capitalism": (844, 700), "ethic_fanatic_capitalism": (876, 700),
    "ethic_xenophile": (712, 745), "ethic_materialist": (826, 745),
    "ethic_fanatic_xenophile": (682, 765), "ethic_pacifist": (735, 767),
    "ethic_authoritarian": (769, 772), "ethic_industrial": (801, 769),
    "ethic_fanatic_materialist": (857, 765), "ethic_fanatic_pacifist": (716, 798),
    "ethic_fanatic_authoritarian": (769, 805), "ethic_fanatic_industrial": (822, 798),
}
# Screen centres of the absolute ethic buttons that the capture overlay (make_userdir.py
# --overlay) adds in two rows under the ethics wheel.
ABSOLUTE_ETHIC_ICONS = {
    "ethic_absolute_authoritarian": (679, 895), "ethic_absolute_egalitarian": (715, 895),
    "ethic_absolute_xenophobe": (751, 895), "ethic_absolute_xenophile": (787, 895),
    "ethic_absolute_militarist": (823, 895), "ethic_absolute_pacifist": (859, 895),
    "ethic_absolute_spiritualist": (679, 932), "ethic_absolute_materialist": (715, 932),
    "ethic_absolute_green": (751, 932), "ethic_absolute_industrial": (787, 932),
    "ethic_absolute_socialism": (823, 932), "ethic_absolute_capitalism": (859, 932),
}
NOMADIC_ICON = (887, 602)
CIVIC_LIST = (1296, 532, 300, 446)
CIVIC_ROW_X = 1400
CIVIC_ROW_Y = (540, 972)
CIVIC_WHEEL = (1450, 750)
CIVIC_PAGE_WHEEL = -960
HOVER_MS = 950
POPUP_MS = 550

SURFACE = "empire designer"

# Designer states that together list every civic the designer can show. The list shows each
# civic whose `potential` passes, greyed when `possible` fails; ethics and authority clicks
# only add the civics that need them.
CONFIGS = [
    {"name": "base", "species": "bio", "origin": "default", "ethics": [], "authority": None, "nomadic": False},
    {"name": "nomadic", "species": "bio", "origin": "default", "ethics": [], "authority": None, "nomadic": True},
    {"name": "corporate", "species": "bio", "origin": "default", "ethics": ["ethic_capitalism"], "authority": "auth_corporate", "nomadic": False},
    {"name": "corporate_nomadic", "species": "bio", "origin": "default", "ethics": ["ethic_capitalism"], "authority": "auth_corporate", "nomadic": True},
    {"name": "hive", "species": "bio", "origin": "default", "ethics": ["ethic_gestalt_consciousness"], "authority": "auth_hive_mind", "nomadic": False},
    {"name": "hive_nomadic", "species": "bio", "origin": "default", "ethics": ["ethic_gestalt_consciousness"], "authority": "auth_hive_mind", "nomadic": True},
    {"name": "early_space_age", "species": "bio", "origin": "early_space_age", "ethics": [], "authority": None, "nomadic": False},
    {"name": "early_space_age_machine", "species": "machine", "origin": "early_space_age", "ethics": [], "authority": None, "nomadic": False},
    {"name": "machine", "species": "machine", "origin": "default", "ethics": [], "authority": None, "nomadic": False},
    {"name": "machine_nomadic", "species": "machine", "origin": "default", "ethics": [], "authority": None, "nomadic": True},
    {"name": "machine_corporate", "species": "machine", "origin": "default", "ethics": ["ethic_capitalism"], "authority": "auth_corporate", "nomadic": False},
    {"name": "machine_intelligence", "species": "machine", "origin": "default", "ethics": ["ethic_gestalt_consciousness"], "authority": "auth_machine_intelligence", "nomadic": False},
    {"name": "machine_intelligence_nomadic", "species": "machine", "origin": "default", "ethics": ["ethic_gestalt_consciousness"], "authority": "auth_machine_intelligence", "nomadic": True},
]
ORIGIN_IDS = {"default": "origin_default", "early_space_age": "origin_primitive_player_early_space_age"}
ARCHETYPES = {"bio": "BIOLOGICAL", "machine": "MACHINE"}


# ---------------------------------------------------------------- potential evaluation

def _get(block, key):
    return [value for k, _, value in block if k == key] if isinstance(block, list) else []


def _values_all(block, have):
    return all(_value_item(k, v, have) for k, _, v in block)


def _values_any(block, have):
    return any(_value_item(k, v, have) for k, _, v in block if k != "text")


def _value_item(key, value, have):
    if key == "value":
        return value in have
    if key == "text":
        return True
    if key in ("NOT", "NOR"):
        return not _values_any(value, have)
    if key == "OR":
        return _values_any(value, have)
    if key == "AND":
        return _values_all(value, have)
    raise ValueError(f"unknown value-list key {key}")


def _trigger(block, state, mode="all"):
    results = []
    for key, _, value in block:
        upper = key.upper()
        if upper == "OR":
            result = _trigger(value, state, "any")
        elif upper in ("NOR", "NOT"):
            result = not _trigger(value, state, "any")
        elif upper == "AND":
            result = _trigger(value, state, "all")
        elif key in ("ethics", "authority", "origin", "civics", "species_archetype", "country_type"):
            result = _values_all(value, state[key])
        elif key == "is_nomadic":
            result = (value == "yes") == state["is_nomadic"]
        elif key == "always":
            result = value == "yes"
        elif key.startswith("has_") or key == "host_has_dlc":
            result = True
        else:
            raise ValueError(f"unknown trigger {key}")
        results.append(result)
    return all(results) if mode == "all" else any(results)


def designer_state(config):
    return {
        "authority": {config["authority"]} if config["authority"] else set(),
        "ethics": set(config["ethics"]),
        "origin": {ORIGIN_IDS[config["origin"]]},
        "species_archetype": {ARCHETYPES[config["species"]]},
        "country_type": {"default"},
        "civics": set(),
        "is_nomadic": config["nomadic"],
    }


def civic_listed(entry, config):
    """Whether the designer in `config` lists the civic (playable and potential pass)."""
    state = designer_state(config)
    script = entry.get("script") or []
    return all(_trigger(block, state) for block in _get(script, "playable") + _get(script, "potential"))


def _find(block, key):
    """Every value under key at any depth of a parsed script block."""
    found = []
    if isinstance(block, list):
        for k, _, value in block:
            if k == key:
                found.append(value)
            found.extend(_find(value, key))
    return found


def _required(block):
    """Values a value-list block asks for, outside NOT and NOR."""
    values = []
    for key, _, value in block:
        if key == "value":
            values.append(value)
        elif key in ("OR", "AND"):
            values.extend(_required(value))
    return values


def _never_playable(script):
    return any(_get(block, "always") == ["no"] for block in _get(script, "playable"))


def overlay_potential(entry_id, entry):
    """The potential the capture overlay gives a civic: its own without the conditions no
    designer state meets (a special country type, the civic itself, origins the designer does
    not offer); empty when what is left lists the civic in no designer state."""
    kept = []
    for key, op, value in (item for block in _get(entry.get("script") or [], "potential") for item in block):
        required = _required(value) if isinstance(value, list) else []
        if (key == "always" and value == "no"
                or key == "country_type" and "default" not in required
                or key == "civics" and entry_id in required
                or key == "origin" and not set(required) & set(ORIGIN_IDS.values())):
            continue
        kept.append([key, op, value])
    return kept if any(_trigger(kept, designer_state(config)) for config in CONFIGS) else []


def overlay_plan(entries, origins):
    """How the capture overlay shows the entries the designer never shows: {id: plan or None}.

    A civic's plan holds its overlay potential and the first designer state that lists it
    without another civic of the same name; an absolute ethic's plan names the ethics wheel.
    None marks an entry the overlay cannot show."""
    targets = {key: entry for key, entry in entries.items() if not_listed_reason(key, entry, origins)}
    potentials = {key: overlay_potential(key, entry) for key, entry in targets.items() if entry["kind"] == "civic"}

    def visible(key, config):
        if key in potentials:
            return _trigger(potentials[key], designer_state(config))
        return entries[key]["kind"] == "civic" and civic_listed(entries[key], config)

    names = {}
    for key, entry in entries.items():
        names.setdefault(normalise(entry["name"]), []).append(key)
    plan = {}
    for key, entry in targets.items():
        if entry["kind"] == "ethic":
            plan[key] = {"config": "ethics"} if key in ABSOLUTE_ETHIC_ICONS else None
            continue
        twins = [other for other in names[normalise(entry["name"])] if other != key]
        config = next((c["name"] for c in CONFIGS
                       if visible(key, c) and not any(visible(twin, c) for twin in twins)), None)
        plan[key] = {"potential": potentials[key], "config": config} if config else None
    return plan


def not_listed_reason(entry_id, entry, origins):
    """Why no designer configuration lists an entry, or None when one should."""
    if entry["kind"] == "ethic":
        if entry_id not in ETHIC_ICONS:
            return "not on the empire designer ethics wheel, and no script grants it"
        return None
    script = entry.get("script") or []
    if _never_playable(script):
        return "playable = no: the empire designer does not offer it"
    potential = [item for item in script if item[0] == "potential"]
    if any(k == "always" and v == "no" for block in _get(script, "potential") for k, _, v in block):
        return "potential = always no: only a script grants it"
    types = sorted({v for block in _find(potential, "country_type") for v in _required(block)} - {"default"})
    if types:
        return "potential needs country type " + ", ".join(types) + ": only AI or special countries have it"
    if entry_id in {v for block in _find(potential, "civics") for v in _required(block)}:
        return "potential needs the civic itself: only a script grants it"
    needed = {v for block in _find(potential, "origin") for v in _required(block)}
    if needed and all(_never_playable(origins.get(origin, [])) for origin in needed):
        return "potential needs origin " + ", ".join(sorted(needed)) + ", which the empire designer does not offer"
    return None


# ---------------------------------------------------------------- data

def load_entries(repo):
    data = load_json_assignment(repo / "planner" / "data.js", "globalThis.DATA=")
    entries = {key: value for key, value in data["entries"].items() if value.get("kind") in ("civic", "ethic")}
    origins = {key: value.get("script") or [] for key, value in data["entries"].items() if key.startswith("origin_")}
    return entries, origins


def normalise(text):
    text = text.lower().replace("é", "e").replace("’", "'")
    return re.sub(r"[^a-z0-9']+", " ", text).strip()


def write_json(path, data):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
    os.replace(tmp, path)


def mask_underlines(image, lines):
    """Copy of image with each underline painted in the panel colour, for OCR. Columns where
    a glyph reaches the line from above (descenders of g, y, p) keep their pixels."""
    a = np.asarray(image.convert("RGB")).copy()
    fill = np.median(a.reshape(-1, 3), axis=0).astype(np.uint8)
    for x0, x1, y in lines:
        columns = np.arange(max(0, x0 - 1), min(a.shape[1], x1 + 2))
        columns = columns[a[y - 1, columns].max(axis=1) < 90]
        a[y:y + 2, columns] = fill
    return Image.fromarray(a)


def selected_ethics(image):
    """Ethics whose wheel icon has the yellow selection ring."""
    a = np.asarray(image)
    angles = np.linspace(0, 2 * np.pi, 48, endpoint=False)
    selected = set()
    for ethic, (x, y) in ETHIC_ICONS.items():
        best = 0.0
        for radius in range(10, 18):
            xs = np.round(x + radius * np.cos(angles)).astype(int)
            ys = np.round(y + radius * np.sin(angles)).astype(int)
            px = a[ys, xs].astype(int)
            best = max(best, float(((px[:, 0] > 190) & (px[:, 1] > 140) & (px[:, 2] < 90)).mean()))
        if best >= 0.15:
            selected.add(ethic)
    return selected


def inside(point, box):
    return box is not None and box[0] <= point[0] < box[0] + box[2] and box[1] <= point[1] < box[1] + box[3]


def intersection(a, b):
    x0, y0 = max(a[0], b[0]), max(a[1], b[1])
    x1, y1 = min(a[0] + a[2], b[0] + b[2]), min(a[1] + a[3], b[1] + b[3])
    return (x0, y0, x1 - x0, y1 - y0) if x1 - x0 > 4 and y1 - y0 > 4 else None


def region_unchanged(shot, image, box, tolerance=8):
    """Whether box (x, y, w, h) looks the same in both shots."""
    x, y, w, h = box
    a = np.asarray(shot)[y:y + h, x:x + w].astype(int)
    b = np.asarray(image)[y:y + h, x:x + w].astype(int)
    return float(np.abs(a - b).mean()) < tolerance


def parent_alive(shot, image, box, popup_box):
    """Whether the tooltip at box still shows: its frame columns match the tooltip shot outside
    the popup on at least one side."""
    x, y, w, h = box
    a = np.asarray(shot).astype(int)
    b = np.asarray(image).astype(int)
    rows = np.arange(y + 10, y + h - 10)
    best = 0.0
    for column in (x + 3, x + w - 4):
        keep = rows
        if popup_box is not None and popup_box[0] <= column < popup_box[0] + popup_box[2]:
            keep = rows[(rows < popup_box[1]) | (rows >= popup_box[1] + popup_box[3])]
        if len(keep) < 20:
            continue
        same = np.abs(a[keep, column] - b[keep, column]).max(axis=1) <= 12
        best = max(best, float(same.mean()))
    return best >= 0.8


def first_line(text):
    """First OCR line with three letters or more; skips icons read as letters."""
    for line in text.split("\n"):
        if len(re.findall(r"[A-Za-z]", line)) >= 3:
            return line
    return ""


def cut_below(image, box, pos):
    """Whether the tooltip at box opened below the cursor at pos and runs past the screen bottom."""
    if box[1] <= pos[1]:
        return False
    panel = image.crop((box[0], box[1], box[0] + box[2], box[1] + box[3]))
    return vision.cut_at_bottom(panel, box, image.height, 0.9)


def ocr_scale(gui_scale):
    """OCR upscale for text drawn at a game UI scale: 2 at scale 1, 3 below it."""
    return 2 if gui_scale >= 1 else 3


def check_title(record):
    """Set titleOcr to the reading closer to the entry name, from the title strip or the first
    line of the whole tooltip (Windows OCR sometimes reads nothing from the strip alone), and
    fail the record when neither matches."""
    if record.get("gameName") == "":
        # The game's own name for the entry is an empty string: the tooltip has no title.
        record["titleOcr"] = ""
        record["status"] = "captured"
        return
    name = normalise(record["name"])
    ratio = lambda text: difflib.SequenceMatcher(None, normalise(text), name).ratio()
    title = max((record.get("titleOcr") or "", first_line(record.get("ocrText", ""))), key=ratio)
    record["titleOcr"] = title
    record["status"] = "captured" if ratio(title) >= 0.8 else f"failed: the tooltip title reads {title!r}"


def words_over(ocr_result, line):
    """OCR words that sit on an underline (x0, x1, y), joined in reading order."""
    x0, x1, y = line
    picked = []
    for ocr_line in ocr_result["lines"]:
        for word in ocr_line["words"]:
            overlap = min(x1, word["x"] + word["w"]) - max(x0, word["x"])
            centre = word["y"] + word["h"] / 2
            if overlap >= 0.5 * word["w"] and y - 14 <= centre <= y - 1:
                picked.append(word)
    picked.sort(key=lambda word: word["x"])
    return " ".join(word["text"] for word in picked).rstrip(".,;:")


# ---------------------------------------------------------------- capture

class Capture:
    def __init__(self, guest, ocr, out, entries, origins, only=None, recapture=False, log=print, overlay=False):
        self.g = guest
        self.overlay = overlay_plan(entries, origins) if overlay else {}
        self.only = only
        self.recapture = recapture
        self.captured_now = set()
        self.ocr = ocr
        self.out = out
        self.entries = entries
        self.origins = origins
        self.log = log
        self.game_path = out / "game.json"
        self.log_path = out / "game_capture_log.json"
        self.game = json.loads(self.game_path.read_text(encoding="utf-8")) if self.game_path.exists() else {}
        self.runlog = json.loads(self.log_path.read_text(encoding="utf-8")) if self.log_path.exists() else {"runs": []}
        self.run = {"started": time.strftime("%Y-%m-%d %H:%M:%S"), "configs": {}}
        self.runlog["runs"].append(self.run)
        self.state = {"species": None, "origin": None, "nomadic": None}
        self.names = {}
        for key, entry in entries.items():
            self.names.setdefault(normalise(entry["name"]), []).append(key)
        self.shot_count = 0

    # -- guest helpers

    def shot(self, prefix="s"):
        self.shot_count += 1
        name = f"{prefix}{self.shot_count % 50}"
        self.g.run([f"shot {name}"])
        return self._load(name)

    def _load(self, name):
        with Image.open(self.g.shot_path(name)) as image:
            return image.convert("RGB")

    def neutral(self, settle=300):
        self.g.run([f"move {NEUTRAL[0]} {NEUTRAL[1]}", f"sleep {settle}"])
        return self.shot("ref")

    def click(self, pos, settle=800):
        self.g.run([f"click {pos[0]} {pos[1]}", f"sleep {settle}", f"move {NEUTRAL[0]} {NEUTRAL[1]}", "sleep 200"])

    def read(self, image, box):
        return self.ocr.recognize(image, box)["text"]

    def visible(self, entry_id, config):
        """Whether the designer in config lists the civic, with the overlay's potential for an
        overlay civic."""
        plan = self.overlay.get(entry_id)
        if plan:
            return _trigger(plan["potential"], designer_state(config))
        return civic_listed(self.entries[entry_id], config)

    def assigned(self, entry_id, config):
        """Whether this run captures the civic in config: the plan's state for an overlay civic."""
        if entry_id in self.overlay:
            return bool(self.overlay[entry_id]) and self.overlay[entry_id]["config"] == config["name"]
        return civic_listed(self.entries[entry_id], config)

    def ethic_icons(self):
        return {**ETHIC_ICONS, **ABSOLUTE_ETHIC_ICONS} if self.overlay else ETHIC_ICONS

    def save(self):
        write_json(self.game_path, self.game)
        write_json(self.log_path, self.runlog)

    # -- navigation

    def in_designer(self, image):
        text = self.read(image, NAV_TEXT).lower()
        return "portrait" in text or "ethics" in text

    def dismiss_welcome(self, image):
        """Close the patch-notes dialog that a fresh guest user folder shows over the main menu."""
        result = self.ocr.recognize(image, scale=1)
        words = [word for line in result["lines"] for word in line["words"]]
        close = next((word for word in words if normalise(word["text"]) == "close"), None)
        if close is None:
            return False
        again = next((word for word in words if normalise(word["text"]) in ("don", "dont")), None)
        if again is not None:
            self.g.run([f"click {round(again['x'] - 48 * GUI_SCALE)} {round(again['y'] + again['h'] / 2)}", "sleep 400"])
        self.click((round(close["x"] + close["w"] / 2), round(close["y"] + close["h"] / 2)), 1500)
        return True

    def enter_designer(self):
        """From the main menu to the empire designer; no-op inside the designer."""
        image = self.neutral()
        if self.in_designer(image):
            return
        menu = self.read(image, MENU_TEXT).lower()
        if "new game" not in menu and self.dismiss_welcome(image):
            image = self.neutral()
            menu = self.read(image, MENU_TEXT).lower()
        if "new game" not in menu:
            raise RuntimeError(f"neither the main menu nor the designer is on screen: {menu!r}")
        self.log("opening the empire designer")
        self.click(MENU_NEW_GAME, 3000)
        self.click(MENU_CREATE_NEW, 3000)
        self.click(MENU_SELECT, 5000)
        for _ in range(20):
            if self.in_designer(self.neutral()):
                return
            time.sleep(1)
        raise RuntimeError("the empire designer did not open")

    def set_species(self, species):
        if self.state["species"] == species:
            return
        self.click(NAV["species"], 1500)
        self.click(SPECIES_CLASS[species], 1200)
        self.click(FIRST_PORTRAIT, 1500)
        self.state["species"] = species

    def set_origin(self, origin):
        if self.state["origin"] == origin:
            return
        caption = ORIGIN_NAMES[origin]
        self.click(NAV["origin"], 1500)
        if caption.lower() in self.read(self.neutral(), ORIGIN_SELECTED).lower():
            self.state["origin"] = origin
            return
        for _ in range(3):
            self.g.run([f"wheel {ORIGIN_WHEEL[0]} {ORIGIN_WHEEL[1]} 12000", "sleep 1500"])
            for _ in range(30):
                result = self.ocr.recognize(self.neutral(), ORIGIN_CAPTIONS)
                hits = [line for line in result["lines"] if caption.lower() in line["text"].lower()]
                if hits:
                    words = hits[0]["words"]
                    if words[0]["y"] - 48 < ORIGIN_CAPTIONS[1] + 30:
                        self.g.run([f"wheel {ORIGIN_WHEEL[0]} {ORIGIN_WHEEL[1]} 360", "sleep 1000"])
                        continue
                    x = (words[0]["x"] + words[-1]["x"] + words[-1]["w"]) / 2
                    self.click((int(x), int(words[0]["y"] - 48)), 1200)
                    break
                self.g.run([f"wheel {ORIGIN_WHEEL[0]} {ORIGIN_WHEEL[1]} -1080", "sleep 1000"])
            else:
                raise RuntimeError(f"origin {caption} not found")
            selected = self.read(self.neutral(), ORIGIN_SELECTED)
            if caption.lower() in selected.lower():
                self.state["origin"] = origin
                return
            self.log(f"origin {caption} not selected, the panel reads {selected!r}")
        raise RuntimeError(f"origin {caption} could not be selected")

    def set_ethics(self, wanted):
        for _ in range(3):
            selected = selected_ethics(self.neutral())
            if selected == wanted:
                return
            for ethic in sorted(selected - wanted) + sorted(wanted - selected):
                self.click(ETHIC_ICONS[ethic], 700)
        raise RuntimeError(f"ethics stay {sorted(selected)}, wanted {sorted(wanted)}")

    def set_government(self, config):
        self.click(NAV["government"], 1500)
        self.set_ethics(set())
        # Selecting and dropping Gestalt Consciousness clears the authority.
        self.set_ethics({"ethic_gestalt_consciousness"})
        self.set_ethics(set())
        if self.state["nomadic"] != config["nomadic"]:
            title = self.hover_title(NOMADIC_ICON)
            if ("(On)" in title) != config["nomadic"]:
                self.click(NOMADIC_ICON, 900)
                title = self.hover_title(NOMADIC_ICON)
            if ("(On)" in title) != config["nomadic"]:
                raise RuntimeError(f"{config['name']}: the nomadic toggle reads {title!r}")
            self.state["nomadic"] = config["nomadic"]
        self.set_ethics(set(config["ethics"]))
        if config["authority"]:
            self.click(AUTHORITY[config["authority"]], 900)
        authority_text = self.read(self.neutral(), AUTHORITY_TEXT)
        if bool(config["authority"]) == ("No Authority" in authority_text):
            raise RuntimeError(f"{config['name']}: authority panel reads {authority_text!r}")

    def apply(self, config):
        self.enter_designer()
        if (self.state["species"], self.state["origin"]) != (config["species"], config["origin"]):
            # Nomadic gameplay and gestalt ethics grey out origins such as Early Space Age.
            self.set_government(CONFIGS[0])
        self.set_species(config["species"])
        self.set_origin(config["origin"])
        self.set_government(config)

    def hover_title(self, pos):
        reference = self.neutral()
        image, box = self.hover(pos, reference)
        if box is None:
            return ""
        return self.read(image, (box[0] + 4, box[1] + 4, box[2] - 8, 36)).split("\n")[0]

    # -- tooltips

    def hover(self, pos, reference, attempts=3):
        """Hover pos until a tooltip frame appears; returns (shot, box) or (shot, None)."""
        image = None
        for attempt in range(attempts):
            x, y = pos[0] + 2 * attempt, pos[1] + attempt
            self.g.run([f"move {NEUTRAL[0]} {NEUTRAL[1]}", "sleep 200", f"move {x} {y}", f"sleep {HOVER_MS}"])
            image = self.shot("t")
            min_width = max(120, round(220 * GUI_SCALE))
            box = vision.find_frame(image, reference, anchor=(x, y), max_distance=80, min_width=min_width)
            if box is None:
                # A tooltip with a title and one line has side lines shorter than 60 pixels.
                box = vision.find_frame(image, reference, anchor=(x, y), max_distance=80, min_length=40,
                                        min_width=min_width)
            if box is not None:
                return image, box
        return image, None

    def relock(self, pos):
        """Close every tooltip, then hover pos until its tooltip locks for nested hovering."""
        self.g.run([f"move {NEUTRAL[0]} {NEUTRAL[1]}", "sleep 250", f"move {pos[0]} {pos[1]}", f"sleep {HOVER_MS + 150}"])

    def open_popup(self, pos, box, image, link):
        """Hover a link of the locked tooltip (box, shot `image`); returns (shot, popup box or None)."""
        shot, popup_box = None, None
        for attempt in range(3):
            if attempt:
                self.relock(pos)
            self.g.run([f"move {link[0]} {link[1]}", f"sleep {POPUP_MS + 250 * attempt}"])
            shot = self.shot("p")
            # The tooltip frame lines help when the popup frame lies on one; else they mislead.
            for panel in (box, None):
                popup_box = vision.find_frame(shot, image, anchor=link, min_length=30, min_width=120,
                                              max_distance=60, panel=panel)
                if popup_box is not None and parent_alive(shot, image, box, popup_box):
                    return shot, popup_box
        return shot, None

    def close_popup(self, pos, box, image, popup_box):
        """Move to a spot inside the parent tooltip and outside the popup until the popup closes;
        the tooltip under the popup must look as it did before the popup opened."""
        x, y, w, h = box
        spots = [s for s in ((x + w - 12, y + 10), (x + 12, y + 10), (x + w - 12, y + h - 10), (x + 12, y + h - 10))
                 if not inside(s, popup_box)]
        under = intersection(popup_box, box)
        for attempt in range(3):
            if spots and attempt < 2:
                self.g.run([f"move {spots[0][0]} {spots[0][1]}", f"sleep {300 + 300 * attempt}"])
            else:
                self.relock(pos)
            shot = self.shot("c")
            if (under is None or region_unchanged(shot, image, under)) and parent_alive(shot, image, box, None):
                return True
        self.log("a link popup did not close")
        return False

    def capture(self, entry_id, pos, reference, build, retry_pos=None):
        """Capture one tooltip at pos with its underline popups; returns the game.json record.

        A tooltip the game opens below the cursor can run past the screen bottom; it is hovered
        once more at pos, then at retry_pos when given."""
        name = self.entries[entry_id]["name"]
        folder = self.out / "game" / entry_id
        folder.mkdir(parents=True, exist_ok=True)
        for old in folder.glob("*.png"):
            old.unlink()
        image, box = self.hover(pos, reference)
        record = {"name": name, "surface": SURFACE, "build": build, "hover": list(pos)}
        if self.entries[entry_id].get("gameName") == "":
            record["gameName"] = ""
        if entry_id in self.overlay:
            record["captureMode"] = "overlay"
        if GUI_SCALE != 1:
            record["guiScale"] = GUI_SCALE
        if box is None:
            record["status"] = "failed: no tooltip appeared"
            return record
        title = self.read(image, (box[0] + 4, box[1] + 4, box[2] - 8, 36)).split("\n")[0]
        if (self.entries[entry_id].get("gameName") != ""
                and difflib.SequenceMatcher(None, normalise(title), normalise(name)).ratio() < 0.8):
            reference = self.neutral()
            image, box = self.hover(pos, reference)
            if box is None:
                record["status"] = "failed: no tooltip appeared"
                return record
            title = self.read(image, (box[0] + 4, box[1] + 4, box[2] - 8, 36)).split("\n")[0]
        for retry in (pos, retry_pos):
            if retry is None or not cut_below(image, box, pos):
                break
            again, again_box = self.hover(retry, self.neutral())
            if again_box is not None:
                image, box, pos = again, again_box, retry
                record["hover"] = list(pos)
                title = self.read(image, (box[0] + 4, box[1] + 4, box[2] - 8, 36)).split("\n")[0]
        tooltip = image.crop((box[0], box[1], box[0] + box[2], box[1] + box[3]))
        tooltip.save(folder / "tooltip.png")
        found = vision.find_underlines(image, box, max_std=UNDERLINE_STD)
        underlines = []
        if found:
            # The tooltip locks after the cursor rests on the row; links need a locked tooltip.
            self.g.run(["sleep 150"])
        for index, item in enumerate(found, 1):
            x0, x1, y = item["line"]
            popup_image, popup_box = self.open_popup(pos, box, image, ((x0 + x1) // 2, y - 5))
            line = [x0 - box[0], x1 - box[0], y - box[1]]
            underline = {
                "text": "",
                "bbox": [item["bbox"][0] - box[0], item["bbox"][1] - box[1], item["bbox"][2], item["bbox"][3]],
                "line": line,
                "color": item["color"],
            }
            if popup_box is not None:
                popup = popup_image.crop((popup_box[0], popup_box[1], popup_box[0] + popup_box[2], popup_box[1] + popup_box[3]))
                popup_name = f"u{index:02d}.png"
                popup.save(folder / popup_name)
                underline["popupPng"] = f"game/{entry_id}/{popup_name}"
                underline["popupBox"] = list(popup_box)
                underline["popupLines"] = [u["line"] for u in vision.find_underlines(popup, (0, 0, popup.width, popup.height), max_std=UNDERLINE_STD)]
            else:
                popup_image.save(folder / f"u{index:02d}_failed.png")
                underline["popupPng"] = None
                underline["popupStatus"] = "no popup appeared"
                underline["failedShot"] = f"game/{entry_id}/u{index:02d}_failed.png"
            underlines.append(underline)
            if popup_box is not None:
                self.close_popup(pos, box, image, popup_box)
            else:
                self.relock(pos)
        self.g.run([f"move {box[0] + box[2] - 12} {box[1] + 10}", "sleep 100", f"move {NEUTRAL[0]} {NEUTRAL[1]}", "sleep 250"])
        record.update({
            "tooltipPng": f"game/{entry_id}/tooltip.png",
            "tooltipBox": list(box),
            "titleOcr": title,
            "underlines": underlines,
            "status": "captured",
        })
        self.ocr_record(entry_id, record)
        check_title(record)
        return record

    def ocr_record(self, entry_id, record):
        """Fill ocrText, underline texts and popup OCR from the saved images. Links merged from a
        capture at a smaller UI scale (merge_scaled.py) read their text from that capture's
        tooltip image; text at a smaller UI scale gets a larger OCR scale."""
        scale = ocr_scale(record.get("guiScale", 1))
        with Image.open(self.out / record["tooltipPng"]) as image:
            tooltip = image.convert("RGB")
        lines = [u["line"] for u in record["underlines"] if not u.get("source")]
        result = self.ocr.recognize(mask_underlines(tooltip, lines), scale=scale)
        record["ocrText"] = result["text"]
        results = {None: result}
        scaled = record.get("scaledCapture")
        if scaled:
            with Image.open(self.out / scaled["tooltipPng"]) as image:
                other = image.convert("RGB")
            results[scaled["source"]] = self.ocr.recognize(mask_underlines(other, scaled["lines"]),
                                                           scale=ocr_scale(scaled["guiScale"]))
            scaled["ocrText"] = results[scaled["source"]]["text"]
        for underline in record["underlines"]:
            underline["text"] = words_over(results[underline.get("source")], underline["line"])
            if underline.get("popupPng"):
                with Image.open(self.out / underline["popupPng"]) as image:
                    popup = image.convert("RGB")
                popup_scale = ocr_scale(scaled["guiScale"]) if underline.get("source") else scale
                popup_result = self.ocr.recognize(mask_underlines(popup, underline.get("popupLines", [])),
                                                  scale=popup_scale)
                underline["popupOcrText"] = popup_result["text"]
                underline["popupTitle"] = first_line(popup_result["text"])
                underline["nested"] = [words_over(popup_result, line) for line in underline.get("popupLines", [])]
                underline["popupClipped"] = vision.cut_at_bottom(popup, underline["popupBox"], SCREEN_HEIGHT, 0.15)
        record["tooltipClipped"] = vision.cut_at_bottom(tooltip, record["tooltipBox"], SCREEN_HEIGHT, 0.9)

    # -- civic list

    def match_civic(self, text, config, title=None):
        """Civic id for an OCR'd list name; duplicates resolve by what config lists."""
        best, score = None, 0.0
        for candidate in (title, text):
            if not candidate:
                continue
            key = normalise(candidate)
            pool = [name for name, ids in self.names.items() if any(self.entries[i]["kind"] == "civic" for i in ids)]
            close = difflib.get_close_matches(key, pool, n=1, cutoff=0.75)
            if close:
                ratio = difflib.SequenceMatcher(None, key, close[0]).ratio()
                if ratio > score:
                    best, score = close[0], ratio
        if best is None:
            return None
        ids = [i for i in self.names[best] if self.entries[i]["kind"] == "civic"]
        if len(ids) > 1:
            listed = [i for i in ids if self.visible(i, config)]
            ids = listed or ids
        return ids[0] if len(ids) == 1 else None

    def list_rows(self, image):
        result = self.ocr.recognize(image, CIVIC_LIST)
        rows = []
        for line in result["lines"]:
            word = line["words"][0]
            y = round(word["y"] + word["h"] / 2)
            if CIVIC_ROW_Y[0] <= y <= CIVIC_ROW_Y[1]:
                rows.append((y, line["text"]))
        return rows

    def captured(self, entry_id):
        return str(self.game.get(entry_id, {}).get("status", "")).startswith("captured")

    def wanted(self, entry_id):
        """Whether this run still has to capture the entry."""
        return ((not self.only or entry_id in self.only) and entry_id not in self.captured_now
                and (self.recapture or not self.captured(entry_id)))

    def scan_civics(self, config):
        build = describe(config)
        stats = {"rows": [], "unmatched": [], "captured": 0, "seconds": 0.0}
        self.run["configs"][config["name"]] = stats
        started = time.monotonic()
        self.g.run([f"wheel {CIVIC_WHEEL[0]} {CIVIC_WHEEL[1]} 12000", "sleep 500"])
        previous = None
        top = True
        while True:
            reference = self.neutral()
            if top:
                # A civic whose game localisation is empty sorts first and has no OCR row.
                for entry_id, entry in self.entries.items():
                    if (entry["kind"] == "civic" and entry.get("gameName") == ""
                            and self.assigned(entry_id, config) and self.wanted(entry_id)):
                        self.log(f"{config['name']}: {entry_id}")
                        record = self.capture(entry_id, (CIVIC_ROW_X, CIVIC_ROW_Y[0]), reference, build)
                        record["listName"] = ""
                        self.game[entry_id] = record
                        self.captured_now.add(entry_id)
                        stats["captured"] += 1
                        self.save()
                        reference = self.neutral()
                top = False
            rows = self.list_rows(reference)
            names = [text for _, text in rows]
            if names == previous:
                break
            for y, text in rows:
                civic = self.match_civic(text, config)
                if civic is None:
                    title = self.hover_title((CIVIC_ROW_X, y))
                    self.g.run([f"move {NEUTRAL[0]} {NEUTRAL[1]}", "sleep 150"])
                    if title:
                        civic = self.match_civic(text, config, title=title)
                stats["rows"].append([text, civic])
                if civic is None:
                    if text not in stats["unmatched"]:
                        stats["unmatched"].append(text)
                    continue
                if not self.wanted(civic):
                    continue
                self.log(f"{config['name']}: {civic}")
                record = self.capture(civic, (CIVIC_ROW_X, y), reference, build)
                if record.get("tooltipClipped") and record["tooltipBox"][1] > record["hover"][1]:
                    record = self.capture_moved(civic, config, build, y) or record
                record["listName"] = text
                self.game[civic] = record
                self.captured_now.add(civic)
                stats["captured"] += 1
                self.save()
                reference = self.neutral()
            previous = names
            self.g.run([f"wheel {CIVIC_WHEEL[0]} {CIVIC_WHEEL[1]} {CIVIC_PAGE_WHEEL}", "sleep 500"])
        stats["seconds"] = round(time.monotonic() - started, 1)
        self.save()

    def scan_ethics(self):
        stats = {"captured": 0, "seconds": 0.0}
        self.run["configs"]["ethics"] = stats
        started = time.monotonic()
        build = describe(CONFIGS[0])
        reference = self.neutral()
        for ethic, pos in self.ethic_icons().items():
            if not self.wanted(ethic):
                continue
            self.log(f"ethics: {ethic}")
            record = self.capture(ethic, pos, reference, build, retry_pos=(pos[0], pos[1] + 12))
            self.game[ethic] = record
            self.captured_now.add(ethic)
            stats["captured"] += 1
            self.save()
            reference = self.neutral()
        stats["seconds"] = round(time.monotonic() - started, 1)
        self.save()

    def capture_moved(self, civic, config, build, y):
        """Capture a civic again after scrolling its row away from y: one notch up moves the row
        down, so that a tooltip the game opened below the row and cut at the screen bottom opens
        above it; at the top of the list one notch down gives the tooltip more room below.
        Returns None when the row did not move."""
        for notch, moved in ((120, lambda row_y: row_y > y), (-120, lambda row_y: row_y < y)):
            self.g.run([f"wheel {CIVIC_WHEEL[0]} {CIVIC_WHEEL[1]} {notch}", "sleep 500"])
            try:
                reference = self.neutral()
                for row_y, text in self.list_rows(reference):
                    if moved(row_y) and self.match_civic(text, config) == civic:
                        self.log(f"{config['name']}: {civic} again at y {row_y}")
                        return self.capture(civic, (CIVIC_ROW_X, row_y), reference, build)
            finally:
                self.g.run([f"wheel {CIVIC_WHEEL[0]} {CIVIC_WHEEL[1]} {-notch}", "sleep 500"])
        return None

    def finalize(self):
        """Give every entry without a capture a not_listed or failed status."""
        for entry_id, entry in self.entries.items():
            record = self.game.get(entry_id)
            if record and str(record.get("status", "")).startswith("captured"):
                continue
            reason = not_listed_reason(entry_id, entry, self.origins)
            tried = entry_id in self.overlay and (not self.only or entry_id in self.only)
            if tried and record and record.get("captureMode") == "overlay" and record["status"].startswith("failed"):
                status = record["status"]
            elif reason:
                status = "not_listed: " + reason + ("; the capture overlay did not show it either" if tried else "")
            elif record and record.get("status", "").startswith("failed"):
                status = record["status"]
            else:
                configs = [c["name"] for c in CONFIGS if entry["kind"] == "civic" and civic_listed(entry, c)]
                status = "failed: not found in the designer list for " + (", ".join(configs) or "any configuration")
            record = record or {"name": entry["name"], "surface": SURFACE}
            record["status"] = status
            self.game[entry_id] = record
        self.save()


def describe(config):
    return (f"species {config['species']}, origin {config['origin']}, ethics "
            f"{', '.join(config['ethics']) or 'none'}, authority {config['authority'] or 'none'}, "
            f"nomadic {'on' if config['nomadic'] else 'off'}")


def coverage(game, entries):
    counts = {}
    for entry_id in entries:
        status = str(game.get(entry_id, {}).get("status", "missing")).split(":")[0]
        counts[status] = counts.get(status, 0) + 1
    return counts


def parse_args():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--lab-root", type=Path, default=LAB_BASE / "ui-audit-lab", help="lab root of the running --capture session")
    ap.add_argument("--out", type=Path, default=DATA_ROOT, help="folder for game.json and game/")
    ap.add_argument("--repo", type=Path, default=REPO)
    ap.add_argument("--configs", help="comma-separated config names (default: all)")
    ap.add_argument("--only", help="comma-separated entry ids to capture")
    ap.add_argument("--recapture", action="store_true", help="capture ids that are already captured")
    ap.add_argument("--skip-ethics", action="store_true")
    ap.add_argument("--ocr-only", action="store_true", help="redo the OCR of every captured entry and exit")
    ap.add_argument("--finalize", action="store_true", help="after capturing, mark every other id not_listed or failed")
    ap.add_argument("--overlay", action="store_true",
                    help="capture the entries the designer never shows, in a session whose user folder has the "
                         "capture overlay (make_userdir.py --overlay); records get captureMode overlay")
    ap.add_argument("--gui-scale", type=float, default=1.0,
                    help="game UI scale of the session (run_sandbox.py --gui-scale); moves every screen position")
    return ap.parse_args()


def scale_layout(scale):
    """Move the screen positions to a game UI scale other than 1. The empire designer's left
    column and the empire list scale from the top left corner, the designer's content from the
    screen centre, and the main menu from the left edge and the centre row (measured at 0.8)."""
    global GUI_SCALE, NAV, NAV_TEXT, MENU_CREATE_NEW, MENU_NEW_GAME, MENU_TEXT, MENU_SELECT, NEUTRAL
    global FIRST_PORTRAIT, ORIGIN_WHEEL, NOMADIC_ICON, CIVIC_WHEEL, ORIGIN_CAPTIONS, ORIGIN_SELECTED
    global AUTHORITY_TEXT, CIVIC_LIST, SPECIES_CLASS, AUTHORITY, ETHIC_ICONS, CIVIC_ROW_X, CIVIC_ROW_Y
    global ABSOLUTE_ETHIC_ICONS, UNDERLINE_STD
    cx, cy = 960, SCREEN_HEIGHT / 2
    corner = lambda x, y: (scale * x, scale * y)
    centre = lambda x, y: (cx + scale * (x - cx), cy + scale * (y - cy))
    menu = lambda x, y: (scale * x, cy + scale * (y - cy))
    point = lambda move, p: tuple(round(v) for v in move(*p))

    def box(move, b):
        x0, y0 = move(b[0], b[1])
        x1, y1 = move(b[0] + b[2], b[1] + b[3])
        return (round(x0), round(y0), round(x1 - x0), round(y1 - y0))

    GUI_SCALE = scale
    UNDERLINE_STD = 18 if scale >= 1 else 24
    NAV = {key: point(corner, p) for key, p in NAV.items()}
    NAV_TEXT = box(corner, NAV_TEXT)
    MENU_CREATE_NEW = point(corner, MENU_CREATE_NEW)
    MENU_NEW_GAME, MENU_TEXT = point(menu, MENU_NEW_GAME), box(menu, MENU_TEXT)
    MENU_SELECT, NEUTRAL, FIRST_PORTRAIT = point(centre, MENU_SELECT), point(centre, NEUTRAL), point(centre, FIRST_PORTRAIT)
    ORIGIN_WHEEL, NOMADIC_ICON, CIVIC_WHEEL = point(centre, ORIGIN_WHEEL), point(centre, NOMADIC_ICON), point(centre, CIVIC_WHEEL)
    ORIGIN_CAPTIONS, ORIGIN_SELECTED = box(centre, ORIGIN_CAPTIONS), box(centre, ORIGIN_SELECTED)
    AUTHORITY_TEXT, CIVIC_LIST = box(centre, AUTHORITY_TEXT), box(centre, CIVIC_LIST)
    SPECIES_CLASS = {key: point(centre, p) for key, p in SPECIES_CLASS.items()}
    AUTHORITY = {key: point(centre, p) for key, p in AUTHORITY.items()}
    ETHIC_ICONS = {key: point(centre, p) for key, p in ETHIC_ICONS.items()}
    ABSOLUTE_ETHIC_ICONS = {key: point(centre, p) for key, p in ABSOLUTE_ETHIC_ICONS.items()}
    CIVIC_ROW_X = round(centre(CIVIC_ROW_X, cy)[0])
    CIVIC_ROW_Y = tuple(round(centre(cx, y)[1]) for y in CIVIC_ROW_Y)


def main():
    args = parse_args()
    if args.gui_scale != 1:
        scale_layout(args.gui_scale)
    entries, origins = load_entries(args.repo)
    checklist_path = args.out / "checklist.json"
    if checklist_path.exists():
        checklist = json.loads(checklist_path.read_text(encoding="utf-8"))
        for entry_id, entry in entries.items():
            if entry_id in checklist and checklist[entry_id].get("name") == "":
                entry["gameName"] = ""
    args.out.mkdir(parents=True, exist_ok=True)
    only = set(args.only.split(",")) if args.only else None
    ocr = Ocr()
    try:
        if args.ocr_only:
            cap = Capture(None, ocr, args.out, entries, origins)
            cap.runlog["runs"].pop()
            for entry_id, record in cap.game.items():
                if record.get("tooltipPng"):
                    cap.ocr_record(entry_id, record)
                    check_title(record)
            cap.save()
            print(json.dumps(coverage(cap.game, entries)))
            return
        guest = Guest(args.lab_root)
        cap = Capture(guest, ocr, args.out, entries, origins, only=only, recapture=args.recapture,
                      overlay=args.overlay)
        plan_path = args.lab_root / "out" / "capture_plan.json"
        if plan_path.exists():
            plan = json.loads(plan_path.read_text(encoding="utf-8"))
            cap.run["modListHash"] = plan.get("modListHash")
            cap.run["mods"] = [mod["name"] for mod in plan.get("mods", [])]
        started = time.monotonic()
        configs = [c for c in CONFIGS if not args.configs or c["name"] in args.configs.split(",")]
        if not args.skip_ethics and any(cap.wanted(e) for e in cap.ethic_icons()):
            cap.apply(CONFIGS[0])
            cap.scan_ethics()
        for config in configs:
            todo = [e for e, entry in entries.items()
                    if entry["kind"] == "civic" and cap.assigned(e, config) and cap.wanted(e)]
            if not todo:
                continue
            cap.log(f"config {config['name']}: {len(todo)} expected to capture")
            cap.apply(config)
            cap.scan_civics(config)
        if args.finalize:
            cap.finalize()
        cap.run["seconds"] = round(time.monotonic() - started, 1)
        cap.save()
        print(json.dumps(coverage(cap.game, entries)))
    finally:
        ocr.close()


if __name__ == "__main__":
    sys.exit(main())
