from __future__ import annotations

import http.client
import io
import json
import os
from pathlib import Path
import re
import shutil
import struct
import tempfile
import threading
import unittest
from functools import partial

from PIL import Image

import art
import designs
import serve
from eac_wiki.clausewitz import parse_text
from eac_wiki.gamefiles import GameFiles


# A playset small enough to read in a test: one game folder, no mods.
GAME = {
    "common/species_classes/00_classes.txt": """
HUM = { archetype = BIOLOGICAL trait = "trait_organic" graphical_culture = humanoid_01 }
LITHOID = { archetype = LITHOID trait = "trait_lithoid" graphical_culture = mammalian_01 removed_planet_types = { pc_tundra } }
""",
    "common/species_archetypes/00_archetypes.txt": """
@points = 2
@picks = 3
BIOLOGICAL = { species_trait_points = @points species_max_traits = @picks }
LITHOID = { inherit_trait_points_from = BIOLOGICAL }
""",
    "common/portrait_sets/00_sets.txt": """
humans = { species_class = HUM portraits = { "human" "human_alt" } }
lithoids = { species_class = LITHOID conditional_portraits = { playable = { has_lithoids = yes } portraits = { "lith1" } } }
""",
    "common/species_names/00_names.txt": """
HUM = {
	alari = { name = SPEC_Alari plural = SPEC_Alari_pl home_planet = SPEC_Alari_planet home_system = SPEC_Alari_system name_list = "HUM1" }
	mireesh = { name = SPEC_Mireesh plural = SPEC_Mireesh_pl home_planet = SPEC_Mireesh_planet home_system = SPEC_Mireesh_system name_list = "HUM1" }
}
""",
    "common/name_lists/HUM1.txt": "HUM1 = { character_names = { default = { full_names_female = { HUM1_CHR_Falatira HUM1_CHR_Hephanira } } } }",
    "common/governments/civics/00_civics.txt": """
origin_default = { is_origin = yes }
origin_ring = { is_origin = yes initializers = { ring_start } }
origin_syncretic = { is_origin = yes has_secondary_species = { title = proles traits = { trait = trait_proles } } }
origin_dune = { is_origin = yes starting_colony = pc_desert habitability_preference = pc_desert }
origin_habitat = { is_origin = yes habitability_preference = pc_habitat }
origin_costly = { is_origin = yes traits = { trait = trait_costly } }
civic_tankbound = { traits = { trait = trait_tankbound } }
civic_meritocracy = { }
civic_gifted = { modifier = { BIOLOGICAL_species_trait_points_add = 1 } }
civic_frail = { traits = { trait = trait_frail } }
civic_no_strong = { possible = { traits = { NOT = { value = trait_strong } } } }
civic_bio_ships = { possible = { graphical_culture = { OR = { text = graphical_culture_tooltip_biological value = bio_01 } } } }
civic_no_desert = { possible = { preferred_planet_class = { NOT = { text = does_not_have_desert_homeworld value = pc_desert } } } }
civic_lithic = { possible = { species_class = { value = LITHOID } } }
""",
    "common/governments/authorities/00_authorities.txt": "auth_democratic = { }",
    "common/governments/00_governments.txt": "gov_republic = { } gov_council = { }",
    "common/ethics/00_ethics.txt": "ethic_militarist = { } ethic_pacifist = { } ethic_xenophile = { }",
    "common/traits/00_traits.txt": """
trait_organic = { allowed_archetypes = { BIOLOGICAL } }
trait_lithoid = { allowed_archetypes = { LITHOID } }
trait_tankbound = { allowed_archetypes = { BIOLOGICAL LITHOID } }
trait_proles = { }
trait_strong = { cost = 1 allowed_archetypes = { BIOLOGICAL } }
trait_smart = { cost = { base = 2 modifier = { mult = 0 exists = owner } } }
trait_slow = { cost = -1 }
trait_dull = { cost = -1 }
trait_frail = { cost = -1 opposites = { "trait_strong" } }
trait_costly = { cost = 6 }
trait_ruler_fortifier = { leader_class = { official } }
""",
    "common/planet_classes/00_planets.txt": 'pc_desert = { climate = "dry" } pc_continental = { climate = "wet" } pc_tundra = { climate = "cold" }',
    "common/defines/00_defines.txt": 'NGameplay = { DEFAULT_HOME_PLANETS = { "pc_desert" "pc_continental" "pc_tundra" } }',
    "common/graphical_culture/00_cultures.txt": "humanoid_01 = { } mammalian_01 = { } bio_01 = { } pirate_01 = { selectable = { always = no } }",
    "common/leader_classes/00_classes.txt": "official = { }",
    "common/ship_sizes/00_sizes.txt": "civilian_arkship_tier_1 = { }",
    "common/solar_system_initializers/00_initializers.txt": "ring_start = { }",
    "sound/advisor_voice_types/00_voices.txt": "l_authoritarian = { }",
    "gfx/portraits/portraits/00_portraits.txt": """
portrait_groups = {
	human_alt = { default = human_alt_male game_setup = { add = { trigger = { ruler = { gender = female } } portraits = { human_alt_female } } } }
}
""",
    "gfx/portraits/asset_selectors/room_textures.txt": 'room_selector = { default = "default_room" game_setup = { "default_room" = { always = yes } } }',
    "flags/colors.txt": "colors = { red = { } black = { } }",
    "flags/pointy/flag_pointy_2.dds": "",
    "flags/ideologies/ethic_green/plantoid_08.dds": "",
    "flags/backgrounds/v.dds": "",
    "prescripted_countries/default.txt": """
default = {
	species = { class = "HUM" portrait = "human" name_list = "HUM1" trait = "trait_organic" }
	room = "default_room"
	planet_class = "pc_continental"
	ship_size = "civilian_arkship_tier_1"
	graphical_culture = "mammalian_01"
	empire_flag = {
		icon = { category = "pointy" file = "flag_pointy_2.dds" }
		background = { category = "backgrounds" file = "v.dds" }
		colors = { "red" "black" "null" "null" }
	}
	ruler = { gender = female portrait = "human" leader_class = official }
}
""",
}

# A design as the game writes it, with "\n" for the file's CRLF.
DESIGN = """"Fixture Empire"=
{
	key="Fixture Empire"
	ship_prefix=
	{
		key=""
	}
	species=
	{
		class="HUM"
		portrait="human_alt"
		species_name=
		{
			key="Fixturian"
			literal=yes
		}
		species_plural=
		{
			key="Fixturians"
			literal=yes
		}
		species_adjective=
		{
			key="Fixturian"
			literal=yes
		}
		name_list="HUM1"
		gender=not_set
		trait="trait_organic"
		trait="trait_tankbound"
		trait="trait_strong"
	}
	name=
	{
		key="Fixture Empire"
		literal=yes
	}
	adjective=
	{
		key="%ADJ%"
		variables=
		{
			
			{
				key="adjective"
				value=
				{
					key="Fixture"
					literal=yes
				}
			}
 
		}
	}
	authority="auth_democratic"
	government="gov_council"
	is_nomadic=no
	advisor_voice_type="l_authoritarian"
	planet_name=
	{
		key="Fixture Prime"
		literal=yes
	}
	planet_class="pc_desert"
	ship_size="civilian_arkship_tier_1"
	system_name=
	{
		key="Fixture"
		literal=yes
	}
	initializer="ring_start"
	graphical_culture="humanoid_01"
	city_graphical_culture="mammalian_01"
	empire_flag=
	{
		icon=
		{
			category="pointy"
			file="flag_pointy_2.dds"
			scenario=no
		}
		background=
		{
			category="backgrounds"
			file="v.dds"
			scenario=no
		}
		colors=
		{
			"red"
			"black"
			"null"
			"null"
			"null"
			"null"
		}
	}
	ruler=
	{
		gender=male
		name=
		{
			full_names=
			{
				key="Ruler Fixture"
				literal=yes
			}
		}
		portrait="human_alt"
		texture=0
		evolution_mask=0
		attachment=0
		clothes=0
		trait="trait_ruler_fortifier"
		leader_class="official"
	}
	spawn_as_fallen=no
	ignore_portrait_duplication=no
	room="default_room"
	spawn_enabled=no
	ethic="ethic_militarist"
	ethic="ethic_xenophile"
	civics=
	{
		"civic_tankbound"
		"civic_meritocracy"
	}
	origin="origin_ring"
}"""

USER_FILE = designs.DESIGNS_FILE


def scalars(block, key):
    return [entry.value.value for entry in block.all(key)]


class FixturePlayset(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.folder = tempfile.TemporaryDirectory()
        root = Path(cls.folder.name)
        for relative, text in GAME.items():
            path = root / "game" / relative
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        cls.playset = designs.Playset(GameFiles(root / "game", []))
        cls.design = designs.read_designs(DESIGN)[0]
        cls.build = designs.check_build(designs.to_build(cls.design, cls.playset.climates))

    @classmethod
    def tearDownClass(cls) -> None:
        cls.folder.cleanup()

    def export(self, name="Fixture Empire", government="", **changes):
        # A build without traits keeps the design's, so each test names the traits it chooses.
        text, notes = designs.to_design({**self.build, "traits": [], **changes}, name, self.playset, government)
        return designs.read_designs(text)[0], notes


class DesignTests(FixturePlayset):
    def test_a_design_reads_as_a_build(self) -> None:
        self.assertEqual({key: value for key, value in self.build.items() if key != "design"}, {
            "name": "Fixture Empire", "species": "HUM", "origin": "origin_ring",
            "ethics": ["ethic_militarist", "ethic_xenophile"], "authority": "auth_democratic",
            "civics": ["civic_tankbound", "civic_meritocracy"], "climate": "dry", "planet": "pc_desert",
            "traits": ["trait_organic", "trait_tankbound", "trait_strong"],
        })

    def test_a_summary_gives_the_overview_what_the_file_states(self) -> None:
        self.assertEqual(designs.summary(self.design), {
            "name": "Fixture Empire", "species": "HUM", "speciesName": "Fixturian",
            "traits": ["trait_organic", "trait_tankbound", "trait_strong"], "secondary": None,
            "origin": "origin_ring", "authority": "auth_democratic", "government": "gov_council",
            "ethics": ["ethic_militarist", "ethic_xenophile"], "civics": ["civic_tankbound", "civic_meritocracy"],
            "planet": {"name": "Fixture Prime", "class": "pc_desert"},
        })

    def test_a_name_the_game_generated_shows_no_key(self) -> None:
        keyed = DESIGN.replace('key="Fixturian"\n\t\t\tliteral=yes', 'key="SPEC_Fixture"', 1)
        self.assertEqual(designs.summary(designs.read_designs(keyed)[0])["speciesName"], "")

    def test_the_portrait_has_the_look_of_the_ruler(self) -> None:
        ruled = DESIGN.replace('\t\tportrait="human_alt"\n\t\ttexture=0', '\t\tportrait="human"\n\t\ttexture=2').replace(
            "clothes=0", "clothes=3")
        design = designs.read_designs(ruled)[0]
        self.assertEqual(designs.appearance(design)["portrait"], ("human", "male", 2, 3, 0))

    def test_an_unchanged_build_exports_its_design_byte_for_byte(self) -> None:
        design, notes = self.export()
        self.assertEqual(design.text, DESIGN)
        self.assertEqual(notes, [])

    def test_the_build_traits_become_the_founder_species_traits(self) -> None:
        source = self.build["design"].replace('trait="trait_strong"', 'trait="trait_lost"')
        design, _ = self.export(design=source, traits=["trait_slow", "trait_organic", "trait_tankbound"])
        self.assertEqual(scalars(design.block.first_block("species"), "trait"),
                         ["trait_slow", "trait_organic", "trait_lost", "trait_tankbound"])

    def test_a_new_build_exports_the_game_defaults(self) -> None:
        design, notes = self.export(
            "New Empire", "gov_republic", design="", species="", origin="origin_default", civics=["civic_meritocracy"], climate="cold")
        block = design.block
        species = block.first_block("species")
        ruler = block.first_block("ruler")
        flag = block.first_block("empire_flag")
        self.assertEqual(design.name, "New Empire")
        self.assertEqual(block.first_block("name").first_scalar("key"), "New Empire")
        self.assertEqual([species.first_scalar(key) for key in ("class", "portrait", "name_list")], ["HUM", "human", "HUM1"])
        self.assertEqual(species.first_block("species_name").entries[0].value.value, "SPEC_Alari")
        self.assertEqual(scalars(species, "trait"), ["trait_organic"])
        self.assertEqual(ruler.first_block("name").first_block("full_names").first_scalar("key"), "HUM1_CHR_Falatira")
        self.assertEqual([ruler.first_scalar("portrait"), ruler.first_scalar("leader_class")], ["human", "official"])
        self.assertEqual([flag.first_block("icon").first_scalar("file"), flag.first_block("background").first_scalar("file")], ["flag_pointy_2.dds", "v.dds"])
        self.assertEqual([block.first_scalar(key) for key in ("government", "planet_class", "initializer", "graphical_culture", "room")],
                         ["gov_republic", "pc_tundra", "", "humanoid_01", "default_room"])
        self.assertEqual(notes, [])

    def test_values_the_playset_lacks_are_replaced_and_noted(self) -> None:
        text = (DESIGN.replace('portrait="human_alt"', 'portrait="lost_portrait"')
                .replace('trait="trait_strong"', 'trait="trait_lost"')
                .replace('file="flag_pointy_2.dds"', 'file="lost_flag.dds"')
                .replace('trait="trait_ruler_fortifier"', 'trait="trait_lost_ruler"')
                .replace('"l_authoritarian"', '"l_lost"'))
        design, notes = self.export(design=text)
        block = design.block
        species = block.first_block("species")
        self.assertEqual(species.first_scalar("portrait"), "human")
        self.assertEqual(scalars(species, "trait"), ["trait_organic", "trait_tankbound"])
        self.assertEqual(block.first_block("empire_flag").first_block("icon").first_scalar("file"), "flag_pointy_2.dds")
        self.assertEqual(scalars(block.first_block("ruler"), "trait"), [])
        self.assertIsNone(block.first("advisor_voice_type"))
        self.assertEqual(len(notes), 5)
        for lost in ("lost_portrait", "trait_lost", "lost_flag.dds", "trait_lost_ruler", "l_lost"):
            self.assertTrue(any(lost in note for note in notes), lost)

    def test_the_ruler_keeps_a_portrait_of_the_species_portrait_group(self) -> None:
        self.assertIn('\t\tportrait="human_alt"\n\t\ttexture=0', DESIGN)
        kept = DESIGN.replace('\t\tportrait="human_alt"\n\t\ttexture=0', '\t\tportrait="human_alt_female"\n\t\ttexture=0')
        design, notes = self.export(design=kept)
        self.assertEqual(design.block.first_block("ruler").first_scalar("portrait"), "human_alt_female")
        self.assertEqual(notes, [])
        other = DESIGN.replace('\t\tportrait="human_alt"\n\t\ttexture=0', '\t\tportrait="human"\n\t\ttexture=0')
        design, _ = self.export(design=other)
        self.assertEqual(design.block.first_block("ruler").first_scalar("portrait"), "human_alt")

    def test_a_flag_image_in_a_nested_folder_is_kept(self) -> None:
        text = DESIGN.replace('category="pointy"\n\t\t\tfile="flag_pointy_2.dds"', 'category="ideologies"\n\t\t\tfile="ethic_green/plantoid_08.dds"')
        self.assertNotEqual(text, DESIGN)
        design, notes = self.export(design=text)
        self.assertEqual(design.block.first_block("empire_flag").first_block("icon").first_scalar("file"), "ethic_green/plantoid_08.dds")
        self.assertEqual(notes, [])

    def test_forced_traits_follow_the_civics(self) -> None:
        dropped, _ = self.export(civics=["civic_meritocracy"])
        self.assertEqual(scalars(dropped.block.first_block("species"), "trait"), ["trait_organic", "trait_strong"])
        added, _ = self.export(design=dropped.text, civics=["civic_meritocracy", "civic_tankbound"])
        self.assertEqual(scalars(added.block.first_block("species"), "trait"), ["trait_organic", "trait_strong", "trait_tankbound"])

    def test_the_origin_sets_the_initializer(self) -> None:
        default, _ = self.export(origin="origin_default")
        self.assertEqual(default.block.first_scalar("initializer"), "")
        ring, _ = self.export(design="", origin="origin_ring")
        self.assertEqual(ring.block.first_scalar("initializer"), "ring_start")

    def test_the_origin_adds_and_removes_the_secondary_species(self) -> None:
        added, _ = self.export(origin="origin_syncretic")
        secondary = added.block.first_block("secondary_species")
        self.assertEqual([secondary.first_scalar("class"), secondary.first_block("species_name").first_scalar("key")], ["HUM", "SPEC_Mireesh"])
        self.assertEqual(scalars(secondary, "trait"), ["trait_organic", "trait_proles"])
        removed, notes = self.export(design=added.text, origin="origin_default")
        self.assertIsNone(removed.block.first("secondary_species"))
        self.assertTrue(any("secondary species" in note for note in notes))

    def test_the_climate_picks_the_homeworld_class(self) -> None:
        design, _ = self.export(climate="wet")
        self.assertEqual(design.block.first_scalar("planet_class"), "pc_continental")

    def test_a_planet_preference_among_the_homeworld_choices_sets_the_homeworld_class(self) -> None:
        offered, _ = self.export(design="", origin="origin_dune", climate="wet")
        self.assertEqual(offered.block.first_scalar("planet_class"), "pc_desert")
        not_offered, _ = self.export(design="", origin="origin_habitat", climate="wet")
        self.assertEqual(not_offered.block.first_scalar("planet_class"), "pc_continental")

    def test_the_species_type_and_the_picks_limit_the_homeworld_class(self) -> None:
        lithoid, notes = self.export(design="", species="LITHOID", climate="cold")
        self.assertEqual(lithoid.block.first_scalar("planet_class"), "pc_continental")
        self.assertEqual(len(notes), 1)
        no_desert, _ = self.export(civics=["civic_tankbound", "civic_no_desert"])
        self.assertEqual(no_desert.block.first_scalar("planet_class"), "pc_continental")

    def test_traits_over_the_trait_budget_drop_from_the_end(self) -> None:
        costly = DESIGN.replace('trait="trait_strong"', 'trait="trait_strong"\n\t\ttrait="trait_smart"')
        points, notes = self.export(design=costly)
        self.assertEqual(scalars(points.block.first_block("species"), "trait"), ["trait_organic", "trait_tankbound", "trait_strong"])
        self.assertTrue(any("trait_smart" in note for note in notes))
        gifted, _ = self.export(design=costly, civics=["civic_tankbound", "civic_gifted"])
        self.assertEqual(scalars(gifted.block.first_block("species"), "trait"), ["trait_organic", "trait_tankbound", "trait_strong", "trait_smart"])
        crowded = costly.replace('trait="trait_smart"', 'trait="trait_smart"\n\t\ttrait="trait_slow"\n\t\ttrait="trait_dull"')
        picks, _ = self.export(design=crowded)
        self.assertEqual(scalars(picks.block.first_block("species"), "trait"), ["trait_organic", "trait_tankbound", "trait_strong", "trait_slow", "trait_dull"])

    def test_a_budget_the_needed_traits_break_is_noted(self) -> None:
        design, notes = self.export(design="", origin="origin_costly", civics=["civic_meritocracy"])
        self.assertEqual(scalars(design.block.first_block("species"), "trait"), ["trait_organic", "trait_costly"])
        self.assertEqual(len(notes), 1)
        self.assertIn("6 trait points", notes[0])

    def test_traits_the_picks_rule_out_are_removed(self) -> None:
        opposite, _ = self.export(civics=["civic_tankbound", "civic_frail"])
        self.assertEqual(scalars(opposite.block.first_block("species"), "trait"), ["trait_organic", "trait_tankbound", "trait_frail"])
        barred, _ = self.export(civics=["civic_tankbound", "civic_no_strong"])
        self.assertEqual(scalars(barred.block.first_block("species"), "trait"), ["trait_organic", "trait_tankbound"])

    def test_the_ship_set_meets_the_picks(self) -> None:
        design, notes = self.export(civics=["civic_tankbound", "civic_bio_ships"])
        self.assertEqual([design.block.first_scalar(key) for key in ("graphical_culture", "city_graphical_culture")], ["bio_01", "mammalian_01"])
        self.assertTrue(any("civic_bio_ships" in note for note in notes))

    def test_a_build_without_a_species_type_gets_a_class_the_picks_allow(self) -> None:
        design, _ = self.export(design="", species="", civics=["civic_lithic"])
        self.assertEqual(design.block.first_block("species").first_scalar("class"), "LITHOID")

    def test_a_new_species_type_resets_the_portrait_and_traits(self) -> None:
        design, notes = self.export(species="LITHOID")
        species = design.block.first_block("species")
        self.assertEqual([species.first_scalar("portrait"), design.block.first_block("ruler").first_scalar("portrait")], ["lith1", "lith1"])
        self.assertEqual(scalars(species, "trait"), ["trait_lithoid", "trait_tankbound"])
        self.assertEqual(species.first_block("species_name").first_scalar("key"), "Fixturian")
        self.assertEqual(len(notes), 1)

    def test_a_pick_the_playset_lacks_stops_the_export(self) -> None:
        with self.assertRaisesRegex(designs.DesignError, "civic_lost"):
            self.export(civics=["civic_lost"])


class AppendTests(FixturePlayset):
    def test_append_keeps_the_designs_backs_up_the_file_and_numbers_a_taken_name(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "user_empire_designs_v3.4.txt"
            original = (DESIGN + "\n").replace("\n", "\r\n").encode("utf-8")
            path.write_bytes(original)
            result = designs.append(path, self.build, "Fixture Empire", self.playset)
            written = path.read_bytes()
            self.assertEqual(result["name"], "Fixture Empire (2)")
            self.assertEqual(Path(result["backup"]).read_bytes(), original)
            self.assertRegex(Path(result["backup"]).name, r"^user_empire_designs_v3\.4\.txt\.planner-\d{8}-\d{6}\.bak$")
            self.assertTrue(written.startswith(original))
            self.assertNotIn(b"\n", written.replace(b"\r\n", b""))
            self.assertEqual([entry.key for entry in parse_text(written.decode("utf-8")).entries], ["Fixture Empire", "Fixture Empire (2)"])


class QuietHandler(serve.Handler):
    def log_message(self, format, *args) -> None:
        pass


def mesh_file(planes, joints=()) -> bytes:
    """A .mesh file of flat planes: (name, shader, texture, depth, x range, uv range[, y range]).

    "joints" are skeleton joints and animation poses: (name, field, numbers).
    """
    def value(name, kind, values):
        head = b"!" + bytes([len(name)]) + name.encode() + kind.encode() + struct.pack("<i", len(values))
        if kind == "s":
            return head + b"".join(struct.pack("<i", len(v) + 1) + v.encode() + b"\0" for v in values)
        return head + struct.pack(f"<{len(values)}{kind}", *values)

    out = b"@@b@[object\0"
    for name, shader, texture, depth, (x0, x1), (u0, u1), *high in planes:
        y0, y1 = high[0] if high else (0, 10)
        out += b"[[" + name.encode() + b"\0[[[mesh\0"
        out += value("p", "f", [x0, y0, depth, x1, y0, depth, x1, y1, depth, x0, y1, depth])
        out += value("u0", "f", [u0, 1, u1, 1, u1, 0, u0, 0])
        out += value("tri", "i", [0, 1, 2, 0, 2, 3])
        out += b"[[[[material\0" + value("shader", "s", [shader]) + value("diff", "s", [texture])
    if joints:
        out += b"[[skeleton\0"
        for name, field, numbers in joints:
            out += b"[[[" + name.encode() + b"\0" + value(field, "f", numbers)
    return out


class PortraitTests(unittest.TestCase):
    def test_a_portrait_paints_its_planes_back_to_front_in_the_design_colour_and_clothes(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            texts = {
                "gfx/portraits/portraits/p.txt": """portraits = { fix = { entity = "fix_entity" clothes_selector = "suits"
                    character_textures = { "gfx/models/blue.dds" "gfx/models/green.dds" } } }""",
                "gfx/portraits/asset_selectors/s.txt": 'suits = { default = "gfx/models/red.dds" scope = { "gfx/models/white.dds" = { always = yes } } }',
                "gfx/models/p.asset": 'entity = { name = "fix_entity" pdxmesh = "fix_mesh" }',
                "gfx/models/p.gfx": 'objectTypes = { pdxmesh = { name = "fix_mesh" file = "gfx/models/fix.mesh" } }',
            }
            for relative, text in texts.items():
                (root / relative).parent.mkdir(parents=True, exist_ok=True)
                (root / relative).write_text(text, encoding="utf-8")
            for name, colour in (("blue", (0, 0, 255)), ("green", (0, 255, 0)), ("red", (255, 0, 0)), ("white", (255, 255, 255)),
                                 ("shared", (9, 9, 9))):
                Image.new("RGBA", (8, 8), (*colour, 255)).save(root / f"gfx/models/{name}.dds")
            # The body fills the square and names a texture outside its colours, as a shared mesh does. The clothes, listed first and nearer the camera, cover its right half
            # and repeat their texture, as coordinates below zero do.
            (root / "gfx/models/fix.mesh").write_bytes(mesh_file([
                ("clothes", "PdxMeshPortraitClothes", "red.dds", -1.0, (5, 10), (-1.0, 0.0)),
                ("body", "PdxMeshPortrait", "shared.dds", 0.0, (0, 10), (0.0, 1.0)),
            ]))
            image = art.Art(GameFiles(root, [])).portrait("fix", "female", 1, 1, 0)
        middle = image.height // 2
        self.assertEqual([image.getpixel((image.width // 4, middle)), image.getpixel((image.width * 3 // 4, middle))],
                         [(0, 255, 0, 255), (255, 255, 255, 255)])


    def test_a_portrait_ends_at_the_game_frame_floor_of_the_posed_figure(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            texts = {
                "gfx/portraits/portraits/p.txt": 'portraits = { fix = { entity = "fix_entity" } }',
                "gfx/models/p.asset": 'entity = { name = "fix_entity" pdxmesh = "fix_mesh" } '
                                      'animation = { name = "fix_idle" file = "fix.anim" }',
                "gfx/models/p.gfx": 'objectTypes = { pdxmesh = { name = "fix_mesh" file = "gfx/models/fix.mesh" '
                                    'animation = { id = "idle" type = "fix_idle" } } }',
            }
            for relative, text in texts.items():
                (root / relative).parent.mkdir(parents=True, exist_ok=True)
                (root / relative).write_text(text, encoding="utf-8")
            Image.new("RGBA", (8, 8), (0, 0, 255, 255)).save(root / "gfx/models/blue.dds")
            # Built 30 units up, held at the origin by the animation: a torso from 30 and a hand below it.
            bind = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, -30, 0]
            (root / "gfx/models/fix.mesh").write_bytes(mesh_file([
                ("torso", "PdxMeshPortrait", "blue.dds", 0.0, (0, 10), (0.0, 1.0), (30, 40)),
                ("hand", "PdxMeshPortrait", "blue.dds", -1.0, (0, 3), (0.0, 1.0), (25, 30)),
            ], [("root", "tx", [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]), ("hips", "tx", bind)]))
            (root / "gfx/models/fix.anim").write_bytes(
                b"@@b@[info\0[[hips\0!\x01tf" + struct.pack("<i3f", 3, 0, 0, 0))
            image = art.Art(GameFiles(root, [])).portrait("fix")
        # 10 wide, and from the top at 40 down to 30.8, 0.8 above where the pose puts the origin.
        self.assertAlmostEqual(image.height / image.width, 0.92, delta=0.01)


class RoomTests(unittest.TestCase):
    def test_the_room_window_shows_the_homeworld_with_the_city_of_the_culture_or_its_fallback(self) -> None:
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for name in ("common/graphical_culture", "common/planet_classes", "gfx/portraits/city_sets",
                         "gfx/portraits/environments"):
                (root / name).mkdir(parents=True)
            (root / "common/graphical_culture/c.txt").write_text("raiders = { fallback = toxoid_01 }", encoding="utf-8")
            (root / "common/planet_classes/p.txt").write_text("pc_paradise = { picture = pc_tropical }", encoding="utf-8")
            # A room that is all window, a green landscape and a red city standing in the middle of it.
            Image.new("RGBA", (952, 340), (0, 0, 0, 0)).save(root / "gfx/portraits/city_sets/hall_room.dds")
            Image.new("RGBA", (80, 40), (0, 255, 0, 255)).save(root / "gfx/portraits/environments/pc_tropical_sky.dds")
            city = Image.new("RGBA", (80, 40), (0, 0, 0, 0))
            city.paste((255, 0, 0, 255), (20, 10, 60, 30))
            city.save(root / "gfx/portraits/city_sets/toxoid_01_city_l03.dds")
            image = art.Art(GameFiles(root, [])).room("hall_room", "raiders", "pc_paradise")
        # The view lies behind the right of the room, where its windows are.
        self.assertEqual([image.getpixel((626, 140)), image.getpixel((900, 300))], [(255, 0, 0), (0, 255, 0)])


class ApiTests(FixturePlayset):
    def setUp(self) -> None:
        self.folder = tempfile.TemporaryDirectory()
        self.path = Path(self.folder.name) / "user_empire_designs_v3.4.txt"
        self.path.write_bytes((DESIGN + "\n").replace("\n", "\r\n").encode("utf-8"))
        handler = partial(QuietHandler, directory=serve.ROOT)
        self.server = serve.Server(("127.0.0.1", 0), handler, self.path, playset=lambda: self.playset, builds_dir=Path(self.folder.name) / "builds")
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def tearDown(self) -> None:
        self.server.shutdown()
        self.server.server_close()
        self.folder.cleanup()

    def request(self, method, path, body=None, headers=None):
        connection = http.client.HTTPConnection("127.0.0.1", self.server.server_address[1])
        connection.request(method, path, body, {"Host": "localhost", **(headers or {})})
        response = connection.getresponse()
        data = json.loads(response.read())
        connection.close()
        return response.status, data

    def test_the_api_lists_reads_and_appends_designs(self) -> None:
        status, listed = self.request("GET", "/api/designs")
        self.assertEqual(status, 200)
        self.assertEqual(listed["designs"][0]["name"], "Fixture Empire")
        status, read = self.request("GET", "/api/design?name=Fixture%20Empire")
        self.assertEqual([status, read["build"]["origin"], read["build"]["design"]], [200, "origin_ring", DESIGN])
        body = json.dumps({"build": read["build"], "name": "Copy", "government": "gov_republic"})
        status, added = self.request("POST", "/api/designs", body, {"Content-Type": "application/json"})
        self.assertEqual([status, added["name"]], [200, "Copy"])
        self.assertEqual([design.name for design in designs.read_designs(self.path.read_text(encoding="utf-8"))], ["Fixture Empire", "Copy"])

    def test_the_api_lists_the_newest_design_first(self) -> None:
        older = self.path.read_text(encoding="utf-8")
        self.path.write_text(older + DESIGN.replace("Fixture Empire", "Later Empire") + "\n", encoding="utf-8")
        _, listed = self.request("GET", "/api/designs")
        self.assertEqual([design["name"] for design in listed["designs"]], ["Later Empire", "Fixture Empire"])

    def test_the_api_draws_a_design_flag_and_has_no_portrait_it_cannot_draw(self) -> None:
        game = Path(self.folder.name) / "game"
        (game / "flags/backgrounds").mkdir(parents=True)
        (game / "flags/colors.txt").write_text(
            "colors = { red = { flag = rgb { 200 0 0 } } black = { flag = rgb { 0 0 0 } } }", encoding="utf-8")
        # The background's red area takes the first colour, its green area the second.
        background = Image.new("RGBA", (64, 64), (255, 0, 0, 255))
        background.paste((0, 255, 0, 255), (32, 0, 64, 64))
        background.save(game / "flags/backgrounds/v.dds")
        self.server._read_playset = lambda: designs.Playset(GameFiles(game, []))
        _, listed = self.request("GET", "/api/designs")
        art = listed["designs"][0]["art"]

        status, kind, body = self.fetch("/" + art["flag"])
        self.assertEqual((status, kind), (200, "image/webp"))
        flag = Image.open(io.BytesIO(body)).convert("RGBA")
        left, right = flag.getpixel((flag.width // 4, flag.height // 2)), flag.getpixel((flag.width * 3 // 4, flag.height // 2))
        self.assertTrue(left[0] > 180 and right[0] < 20, (left, right))
        self.assertEqual(flag.getpixel((1, 1))[3], 0, "the corners of the hexagon are cut")
        self.assertEqual(self.fetch("/" + art["portrait"])[0], 404)

    def fetch(self, path):
        connection = http.client.HTTPConnection("127.0.0.1", self.server.server_address[1])
        connection.request("GET", path, headers={"Host": "localhost"})
        response = connection.getresponse()
        body = response.read()
        connection.close()
        return response.status, response.getheader("Content-Type"), body

    def test_the_api_keeps_the_builds_of_each_address(self) -> None:
        def send(host, name):
            body = json.dumps({"saved": [], "build": {"name": name}})
            return self.request("POST", "/api/builds", body, {"Host": host, "Content-Type": "application/json"})[0]

        folder = self.server.builds_dir
        self.assertEqual([send("127.0.0.1:8765", "Mine"), send("localhost:8765", "Other"), send("planner.example.ts.net", "Stranger")], [200, 200, 403])
        kept = {file.name: json.loads(file.read_bytes())["build"]["name"] for file in folder.iterdir()}
        self.assertEqual(kept, {"127.0.0.1-8765.json": "Mine", "localhost-8765.json": "Other"})

        os.utime(folder / "127.0.0.1-8765.json", (1000, 1000))
        send("127.0.0.1:8765", "Mine")
        self.assertEqual((folder / "127.0.0.1-8765.json").stat().st_mtime, 1000, "the same builds keep their time")

    def test_the_api_refuses_requests_through_a_tunnel_or_from_another_site(self) -> None:
        body = json.dumps({"build": self.build, "name": "Copy"})
        for headers in ({"Host": "planner.example.ts.net"}, {"Origin": "https://example.com", "Content-Type": "application/json"}):
            status, _ = self.request("POST", "/api/designs", body, headers)
            self.assertEqual(status, 403)
        self.assertEqual(len(designs.read_designs(self.path.read_text(encoding="utf-8"))), 1)


@unittest.skipUnless(USER_FILE.is_file(), "needs the game's designs file")
class UserDesignsTests(unittest.TestCase):
    """Reads the player's own designs from a scratch copy, and the active playset."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.folder = tempfile.TemporaryDirectory()
        cls.path = Path(cls.folder.name) / USER_FILE.name
        shutil.copyfile(USER_FILE, cls.path)
        cls.original = cls.path.read_bytes()
        cls.text = cls.original.decode("utf-8-sig")
        cls.designs = designs.read_designs(cls.text)
        try:
            cls.playset = designs.Playset.active()
        except designs.PlaysetError as exc:
            raise unittest.SkipTest(str(exc))

    @classmethod
    def tearDownClass(cls) -> None:
        cls.folder.cleanup()

    def test_every_design_in_the_file_imports(self) -> None:
        names = re.findall(r'^"(.*)"=\r?$', self.text, re.MULTILINE)
        origins = re.findall(r'^\torigin="(.*)"\r?$', self.text, re.MULTILINE)
        builds = [designs.to_build(design, self.playset.climates) for design in self.designs]
        self.assertEqual([build["name"] for build in builds], names)
        self.assertEqual([build["origin"] for build in builds], origins)

    def test_every_design_exports_back_to_the_same_build(self) -> None:
        for design in self.designs:
            build = designs.check_build(designs.to_build(design, self.playset.climates))
            text, notes = designs.to_design(build, design.name, self.playset)
            again = designs.to_build(designs.read_designs(text)[0], self.playset.climates)
            self.assertEqual((again, notes), (build, []), design.name)
            self.assertEqual(text, design.text, design.name)

    def test_an_appended_design_parses_and_keeps_every_design_byte_identical(self) -> None:
        build = designs.check_build(designs.to_build(self.designs[0], self.playset.climates))
        result = designs.append(self.path, build, self.designs[0].name, self.playset)
        written = self.path.read_bytes()
        self.assertTrue(written.startswith(self.original))
        entries = parse_text(written.decode("utf-8-sig")).entries
        self.assertEqual([entry.key for entry in entries], [design.key for design in self.designs] + [result["name"]])
        Path(result["backup"]).unlink()


if __name__ == "__main__":
    unittest.main()
