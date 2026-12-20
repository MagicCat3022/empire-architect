"""Predict the game's civic and ethic tooltips from localisation.

Writes checklist.json under the lab ui-audit data folder. See README.md.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
GAME_ROOT = Path("C:/Program Files (x86)/Steam/steamapps/common/Stellaris")
DATA_ROOT = Path("C:/Users/Magic/AppData/Local/eac-stellaris-lab/ui-audit")

sys.path.insert(0, str(REPO / "tools" / "wiki_generator"))

from eac_wiki.clausewitz import Block, Scalar, parse_file  # noqa: E402
from eac_wiki.playset import PlaysetError, add_playset_arguments, playset_from_args  # noqa: E402
from eac_wiki.localization import (  # noqa: E402
    LocalizationCatalog,
    _COLOR_RE,
    _CONCEPT_RE,
    _CONCEPT_WITH_LABEL_RE,
    _DYNAMIC_ICON_RE,
    _DYNAMIC_NAME_RE,
    _GENERIC_DYNAMIC_RE,
    _ICON_RE,
    _MISMATCHED_RESOURCE_REFERENCE_RE,
    _MISSING_OPEN_REFERENCE_RE,
    _REFERENCE_RE,
    humanize_identifier,
)

# §H$key$§! is the game's no-icon concept link form (common/game_concepts/99_README).
H_REF_RE = re.compile(r"§H\s*\$([A-Za-z0-9_.-]+)\$\s*§!")
ANY_BRACKET_RE = re.compile(r"\[[^\]\n]{0,80}\]")
SCRIPT_VAR_RE = re.compile(r"\$@([A-Za-z0-9_.-]+)(?:\|([^$]*))?\$")
SCRIPTED_LOC_RE = re.compile(r"\[(Get[A-Za-z0-9_]+)\]")
LOC_PREFIX = {"job": "job_", "variant": "job_", "policy": "policy_", "edict": "edict_",
              "starbase_building": "sm_", "starbase_module": "sm_"}


def database_label(target: str) -> str:
    kind, sep, value = target.partition(":")
    if not sep:
        return target
    key, _, swap = value.partition(":")
    prefix = LOC_PREFIX.get(kind, "")
    return swap or (key if key.startswith(prefix) else prefix + key)


def load_json_assignment(path: Path, prefix: str) -> dict:
    text = path.read_text(encoding="utf-8")
    if not text.startswith(prefix):
        raise SystemExit(f"{path} does not start with {prefix!r}")
    return json.loads(text[len(prefix):].rstrip().rstrip(";"))


def script_rows_from_block(block: Block) -> list:
    """The planner data script row form: [key, operator, value], bare values as ['', '', value]."""
    rows = []
    for entry in block.entries:
        if entry.key is None:
            rows.append(["", "", entry.value.value if isinstance(entry.value, Scalar) else None])
        elif isinstance(entry.value, Block):
            rows.append([entry.key, entry.operator, script_rows_from_block(entry.value)])
        else:
            rows.append([entry.key, entry.operator, entry.value.value])
    return rows


def _is_origin(identifier: str, block: Block) -> bool:
    return identifier.startswith("origin_") or block.first_scalar("is_origin") == "yes"


def _looks_like_civic(identifier: str, block: Block) -> bool:
    if identifier.startswith(("civic_", "corporate_", "PrimPlayer_civic_")):
        return True
    return any(block.first(key) is not None for key in ("playable", "potential", "possible", "alternate_civic_version"))


def load_playset_entries(game_root: Path, mod_roots) -> dict[str, dict]:
    """Every effective civic and ethic in the game and the playset mods, in load order."""
    entries: dict[str, dict] = {}
    for root in _load_roots(game_root, mod_roots):
        for folder, kind in (("common/governments/civics", "civic"), ("common/ethics", "ethic")):
            directory = root / folder
            if not directory.is_dir():
                continue
            for path in sorted(directory.rglob("*.txt")):
                try:
                    block = parse_file(path)
                except Exception as exc:  # noqa: BLE001
                    print(f"warning: cannot parse {path}: {exc}", file=sys.stderr)
                    continue
                for item in block.entries:
                    if not item.key or not isinstance(item.value, Block):
                        continue
                    if kind == "civic":
                        if _is_origin(item.key, item.value) or not _looks_like_civic(item.key, item.value):
                            continue
                    elif not item.key.startswith("ethic_"):
                        continue
                    entries[item.key] = {
                        "id": item.key,
                        "kind": kind,
                        "name": humanize_identifier(item.key),
                        "script": script_rows_from_block(item.value),
                    }
    return entries


def script_rows(block) -> list:
    return block or []


def bare_values(block) -> list[str]:
    values = []
    for row in block or []:
        if not isinstance(row, list) or len(row) < 3:
            continue
        key, op, value = row[0], row[1], row[2]
        if not key and not op and isinstance(value, str):
            values.append(value)
    return values


def scalar_children(block, key: str) -> list[str]:
    out = []
    for row in block or []:
        if isinstance(row, list) and len(row) >= 3 and row[0] == key and isinstance(row[2], str):
            out.append(row[2])
    return out


def walk_custom_tooltips(block, out: list[str]) -> None:
    for row in block or []:
        if not isinstance(row, list) or len(row) < 3:
            continue
        key, value = row[0], row[2]
        if key in ("custom_tooltip", "custom_tooltip_with_modifiers") and isinstance(value, str) and value not in ("yes", "no"):
            out.append(value)
        elif isinstance(value, list):
            walk_custom_tooltips(value, out)


def script_keys_for(entry: dict, full_script: list, out_warnings: list[str]) -> list[str]:
    """The localisation keys whose text the game puts in a civic or ethic tooltip."""
    ident = entry["id"]
    kind = entry["kind"]
    keys: list[str] = [f"{ident}_desc"]

    if kind == "ethic":
        for row in full_script:
            if not isinstance(row, list) or len(row) < 3:
                continue
            key, value = row[0], row[2]
            if key == "tags" and isinstance(value, list):
                keys.extend(bare_values(value))
            elif key in ("country_modifier", "triggered_country_modifier") and isinstance(value, list):
                custom: list[str] = []
                walk_custom_tooltips(value, custom)
                keys.extend(custom)
        return [key for key in dict.fromkeys(keys) if key]

    custom: list[str] = []
    for row in full_script:
        if not isinstance(row, list) or len(row) < 3:
            continue
        key, value = row[0], row[2]
        if key in ("description", "negative_description") and isinstance(value, str):
            keys.append(value)
        elif key == "custom_tooltip_with_modifiers" and isinstance(value, str):
            keys.append(value)
        elif key == "swap_type" and isinstance(value, list):
            for row2 in value:
                if not isinstance(row2, list) or len(row2) < 3:
                    continue
                key2, value2 = row2[0], row2[2]
                if key2 in ("description", "negative_description", "custom_tooltip_with_modifiers") and isinstance(value2, str):
                    keys.append(value2)
            walk_custom_tooltips(value, custom)
        elif key in ("modifier", "triggered_country_modifier", "triggered_planet_modifier") and isinstance(value, list):
            walk_custom_tooltips(value, custom)
    keys.extend(custom)
    return [key for key in dict.fromkeys(keys) if key]


def _load_roots(game_root: Path, mod_roots) -> list[Path]:
    roots = [mod_roots] if isinstance(mod_roots, (str, Path)) else list(mod_roots)
    return [game_root, *roots]


def load_scripted_variables(game_root: Path, mod_roots) -> dict[str, str]:
    variables: dict[str, str] = {}
    for root in _load_roots(game_root, mod_roots):
        folder = root / "common" / "scripted_variables"
        if not folder.exists():
            continue
        for path in sorted(folder.glob("*.txt")):
            try:
                text = path.read_text(encoding="utf-8-sig")
            except OSError:
                continue
            for match in re.finditer(r"^\s*@([A-Za-z0-9_]+)\s*=\s*([^\s#]+)", text, re.MULTILINE):
                variables[match.group(1)] = match.group(2)
    return variables


def format_script_var(variables: dict[str, str], name: str, fmt: str | None) -> str | None:
    raw = variables.get(name)
    if raw is None:
        return None
    seen = {name}
    while raw.startswith("@") and raw[1:] in variables and raw[1:] not in seen:
        seen.add(raw[1:])
        raw = variables[raw[1:]]
    if not fmt or raw.startswith("@"):
        return raw
    try:
        value = float(raw)
    except ValueError:
        return raw
    digits_match = re.search(r"\d", fmt)
    digits = int(digits_match.group(0)) if digits_match else (3 if not value.is_integer() else 0)
    if "%" in fmt:
        value *= 100
        suffix = "%"
    else:
        suffix = ""
    number = f"{value:.{digits}f}"
    if "+" in fmt and value >= 0:
        number = "+" + number
    return number + suffix


def load_scripted_loc_defaults(game_root: Path, mod_roots) -> dict[str, str]:
    defaults: dict[str, str] = {}
    for root in _load_roots(game_root, mod_roots):
        folder = root / "common" / "scripted_loc"
        if not folder.exists():
            continue
        for path in sorted(folder.glob("*.txt")):
            try:
                block = parse_file(path)
            except Exception:  # noqa: BLE001
                continue
            for entry in block.all("defined_text"):
                value = entry.value
                if not isinstance(value, Block):
                    continue
                name = value.first_scalar("name")
                default = value.first_scalar("default")
                if name and default:
                    defaults[name] = default
    return defaults


def load_concepts(game_root: Path, mod_roots) -> tuple[dict[str, dict], dict[str, str]]:
    concepts: dict[str, dict] = {}
    for root in _load_roots(game_root, mod_roots):
        folder = root / "common" / "game_concepts"
        if not folder.exists():
            continue
        for path in sorted(folder.glob("*.txt")):
            try:
                block = parse_file(path)
            except Exception as exc:  # noqa: BLE001
                print(f"warning: cannot parse {path}: {exc}", file=sys.stderr)
                continue
            for entry in block.assignments():
                if not entry.key or not entry.key.startswith("concept_") or not isinstance(entry.value, Block):
                    continue
                aliases: list[str] = []
                alias_block = entry.value.first_block("alias")
                if alias_block is not None:
                    aliases = alias_block.bare_values()
                concepts[entry.key] = {
                    "tooltip_override": entry.value.first_scalar("tooltip_override"),
                    "aliases": aliases,
                }
    aliases: dict[str, str] = {}
    for key, info in concepts.items():
        aliases[key] = key
        for alias in info["aliases"]:
            aliases[alias] = key
    return concepts, aliases


class Predictor:
    def __init__(
        self,
        catalog: LocalizationCatalog,
        concepts: dict[str, dict],
        aliases: dict[str, str],
        script_vars: dict[str, str] | None = None,
        scripted_loc: dict[str, str] | None = None,
    ):
        self.catalog = catalog
        self.concepts = concepts
        self.aliases = aliases
        self.script_vars = script_vars or {}
        self.scripted_loc = scripted_loc or {}
        self._popup_cache: dict[str, tuple[str, list[str]]] = {}

    # ---------- plain (no underline) rendering ----------

    def plain_text(self, raw: str) -> str:
        links: list[dict] = []
        text = self._render(raw, (), links)
        return self._finish(text, links)[0]

    def plain_key(self, key: str) -> str:
        raw = self.catalog.get(key)
        if raw is None:
            return humanize_identifier(key)
        return self.plain_text(raw)

    def label_for(self, target: str) -> str:
        # The game shows the referenced localisation key itself, not the canonical concept label.
        if self.catalog.get(target) is not None:
            return self.plain_key(target)
        cid = self.resolve_concept_id(target)
        if cid and self.catalog.get(cid) is not None:
            return self.plain_key(cid)
        if ":" in target:
            key = database_label(target)
            if self.catalog.get(key) is not None:
                return self.plain_key(key)
            obj = next((part for part in reversed(target.split(":")) if part), target)
            if self.catalog.get(obj) is not None:
                return self.plain_key(obj)
            return humanize_identifier(obj)
        return humanize_identifier(target)

    def resolve_concept_id(self, target: str) -> str | None:
        if target in self.concepts or target in self.aliases:
            return self.aliases.get(target, target)
        prefixed = "concept_" + target
        if prefixed in self.aliases:
            return self.aliases[prefixed]
        if self.catalog.get(target + "_desc") is not None or self.catalog.get(target) is not None:
            if target.startswith("concept_"):
                return target
        return None

    # ---------- underlined rendering ----------

    def render_key(self, key: str) -> tuple[str, list[dict]]:
        raw = self.catalog.get(key)
        if raw is None:
            return "", []
        links: list[dict] = []
        text = self._render(raw, (key,), links)
        plain, ordered = self._finish(text, links)
        return plain, ordered

    def render_plain_value(self, raw: str) -> str:
        links: list[dict] = []
        text = self._render(raw, (), links)
        return self._finish(text, links)[0]

    def _render(self, raw: str, stack: tuple[str, ...], links: list[dict]) -> str:
        text = raw.replace("\\n", "\n")
        text = text.replace("$TABBED_NEW_LINE$", "\n").replace("$NEW_LINE$", "\n")
        text = text.replace("$t$", "")

        def script_var(match: re.Match[str]) -> str:
            rendered = format_script_var(self.script_vars, match.group(1), match.group(2))
            return match.group(0) if rendered is None else rendered

        text = SCRIPT_VAR_RE.sub(script_var, text)

        def h_ref(match: re.Match[str]) -> str:
            key = match.group(1)
            if not self.is_link_ref(key):
                return match.group(0)
            label = self.plain_key(key)
            links.append({"target": key, "text": label})
            return f"\x02{len(links) - 1}\x04"

        text = H_REF_RE.sub(h_ref, text)

        def bracket_with_label(match: re.Match[str]) -> str:
            target = match.group(1)
            label_key = match.group(2)
            literal = match.group(3) if match.group(3) is not None else match.group(4)
            if literal is not None:
                local_links: list[dict] = []
                label = self._render(literal, stack, local_links)
                label = self._finish(label, local_links)[0]
            elif label_key:
                label = self.plain_key(label_key) or label_key
            else:
                label = self.label_for(target)
            links.append({"target": target, "text": label})
            return f"\x02{len(links) - 1}\x04"

        text = _CONCEPT_WITH_LABEL_RE.sub(bracket_with_label, text)

        def bracket(match: re.Match[str]) -> str:
            target = match.group(1)
            label = self.label_for(target)
            links.append({"target": target, "text": label})
            return f"\x02{len(links) - 1}\x04"

        text = _CONCEPT_RE.sub(bracket, text)

        text = _MISSING_OPEN_REFERENCE_RE.sub(lambda m: f"${m.group(1)}$", text)
        text = _MISMATCHED_RESOURCE_REFERENCE_RE.sub(lambda m: f"${m.group(1)}$", text)

        def ref(match: re.Match[str]) -> str:
            key = match.group(1)
            if key in ("NEW_LINE", "TABBED_NEW_LINE", "t"):
                return {"NEW_LINE": "\n", "TABBED_NEW_LINE": "\n", "t": ""}[key]
            if key in stack:
                return humanize_identifier(key)
            raw_value = self.catalog.get(key)
            if raw_value is None:
                return humanize_identifier(key)
            return self._render(raw_value, stack + (key,), links)

        for _ in range(12):
            rendered = _REFERENCE_RE.sub(ref, text)
            if rendered == text:
                break
            text = rendered

        def scripted_dynamic(match: re.Match[str]) -> str:
            key = match.group(1)
            default = self.scripted_loc.get(key)
            if default is None:
                return match.group(0)
            if default in stack:
                return humanize_identifier(default)
            raw = self.catalog.get(default)
            if raw is None:
                return ""
            return self._render(raw, stack + (default,), links)

        text = SCRIPTED_LOC_RE.sub(scripted_dynamic, text)

        def dynamic_name(match: re.Match[str]) -> str:
            object_id = match.group(1)
            plural = bool(match.group(2))
            loc_key = f"job_{object_id}{'_plural' if plural else ''}"
            if self.catalog.get(loc_key) is not None:
                return self.plain_key(loc_key)
            return object_id

        text = _DYNAMIC_NAME_RE.sub(dynamic_name, text)
        text = _DYNAMIC_ICON_RE.sub("", text)

        def generic_dynamic(match: re.Match[str]) -> str:
            token = match.group(1)
            known = {
                "AlloyProducer": "Alloy Producers",
                "CatalyticMineralsOrFood": "Minerals or Food",
                "PriestPlural": "Priests",
                "Researcher": "Researcher",
            }
            if token in known:
                return known[token]
            if token.endswith("Icon"):
                return ""
            plural = token.endswith("Plural")
            if plural:
                token = token.removesuffix("Plural")
            label = re.sub(r"(?<=[a-z0-9])(?=[A-Z])", " ", token).strip()
            if plural and label and not label.endswith("s"):
                label += "s"
            return label

        text = _GENERIC_DYNAMIC_RE.sub(generic_dynamic, text)
        text = ANY_BRACKET_RE.sub(self._dynamic_bracket, text)
        text = _COLOR_RE.sub("", text)
        text = _ICON_RE.sub("", text)
        return text

    @staticmethod
    def _dynamic_bracket(match: re.Match[str]) -> str:
        inner = match.group(0)[1:-1].strip()
        if inner.startswith("[["):
            return inner[1:]
        if "GetNamePlural" in inner or "GetName" in inner:
            if "Capital" in inner:
                return "the capital"
            if "From" in inner:
                return "another empire"
            if "Root" in inner or "This" in inner:
                return "our empire"
            return "a world"
        if "GetAdj" in inner or "GetAdjective" in inner:
            return "our"
        if "GetIcon" in inner:
            return ""
        return ""

    def is_link_ref(self, key: str) -> bool:
        # The documented no-icon concept link form references a concept id, not an entity key.
        if key in self.concepts or key in self.aliases:
            return True
        return key.startswith("concept_") and (
            self.catalog.get(key) is not None or self.catalog.get(key + "_desc") is not None
        )

    @staticmethod
    def _finish(text: str, links: list[dict]) -> tuple[str, list[dict]]:
        ordered: list[dict] = []

        def marker(match: re.Match[str]) -> str:
            index = int(match.group(1))
            if index >= len(links):
                return ""
            ordered.append(dict(links[index]))
            return links[index]["text"]

        text = re.sub(r"\x02(\d+)\x04", marker, text)
        text = text.replace("§", "") if text.endswith("§") else text
        text = text.replace("\u00a0", " ")
        text = re.sub(r"[ \t]+\n", "\n", text)
        text = re.sub(r"\n[ \t]+", "\n", text)
        text = re.sub(r"[ \t]{2,}", " ", text)
        text = re.sub(r"\n{3,}", "\n\n", text)
        return text.strip(), ordered

    # ---------- popups ----------

    def popup(self, target: str) -> tuple[str, list[str]]:
        if target in self._popup_cache:
            return self._popup_cache[target]
        result = self._resolve_popup(target)
        self._popup_cache[target] = result
        return result

    def _resolve_popup(self, target: str) -> tuple[str, list[str]]:
        cid = self.resolve_concept_id(target)
        if cid is not None:
            info = self.concepts.get(cid, {})
            override = info.get("tooltip_override")
            keys: list[str] = []
            if override and ":" not in override:
                keys.append(override)
            keys += [cid + "_desc_regular", cid + "_desc_settled", cid + "_desc"]
            if override:
                keys.append(override + "_desc")
            name_raw = self.catalog.get(cid) or ""
            if match := re.fullmatch(r"\$([A-Za-z0-9_.-]+)\$", name_raw.strip()):
                keys.append(match.group(1).removesuffix("_with_icon").removesuffix("_plural") + "_desc")
            key = next((candidate for candidate in keys
                        if (raw := self.catalog.get(candidate)) is not None and raw.strip()), None)
            if key is None:
                key = next((candidate for candidate in keys if self.catalog.get(candidate) is not None), cid)
            return self._popup_from_key(key, cid)
        if ":" in target:
            text, nested = self._database_popup(target)
            return text, nested
        if self.catalog.get(target) is not None or self.catalog.get(target + "_desc") is not None:
            parts = []
            if self.catalog.get(target) is not None:
                parts.append(self.catalog.get(target) or "")
            if self.catalog.get(target + "_desc") is not None:
                parts.append(self.catalog.get(target + "_desc") or "")
            return self._popup_from_raw("\n".join(parts))
        return humanize_identifier(target), []

    def _popup_from_key(self, key: str, fallback_target: str) -> tuple[str, list[str]]:
        raw = self.catalog.get(key)
        if raw is None:
            return (
                self.plain_key(fallback_target) if self.catalog.get(fallback_target) is not None else humanize_identifier(fallback_target),
                [],
            )
        return self._popup_from_raw(raw)

    def _popup_from_raw(self, raw: str) -> tuple[str, list[str]]:
        links: list[dict] = []
        text = self._render(raw, (), links)
        plain, ordered = self._finish(text, links)
        nested: list[str] = []
        for link in ordered:
            if link["target"] not in nested:
                nested.append(link["target"])
        return plain, nested

    def _database_popup(self, target: str) -> tuple[str, list[str]]:
        kind, _, rest = target.partition(":")
        parts = [part for part in rest.split(":") if part]
        obj = parts[-1] if parts else rest
        name_key = database_label(target)
        keys = []
        for candidate in (name_key, f"{name_key}_desc"):
            if candidate and self.catalog.get(candidate) is not None and candidate not in keys:
                keys.append(candidate)
        raw = "\n".join(self.catalog.get(key) or "" for key in keys)
        if not raw.strip():
            return humanize_identifier(name_key or obj), []
        return self._popup_from_raw(raw)


def render_hand_summary(entries: dict, warnings: list[str]) -> None:
    kinds = Counter(entry["kind"] for entry in entries.values())
    links = sum(len(entry["underlines"]) for entry in entries.values())
    unique_concepts = {u["concept"] for entry in entries.values() for u in entry["underlines"]}
    print(f"entries: {len(entries)} ({dict(kinds)})")
    print(f"underlines: {links} occurrences, {len(unique_concepts)} distinct targets")
    if warnings:
        print(f"warnings: {len(warnings)}")
        for warning in warnings[:20]:
            print(" ", warning)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=DATA_ROOT / "checklist.json")
    parser.add_argument("--game-root", type=Path, default=GAME_ROOT)
    add_playset_arguments(parser)
    args = parser.parse_args()
    try:
        mod_roots = [mod.path for mod in playset_from_args(args)]
    except PlaysetError as exc:
        parser.error(str(exc))

    data_entries = load_playset_entries(args.game_root, mod_roots)
    catalog = LocalizationCatalog()
    catalog.add_tree(args.game_root, "english", "vanilla", "vanilla")
    for root in mod_roots:
        catalog.add_mod_tree(root, "english")
    concepts, aliases = load_concepts(args.game_root, mod_roots)
    script_vars = load_scripted_variables(args.game_root, mod_roots)
    scripted_loc = load_scripted_loc_defaults(args.game_root, mod_roots)
    predictor = Predictor(catalog, concepts, aliases, script_vars, scripted_loc)

    warnings: list[str] = []
    entries: dict[str, dict] = {}
    for entry in sorted(data_entries.values(), key=lambda e: e["id"]):
        ident = entry["id"]
        keys = script_keys_for(entry, entry["script"], warnings)
        parts: list[str] = []
        underlines: list[dict] = []
        seen_underlines: set[tuple[str, str]] = set()
        for key in keys:
            if catalog.get(key) is None:
                warnings.append(f"{ident}: missing loc key {key}")
                continue
            text, links = predictor.render_key(key)
            if not text:
                continue
            parts.append(text)
            for link in links:
                pair = (link["target"], link["text"])
                if pair in seen_underlines:
                    continue
                seen_underlines.add(pair)
                popup_text, nested = predictor.popup(link["target"])
                if not popup_text:
                    warnings.append(f"{ident}: missing popup for {link['target']}")
                item = {"text": link["text"], "concept": link["target"], "popupText": popup_text}
                if nested:
                    item["nested"] = nested
                underlines.append(item)
        tooltip_text = "\n".join(parts).strip()
        name = predictor.plain_key(ident) if catalog.get(ident) is not None else entry["name"]
        entries[ident] = {
            "kind": entry["kind"],
            "name": name,
            "tooltipText": tooltip_text,
            "underlines": underlines,
        }

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(entries, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    render_hand_summary(entries, warnings)
    print(f"wrote {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
