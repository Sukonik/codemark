#!/usr/bin/env python3
"""v0.25.4.1 The Three Crowns of Yuhold (DRAFT). Idempotent. Writes data only (never the map):
  data/crowns.json, bases.json (four late camps), rescues.json (four rescues), npcs.json (envoy, four captives, Haldor's stages),
  sprites.json (people + mobs), followers.json (four companions), weapons.json, gear.json, items.json (enemies), quests.json, crest.json,
  docs/lore/characters.json. Then run:  python3 tools/build_world.py && python3 tools/place_hostages.py
Every character is proposed (proposed: true) and every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes.
The four visual designs follow the Character Visual Design Handoff. Details the handoff leaves for approval are listed in docs/plans/v0.25.4.1-three-crowns.md."""
import json, pathlib, copy
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
def upsert(lst, o, key="id"):
    for i, x in enumerate(lst):
        if x.get(key) == o[key]: lst[i] = o; return
    lst.append(o)

# ---------------------------------------------------------------- people
def rec(pid, name, age, seed, L):
    return {"version": 6, "category": "npc", "variant": "exp1_threecrowns_" + pid, "name": name, "seed": seed, "species": "human", **L, "border": True,
            "preset": {"preset_name": "game_" + pid, "canvas_size": "48x48", "perspective": "Top-Down 3/4", "head_to_body_ratio": "1:4", "outline_style": "Selective Colored (Sel-Out)", "palette_max_colors": 22, "shading_technique": "Soft Hue-Shifted",
                       "primary_silhouette_hook": f"{L['hairstyle']} hair, {L['headwear']}, {L['outfit']} with {L['flow']}", "animation_frames": {"idle": 4, "walk": 6, "action": 5}, "release_scope": "expansion", "evolves_from": None, "has_inferred_details": True},
            "age": age, "age_group": "Working adult", "age_inferred": False, "kingdom": "Yuhold"}
def look(g, b, h, hw, f, e, o, p, a, po, fl, pr, ac, sh, sk, hc, ir):
    return dict(gender=g, body=b, hairstyle=h, headwear=hw, face=f, expression=e, outfit=o, prop=p, asymmetry=a, pose=po, flow=fl, primary=pr, accent=ac, shade=sh, skin=sk, hair=hc, iris=ir)
# Locked by the handoff: Peri dark skin and dark purple hair; Tauri brown high ponytail, green and gold; Elin blonde ringlets, red/white/gold, never blue;
# Zevi teal hair, deep blue eyes, light blue summer outfit, strictly human. Eye colors and Zevi's skin tone and build are NOT confirmed: the values below are PLACEHOLDERS marked for approval.
LOOK = {
 "peri_velshara": look("female", "stocky", "long", "none", "mature", "smile", "robe", "wand", "none", "graceful", "ribbon", "#3a3a4a", "#7a5a9a", "#1a1424", "#5a3a2a", "#3a1f5a", "#5a4a3a"),
 "tauri_silverbough": look("female", "lean", "ponytail", "none", "angular", "confident", "leather", "bow", "cross-body strap", "watchful", "cape", "#3a7a3a", "#d8b040", "#1a2a1a", "#ecd0b4", "#5a3820", "#4a5a3a"),
 "elin_dawnflare": look("female", "athletic", "waves", "none", "round", "smile", "gown", "sword", "none", "contrapposto", "sash", "#b8282a", "#e8c050", "#f0e8e0", "#f0d4bc", "#e8d890", "#8a6a3a"),
 "zevi_aetherveil": look("female", "lean", "long", "none", "round", "confident", "dress", "none", "none", "forward lean", "scarf", "#8ac8e8", "#f0f4f8", "#2a4a6a", "#f0d8c4", "#2fb5a8", "#1f3f9a"),
}
# Art pass: the three princesses are elves (pointed ears); Zevi stays human. Each wears her own costume from sprite-studio/versions/v6/costumes.js.
COSTUME = {"peri_velshara": ("vestal", "wand", "#f1ede2"), "tauri_silverbough": ("warden", "bow", "#1f4228"),
           "elin_dawnflare": ("battle", "estoc", "#f8f4ec"), "zevi_aetherveil": ("aether", "none", "#8ac8e8")}
for _i, (_o, _p, _c) in COSTUME.items(): LOOK[_i].update(outfit=_o, prop=_p, primary=_c)
for _i in ("peri_velshara", "tauri_silverbough", "elin_dawnflare"): LOOK[_i]["species"] = "elf"
NAMES = {"peri_velshara": ("Peri Vel'Shara", 32, "Dark elf princess, wind mage and healer", "Whisperwind Vault"),
         "tauri_silverbough": ("Tauri Silverbough", 26, "Wood elf princess, archer and scout", "Silverthorn Prison"),
         "elin_dawnflare": ("Elin Dawnflare", 28, "High elf princess, magical swordswoman", "Cerberus Hollow"),
         "zevi_aetherveil": ("Zevi Aetherveil", 22, "Demon general, wind mage and duelist (human looking)", "the Windbreak Court")}
ENVOY = ("ilvane_rook", "Ilvane Rook", "Envoy of the three elven houses", 46,
  look("female", "lean", "updo", "none", "mature", "calm", "cloak", "scroll", "none", "watchful", "cape", "#3a6a5a", "#d8d0a0", "#1a2a24", "#d8b08c", "#8a8a8a", "#4a5a4a"),
  ["Ilvane Rook, envoy for the three elven houses. I have been in Yuhold nine days and the forge has not stopped ringing once.",
   "Three princesses of three houses have vanished. Nobody will tell me where. I am hoping you will."])

# ---------------------------------------------------------------- the four rescues
ST = [  # id, hostage, base, flag, gift, captors, choices wording
 ("crowns_peri", "peri_velshara", "whisperwind_vault", "crownsPeri", {"gear": "heartwind_necklace"}, [{"enemy": "vault_warden", "n": 5}], "The Emerald Prisoner"),
 ("crowns_tauri", "tauri_silverbough", "silverthorn_prison", "crownsTauri", {"weapon": "fortunebough"}, [{"enemy": "thorn_jailer", "n": 5}], "The Silverbough Captive"),
 ("crowns_elin", "elin_dawnflare", "cerberus_hollow", "crownsElin", {"weapon": "azure_dawnblade"}, [{"enemy": "cerberus", "n": 1}], "The Princess and the Beast"),
 ("crowns_zevi", "zevi_aetherveil", "windbreak_court", "crownsZevi", {}, [{"enemy": "zevi_duelist", "n": 1}], "A General's Wounded Pride"),
]
THANKS = {
 "peri_velshara": ["Oh, a rescuer. And I was just getting comfortable. The view in here is dreadful.", "Peri Vel'Shara, wind mage and healer. Also the funniest princess of the three, though I will let the others argue.", "Take this, the Heartwind Necklace. It keeps the breath easy and the heart light. Mine does, most days."],
 "tauri_silverbough": ["You found the prison. Good. They took my bow and left my temper, which was a mistake.", "Tauri Silverbough, scout of the Silverthorn woods. Here, the Fortunebough. It finds good luck the way I find a trail: quietly, and before anyone else does."],
 "elin_dawnflare": ["You beat Cerberus? Ha! I like you already.", "Elin Dawnflare, swordswoman, battlemage and the loudest laugh in three houses. This is the Azure Dawnblade. Mind the blue fire, it likes to show off."],
 "zevi_aetherveil": ["Ugh. Fine. You win. Do not look so pleased about it.", "Zevi Aetherveil. I lead the demon host, I am very good at wind, and I was not supposed to lose a fair duel.", "I still need to understand how you defeated me. Naturally, I should accompany you."],
}
CHOICE = {
 "peri_velshara": ("Yes, join my party.", "Peri comes with you now: wind wand, healing hands and a lot of commentary.", "Not right now. Wait at one of my homes.", "Peri waits at a home you choose. You can ask her to join any time."),
 "tauri_silverbough": ("Yes, join my party.", "Tauri joins as your archer and scout.", "Not right now. Wait at one of my homes.", "Tauri waits at a home you choose. You can ask her to join any time."),
 "elin_dawnflare": ("Yes, join my party.", "Elin joins as your swordswoman, blue fire and all.", "Not right now. Wait at one of my homes.", "Elin waits at a home you choose. You can ask her to join any time."),
 "zevi_aetherveil": ("Yes, join my party.", "Zevi joins you, and wants it known she volunteered.", "Not right now. Wait at one of my homes.", "Zevi waits at a home you choose. You can ask her to join any time."),
}
RUMORS = {
 "whisperwind_vault": "A sealed vault of wind-carved stone stands out in the Barren Reach sand. Wardens in grey cloaks guard it, and travelers say a woman inside is laughing at them.",
 "silverthorn_prison": "Silver thorn hedges grown around a stone pen, far out on the Reach. Jailers walk it day and night, and the hedges grow wherever a bow is taken from a prisoner.",
 "cerberus_hollow": "A scorched hollow in the dunes, and something with three heads sleeping in it. Anyone brave enough to look says there is a woman with a sword in there, still arguing with it.",
 "windbreak_court": "A ring of wind-worn pillars in the Reach. A young woman in light blue waits there for anyone who wants to settle a duel, and nobody has settled it yet.",
}
BLURB = {
 "whisperwind_vault": ("Whisperwind Vault", "vault_warden", [{"enemy": "vault_warden", "n": 5}], "lodge", "#4a6a7a", [150, 482], "A vault in the Barren Reach sand. Peri Vel'Shara is held here."),
 "silverthorn_prison": ("Silverthorn Prison", "thorn_jailer", [{"enemy": "thorn_jailer", "n": 5}], "fort", "#3a6a4a", [200, 497], "A hedge-walled pen in the Barren Reach. Tauri Silverbough is held here."),
 "cerberus_hollow": ("Cerberus Hollow", "cerberus", [{"enemy": "cerberus", "n": 1}], "leanto", "#8a4a2a", [236, 484], "A scorched hollow with a three-headed hound. Elin Dawnflare is held here."),
 "windbreak_court": ("The Windbreak Court", "zevi_duelist", [{"enemy": "zevi_duelist", "n": 1}], "pagoda", "#6a9ac8", [172, 503], "A ring of pillars where Zevi Aetherveil waits for a duel."),
}

RID_OF = {h: r for (r, h, *_ ) in []}
EXTRA = {   # more lines so every companion has 8 join, 4 kinship and 6 romance lines, plus a few "later" ones
 "peri_velshara": (["Wind magic is mostly manners. Ask the air nicely and it tends to listen.", "I have been told I flirt with everyone. That is untrue. I flirt with the interesting ones.", "My necklace has a name and a mood. Today it is smug."],
   ["I have laughed more in your company than in three years of palace banquets.", "You are the only person who has ever offered me tea without a speech."],
   ["There is a sort of calm that follows you. I would like to follow it. At your side, if it is allowed.", "Do not look at me like that. I will start composing poetry, and it is dreadful.", "A queen could ask for less and get more. I am asking for a walk beside you.", "If I flirt with you, it is the real kind. Fair warning."],
   {"any": ["Still alive, still laughing. A very good week.", "The wind says you are doing fine. It also says you should eat more."], "kinship": ["A friend is a very good thing to find at my age. Which is thirty-two. I insist."], "romance": ["I have never been this fond of anyone and I am doing it on purpose."]}),
 "tauri_silverbough": (["Scouts are never lost. We are only early to wherever we end up.", "Quiet feet, loud ideas. That is the motto I would have if I wanted a motto.", "Tell me before you do something brave. I would like to be nearby."],
   ["You do not talk at me when I am tracking. I appreciate it more than I say.", "Good company is rarer than good aim. You are both."],
   ["I notice when you are tired. I notice when you pretend you are not. I will not mention either.", "You would make a decent scout. A terrible one, but decent.", "Walk with me at dusk. The light is best then, and so is the quiet.", "I am not good with words. I am much better with arrows. Please accept this as one."],
   {"any": ["The path is clear. Mostly. I will tell you if it lies.", "I counted the birds. You are being followed by exactly none."], "kinship": ["You are on the short list. It is very short."], "romance": ["I was not planning this. The best things are never on the plan."]}),
 "elin_dawnflare": (["The blue fire is not for show. It is a little for show.", "Fighting is better with laughter in it. Dying is better with less of it. We will do the first.", "If you meet a three-headed dog, you pet all three. That is just manners."],
   ["I like fighting beside you. It feels like a dance I did not know I could do.", "You laugh at my jokes even when they are bad. That is how I know."],
   ["I may be playful. I am also serious about you, and that is the dangerous combination.", "Do not let the sword fool you. I am softest where it counts.", "Sit with me by the fire. The blue flame does not warm anything, but it looks lovely on you.", "I could light every torch in Yuhold. I would rather light yours."],
   {"any": ["Bright morning, bright blade. Let us make some noise.", "Keep close in the dark. My fire is better company than the moon."], "kinship": ["You are the kind of friend I can be loud around. That is the best kind."], "romance": ["Every flame needs someone to watch it burn. I would like it to be you."]}),
 "zevi_aetherveil": (["The wind answers me. It does not always answer politely.", "I was a general for a very long time. I am retired. In spirit. Mostly.", "I did not trip on the root. The root moved."],
   ["I am not used to people who beat me fairly. It is surprisingly pleasant.", "You have never once called me the demon general. I noticed. Thank you."],
   ["Competitive people make poor flirts. I am the worst. I am still going to try.", "Beating you in a duel is no longer the goal. Standing next to you is.", "I am a little clumsy, a little proud and entirely yours on the days it counts.", "Lose to me once, and I will lose to you for the rest of my life."],
   {"any": ["The wind is quiet. Suspiciously quiet. I am keeping an eye on it.", "I did not lose to you. I was thoroughly outplayed. There is a difference."], "kinship": ["I have not had a friend in a very long time. It is a lot. I like it."], "romance": ["I never thought I would be this undignified for anyone. It is wonderful."]}),
}

def build():
    RID_OF.update({host: rid_ for (rid_, host, *_x) in ST})
    # ------------- enemies and creature art
    ij = load("data/items.json"); E = ij["enemies"]
    E["vault_warden"] = {"like": "ninja", "tier": "common", "name": "Whisperwind Warden", "hp": 28, "damage": 6, "speed": 70, "xp": 120, "aggro": 200, "hitMs": 1000}
    E["thorn_jailer"] = {"like": "hireling", "tier": "common", "name": "Silverthorn Jailer", "hp": 30, "damage": 6, "speed": 66, "xp": 120, "aggro": 200, "hitMs": 1050}
    E["cerberus"] = {"like": "magma_hound", "tier": "super", "name": "Cerberus", "hp": 170, "damage": 11, "speed": 62, "xp": 900, "aggro": 260, "hitMs": 1100, "big": True, "ambush": None, "lunge": {"range": 170, "windup": 320, "ms": 420, "mult": 3, "cd": 3200}, "spit": {"range": 300, "keep": 90, "every": 2600, "speed": 190, "damage": 5, "ttl": 1600, "poison": 0}, "summon": {"kind": "magma_hound", "every": 9000, "max": 2},
                      "drops": {"every": 1, "table": [{"kind": "epic", "w": 70}, {"kind": "super", "w": 30}]}, "drop": "ember_fang", "dropChance": 1}
    E["zevi_duelist"] = {"like": "ninja", "tier": "epic", "name": "Zevi Aetherveil", "hp": 110, "damage": 7, "speed": 82, "xp": 700, "aggro": 320, "hitMs": 900, "duelist": True, "yield": "Zevi drops to one knee, panting and furious. \"Fine. You win. Go and talk to me before I change my mind.\"", "spit": {"range": 260, "keep": 150, "every": 2000, "speed": 170, "damage": 4, "ttl": 1800, "poison": 0}}
    for k in ("ambush",):
        if E["cerberus"].get(k) is None: E["cerberus"].pop(k, None)
    save("data/items.json", ij, 1)
    sj = load("data/sprites.json"); M = sj["mobs"]
    for eid, src, nm, seed in (("vault_warden", "ninja", "Whisperwind Warden", 7790001), ("thorn_jailer", "hireling", "Silverthorn Jailer", 7790002)):
        m = copy.deepcopy(M[src]); m["recipe"]["name"] = nm; m["recipe"]["seed"] = seed; m["recipe"]["variant"] = "exp1_threecrowns_" + eid
        if eid == "vault_warden": m["recipe"]["primary"] = "#5a6a7a"; m["recipe"]["accent"] = "#c8d0d8"
        else: m["recipe"]["primary"] = "#2a5a3a"; m["recipe"]["accent"] = "#b8c8a0"
        M[eid] = m
    M["cerberus"] = {"art": "cerberus", "size": 96, "px": 96, "face": -1}
    z = copy.deepcopy(M["ninja"]); z["recipe"] = rec("zevi_aetherveil", "Zevi Aetherveil", 22, 28003, LOOK["zevi_aetherveil"]); M["zevi_duelist"] = z
    # ------------- the people
    nj = load("data/npcs.json"); N = nj["npcs"]
    for pid, (name, age, role, where) in NAMES.items():
        L = LOOK[pid]
        sj["people"][pid] = rec(pid, name, age, 28000 + list(NAMES).index(pid), L)
        old = next((n for n in N if n["id"] == pid), {})
        upsert(N, {"id": pid, "name": name, "x": old.get("x", 1), "y": old.get("y", 1), "cloak": L["primary"], "skin": L["skin"], "role": role, "where": where, "lines": THANKS[pid], "proposed": True,
                   "bio": f"{role}. PROPOSED character, DRAFT lines.", "likes": ["bread"], "tags": "original fantasy RPG Three Crowns captive, proposed", "rescue": RID_OF[pid]})
    eid, ename, erole, eage, eL, elines = ENVOY
    sj["people"][eid] = rec(eid, ename, eage, 28010, eL)
    # the envoy stands on Anvil Plaza: a free plaza tile at least three tiles from everyone (same search as v0.25.4)
    wj = load("data/world.json"); blocked = set()
    for b in wj["buildings"]:
        for yy in range(b["y"] - 1, b["y"] + b["h"] + 1):
            for xx in range(b["x"] - 1, b["x"] + b["w"] + 1): blocked.add((xx, yy))
        blocked.add(tuple(b["door"])); blocked.add((b["door"][0], b["door"][1] + 1))
    lamps = {tuple(l) for l in wj.get("lamps", [])}; doors = [tuple(b["door"]) for b in wj["buildings"]]
    others = [(n["x"], n["y"]) for n in N if n.get("x") is not None and n["id"] != eid and 214 <= n["x"] <= 250 and 508 <= n["y"] <= 535]
    def ok(x, y): return (x, y) not in blocked and (x, y) not in lamps and wj["rows"][y][x] in "P%" and all(((x - d[0]) ** 2 + (y - d[1]) ** 2) ** 0.5 >= 2.4 for d in doors) and all(((x - o[0]) ** 2 + (y - o[1]) ** 2) ** 0.5 >= 3.0 for o in others)
    prev = next((n for n in N if n["id"] == eid), None)
    pos = (prev["x"], prev["y"]) if prev and ok(prev["x"], prev["y"]) else next(((x, y) for x in sorted(range(212, 250), key=lambda v: abs(v - 227)) for y in range(516, 530) if ok(x, y)), None)
    assert pos, "no spot for the envoy"
    upsert(N, {"id": eid, "name": ename, "x": pos[0], "y": pos[1], "cloak": eL["primary"], "skin": eL["skin"], "role": erole, "where": "Anvil Plaza, Yuhold", "lines": elines, "proposed": True, "bio": f"{erole}. PROPOSED character, DRAFT lines.", "likes": ["bread"],
              "tags": "original fantasy RPG Three Crowns quest giver, proposed", "quest": "three_crowns"})
    # the safe residence: three free plaza tiles in a row (waiting companions stand here)
    safe = None
    for y in range(528, 515, -1):
        for x in range(212, 224):
            if all(wj["rows"][y][x + i] in "P%" and (x + i, y) not in blocked and (x + i, y) not in lamps and all(((x + i - d[0]) ** 2 + (y - d[1]) ** 2) ** 0.5 >= 2.0 for d in doors) and ((x + i, y) != pos) for i in range(3)):
                safe = (x + 1, y); break
        if safe: break
    assert safe, "no safe residence tile"
    # Haldor Yun: the royal assignment and the four finales (stages are read top to bottom, first match wins)
    Hn = next(n for n in N if n["id"] == "haldor_yun")
    FIN = [["Haldor", "Wait a moment. Is that the demon general standing behind you?"], ["Zevi", "Former captor. Current traveling companion. Entirely different occupation."], ["Haldor", "You defeated her and recruited her?"], ["Zevi", "I volunteered!"], ["Haldor", "HA! Remind me never to challenge you to a duel."]]
    COMMON = [["Haldor", "All three princesses are free? And Cerberus has been defeated? HA! I knew I chose the right person!"], ["Haldor", "And what of the demon general?"], ["You", "Zevi challenged me to single combat. She lost."],
              ["Haldor", "Then Alex shall have to find himself another offering. Preferably somewhere far away from my kingdom."], ["Haldor", "House {house}, you have earned the gratitude of Yuhold and its royal allies. Accept these gifts."]]
    ALL = [["Haldor", "I sent you to rescue three princesses. You returned with three princesses and a demon general."], ["Peri", "Our dear adventurer is rather persuasive."], ["Elin", "We're a traveling party now!"], ["Tauri", "An unconventional one."],
           ["Zevi", "I would appreciate it if everyone stopped introducing me as the demon general who lost."], ["Haldor", "Someone bring another chair. And a very large bottle of wine."]]
    toast = "The Three Crowns Restored: 5,000 gold, 6,000 XP, the Crest of the Three Crowns and the title Protector of the Elven Crowns"
    Hn["stages"] = [s for s in Hn.get("stages", []) if not (s.get("atQuest") == ["three_crowns", 1] or "crownsZevi" in (s.get("if") or []))] + [
        {"atQuest": ["three_crowns", 1], "set": ["crownsMet"], "log": "King Haldor Yun asked House {house} to find the three missing elven princesses", "lines": [
            "Ah. You are the one Ilvane Rook told me about. Good. Sit by the anvil and mind the sparks.",
            "Three princesses have vanished from three elven houses in as many weeks: Peri Vel'Shara of the dark elves, Tauri Silverbough of the wood elves and Elin Dawnflare of the high elves. The houses came to Yuhold because we have the only forge hot enough to be taken seriously.",
            "I hear a demon general is behind it. I want the princesses home, and I want to know why. Start at Whisperwind Vault, out in the Barren Reach sand. Your compass will point the way, and I will keep the anvil warm."]},
        {"if": ["crownsZevi"], "unless": ["crownsPaid"], "party": ["peri_velshara", "tauri_silverbough", "elin_dawnflare", "zevi_aetherveil"], "set": ["crownsPaid"], "crowns": True, "toast": toast, "log": "Returned to King Haldor Yun with the three princesses and Zevi", "lines": [*COMMON, *ALL]},
        {"if": ["crownsZevi"], "unless": ["crownsPaid"], "party": ["zevi_aetherveil"], "set": ["crownsPaid"], "crowns": True, "toast": toast, "log": "Returned to King Haldor Yun with Zevi at your side", "lines": [*FIN, *COMMON]},
        {"if": ["crownsZevi"], "unless": ["crownsPaid"], "set": ["crownsPaid"], "crowns": True, "toast": toast, "log": "Returned to King Haldor Yun: the Three Crowns are restored", "lines": COMMON}]
    save("data/npcs.json", nj); save("data/sprites.json", sj)

    # ------------- bases and rescues
    bj = load("data/bases.json")
    bj["kinds"]["crown_wardens"] = {"name": "Vault wardens", "enemy": "vault_warden", "blurb": "Grey-cloaked wardens of Whisperwind Vault. They watch the door and not much else.", "respawn": 30, "mark": "#5a6a7a"}
    bj["kinds"]["crown_jailers"] = {"name": "Silverthorn jailers", "enemy": "thorn_jailer", "blurb": "Jailers of a hedge-walled pen. Tough, patient and not very friendly.", "respawn": 30, "mark": "#2a5a3a"}
    bj["kinds"]["crown_hound"] = {"name": "The three-headed hound", "enemy": "cerberus", "blurb": "Cerberus. One of him, three heads, and all of them awake.", "respawn": 30, "mark": "#8a4a2a"}
    bj["kinds"]["crown_duelist"] = {"name": "A duelist of the wind", "enemy": "zevi_duelist", "blurb": "One young woman and a great deal of wind. She wants a fair duel.", "respawn": 36500, "mark": "#6a9ac8"}
    kind = {"whisperwind_vault": "crown_wardens", "silverthorn_prison": "crown_jailers", "cerberus_hollow": "crown_hound", "windbreak_court": "crown_duelist"}
    rid = {"whisperwind_vault": "crowns_peri", "silverthorn_prison": "crowns_tauri", "cerberus_hollow": "crowns_elin", "windbreak_court": "crowns_zevi"}
    for bid, (nm, en, gar, lk, roof, near, brief) in BLURB.items():
        upsert(bj["bases"], {"id": bid, "name": nm, "kind": kind[bid], "kingdom": "yuhold", "region": "The Barren Reach", "near": near, "size": [6, 4], "look": lk, "roof": roof, "power": 1, "late": True, "when": {"rescue": rid[bid]}, "garrison": gar,
                             "prize": {"gold": 120, "items": {}, "standing": {}, "lane": 0, "flags": []}, "bounty": 0, "rumor": RUMORS[bid], "tell": [], "board": [], "rescues": [rid[bid]], "respawn": 36500 if bid == "windbreak_court" else 30})
    save("data/bases.json", bj)
    rj = load("data/rescues.json"); RL = rj["rescues"]
    for (rid_, host, bid, flag, gift, cap, title) in ST:
        c = CHOICE[host]; first = NAMES[host][0].split()[0]
        oldr = next((r for r in RL if r["id"] == rid_), {})
        upsert(RL, {"id": rid_, "title": title, "source": "quest", "giver": "ilvane_rook", "type": "royal", "rumor": RUMORS[bid], "brief": BLURB[bid][6] + " The Three Crowns of Yuhold.", "hostage": host, "site": oldr.get("site", [1, 1]), "captors": cap,
                    "thanks": THANKS[host], "reward": {"gold": 0}, "hostage_adult": True, "crowns": True, "gift": gift, "flag": flag, "base": bid,
                    "choices": [{"id": "recruit", "name": c[0], "text": c[1]}, {"id": "send", "name": c[2], "text": c[3]}], "errand": None})
    save("data/rescues.json", rj)

    # ------------- gear, weapons, followers
    gj = load("data/gear.json")
    upsert(gj["gear"], {"id": "heartwind_necklace", "name": "Heartwind Necklace", "slot": "neck", "tier": "super", "color": "#a8d8c8", "defense": 6, "stat": {"maxHp": 12}, "unique": True,
                        "source": {"kind": "quest", "hint": "Peri Vel'Shara's rescue gift"}, "blurb": "A unique rescue gift from Peri Vel'Shara. It keeps the breath easy and the heart light. DRAFT."})
    save("data/gear.json", gj)
    wj2 = load("data/weapons.json"); W = wj2["weapons"]
    upsert(W, {"id": "fortunebough", "name": "Fortunebough", "family": "bow", "tier": "super", "buff": "luck", "color": "#6a9a4a", "unique": True, "lootRoll": 0.2, "source": {"kind": "quest", "hint": "Tauri Silverbough's rescue gift"},
               "blurb": "An original elven bow. Each kill has a 20% chance of a bonus loot roll. DRAFT."})
    upsert(W, {"id": "azure_dawnblade", "name": "Azure Dawnblade", "family": "sword", "tier": "super", "buff": "lifesteal", "color": "#3a8ae8", "unique": True, "fx": {"burn": {"ticks": 3, "dmg": 2}, "splash": {"r": 80, "pct": 0.4}},
               "source": {"kind": "quest", "hint": "Elin Dawnflare's rescue gift"}, "blurb": "A sword that cuts up close and throws blue fire at its target: a burning splash around every hit. DRAFT."})
    save("data/weapons.json", wj2)
    fj = load("data/followers.json"); F = fj["followers"]
    def talk(j, k, r): return {"join": j, "kinship": k, "romance": r}
    adv = lambda t: [{"on": "night", "text": t}]
    upsert(F, {"id": "peri_velshara", "role": "medic", "roleLabel": "Wind mage and healer", "rescue": "crowns_peri", "heal": {"everyMs": 11000, "amount": 4}, "join": "A party! How lovely. I will heal you, and you will laugh at my jokes. Fair trade.",
               "advice": adv("Wind carries news if you hold still long enough. Hold still, darling."), "buffName": "Heartwind", "buffText": "wind healing: patches you up now and then",
               "talk": talk(["I only heal people I like. You are on probation, but the probation is going well.", "If the wind turns, stand behind me. If I laugh, stand further back.", "Princess is a job title. The job is mostly pouring tea for strangers.", "I have a dark elf's patience and a dark elf's sense of humor. The second wins.", "Do not worry, I have healed worse than you. Fine, equal to you. Very equal."],
                            ["You listen. Do you know how rare that is in a palace?", "A friend is someone who laughs at the right moment. You are getting good at it."], ["Careful. I flirt for sport, and you are starting to look like a worthy opponent.", "Stand a little closer. The wind insists."])})
    upsert(F, {"id": "tauri_silverbough", "role": "combat", "roleLabel": "Archer and scout", "rescue": "crowns_tauri", "weapon": "bow", "hit": 5, "everyMs": 1000, "join": "Lead on. I will take the high ground and tell you when the road is lying.",
               "advice": adv("Night is for scouts. Keep your feet quiet and your fire small."), "buffName": "Silverbough Scout", "buffText": "a scout's eye: sharp arrows from range",
               "talk": talk(["Eyes up. Most trouble comes from above, or from behind the thing you are looking at.", "The forest talks. This desert mostly sighs. I am learning its language.", "Do not touch the bowstring. It is not rude, it is practical.", "I prefer a clear shot, a clear head and a clear exit. In that order.", "I am shorter than Elin and Peri. I am also faster, and I do not mind saying so."],
                            ["You walk quietly for a loud person. Thank you.", "A scout trusts few people. You have been added to the short list."], ["I never plan to be this fond of anyone. Plans change.", "Stay close tonight. That is a scout's advice, and also a request."])})
    upsert(F, {"id": "elin_dawnflare", "role": "combat", "roleLabel": "Magical swordswoman", "rescue": "crowns_elin", "weapon": "azure_dawnblade", "hit": 6, "everyMs": 1100, "join": "A traveling party! Lovely. I will take the front, and the blue fire will take everything else.",
               "advice": adv("Fight bright. A little fire frightens the dark and cheers the friends."), "buffName": "Dawnflare", "buffText": "a swordswoman's blaze: strong blade and blue fire",
               "talk": talk(["I love a fair fight and I will settle for an unfair one if someone else started it.", "Blue fire, red cloak, gold trim. I dressed for the occasion. The occasion is always.", "Cerberus was a very good boy. A huge, terrible, three-headed good boy.", "Laugh more. The road is better when somebody is laughing.", "I may be loud. I am also right about eighty percent of the time."],
                            ["Fighting beside you is the most fun I have had in a century. And I am not old.", "You can borrow my laugh any time. It is large and I have spares."], ["Do not give me that look. I will give it back, with interest.", "Stay by me and I will burn the world a little brighter."])})
    upsert(F, {"id": "zevi_aetherveil", "role": "combat", "roleLabel": "Wind mage and duelist", "rescue": "crowns_zevi", "weapon": "wand", "hit": 5, "everyMs": 1000, "join": "Fine. I volunteered. Remember that part.",
               "advice": adv("The wind is easier to read at night. It stops pretending to be pleasant."), "buffName": "Aetherveil Wind", "buffText": "pressure waves: wind blasts from range",
               "talk": talk(["I am a general, not a pet. A general who lost once. Once!", "My wind is better than yours. I could prove it again, but I am being gracious.", "Yes, I am a demon. No, I do not have horns. Please stop looking.", "I still do not know how you did it. I am studying the question.", "Do not tell the others, but this is the most fun I have had since the war."],
                            ["Competitive and clumsy is a poor mix. You deal with it well.", "I may have started to like you. This is a new and frightening sensation."], ["Do not make that face. It does funny things to my wind.", "I lost to you once. I would not mind losing again, in other ways."])})
    for f in F:
        if f["id"] in EXTRA:
            j, k, r, later = EXTRA[f["id"]]; f["talk"]["join"] += j; f["talk"]["kinship"] += k; f["talk"]["romance"] += r; f["talk"]["later"] = later
    save("data/followers.json", fj)

    # ------------- the quest
    qj = load("data/quests.json"); Q = qj["quests"]
    step = lambda text, flag, again, targ, rescue=None, **kw: {"text": text, "wait": {"flag": flag}, "again": again, "mapTargets": targ, **({"rescue": rescue} if rescue else {}), **kw}
    upsert(Q, {"id": "three_crowns", "title": "The Three Crowns of Yuhold", "giver": "ilvane_rook", "kind": "chain", "appearsWhen": [{"type": "flag", "id": "yuholdOpen"}],
               "hint": "Three elven princesses have vanished. Ilvane Rook, the envoy of their houses, is asking for help in Yuhold.",
               "done": [["Haldor", "The Three Crowns are restored, and so is the sense of humor of at least two houses."]],
               "steps": [
                 {"text": "Hear Ilvane Rook out.", "dialog": [["Ilvane", "Three princesses, three houses, three disappearances. A dark elf, a wood elf and a high elf. I am the only envoy left standing in Yuhold."], ["Ilvane", "King Haldor Yun has agreed to help us. Go and see him. He will tell you where to start, and the compass in your bag will show you the way."]]},
                 step("A Royal Assignment: speak with King Haldor Yun.", "crownsMet", [["Ilvane", "King Haldor is at his anvil on Anvil Plaza. Follow your compass."]], [{"npc": "haldor_yun"}]),
                 step("The Emerald Prisoner: free Peri Vel'Shara at Whisperwind Vault.", "crownsPeri", [["Ilvane", "Peri is held in Whisperwind Vault, out in the Barren Reach sand."]], [{"base": "whisperwind_vault"}], "crowns_peri"),
                 step("The Silverbough Captive: free Tauri Silverbough at Silverthorn Prison.", "crownsTauri", [["Ilvane", "Tauri is in Silverthorn Prison, a hedge-walled pen in the Reach."]], [{"base": "silverthorn_prison"}], "crowns_tauri"),
                 step("The Princess and the Beast: defeat Cerberus and free Elin Dawnflare.", "crownsElin", [["Ilvane", "Elin is in Cerberus Hollow. Bring something that can handle three heads."]], [{"base": "cerberus_hollow"}], "crowns_elin"),
                 step("A General's Wounded Pride: defeat Zevi Aetherveil in single combat.", "crownsZevi", [["Ilvane", "Zevi is waiting at the Windbreak Court. She wants a fair duel, and she will not send help."]], [{"base": "windbreak_court"}], "crowns_zevi"),
                 step("The Three Crowns Restored: return to King Haldor Yun.", "crownsPaid", [["Ilvane", "Haldor is waiting at his court. Nobody has to come with you."]], [{"npc": "haldor_yun"}], None, finish=True)],
               "reward": {"flags": {"crownsQuestDone": True}}})
    save("data/quests.json", qj)

    # ------------- deeds and crest awards
    cj = load("data/crest.json")
    upsert(cj["deeds"], {"id": "crowns:restored", "category": "royal", "name": "The Three Crowns Restored", "icon": "crown", "description": "Complete the royal rescue campaign and collect King Haldor's rewards. No recruitment needed.", "when": {"type": "flag", "id": "crownsPaid"}})
    upsert(cj["deeds"], {"id": "crowns:demon", "category": "royal", "name": "Three Crowns and a Demon", "icon": "crown", "description": "Have Peri, Tauri, Elin and Zevi in your active party at the same time.", "when": {"type": "party", "ids": ["peri_velshara", "tauri_silverbough", "elin_dawnflare", "zevi_aetherveil"]}})
    upsert(cj["box"]["awards"], {"id": "deed:crowns:restored", "category": "royal", "name": "Crest of the Three Crowns", "icon": "crown", "description": "A legendary royal crest for rescuing the three royal elven heirs and defeating Zevi.", "deed": "crowns:restored", "legendary": True})
    upsert(cj["box"]["awards"], {"id": "deed:crowns:demon", "category": "royal", "name": "Three Crowns and a Demon", "icon": "crown", "description": "All four companions travel with you at once.", "deed": "crowns:demon"})
    save("data/crest.json", cj)

    # ------------- campaign data
    save("data/crowns.json", {"_note": "v0.25.4.1 The Three Crowns of Yuhold (DRAFT). Rewards and the safe residence. The rescue campaign never requires recruitment: eligibility is the rescue being done, recruiting is a choice.",
        "quest": "three_crowns", "people": list(NAMES), "reward": {"gold": 5000, "xp": {"melee": 2000, "stewardship": 2000, "commerce": 2000}, "title": "Protector of the Elven Crowns", "crest": "deed:crowns:restored",
        "favor": {"yuhold": 10, "houses": {"dark_elves": 10, "wood_elves": 10, "high_elves": 10}}},
        "houses": {"dark_elves": "House Vel'Shara (dark elves)", "wood_elves": "House Silverbough (wood elves)", "high_elves": "House Dawnflare (high elves)"},
        "safe": {"id": "yuhold_safe", "name": "The Guest Hall (Yuhold)", "x": safe[0], "y": safe[1]}})

    # ------------- lore registry
    ch = load("docs/lore/characters.json"); grp = ch["people"].setdefault("The Three Crowns (proposed)", [])
    for pid, (name, age, role, where) in NAMES.items():
        L = LOOK[pid]
        upsert(grp, {"name": name, "where": where, "who": f"{role}, apparent age {age}.", "unique": "A captive of the Three Crowns campaign and a permanent companion once met.", "teaches": None,
                     "design": {"appearance": f"{L['hairstyle'].capitalize()} hair ({L['hair']}), skin {L['skin']}, {L['outfit']}.", "signature": L["prop"], "hook": "Locked traits follow the Character Visual Design Handoff; eye color and any unconfirmed detail are proposals awaiting approval."},
                     "setting": "Yuhold", "kingdom": "Yuhold", "design_status": "draft", "proposed": True, "art": {"portrait_2d": None, "sprite_2d": None, "model_3d": None, "snapshot": None}}, key="name")
    upsert(grp, {"name": ENVOY[1], "where": "Anvil Plaza, Yuhold", "who": f"{ENVOY[2]}, age {ENVOY[3]}.", "unique": "Gives the Three Crowns quest.", "teaches": None,
                 "design": {"appearance": "Updo, cloak, scroll.", "signature": "scroll", "hook": "Speaks for the three elven houses."}, "setting": "Yuhold", "kingdom": "Yuhold", "design_status": "draft", "proposed": True, "art": {"portrait_2d": None, "sprite_2d": None, "model_3d": None, "snapshot": None}}, key="name")
    save("docs/lore/characters.json", ch, 2)
    print("three crowns: 4 captives, 1 envoy, 4 camps, 7-step quest, safe residence", safe)
build()
