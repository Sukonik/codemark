#!/usr/bin/env python3
"""v0.37.2 Royal Anime reference portraits for the Golden Society (DRAFT art direction). Idempotent. Reads data/golden_society.json and writes one SVG per member plus index.html
under docs/art/golden-society/. Drawn in code, original designs, bust portraits for reference only (not final art). Run after tools/build_golden_society.py."""
import json, pathlib, html
R = pathlib.Path(__file__).resolve().parent.parent
D = json.loads((R / "data/golden_society.json").read_text())
OUT = R / "docs/art/golden-society"; OUT.mkdir(parents=True, exist_ok=True)
CX = 200

def shade(hexc, f):
    h = hexc.lstrip("#"); r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    if f < 0: r, g, b = (int(c * (1 + f)) for c in (r, g, b))
    else: r, g, b = (int(c + (255 - c) * f) for c in (r, g, b))
    return "#%02x%02x%02x" % (r, g, b)

def face_path(rx, ry, cj, cy=214):
    top, chin = cy - ry * 0.95, cy + ry * 0.92
    return (f"M{CX - rx},{cy - 6} C{CX - rx},{cy - 64} {CX - rx * 0.62},{top} {CX},{top} C{CX + rx * 0.62},{top} {CX + rx},{cy - 64} {CX + rx},{cy - 6} "
            f"C{CX + rx},{cy + ry * 0.5} {CX + cj},{chin - 6} {CX},{chin} C{CX - cj},{chin - 6} {CX - rx},{cy + ry * 0.5} {CX - rx},{cy - 6}Z")

def wavy_bottom(x0, x1, y, n, amp):
    """scalloped bottom edge from x1 back to x0 (right to left)"""
    seg = (x1 - x0) / n; s = ""; x = x1
    for i in range(n):
        nx = x - seg; s += f" Q{(x + nx) / 2},{y + amp * (1 if i % 2 else -0.4)} {nx},{y}"; x = nx
    return s

def hair_back(L, rx):
    wb = rx + 14 + L["vol"]; end = L["len"]; hs = L["hs"]
    top = 52
    if hs == "ponytail":
        return (f'<path d="M{CX - wb},206 C{CX - wb},96 {CX - wb * 0.5},{top} {CX},{top} C{CX + wb * 0.5},{top} {CX + wb},96 {CX + wb},206 L{CX + wb - 4},250 L{CX - wb + 4},250Z"/>'
                f'<path d="M{CX + wb - 6},170 C{CX + wb + 54},190 {CX + wb + 70},300 {CX + wb + 20},420 C{CX + wb + 34},330 {CX + wb - 10},260 {CX + wb - 30},230Z"/>')
    drop = end - 200
    p = f"M{CX - wb},200 C{CX - wb},92 {CX - wb * 0.5},{top} {CX},{top} C{CX + wb * 0.5},{top} {CX + wb},92 {CX + wb},200 "
    p += f"C{CX + wb + 10},{200 + drop * 0.45} {CX + wb - 8},{end - 20} {CX + wb - 14},{end}"
    p += wavy_bottom(CX - wb + 14, CX + wb - 14, end, 5 if L["wave"] else 2, 12 if L["wave"] else 4)
    p += f" C{CX - wb + 8},{end - 20} {CX - wb - 10},{200 + drop * 0.45} {CX - wb},200Z"
    out = f'<path d="{p}"/>'
    if L["wave"]:
        r0 = 15 + L["vol"] * 0.35 + 4 * L["wave"]
        y = 250
        while y < end - 10:
            for sd in (-1, 1): out += f'<circle cx="{CX + sd * (wb - 4)}" cy="{y}" r="{r0}"/>'
            y += r0 * 1.5
    return out

def hair_front(L, rx, ry):
    fy = 214 - ry * 0.95; part = L["part"]; hs = L["hs"]
    py = 118 if part == "center" else 112; px = CX if part == "center" else CX - 26
    ox = rx + 6
    p = f"M{CX - ox},206 C{CX - ox - 4},96 {CX - 34},{fy - 4} {CX},{fy - 4} C{CX + 34},{fy - 4} {CX + ox + 4},96 {CX + ox},206 "
    if part == "center":
        p += f"C{CX + ox - 4},170 {CX + rx * 0.6},138 {px},{py} C{CX - rx * 0.6},138 {CX - ox + 4},170 {CX - ox},206Z"
    else:
        p += f"C{CX + ox - 6},176 {CX + rx * 0.55},134 {px},{py} C{CX - rx * 0.5},128 {CX - ox + 6},166 {CX - ox},206Z"
    s = f'<path d="{p}"/>'
    # side locks that fall in front of the shoulders
    if hs in ("long", "shoulder"):
        e = L["len"] - (20 if hs == "long" else 6); w = 34 + L["vol"] * 0.4
        for sd in (-1, 1):
            xo = CX + sd * (rx + 4)
            s += (f'<path d="M{xo - sd * 8},196 C{xo + sd * (w * 0.5)},250 {xo + sd * (w * 1.1)},{e - 90} {xo + sd * (w * 0.8)},{e} '
                  f'C{xo + sd * 4},{e - 30} {xo + sd * 2},260 {xo - sd * 8},226Z"/>')
    elif hs == "ponytail":
        for sd in (-1, 1):
            xo = CX + sd * (rx - 2)
            s += f'<path d="M{xo},190 C{xo + sd * 6},240 {xo + sd * 2},270 {xo - sd * 10},292 C{xo - sd * 8},250 {xo - sd * 12},220 {xo - sd * 12},196Z"/>'
    return s, (px, py)

def eyes(L, rx):
    ex, ey = 38, 226; shp = L["eshape"]
    ew = {"almond": 28, "hooded": 27, "round": 27, "big": 30, "upturned": 28}[shp]
    eh = {"almond": 16, "hooded": 14, "round": 19, "big": 20, "upturned": 16}[shp]
    tilt = {"almond": 3, "hooded": 1, "round": 0, "big": 2, "upturned": 7}[shp]
    s = ""; ic = L["eye"]; lash = "#1a0e0a"
    for sd in (-1, 1):
        ix, ox = CX + sd * (ex - ew + 4), CX + sd * (ex + ew)
        oy = ey - tilt; mx = CX + sd * ex
        top = f"M{ix},{ey} Q{mx - sd * 4},{ey - eh * 1.7} {ox},{oy}"
        shape = f"M{ix},{ey} Q{mx - sd * 4},{ey - eh * 1.7} {ox},{oy} Q{mx + sd * 2},{ey + eh * 1.2} {ix},{ey}Z"
        cid = f"e{sd + 1}"
        s += f'<clipPath id="{cid}"><path d="{shape}"/></clipPath><path d="{shape}" fill="#fffaf2"/>'
        ir = eh * 1.0
        s += (f'<g clip-path="url(#{cid})"><circle cx="{mx - sd * 1}" cy="{ey - 1}" r="{ir}" fill="url(#iris)"/><circle cx="{mx - sd * 1}" cy="{ey - 1}" r="{ir * 0.45}" fill="#120a08"/>'
              f'<circle cx="{mx - sd * 5}" cy="{ey - 6}" r="3.4" fill="#fff"/><circle cx="{mx + sd * 4}" cy="{ey + 3}" r="1.7" fill="#fff" opacity=".85"/>'
              f'<rect x="{CX - 80}" y="{ey - 40}" width="160" height="{20 + (11 if shp == "hooded" else 0)}" fill="{L["skin"]}" opacity="0"/></g>')
        s += f'<path d="{top}" fill="none" stroke="{lash}" stroke-width="3.6" stroke-linecap="round"/>'
        s += f'<path d="M{ox},{oy} q{sd * 8},{-3 - tilt * 0.4} {sd * 11},{-5 - tilt * 0.5}" fill="none" stroke="{lash}" stroke-width="3" stroke-linecap="round"/>'
        s += f'<path d="M{ix + sd * 4},{ey + 2} Q{mx},{ey + eh * 1.05} {ox - sd * 3},{oy + 2}" fill="none" stroke="{shade(L["skin"], -0.3)}" stroke-width="1.2" opacity=".7"/>'
        if shp == "hooded":
            s += f'<path d="M{ix - sd * 2},{ey - 6} Q{mx - sd * 4},{ey - eh * 2.3} {ox + sd * 3},{oy - 4}" fill="none" stroke="{shade(L["skin"], -0.28)}" stroke-width="2" opacity=".8"/>'
            s += f'<path d="M{ix},{ey - 2} Q{mx},{ey - eh * 1.15} {ox},{oy - 1}" fill="none" stroke="{lash}" stroke-width="2.2" opacity=".0"/>'
        # brows
        bt = L["brow"]; by = ey - 34 - (2 if bt > 5 else 0)
        s += f'<path d="M{CX + sd * (ex - ew + 3)},{by + 3} Q{CX + sd * (ex + 3)},{by - 8} {CX + sd * (ex + ew + 6)},{by + 5}" fill="none" stroke="{shade(L["hair"], -0.15) if L["hair"] != "#e7d092" else "#8a6a3a"}" stroke-width="{bt}" stroke-linecap="round" opacity=".92"/>'
    return s

def mouth(L):
    y = 288; sm = L["smile"]; lip = L["lip"]; w = 17 + sm * 6
    s = ""
    if sm == 2:
        s += f'<path d="M{CX - w},{y} Q{CX},{y + 20} {CX + w},{y} Q{CX},{y + 4} {CX - w},{y}Z" fill="#7a2230"/><path d="M{CX - w + 3},{y + 1.5} Q{CX},{y + 9} {CX + w - 3},{y + 1.5} Q{CX},{y + 5} {CX - w + 3},{y + 1.5}Z" fill="#fffaf2"/>'
        s += f'<path d="M{CX - w - 2},{y - 1} Q{CX},{y + 4} {CX + w + 2},{y - 1}" fill="none" stroke="{shade(lip, -0.3)}" stroke-width="2" stroke-linecap="round"/>'
    elif sm == 1:
        s += f'<path d="M{CX - w},{y - 1} Q{CX - 7},{y - 6} {CX},{y - 3} Q{CX + 7},{y - 6} {CX + w},{y - 1} Q{CX},{y + 15} {CX - w},{y - 1}Z" fill="{lip}"/><path d="M{CX - w},{y - 1} Q{CX},{y + 4} {CX + w},{y - 1}" fill="none" stroke="{shade(lip, -0.35)}" stroke-width="1.6"/>'
    else:
        s += f'<path d="M{CX - w},{y} Q{CX - 7},{y - 7} {CX},{y - 3} Q{CX + 7},{y - 7} {CX + w},{y} Q{CX},{y + 4} {CX - w},{y}Z" fill="{lip}"/><path d="M{CX - w},{y} Q{CX},{y + 14} {CX + w},{y} Q{CX},{y + 3} {CX - w},{y}Z" fill="{shade(lip, 0.12)}"/>'
        s += f'<path d="M{CX - w},{y} Q{CX},{y + 3} {CX + w},{y}" fill="none" stroke="{shade(lip, -0.4)}" stroke-width="1.3"/>'
    return s

def outfit(L):
    a, b, t = L["fit"]; sh = L["sh"]; nk = L["neck"]
    w = 130 * sh; l, r = CX - w, CX + w
    body = f"M{l},540 C{l},430 {l + 50},372 {CX - 24},352 L{CX + 24},352 C{r - 50},372 {r},430 {r},540Z"
    skin = f'<path d="M{CX - 24},300 L{CX + 24},300 L{CX + 26},360 C{CX + 70},380 {r - 10},420 {r - 6},540 L{l + 6},540 C{l + 10},420 {CX - 70},380 {CX - 26},360Z" fill="url(#skin)"/>'
    skin += f'<path d="M{CX - 24},300 L{CX + 24},300 L{CX + 25},330 Q{CX},346 {CX - 25},330Z" fill="{shade(L["skin"], -0.18)}" opacity=".55"/>'
    if nk == "high":
        cut = f"M{l},540 C{l},430 {l + 46},378 {CX - 30},356 L{CX - 24},318 Q{CX},330 {CX + 24},318 L{CX + 30},356 C{r - 46},378 {r},430 {r},540Z"
        trim = f"M{CX - 24},318 Q{CX},330 {CX + 24},318"
    elif nk == "v":
        cut = f"M{l},540 C{l},430 {l + 44},384 {CX - 46},364 L{CX},430 L{CX + 46},364 C{r - 44},384 {r},430 {r},540Z"
        trim = f"M{CX - 46},364 L{CX},430 L{CX + 46},364"
    else:
        cut = f"M{l},540 C{l},430 {l + 44},386 {CX - 50},372 Q{CX},422 {CX + 50},372 C{r - 44},386 {r},430 {r},540Z"
        trim = f"M{CX - 50},372 Q{CX},422 {CX + 50},372"
    s = skin + f'<path d="{cut}" fill="{a}"/>'
    s += f'<path d="M{l + 40},470 Q{CX},430 {r - 40},470 L{r - 20},540 L{l + 20},540Z" fill="{b}" opacity=".35"/>'
    s += f'<path d="{trim}" fill="none" stroke="{t}" stroke-width="5" stroke-linecap="round"/><path d="{trim}" fill="none" stroke="{shade(t, 0.45)}" stroke-width="1.5" opacity=".8"/>'
    return s, w

def accessories(L, rx, ry, w, pre):
    A = L["acc"]; a, b, t = L["fit"]; s = ""; back = ""; front = ""
    gold = "#d8b04a"
    gem = "#7a2cc0" if "crown" in A else "#b3243e"
    for x in A:
        if x == "crown":
            front += (f'<path d="M{CX - 56},112 L{CX - 46},78 L{CX - 24},102 L{CX},66 L{CX + 24},102 L{CX + 46},78 L{CX + 56},112 Q{CX},124 {CX - 56},112Z" fill="{gold}" stroke="#8a6a1a" stroke-width="2"/>'
                      f'<circle cx="{CX}" cy="84" r="5" fill="#7a2cc0"/><circle cx="{CX - 40}" cy="98" r="3.5" fill="#7a2cc0"/><circle cx="{CX + 40}" cy="98" r="3.5" fill="#7a2cc0"/>')
        elif x == "drops":
            for sd in (-1, 1): front += f'<circle cx="{CX + sd * (rx + 2)}" cy="262" r="4" fill="{gold}"/><path d="M{CX + sd * (rx + 2)},266 l-5,16 l5,10 l5,-10z" fill="{t if t != gold else "#e8d27a"}" stroke="{gold}" stroke-width="1.5"/>'
        elif x == "hoops":
            for sd in (-1, 1): front += f'<circle cx="{CX + sd * (rx + 1)}" cy="276" r="15" fill="none" stroke="{gold}" stroke-width="4"/>'
        elif x == "studs":
            for sd in (-1, 1): front += f'<circle cx="{CX + sd * (rx + 1)}" cy="258" r="4.5" fill="#e8ecf6" stroke="#9aa4bc"/>'
        elif x == "layered":
            front += (f'<path d="M{CX - 34},338 Q{CX},372 {CX + 34},338" fill="none" stroke="{gold}" stroke-width="2.5"/><path d="M{CX - 40},346 Q{CX},394 {CX + 40},346" fill="none" stroke="{gold}" stroke-width="2"/>'
                      f'<circle cx="{CX}" cy="380" r="6" fill="{gem}" stroke="{gold}" stroke-width="2"/>')
        elif x == "pendant":
            front += f'<path d="M{CX - 30},340 Q{CX},372 {CX + 30},340" fill="none" stroke="#c9ccd4" stroke-width="2"/><path d="M{CX},372 l-6,10 l6,10 l6,-10z" fill="#5a9ad0" stroke="#c9ccd4" stroke-width="1.5"/>'
        elif x == "chain":
            front += f'<path d="M{CX - 32},340 Q{CX},366 {CX + 32},340" fill="none" stroke="#d6dae4" stroke-width="2.5" stroke-dasharray="4 2"/><path d="M{CX},366 l0,10" stroke="#d6dae4" stroke-width="2"/><circle cx="{CX}" cy="380" r="5" fill="#e87aa0" stroke="#d6dae4"/>'
        elif x == "choker":
            front += f'<path d="M{CX - 26},322 Q{CX},338 {CX + 26},322" fill="none" stroke="{t if t != gold else "#1a1517"}" stroke-width="6" stroke-linecap="round"/><path d="M{CX - 26},322 Q{CX},338 {CX + 26},322" fill="none" stroke="{gold}" stroke-width="1.5"/>'
        elif x == "shawl":
            back += f'<path d="M{CX - w - 16},470 C{CX - w - 20},400 {CX - 60},366 {CX},400 C{CX + 60},366 {CX + w + 20},400 {CX + w + 16},470 L{CX + w + 10},540 L{CX - w - 10},540Z" fill="{L["fit"][2]}" opacity=".92" stroke="{shade(L["fit"][2], -0.3)}" stroke-width="2"/>'
        elif x == "bow":
            front += f'<path d="M{CX + 50},92 l-22,-14 l0,28z M{CX + 50},92 l22,-14 l0,28z" fill="#f6a8c8" stroke="#b86a90" stroke-width="2"/><circle cx="{CX + 50}" cy="92" r="5" fill="#d86a98"/>'
        elif x == "pins":
            front += f'<path d="M{CX - 60},150 l14,-6" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M{CX - 62},160 l14,-6" stroke="{L["fit"][0]}" stroke-width="4" stroke-linecap="round"/><circle cx="{CX - 64}" cy="150" r="3.5" fill="#f6a8c8"/>'
        elif x == "flowers":
            for i, (fx, fy, c) in enumerate([(CX - 58, 120, "#e8b8f0"), (CX - 44, 106, "#f6e0a8"), (CX - 68, 140, "#f0a0c8")]):
                front += "".join(f'<circle cx="{fx + dx}" cy="{fy + dy}" r="6" fill="{c}"/>' for dx, dy in [(0, -7), (7, 0), (0, 7), (-7, 0)]) + f'<circle cx="{fx}" cy="{fy}" r="4" fill="#f6d86a"/>'
        elif x == "star":
            front += f'<path d="M{CX + 62},128 l4,10 l10,1 l-8,7 l3,10 l-9,-6 l-9,6 l3,-10 l-8,-7 l10,-1z" fill="#9ac0e8" stroke="#e8f0ff" stroke-width="1.5"/>'
        elif x == "stars":
            for sd in (-1, 1): front += f'<path d="M{CX + sd * (rx + 2)},262 l3,8 l8,0 l-6,5 l2,9 l-7,-5 l-7,5 l2,-9 l-6,-5 l8,0z" fill="#c8ccd8" stroke="#8aa0d8" stroke-width="1"/>'
            front += f'<path d="M{CX + 58},104 l3,8 l8,0 l-6,5 l2,9 l-7,-5 l-7,5 l2,-9 l-6,-5 l8,0z" fill="#e8ecf8" stroke="#6a8ad8" stroke-width="1"/>'
        elif x == "jewel":
            front += f'<path d="M{CX},112 l0,16" stroke="{gold}" stroke-width="2"/><path d="M{CX},124 l-7,9 l7,11 l7,-11z" fill="#b3243e" stroke="{gold}" stroke-width="2"/><path d="M{CX - 48},118 Q{CX},100 {CX + 48},118" fill="none" stroke="{gold}" stroke-width="2.5"/>'
        elif x == "headband":
            front += f'<path d="M{CX - rx - 2},176 Q{CX},118 {CX + rx + 2},176" fill="none" stroke="{L["fit"][0]}" stroke-width="9" stroke-linecap="round"/><path d="M{CX - rx - 2},176 Q{CX},118 {CX + rx + 2},176" fill="none" stroke="{gold}" stroke-width="1.5"/>'
        elif x == "leaf":
            front += f'<path d="M{CX + 56},118 q22,-14 30,6 q-16,14 -30,-6z" fill="#3e9a5c" stroke="#1f5a3a" stroke-width="1.5"/><path d="M{CX + 56},118 l26,-4" stroke="#1f5a3a" stroke-width="1.2"/>'
        elif x == "pauldron":
            back += ""; front += (f'<path d="M{CX - w - 6},430 C{CX - w - 8},380 {CX - w + 30},362 {CX - w + 58},384 C{CX - w + 40},410 {CX - w + 24},430 {CX - w + 6},450Z" fill="{L["fit"][1]}" stroke="#555a66" stroke-width="2.5"/>'
                  f'<path d="M{CX + w + 6},430 C{CX + w + 8},380 {CX + w - 30},362 {CX + w - 58},384 C{CX + w - 40},410 {CX + w - 24},430 {CX + w - 6},450Z" fill="{L["fit"][1]}" stroke="#555a66" stroke-width="2.5"/>'
                  f'<path d="M{CX - w + 4},420 l30,-24 M{CX + w - 4},420 l-30,-24" stroke="{L["fit"][2]}" stroke-width="4" stroke-linecap="round"/>')
        elif x == "pauldron2":
            front += (f'<path d="M{CX - w - 4},426 C{CX - w - 6},376 {CX - w + 32},358 {CX - w + 60},380 C{CX - w + 44},408 {CX - w + 22},428 {CX - w + 4},446Z" fill="{L["fit"][0]}" stroke="{L["fit"][1]}" stroke-width="3"/>'
                      f'<path d="M{CX + w + 4},426 C{CX + w + 6},376 {CX + w - 32},358 {CX + w - 60},380 C{CX + w - 44},408 {CX + w - 22},428 {CX + w - 4},446Z" fill="{L["fit"][0]}" stroke="{L["fit"][1]}" stroke-width="3"/>'
                      f'<circle cx="{CX - w + 34}" cy="388" r="5" fill="{L["fit"][2]}"/><circle cx="{CX + w - 34}" cy="388" r="5" fill="{L["fit"][2]}"/>'
                      f'<path d="M{CX - 14},356 l14,22 l14,-22" fill="{L["fit"][2]}" stroke="#8a6a1a" stroke-width="1.5"/>')
        elif x == "cape":
            back += f'<path d="M{CX - w - 26},540 C{CX - w - 30},430 {CX - w + 10},372 {CX - 40},360 L{CX + 40},360 C{CX + w - 10},372 {CX + w + 30},430 {CX + w + 26},540Z" fill="{L["fit"][2]}" stroke="{shade(L["fit"][2], -0.35)}" stroke-width="2"/>'
    return back, front

def portrait(m):
    L = m["look"]; rx, ry, cj = L["face"]; cy = 214
    pal = m["props"]
    skin = L["skin"]; hair = L["hair"]; root = L["root"] or shade(hair, 0)
    fr, (px, py) = hair_front(L, rx, ry)
    hb = hair_back(L, rx); outf, w = outfit(L); back, front = accessories(L, rx, ry, w, None)
    bg1, bg2 = shade(pal[0], 0.55), shade(pal[0], -0.35)
    star = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" opacity=".35"/>' for x, y, r in [(50, 70, 2), (340, 90, 2.5), (320, 40, 1.5), (70, 150, 1.5), (355, 170, 2)])
    cheek = "".join(f'<ellipse cx="{CX + sd * (rx - 22)}" cy="262" rx="15" ry="8" fill="#ff7a8a" opacity=".22"/>' for sd in (-1, 1))
    nose = f'<path d="M{CX - 4},262 Q{CX},268 {CX + 5},262" fill="none" stroke="{shade(skin, -0.38)}" stroke-width="1.8" stroke-linecap="round" opacity=".85"/><path d="M{CX - 1},246 l0,10" stroke="{shade(skin, -0.12)}" stroke-width="2" opacity=".5"/>'
    jaw = f'<path d="{face_path(rx, ry, cj)}" fill="none" stroke="{shade(skin, -0.32)}" stroke-width="2" opacity=".55"/>'
    sheen = f'<path d="M{CX - rx + 6},150 Q{CX - rx * 0.4},84 {CX - 4},82" fill="none" stroke="#fff" stroke-width="6" opacity=".16" stroke-linecap="round"/>'
    part = f'<path d="M{px},{py} L{px},{py - 28}" stroke="{shade(hair, -0.4)}" stroke-width="2" opacity=".6"/>' if True else ""
    ntxt = html.escape(m["name"]); sub = html.escape(f'{m["prof"]}  ·  Kingdom {m["kingdom"]}')
    est = html.escape(m["estate"])
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560" width="400" height="560" role="img" aria-label="Royal Anime portrait of {ntxt}">
<title>{ntxt}, Royal Anime reference portrait</title>
<defs>
<radialGradient id="bg" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="{bg1}"/><stop offset="1" stop-color="{bg2}"/></radialGradient>
<linearGradient id="hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{root}"/><stop offset=".42" stop-color="{hair}"/><stop offset="1" stop-color="{shade(hair, 0.12)}"/></linearGradient>
<linearGradient id="hairf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{root}"/><stop offset=".6" stop-color="{hair}"/><stop offset="1" stop-color="{hair}"/></linearGradient>
<radialGradient id="skin" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="{shade(skin, 0.1)}"/><stop offset="1" stop-color="{skin}"/></radialGradient>
<radialGradient id="iris" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="{shade(L["eye"], 0.45)}"/><stop offset=".55" stop-color="{L["eye"]}"/><stop offset="1" stop-color="{shade(L["eye"], -0.45)}"/></radialGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4dc86"/><stop offset=".5" stop-color="#c99a30"/><stop offset="1" stop-color="#8a6418"/></linearGradient>
<clipPath id="card"><rect x="10" y="10" width="380" height="540" rx="22"/></clipPath>
</defs>
<g clip-path="url(#card)">
<rect x="0" y="0" width="400" height="560" fill="url(#bg)"/>{star}
<circle cx="{CX}" cy="210" r="150" fill="#fff" opacity=".10"/>
<g>{back}</g>
<g fill="url(#hair)">{hb}</g>
{outf}
<path d="M{CX - 24},300 L{CX + 24},300 L{CX + 26},350 L{CX - 26},350Z" fill="url(#skin)"/>
<path d="M{CX - 24},318 Q{CX},338 {CX + 24},318 L{CX + 24},300 L{CX - 24},300Z" fill="{shade(skin, -0.22)}" opacity=".5"/>
<path d="{face_path(rx, ry, cj)}" fill="url(#skin)"/>{jaw}{cheek}
{eyes(L, rx)}{nose}{mouth(L)}
<g fill="url(#hairf)">{fr}</g>{part}{sheen}
<g>{front}</g>
</g>
<rect x="10" y="10" width="380" height="540" rx="22" fill="none" stroke="url(#gold)" stroke-width="6"/>
<rect x="19" y="19" width="362" height="522" rx="16" fill="none" stroke="#f4dc86" stroke-width="1.5" opacity=".7"/>
<path d="M200,2 l9,9 l-9,9 l-9,-9z M2,280 l9,9 l-9,9 l-9,-9z M398,280 l-9,9 l9,9 l9,-9z" fill="url(#gold)"/>
<g><rect x="30" y="478" width="340" height="56" rx="10" fill="#14101c" opacity=".82" stroke="url(#gold)" stroke-width="2"/>
<text x="{CX}" y="503" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="22" font-weight="700" fill="#f6e6b0">{ntxt}</text>
<text x="{CX}" y="523" text-anchor="middle" font-family="Georgia, serif" font-size="12.5" fill="#e8dcc0">{sub}</text></g>
</svg>'''
    return svg

cards = []
for m in D["members"]:
    svg = portrait(m); (OUT / f'{m["id"]}.svg').write_text(svg, encoding="utf-8")
    cards.append(m)
def card(m):
    L = m["look"]; hp = round(m["look"]["h"] * 100)
    fam = f'<span class="tag">{html.escape(m["family"])}</span>' if m.get("family") else ""
    cmb = '<span class="tag cmb">Combat eligible</span>' if m.get("combat") else ""
    return (f'<article class="card"><img src="{m["id"]}.svg" alt="{html.escape(m["name"])}" loading="lazy"><div class="info"><h2>{html.escape(m["name"])}</h2>'
            f'<p class="sub">{html.escape(m["prof"])} · Kingdom {m["kingdom"]} · {m["gold"][0]} to {m["gold"][1]} gold a day</p>{fam}{cmb}'
            f'<p><b>Estate:</b> {html.escape(m["estate"])}. {html.escape(m["estateText"])}</p><p><b>Look:</b> {html.escape(m["physical"])}</p>'
            f'<p><b>Wardrobe:</b> {html.escape(m["wardrobe"])}</p><p><b>Personality:</b> {html.escape(m["personality"])}</p><p><b>Politics:</b> {html.escape(m["politics"])}</p>'
            f'<div class="ruler" title="relative height"><i style="height:{hp}%"></i></div></div></article>')
page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Golden Society: Royal Anime reference</title>
<style>:root{{--bg:#15101e;--ink:#f1e8d0;--gold:#d8b04a;--card:#211a30}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Georgia,serif}}
header{{padding:28px 16px 8px;text-align:center}}h1{{margin:0;color:var(--gold);letter-spacing:.04em}}header p{{max-width:760px;margin:8px auto;opacity:.85}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:18px;padding:16px;max-width:1500px;margin:0 auto}}
.card{{display:flex;gap:14px;background:var(--card);border:1px solid #4a3a2a;border-radius:14px;padding:12px;position:relative}}.card img{{width:200px;height:280px;flex:none;border-radius:10px}}
.info h2{{margin:0;color:var(--gold);font-size:20px}}.info p{{margin:6px 0;font-size:13.5px}}.info .sub{{opacity:.8;font-size:13px}}
.tag{{display:inline-block;font-size:11.5px;border:1px solid var(--gold);color:var(--gold);border-radius:99px;padding:1px 9px;margin:0 6px 4px 0}}.cmb{{color:#f08a8a;border-color:#f08a8a}}
.ruler{{position:absolute;right:10px;bottom:10px;width:7px;height:70px;background:#3a2f4a;border-radius:4px;display:flex;align-items:flex-end}}.ruler i{{display:block;width:100%;background:var(--gold);border-radius:4px}}
footer{{text-align:center;padding:24px 16px 40px;opacity:.7;font-size:13px}}@media(max-width:520px){{.card{{flex-direction:column;align-items:center}}.card img{{width:100%;height:auto}}}}</style></head>
<body><header><h1>The Golden Society</h1><p>Royal Anime reference portraits for the 16 socialites. Original CODEMARK characters, DRAFT art direction. These are quick reference busts drawn in code; the final Royal Anime and Royal Papercraft art comes later. The small bar on each card shows relative height.</p></header>
<main class="grid">{"".join(card(m) for m in D["members"])}</main>
<footer>Proposed characters, DRAFT until Nate reviews. Looks are art-direction targets, not measurements.</footer></body></html>'''
(OUT / "index.html").write_text(page, encoding="utf-8")
print("portraits:", len(cards))
