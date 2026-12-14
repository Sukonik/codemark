#!/usr/bin/env python3
"""v0.37.3 Electronic music slice (DRAFT). Idempotent. Adds eight generated tracks to data/music.json (WebAudio, no files): Fast Jungle, three night-jungle tracks, two space tracks and two
travel tracks, the Golden Voices' themes, and the regional sound notes. Styles come from the user's brief (trance, eurotrance, retrowave, jungle soundscapes); every melody is our own."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
m = json.loads((R / "data/music.json").read_text())
def kit(kick, snare="", hat="", tom="", **kw): return dict(kick=kick, snare=snare, hat=hat, tom=tom, **kw)
FOUR = "x . . . x . . . x . . . x . . ."; BACK = ". . . . x . . . . . . . x . . ."; OFF = ". . o . . . o . . . o . . . o ."; EIGHTH = "o . o . o . o . o . o . o . o ."
T = [
 dict(id="tribal_rush", name="Tribal Rush", mood="Fast jungle", places=["gloomwilds", "gloom_edge_camp", "gloom_deep_camp", "bamboo_forest", "coral_wilds", "coral_square", "snagwood", "snagwood_pass"], when="day",
  bpm=150, mode="minor", root=50, style="electronic", swing=0.06, prog=[0, 5, 3, 4, 0, 5, 3, 4],
  melody=["4 . 4 5 . 4 2 . 4 . 4 5 . 7 5 .", "4 . 4 5 . 4 2 . 0 . 2 . 4 . . .", "7 . 7 8 . 7 5 . 4 . 5 . 7 . . .", "5 . 4 . 2 . 0 . 2 4 5 4 2 . . ."],
  kit=kit(FOUR, BACK, OFF, ". . . x . . o . . . x . . . o . ", bass="roll", arp=[0, 2, 4, 7], arpEvery=1, lead="xylo", sfx=["birds", "rain"]),
  style_note="Italian hard trance and eurotrance pulse, tribal toms, xylophone arpeggios, thunderous kicks, birds and rain on leaves."),
 dict(id="night_canopy", name="Night Canopy", mood="Night jungle", places=["lumot", "shademere_swamp", "shademere_shore"], bpm=118, mode="dorian", root=52, style="electronic", swing=0.1, prog=[0, 0, 3, 3, 4, 4, 0, 5],
  melody=["0 . . . 2 . . . 4 . . . 2 . . .", "3 . . . 2 . . . 0 . . . -1 . . .", "0 . . . 2 . . . 4 . . . 7 . . .", "5 . . . 4 . . . 2 . . . 0 . . ."],
  kit=kit(FOUR, "", OFF, "", bass="pulse", pad=True, arp=[0, 4, 7, 4], arpEvery=2, lead="saw", sfx=["rain", "howler"]),
  style_note="Tropical night soundscape: retro synth pulses, atmospheric pads, rain on the forest floor, a far howler."),
 dict(id="howler_moon", name="Howler Moon", mood="Night jungle", places=["kawayan", "tirtana"], bpm=124, mode="minor", root=48, style="electronic", swing=0.12, prog=[0, 0, 5, 5, 3, 3, 4, 4],
  melody=["4 . . 4 . . 5 . 7 . . . 5 . 4 .", "2 . . 2 . . 4 . 5 . . . 4 . . .", "4 . . 4 . . 5 . 7 . . 9 . 7 . .", "5 . . 4 . . 2 . 0 . . . . . . ."],
  kit=kit(FOUR, BACK, OFF, "", bass="offbeat", arp=[0, 2, 4], arpEvery=2, lead="saw", sfx=["howler", "birds"]),
  style_note="Bass-house groove with an offbeat bass, supersaw leads and nocturnal calls."),
 dict(id="jaguar_hour", name="Jaguar Hour", mood="Night jungle", places=["gloomwilds", "gloom_edge_camp", "gloom_deep_camp", "bamboo_forest", "coral_wilds", "coral_square", "snagwood", "snagwood_pass"], when="night",
  bpm=132, mode="minor", root=46, style="electronic", swing=0.18, prog=[0, 0, 6, 6, 5, 5, 4, 4],
  melody=["0 . 0 . 2 . 0 . 4 . . 2 . . 0 .", "-1 . -1 . 0 . 2 . 3 . . . 2 . . .", "0 . 0 . 2 . 0 . 4 . . 5 . . 4 .", "2 . 0 . -1 . 0 . . . . . . . . ."],
  kit=kit(FOUR, BACK, OFF, ". . . . . . x . . . . . . . x .", bass="roll", pad=True, lead="saw", sfx=["howler", "rain"]),
  style_note="Shuffle drops, rolling bass, night-club kicks and a growl in the dark."),
 dict(id="lunar_drift", name="Lunar Drift", mood="Space trance", places=["voltgard"], bpm=134, mode="mixolydian", root=52, style="electronic", swing=0, prog=[0, 4, 5, 3, 0, 4, 5, 3],
  melody=["4 ~ ~ ~ 5 ~ ~ ~ 7 ~ ~ ~ 9 ~ ~ ~", "8 ~ ~ ~ 7 ~ ~ ~ 5 ~ ~ ~ 4 ~ ~ ~", "5 ~ ~ ~ 7 ~ ~ ~ 9 ~ ~ ~ 11 ~ ~ ~", "9 ~ ~ ~ 7 ~ ~ ~ 4 ~ ~ ~ . . . ."],
  kit=kit(FOUR, BACK, OFF, "", bass="offbeat", pad=True, arp=[0, 4, 7, 4], arpEvery=1, lead="vox"),
  style_note="Uplifting trance: steady four on the floor, a hypnotic arpeggio and a sung 'ooh' lead."),
 dict(id="penumbra", name="Penumbra", mood="Space, eclipse", places=["unlit_road", "oriomark", "oriomark_coast", "bush_wilds", "oriomark_lair", "redshore", "bluepier", "ironbark", "wattle", "ghost_gum_woods", "sandstone_gorge", "boab_plain", "billabong_reach", "spinifex_flats", "ember_rock", "hollowrock_canyon", "rimrock_outpost"], bpm=126, mode="minor", root=47, style="electronic", swing=0, prog=[0, 5, 3, 4, 0, 5, 6, 4],
  melody=["0 ~ ~ ~ ~ ~ ~ ~ 2 ~ ~ ~ ~ ~ ~ ~", "3 ~ ~ ~ ~ ~ ~ ~ 2 ~ ~ ~ 0 ~ ~ ~", "0 ~ ~ ~ ~ ~ ~ ~ 4 ~ ~ ~ ~ ~ ~ ~", "3 ~ ~ ~ 2 ~ ~ ~ 0 ~ ~ ~ . . . ."],
  kit=kit("x . . . . . . . x . . . . . . .", "", ". . o . . . . . . . o . . . . .", "", bass="pulse", pad=True, arp=[0, 7, 4, 7], arpEvery=2, lead="vox"),
  style_note="Slow, hypnotic and a little cold: the road toward Alex's walls."),
 dict(id="neon_highway", name="Neon Highway", mood="Travel", riding="day", bpm=112, mode="minor", root=50, style="electronic", swing=0.04, prog=[0, 5, 3, 4, 0, 5, 3, 4],
  melody=["0 . 2 . 4 . 2 . 0 . 2 . 4 . 7 .", "5 . 4 . 2 . 4 . 5 . . . . . . .", "0 . 2 . 4 . 2 . 7 . 5 . 4 . 2 .", "0 . . . 2 . . . 0 . . . . . . ."],
  kit=kit(FOUR, BACK, EIGHTH, "", bass="pulse", pad=True, arp=[0, 2, 4, 7], arpEvery=1, lead="saw"),
  style_note="Nineties trance and arcade-racing retrowave for the open road on horseback."),
 dict(id="midnight_radio", name="Midnight Radio", mood="Travel, night", riding="night", bpm=104, mode="dorian", root=55, style="electronic", swing=0.12, prog=[0, 3, 4, 0, 5, 3, 4, 0],
  melody=["2 . . 4 . . 2 . 0 . . . . . . .", "4 . . 5 . . 4 . 2 . . . . . . .", "5 . . 7 . . 5 . 4 . . 2 . . . .", "2 . . 0 . . -1 . 0 . . . . . . ."],
  kit=kit("x . . . . . x . . . x . . . . .", BACK, EIGHTH, "", bass="pulse", pad=True, lead="xylo", sfx=["rain", "sweep"]),
  style_note="Lo-fi night drive: cassette-warm pads, radio sweeps and a steady midtempo pulse."),
]
ids = {t["id"] for t in T}; m["tracks"] = [t for t in m["tracks"] if t["id"] not in ids] + T
m["themes"] = {"bella_kingsley": "lunar_drift", "mya_thalia_storm": "tribal_rush", "madi_bellrose": "neon_highway", "dara_lyravale": "midnight_radio"}
m["themesNote"] = "A companion's own theme plays on open ground while they are in your party. The Golden Voices arrive with the Golden Society estates (docs/plans/golden-society.md)."
def reg(i, n, st, status):
    for r in m["regions"]:
        if r["id"] == i: r.update(name=n, style=st, status=status); return
    m["regions"].append({"id": i, "name": n, "style": st, "status": status})
reg("voltgard", "Voltgard", "Trance, house, techno (Lunar Drift)", "playing")
reg("oriomark", "Oriomark", "Atmospheric electronic, dark ambient (Penumbra)", "playing")
reg("gloomwild", "Gloomwild and the coral wilds", "Fast jungle by day, night jungle by dark (Tribal Rush, Jaguar Hour)", "playing")
reg("shademere", "Shademere", "Tropical night soundscape (Night Canopy, Howler Moon)", "playing")
reg("travel", "On horseback", "Retro trance and lo-fi night drive (Neon Highway, Midnight Radio)", "playing")
(R / "data/music.json").write_text(json.dumps(m, indent=1, ensure_ascii=False) + "\n")
print("music tracks:", len(m["tracks"]))
