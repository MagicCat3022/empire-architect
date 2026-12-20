"""Resolve Stellaris scripted-variable tokens, inline math, and scripted templates.

Rules and sources:
- ``common/inline_scripts/00_README.txt``: an inline script substitutes its call parameters; a
  parameter text can hold statements or values.
- ``common/scripted_effects/99_advanced_documentation.txt``: scripted triggers and effects accept
  ``$NAME$`` / ``$NAME|default$`` parameters, ``[[NAME] ... ]`` / ``[[!NAME] ... ]`` parameter
  blocks, and ``@[ ]`` / ``@\\[ ]`` arithmetic over scripted variables named without ``@``.
- Paradox Wiki "Dynamic modding": https://agentmystia.github.io/StellarisWiki/Dynamic_modding.html
- Stellaris 4.5.2 script engine notes and lua/stellar/script/source.lua:
  https://raw.githubusercontent.com/MattMills/stellarstellaris-win/master/docs/script_engine.md
  https://raw.githubusercontent.com/MattMills/stellarstellaris-win/master/lua/stellar/script/source.lua
  Inline scripts are not templates: each call parameter runs an ordered literal ``replace_all`` for
  ``$NAME$`` and missing parameters stay as written. Scripted triggers, effects and values are
  templates: blocks are resolved first, then arguments and defaults, then escapes. Template block
  scanning ignores comments and inline math.
"""

from __future__ import annotations

import math
import re
from typing import Callable, Mapping


NUMBER = re.compile(r"(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?")
IDENTIFIER = re.compile(r"@?([A-Za-z_]\w*)")
EXPRESSION = re.compile(r"@\\?\[[^\]\n]*\]")
TEMPLATE_ESCAPE = re.compile(r"\\([\[\]|$])")


def protect_expressions(text: str) -> str:
    """Wrap inline math in quotes so the parser keeps its whitespace in one scalar."""
    return EXPRESSION.sub(r'"\g<0>"', text)


def token_text(value: str) -> str:
    """The text the game's lexer gives a quoted token: \\" and \\\\ lose their backslash."""
    parts: list[str] = []
    index = 0
    while index < len(value):
        if value[index] == "\\" and index + 1 < len(value) and value[index + 1] in ('"', "\\"):
            parts.append(value[index + 1])
            index += 2
        else:
            parts.append(value[index])
            index += 1
    return "".join(parts)


def _find_unescaped(text: str, character: str, start: int) -> int:
    index = start
    while True:
        found = text.find(character, index)
        if found == -1 or found == 0 or text[found - 1] != "\\":
            return found
        index = found + 1


def _substitute(text: str, params: Mapping[str, str]) -> str:
    parts: list[str] = []
    index = 0
    while True:
        opening = _find_unescaped(text, "$", index)
        if opening == -1:
            break
        closing = _find_unescaped(text, "$", opening + 1)
        if closing == -1:
            break
        bar = _find_unescaped(text, "|", opening + 1)
        if bar == -1 or bar > closing:
            bar = -1
        name = text[opening + 1:bar if bar != -1 else closing]
        value = params.get(name)
        if value is None and bar != -1:
            value = text[bar + 1:closing]
        parts.append(text[index:opening])
        parts.append(value if value is not None else text[opening:closing + 1])
        index = closing + 1
    parts.append(text[index:])
    return "".join(parts)


def _scan_template(text: str) -> tuple[str, list[tuple[int, int]], list[tuple[int, int]]]:
    blanked = list(text)
    strings: list[tuple[int, int]] = []
    maths: list[tuple[int, int]] = []
    length = len(text)
    index = 0
    while index < length:
        character = text[index]
        if character == '"':
            start = index
            end = index + 1
            while end < length:
                member = text[end]
                if member == "\\":
                    end += 2
                elif member == '"':
                    break
                else:
                    end += 1
            strings.append((start, min(end, length - 1)))
            index = end + 1 if end < length else length
        elif character == "#":
            end = index
            while end < length and text[end] != "\n":
                blanked[end] = " "
                end += 1
            index = end
        elif character == "@" and index + 1 < length and text[index + 1] == "[":
            closing = text.find("]", index)
            end = closing if closing != -1 else length - 1
            maths.append((index, end))
            index = end + 1
        else:
            index += 1
    return "".join(blanked), strings, maths


def resolve_template(text: str, params: Mapping[str, str] | None = None) -> str:
    """Expand a scripted-trigger/effect/value template for one call.

    Parameter blocks keep their content when the call gives the name for ``[[NAME] ... ]`` or does
    not give it for ``[[!NAME] ... ]``, and drop the block otherwise. ``$NAME$`` takes the call
    value and ``$NAME|default$`` the default when the call gives none; an unmatched name stays as
    written. Escaped brackets, bars and dollars lose their backslash.
    """
    params = params or {}
    blanked, strings, maths = _scan_template(text)
    view = list(blanked)
    for start, end in maths:
        for position in range(start, end + 1):
            if view[position] != "\n":
                view[position] = " "
    view_text = "".join(view)

    blocks: list[tuple[int, int, str, bool, str]] = []
    index = 0
    string_index = 0
    while True:
        opening = _find_unescaped(view_text, "[", index)
        if opening == -1:
            break
        header = _find_unescaped(view_text, "]", opening + 1)
        if header == -1:
            break
        closing = _find_unescaped(view_text, "]", header + 1)
        if closing == -1:
            break
        while string_index < len(strings) and strings[string_index][1] < opening:
            string_index += 1
        name = blanked[opening + 2:header]
        negated = False
        if string_index < len(strings) and strings[string_index][0] < opening:
            if name[1:2] == "!":
                name, negated = name[3:], True
        elif blanked[opening + 1:opening + 2] == "[":
            match = re.match(r"\s*!\s*(.*)", name)
            if match:
                name, negated = match.group(1), True
        blocks.append((opening, closing, name, negated, blanked[header + 1:closing]))
        index = closing + 1

    parts: list[str] = []
    position = 0
    for opening, closing, name, negated, content in blocks:
        parts.append(blanked[position:opening])
        if (name in params) != negated:
            parts.append(content)
        position = closing + 1
    parts.append(blanked[position:])
    return TEMPLATE_ESCAPE.sub(r"\1", _substitute("".join(parts), params))


class _MathError(ValueError):
    pass


class _MathParser:
    def __init__(self, text: str, lookup: Callable[[str], str | None]) -> None:
        self.text = text
        self.lookup = lookup
        self.position = 0

    def skip(self) -> None:
        while self.position < len(self.text) and self.text[self.position].isspace():
            self.position += 1

    def parse(self) -> float:
        if not self.text.strip():
            raise _MathError("empty expression")
        value = self.expression()
        self.skip()
        if self.position != len(self.text):
            raise _MathError(f"unexpected {self.text[self.position:]!r}")
        return value

    def expression(self) -> float:
        value = self.term()
        while True:
            self.skip()
            if self.position >= len(self.text) or self.text[self.position] not in "+-":
                return value
            operator = self.text[self.position]
            self.position += 1
            right = self.term()
            value = value + right if operator == "+" else value - right
            if not math.isfinite(value):
                raise _MathError("non-finite result")

    def term(self) -> float:
        value = self.factor()
        while True:
            self.skip()
            if self.position >= len(self.text) or self.text[self.position] not in "*/%":
                return value
            operator = self.text[self.position]
            self.position += 1
            right = self.factor()
            if operator == "*":
                value *= right
            else:
                if right == 0:
                    raise _MathError("division by zero")
                value = value / right if operator == "/" else math.fmod(value, right)
            if not math.isfinite(value):
                raise _MathError("non-finite result")

    def factor(self) -> float:
        self.skip()
        if self.position >= len(self.text):
            raise _MathError("missing operand")
        character = self.text[self.position]
        if character in "+-":
            self.position += 1
            value = self.factor()
            return value if character == "+" else -value
        if character == "(":
            self.position += 1
            value = self.expression()
            self.skip()
            if self.position >= len(self.text) or self.text[self.position] != ")":
                raise _MathError("missing )")
            self.position += 1
            return value
        if character == "|":
            self.position += 1
            value = self.expression()
            self.skip()
            if self.position >= len(self.text) or self.text[self.position] != "|":
                raise _MathError("missing |")
            self.position += 1
            return abs(value)
        number = NUMBER.match(self.text, self.position)
        if number:
            self.position = number.end()
            return float(number.group(0))
        identifier = IDENTIFIER.match(self.text, self.position)
        if identifier:
            self.position = identifier.end()
            raw = self.lookup(identifier.group(1))
            if raw is None:
                raise _MathError(f"unknown variable {identifier.group(1)}")
            try:
                value = float(raw)
            except ValueError as exc:
                raise _MathError(f"non-numeric variable {identifier.group(1)}") from exc
            if not math.isfinite(value):
                raise _MathError("non-finite variable")
            return value
        raise _MathError(f"unexpected {character!r}")


def evaluate_expression(expression: str, lookup: Callable[[str], str | None]) -> float | None:
    """Evaluate ``@[ ... ]`` or ``@\\[ ... ]`` arithmetic; None when a value is unknown."""
    raw = expression.strip()
    if raw.startswith("@\\["):
        body = raw[3:]
    elif raw.startswith("@["):
        body = raw[2:]
    else:
        return None
    if not body.endswith("]"):
        return None
    try:
        return _MathParser(body[:-1], lookup).parse()
    except (_MathError, OverflowError, ValueError):
        return None


def format_number(value: float) -> str:
    """Format an arithmetic result without trailing zeroes or exponent notation."""
    if value == 0:
        return "0"
    rounded = round(value, 9)
    if rounded == int(rounded) and abs(rounded) < 1e15:
        return str(int(rounded))
    text = f"{rounded:.9f}".rstrip("0").rstrip(".")
    return "0" if text in ("", "-0") else text
