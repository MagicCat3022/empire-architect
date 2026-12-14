"""A small, loss-aware parser for Stellaris/Clausewitz script.

The parser intentionally keeps entries ordered and permits duplicate keys.  A
normal ``dict`` is not suitable for Stellaris data because constructs such as
``possible``, ``produces``, and ``swap_type`` may occur more than once in the
same block.
"""

from __future__ import annotations

from dataclasses import dataclass, field
import math
from pathlib import Path
from typing import Iterator, Sequence


@dataclass(frozen=True, slots=True)
class Token:
    kind: str
    value: str
    line: int
    column: int
    offset: int
    quoted: bool = False


@dataclass(slots=True)
class Scalar:
    value: str
    line: int
    column: int
    quoted: bool = False

    def __str__(self) -> str:
        return self.value


@dataclass(slots=True)
class Entry:
    key: str | None
    operator: str | None
    value: Scalar | "Block"
    line: int
    column: int
    end_line: int

    @property
    def is_assignment(self) -> bool:
        return self.key is not None and self.operator is not None


@dataclass(slots=True)
class Block:
    entries: list[Entry] = field(default_factory=list)
    line: int = 1
    end_line: int = 1
    source: str = ""

    def all(self, key: str) -> list[Entry]:
        return [entry for entry in self.entries if entry.key == key]

    def first(self, key: str) -> Entry | None:
        return next((entry for entry in self.entries if entry.key == key), None)

    def first_block(self, key: str) -> "Block | None":
        entry = self.first(key)
        return entry.value if entry and isinstance(entry.value, Block) else None

    def first_scalar(self, key: str, default: str | None = None) -> str | None:
        entry = self.first(key)
        if entry and isinstance(entry.value, Scalar):
            return entry.value.value
        return default

    def bare_values(self) -> list[str]:
        return [
            entry.value.value
            for entry in self.entries
            if entry.key is None and isinstance(entry.value, Scalar)
        ]

    def assignments(self) -> Iterator[Entry]:
        return (entry for entry in self.entries if entry.is_assignment)

    def walk(self, path: tuple[str, ...] = ()) -> Iterator[tuple[tuple[str, ...], Entry]]:
        for entry in self.entries:
            next_path = path + ((entry.key,) if entry.key is not None else ())
            yield next_path, entry
            if isinstance(entry.value, Block):
                yield from entry.value.walk(next_path)


class ClausewitzSyntaxError(ValueError):
    """Raised when a source file cannot be parsed."""


_OPERATORS = ("!=", ">=", "<=", "?=", "=", ">", "<")


def tokenize(text: str) -> list[Token]:
    tokens: list[Token] = []
    i = 0
    line = 1
    column = 1
    length = len(text)

    def advance(character: str) -> None:
        nonlocal line, column
        if character == "\n":
            line += 1
            column = 1
        else:
            column += 1

    while i < length:
        char = text[i]
        if char.isspace():
            advance(char)
            i += 1
            continue
        if char == "#":
            while i < length and text[i] not in "\r\n":
                advance(text[i])
                i += 1
            continue
        if char in "{}":
            tokens.append(Token("LBRACE" if char == "{" else "RBRACE", char, line, column, i))
            advance(char)
            i += 1
            continue
        operator = next((op for op in _OPERATORS if text.startswith(op, i)), None)
        if operator:
            tokens.append(Token("OP", operator, line, column, i))
            for op_char in operator:
                advance(op_char)
            i += len(operator)
            continue
        if char == '"':
            start_line, start_column, start_offset = line, column, i
            advance(char)
            i += 1
            value: list[str] = []
            escaped = False
            while i < length:
                current = text[i]
                if escaped:
                    value.append(current)
                    escaped = False
                    advance(current)
                    i += 1
                    continue
                if current == "\\":
                    value.append(current)
                    escaped = True
                    advance(current)
                    i += 1
                    continue
                if current == '"':
                    advance(current)
                    i += 1
                    break
                value.append(current)
                advance(current)
                i += 1
            else:
                raise ClausewitzSyntaxError(
                    f"Unterminated string at {start_line}:{start_column}"
                )
            tokens.append(
                Token("ATOM", "".join(value), start_line, start_column, start_offset, quoted=True)
            )
            continue

        start_line, start_column, start_offset = line, column, i
        value = []
        while i < length:
            current = text[i]
            if current.isspace() or current in "{}#=><":
                break
            # An exclamation point is part of many Stellaris atoms.  It is only
            # an operator when immediately followed by '='.
            if current == "!" and i + 1 < length and text[i + 1] == "=":
                break
            value.append(current)
            advance(current)
            i += 1
        if not value:
            # Preserve an otherwise unknown punctuation character as a bare
            # atom instead of stalling the tokenizer.
            value.append(char)
            advance(char)
            i += 1
        tokens.append(Token("ATOM", "".join(value), start_line, start_column, start_offset))

    tokens.append(Token("EOF", "", line, column, length))
    return tokens


class Parser:
    def __init__(self, tokens: Sequence[Token], source: str = "") -> None:
        self.tokens = tokens
        self.source = source
        self.index = 0

    @property
    def current(self) -> Token:
        return self.tokens[self.index]

    def consume(self) -> Token:
        token = self.current
        self.index += 1
        return token

    def parse(self) -> Block:
        return self._parse_block(expect_close=False, start_line=1)

    def _parse_value(self) -> Scalar | Block:
        token = self.current
        if token.kind == "LBRACE":
            opening = self.consume()
            return self._parse_block(expect_close=True, start_line=opening.line)
        if token.kind == "ATOM":
            atom = self.consume()
            return Scalar(atom.value, atom.line, atom.column, atom.quoted)
        raise ClausewitzSyntaxError(
            f"Expected value in {self.source or '<memory>'} at {token.line}:{token.column}; "
            f"found {token.kind} {token.value!r}"
        )

    def _parse_block(self, *, expect_close: bool, start_line: int) -> Block:
        entries: list[Entry] = []
        end_line = start_line
        while self.current.kind != "EOF":
            if self.current.kind == "RBRACE":
                closing = self.consume()
                if not expect_close:
                    raise ClausewitzSyntaxError(
                        f"Unexpected closing brace in {self.source or '<memory>'} "
                        f"at {closing.line}:{closing.column}"
                    )
                return Block(entries, start_line, closing.line, self.source)
            if self.current.kind == "LBRACE":
                opening = self.current
                value = self._parse_value()
                entries.append(Entry(None, None, value, opening.line, opening.column, value.end_line))
                end_line = value.end_line
                continue
            if self.current.kind != "ATOM":
                token = self.consume()
                entries.append(
                    Entry(
                        None,
                        None,
                        Scalar(token.value, token.line, token.column),
                        token.line,
                        token.column,
                        token.line,
                    )
                )
                continue

            first = self.consume()
            if self.current.kind == "OP":
                operator = self.consume()
                value = self._parse_value()
                value_end = value.end_line if isinstance(value, Block) else value.line
                entries.append(
                    Entry(first.value, operator.value, value, first.line, first.column, value_end)
                )
                end_line = value_end
            else:
                scalar = Scalar(first.value, first.line, first.column, first.quoted)
                entries.append(Entry(None, None, scalar, first.line, first.column, first.line))
                end_line = first.line

        if expect_close:
            raise ClausewitzSyntaxError(
                f"Unterminated block in {self.source or '<memory>'} beginning on line {start_line}"
            )
        return Block(entries, start_line, end_line, self.source)


def parse_text(text: str, source: str = "") -> Block:
    return Parser(tokenize(text), source).parse()


def parse_file(path: Path, display_path: str | None = None) -> Block:
    text = path.read_text(encoding="utf-8-sig", errors="replace")
    return parse_text(text, display_path or path.as_posix())


def scalar_value(entry: Entry | None, default: str | None = None) -> str | None:
    if entry and isinstance(entry.value, Scalar):
        return entry.value.value
    return default


def as_number(value: str | None) -> float | None:
    if value is None:
        return None
    try:
        number = float(value)
    except ValueError:
        return None
    return number if math.isfinite(number) else None


def format_block(block: Block, indent: int = 0, max_depth: int = 8) -> str:
    """Render an AST block as compact, readable Clausewitz script."""

    if max_depth < 0:
        return "{ ... }"
    lines: list[str] = []
    prefix = "\t" * indent
    for entry in block.entries:
        if entry.key is None:
            if isinstance(entry.value, Block):
                nested = format_block(entry.value, indent + 1, max_depth - 1)
                lines.append(f"{prefix}{{")
                lines.extend(nested.splitlines())
                lines.append(f"{prefix}}}")
            else:
                value = f'"{entry.value.value}"' if entry.value.quoted else entry.value.value
                lines.append(f"{prefix}{value}")
            continue
        if isinstance(entry.value, Block):
            lines.append(f"{prefix}{entry.key} {entry.operator} {{")
            lines.extend(format_block(entry.value, indent + 1, max_depth - 1).splitlines())
            lines.append(f"{prefix}}}")
        else:
            value = f'"{entry.value.value}"' if entry.value.quoted else entry.value.value
            lines.append(f"{prefix}{entry.key} {entry.operator} {value}")
    return "\n".join(lines)
