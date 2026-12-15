#!/usr/bin/env python3
"""v0.38.15 Estate interiors (DRAFT). Idempotent. Run AFTER tools/build_golden_estates.py. Appends one 26 x 17 interior block per home (the 16 Golden Society
estates and the 4 inheritable family homes) to the bottom of the map and writes data/interiors.json (rooms, furniture, features). The art is painted in
js/interior.js using each home's exterior colours and style (data/estates.json `look`). You enter and leave through the front door."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load(p): return json.loads((R / p).read_text())
def save(p, o, ind=1): (R / p).write_text(json.dumps(o, indent=ind, ensure_ascii=False) + "\n")
W, EJ, LJ, NJ = load("data/world.json"), load("data/estates.json"), load("data/land.json"), load("data/npcs.json")
CUL = load("data/culture.json")["activities"]
BASE_H = 830
rows = [list(r) for r in W["rows"][:BASE_H]]; WIDTH = W["width"]
BW, BH = 26, 17
members = list(EJ["members"]); inherit = EJ["inherit"]
HOMES = [("est_" + m, m, None) for m in members] + [(h["plot"], None, h["plot"]) for h in inherit]
COLS = 10
def block(i): return (2 + (i % COLS) * (BW + 2), BASE_H + 2 + (i // COLS) * (BH + 2))
for _ in range(2 + 2 * (BH + 2)): rows.append(["H"] * WIDTH)
def fl(ox, oy, x0, y0, x1, y1, ch="P"):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1): rows[oy + y][ox + x] = ch
def shell(ox, oy):
    fl(ox, oy, 1, 1, 24, 15)                                         # every room open, then the dividing walls go back in
    for y in range(1, 9):
        for x in (9, 17): rows[oy + y][ox + x] = "H"
        for x in (9, 17): pass
    for y in (4, 5):
        for x in (9, 17): rows[oy + y][ox + x] = "P"
    for x in range(1, 25): rows[oy + 9][ox + x] = "H"
    for x in (4, 5, 12, 13, 20, 21): rows[oy + 9][ox + x] = "P"
    fl(ox, oy, 12, 16, 13, 16)                                       # the front door
# furniture: (type, x, y, w, h, solid) and features: (kind, x, y, label, lines/extra)
COMMON = [("bed", 2, 2, 2, 3, 1), ("nightstand", 4, 2, 1, 1, 1), ("wardrobe", 6, 1, 2, 1, 1), ("rug", 3, 5, 4, 3, 0), ("window", 1, 3, 1, 1, 0), ("window", 7, 0, 1, 1, 0),
  ("hearth", 12, 1, 3, 1, 1), ("sofa", 11, 3, 3, 1, 1), ("table", 12, 5, 2, 2, 1), ("shelf", 10, 1, 1, 1, 1), ("shelf", 16, 1, 1, 1, 1), ("rug", 11, 4, 5, 4, 0),
  ("plant", 1, 10, 1, 1, 1), ("plant", 24, 10, 1, 1, 1), ("bench", 3, 14, 3, 1, 1), ("bench", 20, 14, 3, 1, 1), ("rug", 10, 11, 6, 3, 0), ("portrait", 7, 10, 2, 1, 0), ("portrait", 17, 10, 2, 1, 0), ("lamp", 9, 14, 1, 1, 1), ("lamp", 16, 14, 1, 1, 1)]
CFEAT = [("bed", 3, 5, "Bed", None), ("hearth", 13, 2, "Hearth", None), ("loot", 24, 14, "Drawer", None)]
UNIQ = {  # member id or plot id: (room name, furniture, features)
 "cora_kestrel": ("The Curio Room", [("case", 18, 1, 2, 1, 1), ("case", 22, 1, 2, 1, 1), ("shelf", 18, 7, 7, 1, 1), ("table", 20, 4, 2, 2, 1), ("rug", 19, 3, 5, 4, 0)], [("note", 19, 2, "Display case", ["A case of tiny silver bells, odd coins and one very old spoon. Every item has a handwritten tag and a price in gold stars."]), ("note", 22, 8, "Third shelf", ["The third shelf has a sign: DO NOT TOUCH. Something behind the glass shifts when you look away."])]),
 "madi_bellrose": ("The Song Room", [("stage", 18, 1, 6, 2, 0), ("lute", 20, 1, 1, 1, 1), ("table", 22, 5, 2, 1, 1), ("plant", 18, 7, 1, 1, 1), ("rug", 19, 4, 4, 3, 0)], [("note", 20, 2, "Lute stand", ["A little stage for friends. The lute is tuned to a key nobody has named yet. A page of lyrics about a rose garden sits under it."]), ("note", 22, 6, "Rose vanity", ["Lip colours in a rose-garden palette, every one labelled with a song title."])]),
 "jenna_larkwood": ("The Theatre Wings", [("stage", 18, 1, 6, 2, 0), ("curtain", 18, 0, 6, 1, 0), ("rack", 22, 6, 2, 1, 1), ("table", 19, 5, 2, 1, 1)], [("note", 21, 2, "The stage", ["A small stage with painted woodland scenery. The front row is mostly cushions with a squirrel painted on each one."]), ("note", 22, 7, "Costume rack", ["Fox ears, a crown of leaves, and a very serious wizard hat. All of it fits Jon, apparently."])]),
 "rena_hartwell": ("The Comedy Room", [("counter", 18, 6, 6, 1, 1), ("stool", 18, 7, 1, 1, 1), ("stool", 20, 7, 1, 1, 1), ("stool", 22, 7, 1, 1, 1), ("stage", 19, 1, 4, 2, 0), ("barrel", 24, 2, 1, 1, 1)], [("note", 21, 2, "Small stage", ["A tiny stage with a single stool and a bucket for tips. The jokes are firm. The soup is better."]), ("note", 21, 6, "Bar", ["A long bar with warm cups. A chalk board reads: SOUP OF THE DAY. Everyday."])]),
 "vera_highgarden": ("The Sewing Loft", [("mannequin", 18, 2, 1, 1, 1), ("mannequin", 20, 2, 1, 1, 1), ("loom", 22, 2, 2, 2, 1), ("window", 21, 0, 2, 1, 0), ("table", 19, 6, 3, 1, 1)], [("note", 19, 3, "Dress forms", ["Half-stitched gowns with tiny moons sewn into the hems. One of them hums when you stand too close."]), ("note", 22, 4, "Loom", ["Moon-silver thread on a half-woven cloth. A note: DO NOT ASK WHAT THE LITTLE MAGIC DOES."])]),
 "stella_highgarden": ("The Accessory Atelier", [("case", 18, 1, 3, 1, 1), ("case", 22, 1, 3, 1, 1), ("mirror", 20, 0, 2, 1, 0), ("table", 19, 5, 4, 2, 1)], [("note", 19, 2, "Jewelry cases", ["Pins, combs, bangles. All small, all shiny, and all secretly useful: one hairpin is also a lockpick."]), ("note", 22, 2, "Mirror", ["A tall mirror framed in star-shaped silver. Your reflection looks a little more stylish than you feel."])]),
 "gia_rosavelle": ("The Showroom", [("case", 18, 1, 2, 1, 1), ("case", 22, 1, 2, 1, 1), ("mannequin", 20, 2, 1, 1, 1), ("fountain", 21, 5, 2, 2, 1), ("rug", 19, 4, 5, 4, 0)], [("note", 20, 3, "Jewelry showroom", ["Necklaces under glass, each one on a velvet bed. The emerald ones sell fastest."]), ("note", 21, 6, "The fountain", ["A tiny indoor fountain with gold coins at the bottom. Please do not take the coins. They are for luck, and Gia counts them."])]),
 "kira_kingswell": ("The Fashion Atelier", [("runway", 19, 3, 3, 5, 0), ("mannequin", 18, 1, 1, 1, 1), ("mannequin", 24, 1, 1, 1, 1), ("rack", 22, 1, 2, 1, 1), ("mirror", 20, 0, 2, 1, 0)], [("note", 20, 2, "The runway", ["A runway of polished wood with ruby-red tape on the edge. Kira rehearses here at dawn, alone, and quite loudly."]), ("note", 23, 2, "Sketch rack", ["Hundreds of sketches. Some have a small note: Alex would hate this. Make it anyway."])]),
 "klea_kingswell": ("The Training Room", [("mat", 18, 4, 6, 4, 0), ("weights", 18, 1, 2, 1, 1), ("gong", 23, 1, 1, 1, 1), ("rack", 21, 1, 2, 1, 1)], [("note", 19, 2, "Weights", ["Iron bars on a rack, sorted by weight. Klea lifts these before breakfast. She also laughs at anyone who pretends to."]), ("note", 23, 2, "The gong", ["A very rude gong. It is used to signal the end of a round, a meal, or an argument."])]),
 "kora_kingswell": ("The Herb Kitchen", [("stove", 18, 1, 2, 1, 1), ("rack", 21, 1, 3, 1, 1), ("tub", 22, 5, 2, 2, 1), ("table", 18, 5, 3, 2, 1), ("plant", 18, 7, 1, 1, 1)], [("note", 19, 2, "The stove", ["A stew of green things simmers here. It smells wonderful and is, probably, very good for you."]), ("note", 23, 6, "Hot spring tub", ["A wooden tub fed by a small hot spring. The sign: SOUP BEFORE SOAKING."])]),
 "gina_castellan": ("The Sparring Hall", [("mat", 18, 4, 6, 4, 0), ("dummy", 19, 1, 1, 1, 1), ("rack", 21, 1, 3, 1, 1), ("anvil", 24, 3, 1, 1, 1)], [("note", 19, 2, "Training dummy", ["The dummy has been hit so many times it has a name. The name is Gerald."]), ("note", 22, 2, "Weapon rack", ["Honest weapons for honest fights. The wall behind it is very honest too: it has not moved in years."])]),
 "gala_goldshield": ("The Tack Room", [("saddle", 18, 1, 2, 1, 1), ("saddle", 20, 1, 2, 1, 1), ("armorstand", 23, 1, 1, 1, 1), ("rack", 18, 6, 4, 1, 1), ("barrel", 24, 6, 1, 1, 1)], [("note", 19, 2, "Saddles", ["Saddles in a dozen leathers, each oiled, each labelled with a horse's name. Gala talks to the horses before she talks to people."]), ("note", 23, 2, "Armor stand", ["A shining golden shield on a stand. It has one tiny dent. Gala will not say which fight."])]),
 "priya_chandara": ("The Silk Loom Room", [("loom", 18, 1, 2, 2, 1), ("loom", 22, 1, 2, 2, 1), ("bolts", 18, 6, 4, 1, 1), ("case", 23, 6, 2, 1, 1), ("rug", 19, 4, 5, 2, 0)], [("note", 19, 3, "Silk looms", ["Two looms threaded with sunrise-orange and midnight-blue silk. The weavers say a pattern is only a promise the thread keeps."]), ("note", 24, 7, "Perfume shelf", ["Perfume bottles in rows, each with a drop of scent on a card. The one that smells like rain is not for sale."])]),
 "bella_kingsley": ("The Recording Chamber", [("piano", 19, 1, 3, 2, 1), ("shelf", 18, 7, 6, 1, 1), ("mic", 22, 4, 1, 1, 1), ("rug", 19, 4, 4, 3, 0)], [("note", 20, 3, "Grand piano", ["A black grand piano with a golden crown carved in the lid. A sheet of music rests on top: it is just one note, written in a very large hand."]), ("note", 22, 5, "Microphone", ["A brass microphone in a velvet stand. A tally on the wall counts the singers who cried in here."])]),
 "mya_thalia_storm": ("The Dance Floor", [("stage", 18, 3, 6, 4, 0), ("drums", 18, 1, 2, 1, 1), ("drums", 22, 1, 2, 1, 1), ("barrel", 24, 7, 1, 1, 1)], [("note", 20, 2, "Drums", ["A set of drums that never gets cold. The rule of the hall: nobody sits down."]), ("note", 21, 5, "Dance floor", ["Scuffed boards worn pale in a circle. Mya says: keep up."])]),
 "dara_lyravale": ("The Pavilion", [("window", 18, 0, 6, 1, 0), ("lute", 19, 2, 1, 1, 1), ("bowl", 22, 2, 1, 1, 1), ("rug", 19, 4, 5, 4, 0), ("plant", 24, 7, 1, 1, 1)], [("note", 20, 3, "Lyre", ["A lyre strung with wire from three continents. Every note rings long and a little blue."]), ("note", 22, 3, "Echo bowl", ["A big bowl that rings when the sea wind finds it. The pavilion has the best echo in Kawayan."])]),
}
for pid, nm, items, notes in [
 ("inh_kingsreach", "The Attic of Letters", [("trunk", 19, 2, 2, 1, 1), ("shelf", 18, 7, 6, 1, 1), ("table", 21, 4, 3, 2, 1), ("portrait", 22, 0, 2, 1, 0)], [("note", 20, 3, "Old trunk", ["Letters tied in blue ribbon, mostly addressed to someone called Gabrielle. They are in a very old Flemish hand."]), ("note", 23, 1, "Family portrait", ["A stern uncle, an apple tree, and a dog who looks quite pleased with himself."])]),
 ("inh_voltgard", "The Courtyard Room", [("fountain", 20, 3, 2, 2, 1), ("plant", 18, 1, 1, 1, 1), ("plant", 24, 1, 1, 1, 1), ("bench", 19, 6, 4, 1, 1)], [("note", 20, 4, "Courtyard fountain", ["A dry little fountain with a lemon tree growing from it. It has been quietly waiting for someone to turn the water back on."]), ("note", 22, 6, "Grandmother's bench", ["A stone bench polished smooth. She used to say the best conversations are the ones you do not finish."])]),
 ("inh_yuhold", "The Tower Study", [("shelf", 18, 1, 6, 1, 1), ("table", 20, 4, 3, 2, 1), ("chest", 23, 7, 1, 1, 1), ("window", 21, 0, 1, 1, 0)], [("note", 21, 2, "Tower shelf", ["Maps of the old stone passes, a rusted compass, and a jar of tiny glass beads. The beads are numbered."]), ("note", 21, 5, "Writing table", ["An unfinished letter that begins: If you are reading this, the house is yours. Please open the shutters."])]),
 ("inh_tirtana", "The Bell Loft", [("bell", 20, 1, 2, 1, 1), ("table", 19, 4, 3, 2, 1), ("shelf", 18, 7, 6, 1, 1), ("window", 18, 0, 2, 1, 0)], [("note", 21, 2, "Little bell", ["A small bronze bell on a rope. It rings once, softly. Somewhere in the house, something rings back."]), ("note", 20, 5, "Aunt's table", ["A game of dice, mid-throw. Whoever was winning left in a great hurry, or in a great good mood."])])]:
    UNIQ[pid] = (nm, items, notes)
homes = []
for i, (hid, member, plot) in enumerate(HOMES):
    ox, oy = block(i); shell(ox, oy)
    key = member or plot; name, ufurn, ufeat = UNIQ[key]
    if member:
        e = EJ["members"][member]; b = next(x for x in W["buildings"] if x.get("estate") == member); label = e["estate"]; look = e["look"]; out = [b["door"][0], b["door"][1] + 1]
    else:
        p = next(x for x in LJ["plots"] if x["id"] == plot); bp = next(x for x in LJ["blueprints"] if x["id"] == plot); label = p["name"]; look = bp["look"]; out = [p["rect"][0] + p["rect"][2] // 2, p["rect"][1] + p["rect"][3] + 1]
    furn = [dict(t=t, x=x, y=y, w=w, h=h, solid=s) for t, x, y, w, h, s in COMMON + ufurn]
    for f in furn:                                                    # furniture that blocks becomes rock in the map so the player walks around it
        if f["solid"]:
            for yy in range(f["y"], f["y"] + f["h"]):
                for xx in range(f["x"], f["x"] + f["w"]):
                    if 0 < xx < 25 and 0 < yy < 16: rows[oy + yy][ox + xx] = "H"
    feats = [dict(kind=k, x=x, y=y, label=l, lines=ex) for k, x, y, l, ex in CFEAT + ufeat] + [dict(kind="door", x=12.5, y=15.4, label="Leave", lines=None)]
    if key in CUL:                                                    # v0.38.25: the home's own activity, on an open tile of the themed room
        sol = {(xx, yy) for f in furn if f["solid"] for yy in range(f["y"], f["y"] + f["h"]) for xx in range(f["x"], f["x"] + f["w"])}
        cand = [(x, y) for y in range(5, 8) for x in range(18, 25) if (x, y) not in sol and rows[oy + y][ox + x] == "P" and all(abs(f["x"] - (x + 0.5)) >= 1.5 or abs(f["y"] - (y + 0.5)) >= 1.5 for f in feats)]
        cx, cy = cand[len(cand) // 2]; feats.append(dict(kind="culture", x=cx, y=cy, label=CUL[key]["label"], lines=None))
    # v0.38.22: decor slots on open floor (cosmetic, never blocking), six weapon mounts on the parlor and themed-room walls, six memory plaques on the hall wall
    solid = {(xx, yy) for f in furn if f["solid"] for yy in range(f["y"], f["y"] + f["h"]) for xx in range(f["x"], f["x"] + f["w"])}
    near_feat = lambda x, y: any(abs(f["x"] - (x + 0.5)) < 1.6 and abs(f["y"] - (y + 0.5)) < 1.6 for f in feats)
    gaps = {(4, 9), (5, 9), (12, 9), (13, 9), (20, 9), (21, 9), (9, 4), (9, 5), (17, 4), (17, 5)}
    slots = []
    for ri, (rx0, ry0, rx1, ry1) in enumerate([(1, 1, 8, 8), (10, 1, 16, 8), (18, 1, 24, 8), (1, 10, 24, 15)]):
        for y in range(ry0, ry1 + 1):
            for x in range(rx0, rx1 + 1):
                if (x - rx0) % 3 == 1 and (y - ry0) % 3 == 1 and (x, y) not in solid and not near_feat(x, y) and rows[oy + y][ox + x] == "P" and (x, y) not in gaps: slots.append(dict(id=f"s{len(slots)}", x=x, y=y, room=ri))
    homes.append(dict(slots=slots, mounts=[[11, 0], [13, 0], [15, 0], [19, 0], [21, 0], [23, 0]], plaques=[[2, 9], [7, 9], [10, 9], [15, 9], [18, 9], [23, 9]], id=hid, name=label, look=look, estate=member, plot=plot, origin=[ox, oy], size=[BW, BH], enter=[ox + 12.5, oy + 14.2], door=[ox + 12.5, oy + 15.6], out=out,
                      rooms=[dict(name="Bedroom", rect=[1, 1, 8, 8]), dict(name="Parlor", rect=[10, 1, 16, 8]), dict(name=name, rect=[18, 1, 24, 8]), dict(name="Front hall", rect=[1, 10, 24, 15])], furniture=furn, features=feats))
    print(hid, ox, oy)
W["rows"] = ["".join(r) for r in rows]; W["height"] = len(rows)
save("data/world.json", W)
save("data/interiors.json", {"_note": "v0.38.15 (DRAFT): walk-in estate interiors, one block each at the bottom of the map. Art is painted in js/interiors.js from each home's exterior style. Generated by tools/build_estate_interiors.py.", "baseHeight": BASE_H, "homes": homes})
