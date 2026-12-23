"""The pictures of an empire design, drawn from the player's own game and playset files with Pillow.

A portrait is a 3D entity whose mesh is a stack of flat planes facing the camera, so painting the
planes back to front in the rest pose gives the picture. Every function returns None for a picture
the files cannot make.
"""

from __future__ import annotations

from collections import Counter
from colorsys import hsv_to_rgb
from functools import cache, cached_property
from math import ceil, floor
from pathlib import Path
import re
import struct
import sys

from PIL import Image, ImageChops, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tools/wiki_generator"))

from eac_wiki.clausewitz import Block, ClausewitzSyntaxError, Scalar, parse_text
from eac_wiki.gamefiles import GameFiles
from eac_wiki.generator import WikiGenerator

PORTRAIT_HEIGHT = 400
# The bottom edge of the game's portrait frame, in mesh units of the posed figure. It is measured from
# screenshots of the game's empire picker; artists end torsos below it.
FRAME_FLOOR = 0.8
FLAG_SIZE = 192
SKY = ((24, 44, 72), (112, 146, 168))
# The view behind a room: its width, height, left and top as parts of the room's, and the level of the
# city shown. All are fitted by eye to screenshots of the game's empire picker.
SCENERY = (760 / 952, 380 / 340, 246 / 952, -52 / 340)
CITY_LEVEL = 3


# --- Mesh files ---------------------------------------------------------------------------------

def read_mesh(data: bytes) -> dict:
    """The node tree of a .mesh file: properties by name, child nodes under "children"."""
    root: dict = {"name": "", "children": []}
    stack = [root]
    i = 4  # "@@b@"
    while i < len(data):
        if data[i] == ord("["):
            depth = 0
            while data[i] == ord("["):
                depth += 1
                i += 1
            end = data.index(0, i)
            node = {"name": data[i:end].decode("latin-1"), "children": []}
            i = end + 1
            del stack[depth:]
            stack[-1]["children"].append(node)
            stack.append(node)
        elif data[i] == ord("!"):
            length = data[i + 1]
            name = data[i + 2:i + 2 + length].decode("latin-1")
            i += 2 + length
            kind = chr(data[i])
            count = struct.unpack_from("<i", data, i + 1)[0]
            i += 5
            if kind == "s":
                values = []
                for _ in range(count):
                    size = struct.unpack_from("<i", data, i)[0]
                    values.append(data[i + 4:i + 4 + size].rstrip(b"\0").decode("latin-1"))
                    i += 4 + size
            else:
                values = struct.unpack_from(f"<{count}{kind}", data, i)
                i += 4 * count
            stack[-1][name] = values
        else:
            raise ValueError(f"unknown mesh data at byte {i}")
    return root


def _walk(node: dict):
    yield node
    for child in node["children"]:
        yield from _walk(child)


def _shapes(node: dict):
    """Every (shape name, mesh node) of a mesh tree."""
    for child in node["children"]:
        if child["name"] == "mesh" and "p" in child:
            yield node["name"], child
        else:
            yield from _shapes(child)


# --- Drawing ------------------------------------------------------------------------------------

def _wrapped(textures: dict, path: str, uvs: list) -> tuple[Image.Image, list]:
    """The texture repeated as often as a triangle's coordinates cross it, with coordinates from its corner."""
    shift = [floor(min(uv[axis] for uv in uvs)) for axis in (0, 1)]
    uvs = [(u - shift[0], v - shift[1]) for u, v in uvs]
    across, down = (max(1, ceil(max(uv[axis] for uv in uvs) - 1e-4)) for axis in (0, 1))
    if (across, down) == (1, 1):
        return textures[path], uvs
    key = (path, across, down)
    if key not in textures:
        tile = textures[path]
        textures[key] = Image.new("RGBA", (tile.width * across, tile.height * down))
        for x in range(across):
            for y in range(down):
                textures[key].paste(tile, (x * tile.width, y * tile.height))
    return textures[key], [(u / across, v / down) for u, v in uvs]


def _paint(canvas: Image.Image, texture: Image.Image, points: list, uvs: list) -> None:
    """Draws the part of a texture that three texture coordinates span as a triangle of the canvas."""
    (x0, y0), (x1, y1), (x2, y2) = points
    left, top = int(min(x0, x1, x2)), int(min(y0, y1, y2))
    width, height = int(max(x0, x1, x2)) - left + 1, int(max(y0, y1, y2)) - top + 1
    det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
    if abs(det) < 1e-6:
        return
    source = [(u * texture.width, v * texture.height) for u, v in uvs]
    coefficients = []
    for axis in (0, 1):
        s0, s1, s2 = (point[axis] for point in source)
        a = ((s1 - s0) * (y2 - y0) - (s2 - s0) * (y1 - y0)) / det
        b = ((x1 - x0) * (s2 - s0) - (x2 - x0) * (s1 - s0)) / det
        coefficients += [a, b, s0 + a * (left - x0) + b * (top - y0)]
    tile = texture.transform((width, height), Image.Transform.AFFINE, coefficients, Image.Resampling.BILINEAR)
    mask = Image.new("L", (width, height), 0)
    ImageDraw.Draw(mask).polygon([(x - left, y - top) for x, y in points], fill=255, outline=255)
    tile.putalpha(ImageChops.multiply(tile.getchannel("A"), mask))
    canvas.alpha_composite(tile, (left, top))


def _open(path: Path) -> Image.Image:
    with path.open("rb") as stream:
        header = stream.read(128)
        # Pillow decodes masked 32-bit DDS pixels one at a time in Python, seconds for a portrait atlas.
        if len(header) == 128 and header[:4] == b"DDS " and header[84:88] == b"\0\0\0\0":
            height, width = struct.unpack_from("<2I", header, 12)
            bits, red, _, blue, alpha = struct.unpack_from("<5I", header, 88)
            raw = {0x00FF0000: "BGR", 0x000000FF: "RGB"}.get(red)
            if bits == 32 and raw and blue == (0xFF if raw == "BGR" else 0xFF0000):
                pixels = stream.read(width * height * 4)
                if len(pixels) == width * height * 4:
                    mode = "RGBA" if alpha == 0xFF000000 else "RGB"
                    return Image.frombytes(mode, (width, height), pixels, "raw", raw + ("A" if mode == "RGBA" else "X")).convert("RGBA")
    try:
        image = Image.open(path)
    except NotImplementedError:
        image = WikiGenerator._decode_uncompressed_dx10_dds(path, Image)
    return image.convert("RGBA")


class Art:
    def __init__(self, files: GameFiles) -> None:
        self.files = files

    def texture(self, relative: str) -> Image.Image | None:
        found = self.files.find(relative)
        if not found:
            return None
        try:
            return _open(found.path)
        except (OSError, ValueError, NotImplementedError):
            return None

    def _blocks(self, folder: str, pattern: str = "*.txt", *, recursive: bool = False):
        for file in self.files.files(folder, pattern, recursive=recursive):
            try:
                yield parse_text(file.path.read_text(encoding="utf-8-sig", errors="replace"), file.display)
            except ClausewitzSyntaxError:
                continue

    # --- Portraits ----------------------------------------------------------------------------

    @cached_property
    def _portraits(self) -> tuple[dict[str, Block], dict[str, Block]]:
        portraits: dict[str, Block] = {}
        groups: dict[str, Block] = {}
        for root in self._blocks("gfx/portraits/portraits"):
            for name, store in (("portraits", portraits), ("portrait_groups", groups)):
                for section in root.all(name):
                    if isinstance(section.value, Block):
                        for entry in section.value.assignments():
                            if isinstance(entry.value, Block):
                                store[entry.key] = entry.value
        return portraits, groups

    @cached_property
    def _selectors(self) -> dict[str, Block]:
        return {entry.key: entry.value
                for root in self._blocks("gfx/portraits/asset_selectors")
                for entry in root.assignments() if isinstance(entry.value, Block)}

    @cached_property
    def _asset_texts(self) -> list[tuple[str, str]]:
        """The text of every file that can declare a portrait entity or mesh, by its path."""
        found = [*self.files.files("gfx", "*.asset", recursive=True), *self.files.files("gfx", "*.gfx", recursive=True)]
        return [(file.display, file.path.read_text(encoding="utf-8-sig", errors="replace")) for file in found]

    @cache
    def _named_blocks(self, at: int) -> dict[tuple[str, str], Block]:
        """The blocks of asset file `at` by kind and name. The first block of a name counts."""
        source, text = self._asset_texts[at]
        try:
            root = parse_text(text, source)
        except ClausewitzSyntaxError:
            return {}
        found: dict[tuple[str, str], Block] = {}
        for _, entry in root.walk():
            if isinstance(entry.value, Block) and (name := entry.value.first_scalar("name")) is not None:
                found.setdefault((entry.key, name), entry.value)
        return found

    @cache
    def _declaration(self, kind: str, name: str) -> Block | None:
        """The `entity` or `pdxmesh` block of a name; a later file replaces an earlier one."""
        quoted = re.compile(rf'\bname\s*=\s*"?{re.escape(name)}"?(?![\w.-])')
        for at, (_, text) in reversed(list(enumerate(self._asset_texts))):
            # The substring test spares most files the slow pattern search.
            if name in text and quoted.search(text) and (block := self._named_blocks(at).get((kind, name))):
                return block
        return None

    def _portrait_definition(self, key: str, gender: str) -> Block | None:
        portraits, groups = self._portraits
        if key in portraits:
            return portraits[key]
        group = groups.get(key)
        if group is None:
            return None
        choice = group.first_scalar("default", "")
        setup = group.first_block("game_setup") or Block()
        for added in setup.all("add"):
            if not isinstance(added.value, Block):
                continue
            genders = [entry.value.value for _, entry in (added.value.first_block("trigger") or Block()).walk()
                       if entry.key == "gender" and isinstance(entry.value, Scalar)]
            listed = added.value.first_block("portraits")
            if listed and gender in genders and listed.bare_values():
                choice = listed.bare_values()[0]
                break
        return portraits.get(choice)

    def _selected(self, name: str | None, index: int) -> tuple[str, set[str]]:
        """The texture an asset selector gives for a design's index, and every texture it names.

        The index counts the selector's textures in the order it first names them.
        """
        selector = self._selectors.get(name or "")
        if selector is None:
            return "", set()
        named: dict[str, None] = {}
        for _, entry in selector.walk():
            for value in (entry.key, entry.value.value if isinstance(entry.value, Scalar) else None):
                if value and value.endswith(".dds"):
                    named[value] = None
        textures = list(named)
        if not textures:
            return "", set()
        return textures[index if 0 <= index < len(textures) else 0], {Path(t).name.lower() for t in textures}

    def portrait(self, key: str, gender: str = "", texture: int = 0, clothes: int = 0,
                 attachment: int = 0) -> Image.Image | None:
        """The portrait `key` with a design's colour, clothes and hair, cropped to the figure."""
        definition = self._portrait_definition(key, gender)
        if definition is None:
            return None
        flat = definition.first_scalar("texturefile")
        if flat:
            image = self.texture(flat)
            return image and self._trim(image)
        entity = self._declaration("entity", definition.first_scalar("entity", ""))
        mesh = entity and self._declaration("pdxmesh", entity.first_scalar("pdxmesh", ""))
        found = mesh and self.files.find(mesh.first_scalar("file", ""))
        if not found:
            return None
        try:
            tree = read_mesh(found.path.read_bytes())
        except (OSError, ValueError, IndexError, struct.error):
            return None

        colours = (definition.first_block("character_textures") or Block()).bare_values()
        colour = colours[texture if 0 <= texture < len(colours) else 0] if colours else ""
        colour_names = {Path(c).name.lower() for c in colours}
        outfit, outfit_names = self._selected(definition.first_scalar("clothes_selector"), clothes)
        hair, _ = self._selected(definition.first_scalar("attachment_selector"), attachment)
        overrides = {}
        for settings in mesh.all("meshsettings"):
            if isinstance(settings.value, Block) and settings.value.first_scalar("texture_diffuse"):
                overrides[settings.value.first_scalar("name")] = settings.value.first_scalar("texture_diffuse")
        folder = found.relative.rpartition("/")[0]

        shapes = []
        for shape, plane in _shapes(tree):
            material = next((c for c in plane["children"] if c["name"] == "material"), {})
            shader = material.get("shader", ("",))[0]
            shapes.append((shader, overrides.get(shape) or material.get("diff", ("",))[0], plane))
        # A mesh shared by several portraits names one of them as its body texture; the portrait's own
        # colour textures stand for that one.
        skins = Counter(Path(own).name.lower() for shader, own, _ in shapes
                        if own and "Clothes" not in shader and "Hair" not in shader)
        body = {"", *(name for name, _ in skins.most_common(1) if self.files.find(f"{folder}/{name}"))}

        planes = []
        for shader, own, plane in shapes:
            name = Path(own).name.lower()
            if "Clothes" in shader or name in outfit_names:
                path = outfit or own
            elif "Hair" in shader:
                path = hair or own
            elif colour and (name in body or name in colour_names):
                path = colour
            else:
                path = own
            if path and "/" not in path:
                path = f"{folder}/{path}"
            if path and "p" in plane and "u0" in plane:
                positions = plane["p"]
                depth = sum(positions[2::3]) / (len(positions) // 3)
                planes.append((depth, len(planes), path, plane))
        return self._compose(planes, FRAME_FLOOR - self._lift(mesh, folder, tree))

    def _lift(self, mesh: Block, folder: str, tree: dict) -> float:
        """How far the idle animation raises the figure from the mesh's rest pose.

        Many meshes are built dozens of units above where their animations hold them.
        """
        skeleton = next((c["children"] for c in _walk(tree) if c["name"] == "skeleton"), [])
        animation = mesh.first_block("animation")
        declared = animation and self._declaration("animation", animation.first_scalar("type", ""))
        if len(skeleton) < 2 or not declared:
            return 0.0
        relative = declared.first_scalar("file", "")
        found = self.files.find(relative) or self.files.find(f"{folder}/{relative}")
        if not found:
            return 0.0
        try:
            poses = next((c["children"] for c in _walk(read_mesh(found.path.read_bytes())) if c["name"] == "info"), [])
        except (OSError, ValueError, IndexError, struct.error):
            return 0.0
        # The first joint below the root carries the figure. Its bind matrix maps the mesh to the joint.
        joint, bind = skeleton[1], skeleton[1].get("tx")
        pose = next((p for p in poses if p["name"] == joint["name"]), None)
        if not bind or not pose or "t" not in pose:
            return 0.0
        rest = -sum(bind[3 + i] * bind[9 + i] for i in range(3))
        return pose["t"][1] - rest

    def _compose(self, planes: list, floor_y: float) -> Image.Image | None:
        """Paints mesh planes back to front, at twice the output size for smooth edges, down to floor_y."""
        textures = {path: self.texture(path) for _, _, path, _ in planes}
        planes = [plane for plane in planes if textures[plane[2]] is not None]
        if not planes:
            return None
        xs = [x for _, _, _, plane in planes for x in plane["p"][0::3]]
        ys = [y for _, _, _, plane in planes for y in plane["p"][1::3]]
        low_x, high_y = min(xs), max(ys)
        scale = 2 * PORTRAIT_HEIGHT / max(high_y - min(ys), max(xs) - low_x, 1e-6)
        canvas = Image.new("RGBA", (int((max(xs) - low_x) * scale) + 2, int((high_y - min(ys)) * scale) + 2))
        # A larger depth is farther from the camera. Planes at one depth keep the file's order.
        for _, _, path, plane in sorted(planes, key=lambda item: (-item[0], item[1])):
            positions, uvs, triangles = plane["p"], plane["u0"], plane["tri"]
            for first in range(0, len(triangles) - 2, 3):
                corners = triangles[first:first + 3]
                texture, source = _wrapped(textures, path, [(uvs[2 * i], uvs[2 * i + 1]) for i in corners])
                _paint(canvas, texture,
                       [((positions[3 * i] - low_x) * scale, (high_y - positions[3 * i + 1]) * scale) for i in corners],
                       source)
        shown = round((high_y - floor_y) * scale)
        if 0 < shown < canvas.height:
            canvas = canvas.crop((0, 0, canvas.width, shown))
        return self._trim(canvas)

    @staticmethod
    def _trim(image: Image.Image) -> Image.Image | None:
        box = image.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
        if not box:
            return None
        image = image.crop(box)
        if image.height > PORTRAIT_HEIGHT:
            size = (max(1, round(image.width * PORTRAIT_HEIGHT / image.height)), PORTRAIT_HEIGHT)
            image = image.resize(size, Image.Resampling.LANCZOS)
        return image

    # --- Flags, rooms and planets ---------------------------------------------------------------

    @cached_property
    def _colours(self) -> dict[str, tuple[int, int, int]]:
        found = self.files.find("flags/colors.txt")
        text = found.path.read_text(encoding="utf-8-sig", errors="replace") if found else ""
        text = re.sub(r"#[^\n]*", "", text)
        colours = {}
        for name, space, values in re.findall(r"(\w+)\s*=\s*\{\s*flag\s*=\s*(rgb|hsv)\s*\{([^}]*)\}", text):
            numbers = [float(value) for value in values.split()[:3]]
            if space == "hsv":
                numbers = [channel * 255 for channel in hsv_to_rgb(*numbers)]
            colours[name] = tuple(round(channel) for channel in numbers)
        return colours

    def flag(self, emblem: tuple[str, str], background: tuple[str, str], colours: list[str]) -> Image.Image | None:
        """The hexagon flag: the background's red, green and blue areas painted, and the emblem on top."""
        base = self.texture(f"flags/{background[0]}/{background[1]}")
        chosen = [self._colours.get(name) for name in colours[:3]]
        if base is None or not chosen or chosen[0] is None:
            return None
        size = (FLAG_SIZE, FLAG_SIZE)
        base = base.resize(size, Image.Resampling.LANCZOS)
        flag = Image.new("RGB", size, chosen[0])
        for channel, colour in zip("RGB", chosen):
            if colour is not None:
                flag.paste(Image.new("RGB", size, colour), mask=base.getchannel(channel))
        flag = flag.convert("RGBA")
        symbol = self.texture(f"flags/{emblem[0]}/{emblem[1]}")
        if symbol is not None:
            flag.alpha_composite(symbol.resize(size, Image.Resampling.LANCZOS))
        hexagon = Image.new("L", (FLAG_SIZE * 4, FLAG_SIZE * 4), 0)
        edge = FLAG_SIZE * 4 - 1
        ImageDraw.Draw(hexagon).polygon(
            [(edge / 2, 0), (edge * .933, edge / 4), (edge * .933, edge * .75), (edge / 2, edge),
             (edge * .067, edge * .75), (edge * .067, edge / 4)], fill=255)
        flag.putalpha(hexagon.resize(size, Image.Resampling.LANCZOS))
        return flag

    def room(self, room: str, culture: str, planet_class: str = "") -> Image.Image | None:
        """The room behind a portrait, with the homeworld and a city of the empire's culture in its windows."""
        front = self.texture(f"gfx/portraits/city_sets/{room}.dds")
        if front is None:
            return None
        width, height = front.size
        sky = Image.linear_gradient("L").resize((width, height))
        image = Image.composite(Image.new("RGBA", front.size, SKY[1]), Image.new("RGBA", front.size, SKY[0]), sky)
        scenery = self._scenery(culture, planet_class)
        if scenery is not None:
            # Behind the windows of the room, which all lie on its right, as the game places it.
            scenery = scenery.resize((round(width * SCENERY[0]), round(height * SCENERY[1])), Image.Resampling.LANCZOS)
            left, top = round(width * SCENERY[2]), round(height * SCENERY[3])
            image.alpha_composite(scenery, (left, 0), (0, -top, min(scenery.width, width - left), scenery.height))
        image.alpha_composite(front)
        return image.convert("RGB")

    @cached_property
    def _cultures(self) -> dict[str, Block]:
        return {entry.key: entry.value
                for root in self._blocks("common/graphical_culture")
                for entry in root.assignments() if isinstance(entry.value, Block)}

    def _city(self, culture: str) -> Image.Image | None:
        """A culture's city picture, or its fallback culture's when it has none."""
        seen = set()
        while culture and culture not in seen:
            seen.add(culture)
            city = self.texture(f"gfx/portraits/city_sets/{culture}_city_l0{CITY_LEVEL}.dds")
            if city is not None:
                return city
            culture = self._cultures.get(culture, Block()).first_scalar("fallback", "")
        return None

    def _scenery(self, culture: str, planet_class: str) -> Image.Image | None:
        """The view from a homeworld: the planet's sky and landscape layers, the city among them."""
        planet = self._planets.get(planet_class)
        surface = (planet and planet.first_scalar("picture")) or planet_class
        folder = "gfx/portraits/environments"
        layers = [self.texture(f"{folder}/{surface}_{name}.dds") for name in ("sky", "l01", "l02", "l03", "l04")]
        layers.insert(3, self._city(culture))
        found = [layer for layer in layers if layer is not None]
        if not found:
            return None
        scenery = Image.new("RGBA", found[0].size)
        for layer in found:
            scenery.alpha_composite(layer if layer.size == scenery.size else layer.resize(scenery.size))
        return scenery

    @cached_property
    def _sprites(self) -> dict[str, Block]:
        sprites = {}
        for root in self._blocks("interface", "*.gfx", recursive=True):
            for _, entry in root.walk():
                if entry.key and entry.key.lower() == "spritetype" and isinstance(entry.value, Block):
                    sprites[entry.value.first_scalar("name", "").lower()] = entry.value
        return sprites

    def sprite(self, name: str) -> Image.Image | None:
        """One frame of an interface sprite, named directly or through its sprite sheet."""
        sprite = self._sprites.get(name.lower())
        if sprite is None:
            return None
        frame = int(sprite.first_scalar("default_frame", "1"))
        sheet = self._sprites.get(sprite.first_scalar("sprite_sheet_sprite_type", "").lower(), sprite)
        image = self.texture(sheet.first_scalar("texturefile", ""))
        if image is None:
            return None
        width = image.width // max(1, int(sheet.first_scalar("noofframes", sheet.first_scalar("noOfFrames", "1"))))
        return image.crop(((frame - 1) * width, 0, frame * width, image.height))

    @cached_property
    def _planets(self) -> dict[str, Block]:
        return {entry.key: entry.value
                for root in self._blocks("common/planet_classes")
                for entry in root.assignments() if isinstance(entry.value, Block)}

    def globe(self, planet_class: str) -> Image.Image | None:
        planet = self._planets.get(planet_class)
        if planet is None:
            return None
        return self.sprite(planet.first_scalar("icon_large", "")) or self.sprite(planet.first_scalar("icon", ""))
