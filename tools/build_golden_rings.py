#!/usr/bin/env python3
"""v0.38.21 Signature rings and romance arcs for the 16 Golden Society members (DRAFT). Idempotent. Run AFTER build_golden_estates.py (it uses the estate buildings).
Each member gets: a romance quest in data/followers.json (unlocked when you seal romance with her; the existing accept, cache, hand-over and cutscene flow),
a quest item (items.json), a hidden cache on the map (world.json), a signature ring (gear.json: +21 health and a perk of its own) and the perk numbers (ringperks.json).
Every line is DRAFT until Nate reviews it. Player-facing text: conversational, no em dashes."""
import json, pathlib, math, hashlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W, FJ, IJ, GJ, MJ, EJ, NJ, LJ = (load(f"data/{f}.json") for f in ("world", "followers", "items", "gear", "magic", "estates", "npcs", "land"))
N0 = len(W["north"]["rows"]); rows = W["north"]["rows"] + W["rows"]; tile = lambda x, y: rows[y + N0][x] if 0 <= y + N0 < len(rows) else "#"
# member: (ring name, perk, stat, defense, ring blurb, quest title, item name, cache name, accept, clue, found, cutscene [3 lines], color)
A = {
 "rena_hartwell": ("Hearthstone Ring", "regen_drops", {}, 0, "Warm as a kitchen at dusk. You mend twice as fast, and foes leave a little more behind.", "The Pot That Started It", "Granny Hartwell's soup pot", "Old washhouse by the river",
   "Everything I serve started in one iron pot. My gran's. The spring flood took it from the washhouse years ago and I never stopped looking. Would you look with me?", "Search the old washhouse by the river, behind Lyceria's inns.", "Under the silt: a dented iron pot, still with a ladle fused to the bottom.",
   ["Rena: Look at that. Fifty years of soup in a single dent.", "Rena: I always said the inn was hospitality. It was never hospitality. It was her, in the pot, feeding strangers.", "Rena: Take this ring. It will keep you warm when I cannot. And it still tastes like her soup, if you hold it close."], "#d98a4a"),
 "bella_kingsley": ("Crown-Note Ring", "vocal_blast", {}, 0, "A ring that sings. It teaches you the Vocal Blast, a Red Magic note that hurts and stuns.", "The First Note", "Bella's first song sheet", "Abandoned bandstand",
   "The first song I ever wrote was one note held for far too long. I left the sheet at an old bandstand before I knew it mattered. I want to hear that note again.", "Search the abandoned bandstand near Merienda Green.", "Behind a loose board: one sheet, one note, an enormous fermata and a coffee ring.",
   ["Bella: One note. It was the loudest thing I ever wrote.", "Bella: Everybody says the crown is the hard part. It is not. Holding a note while a crowd waits is the hard part.", "Bella: I made you a ring out of that sheet's last good silver. Sing it when you need a room to go quiet."], "#e8c870"),
 "gia_rosavelle": ("Rosegold Signet", "coin3", {}, 0, "Luck follows a good jeweller. Coin you find is worth three times as much.", "The Emerald She Never Sold", "The first emerald", "Fountain in the old square",
   "My first sale was a cut emerald to a stranger. He paid, then returned it the next day. 'Keep it,' he said. 'It likes you.' I buried it under a fountain. I think it is time to dig it up.", "Dig under the dry fountain in the old square of Voltgard.", "Wrapped in blue silk: an uncut emerald with a note in a stranger's hand: it likes you.",
   ["Gia: He was right. It did like me. It brought me a whole career.", "Gia: A jeweller learns two things. Gold is patient, and people are not.", "Gia: Wear this. Every coin you find will think it has been found by someone who deserves it."], "#e8b04a"),
 "vera_highgarden": ("Moonflower Band", "mp_half", {}, 0, "Thread of moonlight, woven into a ring. Your spells cost half as much mana.", "The Moonthread Spool", "A spool of moonthread", "Lily pond at midnight",
   "I sewed my first spell into a hem. The thread was moonlight, and I lost the spool at a lily pond. I have been a little less magical ever since. Will you find it?", "Search the lily pond edge where the reeds lean, in Lyceria's gardens.", "Among the reeds: a spool wound with thread that glows if you do not look at it directly.",
   ["Vera: There it is. It still hums. Please do not ask me what the hum means.", "Vera: Magic is thrifty if you let it be. The first stitch costs everything and the second costs half.", "Vera: This ring is the second stitch. Cast freely. I will always have more thread."], "#b8a8ff"),
 "kira_kingswell": ("Kingswell Seal", "estate2", {}, 0, "A signet that sets the books to shine. Every one of your estates pays double.", "The Ledger of Ledgers", "Kira's first ledger", "Under the old bridge",
   "I do not tell people this, but my first fortune started in a secondhand ledger. I hid it under a bridge so my sisters would stop teasing me about it. I want it back. Come with me?", "Search under the old stone bridge outside Voltgard.", "Wrapped in oilcloth: a ledger with one entry, in a child's hand: 'Profit, one button.'",
   ["Kira: One button. I sold one button and I knew.", "Kira: Ambition is not about wanting more. It is wanting the next honest entry.", "Kira: Take the seal. Every estate you hold will keep the books the way I do: generously, and with no mercy for waste."], "#d86a8a"),
 "priya_chandara": ("Envoy Ring of Chandara", "envoy", {}, 0, "A ring that opens doors. You can send Priya to speak for you in any kingdom. She returns after two days.", "The Silk Road Letter", "The mentor's letter", "Lost caravan trunk",
   "My mentor wrote to me from three kingdoms away. The caravan carrying her last letter never arrived. The trunk is somewhere on the road. I need to know what she said.", "Search the lost caravan trunk on the road beside Tirtana.", "Inside a silk-lined trunk: a letter with a perfume that smells like rain on warm stone.",
   ["Priya: She says: trade is diplomacy with better snacks.", "Priya: She also says: send someone you trust to listen, and be ready to hear what they bring back.", "Priya: I am that someone for you now. Take this ring. Send me where you need to be heard, and I will return in two days."], "#c88aff"),
 "cora_kestrel": ("Curator's Ring", "weekly_weapon", {"damage": 6}, 0, "A collector's ring. Each week it brings you a weapon of Epic rank or better, and it adds 6 strength.", "The Third Shelf", "The thing that bit", "Hillside burrow",
   "Remember I told you not to touch the third shelf? Well, something got out. It is in a burrow on the hillside by now. I would like it back before it bites someone important.", "Search the burrow on the hillside outside Kingsreach.", "Curled in the dirt: a small brass automaton, snoring. It does not bite when it sleeps.",
   ["Cora: Of course. It is a clockwork hedgehog. It only bites when I forget to wind it.", "Cora: Everything I collect is a story waiting for someone to ask. You asked.", "Cora: I will keep an eye out for weapons that deserve a story. This ring will bring you a new one every week."], "#e8b06a"),
 "stella_highgarden": ("Starflower Ring", "daily_clothes", {}, 0, "A tiny star that stitches. Every morning a new piece of clothing finds its way to you.", "The Starflower Pin", "Stella's first pin", "Old wishing well",
   "My very first accessory was a pin shaped like a starflower. I lost it at a festival, in the crowd, and I cried all the way home. I think it ended up at the old wishing well. Please?", "Search the old wishing well in Lyceria's market lane.", "Wedged between two stones: a tiny silver pin, bent a little, still shining.",
   ["Stella: Bent. It was always bent. That is why I loved it.", "Stella: Vera says I accessorize because I cannot sing. Vera is wrong. Accessories are how I sing.", "Stella: Wear this ring. A new piece of clothing will find you each morning. Do not ask where from. Stars have their ways."], "#9ad0ff"),
 "gala_goldshield": ("Sunshield Band", "weekly_armor", {}, 5, "A band that remembers every blow. +5 defense, and a new piece of armor reaches you each week.", "The Dented Shield", "Gala's first shield", "Old tourney field",
   "My first shield had a dent. I can tell you the day, the horse, the opponent. I left it on the old tourney field when I outgrew it. I would like it home, if you would help me look.", "Search the old tourney field beyond Yuhold's north gate.", "Half buried in the dirt: a small round shield with a dent the shape of a horseshoe.",
   ["Gala: A horseshoe. Of course. It kicked me. We became friends.", "Gala: A shield is not a wall. It is a conversation about where the blow lands.", "Gala: Take the Sunshield Band. It will arm you each week, and it knows exactly where to stand."], "#f0c860"),
 "gina_castellan": ("Ironheart Band", "calm", {}, 8, "A ring of old iron. +8 defense, and weak common monsters will not trouble you unless you strike first.", "Gerald's Brother", "The dented gauntlet", "Arena sand pit",
   "I trained against a dummy named Gerald. Before Gerald there was a gauntlet, an old one, from my first sparring partner. We buried it in the arena pit after the last match. I would like to dig it up.", "Dig in the sand pit beside the arena in Yuhold.", "Under two feet of sand: a heavy gauntlet, a note in the palm: 'Hit me again.'",
   ["Gina: Hit me again. That was the whole philosophy.", "Gina: You do not need to win every fight. You need the other person to know they were in one.", "Gina: Take the Ironheart Band. Weak things will leave you alone. If they do not, hit them."], "#9aa8b8"),
 "kora_kingswell": ("Emerald Signet of Embers", "elemental", {}, 0, "A ring that wakes a little elemental spirit. It follows you like a dog and fights for you. You can switch it on or off, and pick fire, lightning or ice.", "The Seed Jar", "Mother's seed jar", "Hot spring garden",
   "My mother kept herb seeds in a jar by the window. When I left home I buried it by a hot spring, thinking I would come back. I never did. Come with me and we will see if anything grew.", "Search the garden by the hot spring in Voltgard.", "In the warm soil: a clay jar, and around it a ring of herbs that should not grow this far north.",
   ["Kora: Thyme. Rosemary. Sage. All of it, still here, still angry about the cold.", "Kora: Things survive if you bury them with love and forget them with hope.", "Kora: This ring keeps a little spirit of the spring. Choose fire, lightning or ice. It will follow you like a good dog."], "#5ad08a"),
 "klea_kingswell": ("Golden Strength Band", "fleet", {"speed": 18}, 0, "A band that loves a morning run. You move 18 percent faster.", "The Gong Mallet", "The gong mallet", "Mountain overlook",
   "I trained for my first mountain run with a gong mallet in my belt. I do not remember why. I dropped it on the overlook and did not go back. Come and run with me?", "Search the mountain overlook above Voltgard.", "Lodged in a crack: a heavy mallet with a head wrapped in red felt.",
   ["Klea: There. I wrote my first training plan on this thing. In chalk.", "Klea: Speed is not about the legs. It is about not stopping to be afraid.", "Klea: This ring will help. It will run with you whenever you start, and it hates a lazy walk."], "#ffd36a"),
 "jenna_larkwood": ("Larkwood Stagelight", "lantern", {"light": 60}, 0, "A ring with a spotlight in it. The world lights up around you by 60 percent.", "The Missing Spotlight Lens", "The stage lens", "Old woodland stage",
   "The first lens I ever used for stage light is lost. It was glass from a broken bottle, polished by hand. I left it on an old stage in the woods after our last audience, which was a squirrel. I miss that squirrel.", "Search the old woodland stage near Lyceria.", "On the boards of the old stage: a round of green glass, and a very small acorn arranged like a ticket.",
   ["Jenna: The squirrel left a ticket stub. That is the sweetest review I ever got.", "Jenna: Every performance is the same. Someone stands in light, and someone else decides to watch.", "Jenna: Take the Larkwood Stagelight. Wherever you walk, the light will find you first."], "#ffe9a0"),
 "madi_bellrose": ("Bellrose Charm", "fortune", {}, 0, "A charm of pressed roses. Luck leans your way, and foes drop a little more.", "The Rose-Garden Songbook", "The rose-garden songbook", "Rose wall corner",
   "I keep a songbook behind the rose wall. Every song I never finished is in it. I think I want to finish one. Will you help me find it before the roses take it back?", "Search behind the rose wall in Kingsreach.", "Behind the thorns: a small book, swollen from rain, every page with a rose pressed between.",
   ["Madi: Look at all those unfinished songs. I never wanted to finish them. I wanted to keep them like roses.", "Madi: The best things you save are the ones that are not yet done.", "Madi: Take the charm. Luck leans toward people who have unfinished songs."], "#ff9ab8"),
 "dara_lyravale": ("Azure Compass Ring", "gatherer", {}, 0, "A ring that points at the useful thing. When you gather, you get one extra.", "The Chart of Three Seas", "Dara's travel chart", "Lighthouse base",
   "I draw a chart for every place I leave. The first chart I ever made was of three seas, and I left it in the lighthouse base before I knew the sea would take me anywhere. I would like to look at it again.", "Search the base of the old lighthouse near Kawayan.", "Behind a loose stone: a chart on oiled paper, three seas, a tiny ship drawn in every corner.",
   ["Dara: Three seas, and I drew a ship in every one. I was a very optimistic child.", "Dara: The sea teaches you one thing. There is always more of what you need, if you gather it carefully.", "Dara: Take the Azure Compass Ring. When you gather, you will find a little more than you expected."], "#7ac8ff"),
 "mya_thalia_storm": ("Stormheart Band", "stormheart", {"damage": 4}, 6, "A band of storm-grey iron. +4 damage and +6 defense, and a pulse in your chest.", "The Storm Drum", "The storm drumskin", "Hilltop standing stone",
   "I made my first drum from a storm-soaked goat hide. It split in the first minute, which is the only reason I learned to hit harder. I left the skin at the hilltop stone. Come and fetch it with me.", "Search the standing stone on the hilltop above Merienda Green.", "Hung over the stone: a split drumskin, painted with lightning in three colours.",
   ["Mya: Split in a minute. I was so proud.", "Mya: Nobody sits down in my hall. That is the rule, and it started here.", "Mya: Take the Stormheart Band. It beats a little in your chest. It will keep you standing."], "#8a8aa8"),
}
PERKS = {"_note": "v0.38.21 (DRAFT): numbers for the 16 signature rings. Each ring also gives +21 health.",
 "regen_drops": {"regen": 2, "drops": 0.1, "name": "Hearth", "text": "Health regenerates twice as fast and foes drop 10 percent more."},
 "vocal_blast": {"name": "Vocal Blast", "text": "Teaches the Red Magic spell Vocal Blast: damage and a stun to every foe around you."},
 "coin3": {"mult": 3, "name": "Rosegold", "text": "Coin you find in chests and drops is worth three times as much."},
 "mp_half": {"mult": 0.5, "name": "Moonthread", "text": "Spells cost half as much mana."},
 "estate2": {"mult": 2, "name": "Kingswell Seal", "text": "All your Golden Society estates pay twice the gold each morning."},
 "envoy": {"days": 2, "standing": 10, "name": "Envoy", "text": "Send Priya to any kingdom to raise your standing there by 10. She returns after two days."},
 "weekly_weapon": {"days": 7, "name": "Curator", "text": "Each week brings you a weapon of Epic rank or better. Also +6 strength."},
 "daily_clothes": {"name": "Starflower", "text": "Each morning a new piece of clothing finds its way to you."},
 "weekly_armor": {"days": 7, "name": "Sunshield", "text": "Each week brings you a piece of armor. Also +5 defense."},
 "calm": {"tiers": ["weak", "common"], "name": "Ironheart", "text": "Weak and common monsters will not attack you unless you strike first. Also +8 defense."},
 "elemental": {"range": 150, "speed": 150, "everyMs": 1300, "fire": {"damage": 3, "burn": 1}, "electric": {"damage": 2, "stunChance": 0.25, "stunMs": 900}, "ice": {"damage": 2, "slowMs": 2200}, "name": "Elemental", "text": "A little spirit follows you and fights beside you. Fire, lightning or ice, on or off, in Menu > People > Rings."},
 "fleet": {"name": "Fleet", "text": "You move 18 percent faster."},
 "lantern": {"name": "Stagelight", "text": "Your light reaches 60 percent farther."},
 "fortune": {"luck": 0.15, "drops": 0.05, "name": "Fortune", "text": "Luck leans your way, and foes drop a little more."},
 "gatherer": {"extra": 1, "name": "Gatherer", "text": "Gathering yields one extra."},
 "stormheart": {"name": "Stormheart", "text": "+4 damage and +6 defense."}}
save("data/ringperks.json", PERKS)
# quest items, rings, followers' quests
for k in ("items",): IJ[k] = [x for x in IJ[k] if not x["id"].startswith("gsq_")]
GJ["gear"] = [g for g in GJ["gear"] if not g["id"].startswith("ring_gs_")]
MJ["spells"] = [s for s in MJ["spells"] if s["id"] != "red.vocalblast"]
MJ["spells"].append({"id": "red.vocalblast", "school": "red", "tier": 1, "name": "Vocal Blast", "mana": 14, "damage": 16, "radius": 104, "cooldown": 7, "stunSecs": 2, "blurb": "A note so loud it rattles every foe near you and stuns them for a moment. From Bella's Crown-Note Ring. DRAFT."})
W["caches"] = [c for c in W["caches"] if not c["id"].startswith("cache_gs_")]
taken = [(b["x"] - 3, b["y"] - 3, b["x"] + b["w"] + 3, b["y"] + b["h"] + 3) for b in W["buildings"]] + [(p["rect"][0] - 3, p["rect"][1] - 3, p["rect"][0] + p["rect"][2] + 3, p["rect"][1] + p["rect"][3] + 3) for p in LJ["plots"]]
used = [(c["x"], c["y"]) for c in W["caches"]]
def spot(mid):
    b = next(x for x in W["buildings"] if x.get("estate") == mid); h = int(hashlib.md5(mid.encode()).hexdigest(), 16); cx, cy = b["door"][0], b["door"][1]
    best = None
    for dist in range(14, 40):
        for k in range(24):
            a = (h % 360 + k * 15) * math.pi / 180; x, y = round(cx + math.cos(a) * dist), round(cy + math.sin(a) * dist * 0.7)
            yh = next(pl for pl in W["places"] if pl["id"] == "yuhold")["rect"]; inY = yh[0] <= x <= yh[2] and yh[1] <= y <= yh[3]
            if not all(tile(x + i, y + j) in (".%" if inY else ".") for i in (-1, 0, 1) for j in (-1, 0, 1)): continue
            if any(a0 <= x <= c0 and b0 <= y <= d0 for a0, b0, c0, d0 in taken): continue
            if any(abs(c["x"] - x) < 3 and abs(c["y"] - y) < 3 for c in W["chests"]) or any(abs(n["x"] - x) < 3 and abs(n["y"] - y) < 3 for n in NJ["npcs"]): continue
            if any(abs(ux - x) < 6 and abs(uy - y) < 6 for ux, uy in used): continue
            return x, y
    raise SystemExit("no cache spot for " + mid)
fl = {f["id"]: f for f in FJ["followers"]}
for mid, (ring, perk, stat, dfn, blurb, qt, item, cache, accept, clue, found, cut, col) in A.items():
    first = NJ["npcs"][[n["id"] for n in NJ["npcs"]].index(mid)]["name"].split()[0]
    iid, rid, cid = "gsq_" + mid, "ring_gs_" + mid, "cache_gs_" + mid
    IJ["items"].append({"id": iid, "name": item[0].upper() + item[1:], "value": 0, "color": col, "quest": True, "icon": "pile", "cat": "quest", "blurb": f"{first}'s keepsake. Bring it to her. DRAFT."})
    g = {"id": rid, "name": ring, "slot": "ring", "tier": "super", "stat": {"maxHp": 21, **stat}, "color": col, "unique": True, "perk": perk, "member": mid, "blurb": f"{first}'s signature ring. +21 health. {blurb} DRAFT."}
    if dfn: g["defense"] = dfn
    if perk == "vocal_blast": g["spells"] = ["red.vocalblast"]
    GJ["gear"].append(g)
    x, y = spot(mid); used.append((x, y)); W["caches"].append({"id": cid, "name": cache, "x": x, "y": y})
    f = fl[mid]; f["quest"] = {"id": "romance_gs_" + mid, "title": qt, "cache": cid, "item": iid, "itemName": item, "accept": accept, "clue": clue, "found": found, "reward": {"gold": 250, "gear": rid},
        "cutscene": {"title": f"{ring}", "lines": [[l.split(": ", 1)[0], l.split(": ", 1)[1]] for l in cut]}}
    npc = next(n for n in NJ["npcs"] if n["id"] == mid); npc["hideFlag"] = "away_" + mid
    print(mid, x, y)
save("data/items.json", IJ); save("data/gear.json", GJ); save("data/magic.json", MJ); save("data/world.json", W); save("data/followers.json", FJ); save("data/npcs.json", NJ)
