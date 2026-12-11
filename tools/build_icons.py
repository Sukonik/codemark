#!/usr/bin/env python3
"""v0.28.3: redraws the 45 newer heraldry symbols (DRAFT art) into js/crest_icons.js. Idempotent.
Each icon is an SVG fragment in a 100x100 box that paints with currentColor; holes show the field underneath.
Inspiration only (nothing copied): see docs/design/house-creator/v0.28.2/README.md."""
import math, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
f = lambda v: ("%.1f" % v).rstrip("0").rstrip(".")
def poly(pts): return "M" + "L".join(f"{f(x)} {f(y)}" for x, y in pts) + "Z"
def circ(cx, cy, r): return f"M{f(cx-r)} {f(cy)}a{f(r)} {f(r)} 0 1 0 {f(2*r)} 0a{f(r)} {f(r)} 0 1 0 {f(-2*r)} 0Z"
def ln(x1, y1, x2, y2, w):   # a thin quad, used as a hole or a bar
    dx, dy = x2-x1, y2-y1; L = math.hypot(dx, dy) or 1; nx, ny = -dy/L*w/2, dx/L*w/2
    return poly([(x1+nx, y1+ny), (x2+nx, y2+ny), (x2-nx, y2-ny), (x1-nx, y1-ny)])
def star(cx, cy, ro, ri, n, rot=-90):
    return poly([(cx+(ro if i % 2 == 0 else ri)*math.cos(math.radians(rot+i*180/n)), cy+(ro if i % 2 == 0 else ri)*math.sin(math.radians(rot+i*180/n))) for i in range(2*n)])
def polar(cx, cy, fn, n=96):
    return poly([(cx+fn(a)*math.cos(a), cy+fn(a)*math.sin(a)) for a in [2*math.pi*i/n for i in range(n)]])
def crescent(cx, cy, r, ox, oy, r2, n=60):   # outer circle minus a circle centred (ox, oy) away; sampled polygon
    qx, qy = cx+ox, cy+oy; d = math.hypot(ox, oy); a = (r*r - r2*r2 + d*d)/(2*d); h = math.sqrt(max(r*r - a*a, 0)); base = math.atan2(oy, ox)
    t = math.atan2(h, a)                       # outer arc runs from base+t round the far side to base-t + 2pi
    outer = [(cx+r*math.cos(base+t+(2*math.pi-2*t)*i/n), cy+r*math.sin(base+t+(2*math.pi-2*t)*i/n)) for i in range(n+1)]
    u = math.atan2(h, a-d)                     # the cut circle seen from its own centre
    ang0 = math.atan2(cy+r*math.sin(base-t)-qy, cx+r*math.cos(base-t)-qx); ang1 = math.atan2(cy+r*math.sin(base+t)-qy, cx+r*math.cos(base+t)-qx)
    if ang1 < ang0: ang1 += 2*math.pi
    mid = (ang0+ang1)/2
    if math.hypot(qx+r2*math.cos(mid)-cx, qy+r2*math.sin(mid)-cy) > r: ang1 -= 2*math.pi   # take the way round that stays inside the big circle
    inner = [(qx+r2*math.cos(ang0+(ang1-ang0)*i/n), qy+r2*math.sin(ang0+(ang1-ang0)*i/n)) for i in range(n+1)]
    return poly(outer + inner)
P = lambda d, extra="": f'<path fill-rule="evenodd" d="{d}" fill="currentColor"{extra}/>'
S = lambda d, w=7: f'<path d="{d}" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
I = {}
# ---- animals
I["lion"] = P(polar(50, 50, lambda a: 44 + 3.2*math.cos(14*a), 140) + "M50 22" + "C66 22 74 36 74 52C74 70 62 80 50 80C38 80 26 70 26 52C26 36 34 22 50 22Z" + circ(40, 48, 4) + circ(60, 48, 4) + poly([(43, 58), (57, 58), (50, 66)])) + S("M50 66V70M42 74Q50 80 58 74", 3.5)
I["wolf"] = P(poly([(14, 6), (38, 28), (62, 28), (86, 6), (90, 48), (82, 68), (60, 84), (50, 96), (40, 84), (18, 68), (10, 48)]) + poly([(24, 48), (44, 54), (42, 60), (26, 54)]) + poly([(76, 48), (56, 54), (58, 60), (74, 54)]) + poly([(43, 80), (57, 80), (50, 90)]))
I["eagle"] = P("M14 94 L26 56 Q24 20 54 12 Q80 8 86 30 L98 40 L84 46 Q80 56 68 58 L70 72 L82 94 L62 86 L48 94 L46 76 Q30 74 26 94Z" + circ(62, 28, 4))
I["stag"] = S("M36 42L22 10M29 26L10 22M33 34L12 38M64 42L78 10M71 26L90 22M67 34L88 38", 5) + P(poly([(30, 44), (70, 44), (62, 74), (50, 94), (38, 74)]) + poly([(24, 44), (36, 50), (30, 56)]) + poly([(76, 44), (64, 50), (70, 56)]) + circ(41, 58, 3.5) + circ(59, 58, 3.5)) 
I["bear"] = P(circ(24, 24, 13)) + P(circ(76, 24, 13)) + P(circ(50, 54, 36) + circ(38, 46, 4) + circ(62, 46, 4) + "M50 58c-12 0-18 7-18 13s8 11 18 11 18-5 18-11-6-13-18-13Z") + P(poly([(43, 62), (57, 62), (50, 70)]))
I["fox"] = P(poly([(10, 8), (38, 32), (62, 32), (90, 8), (92, 50), (84, 70), (50, 96), (16, 70), (8, 50)]) + poly([(22, 48), (42, 52), (40, 58), (24, 54)]) + poly([(78, 48), (58, 52), (60, 58), (76, 54)]) + "M22 62 Q50 76 78 62 Q66 82 50 92 Q34 82 22 62Z") + P(poly([(44, 82), (56, 82), (50, 90)]))
I["raven"] = P("M6 36 L28 30 Q36 14 56 18 Q76 22 80 44 L94 80 L72 72 L68 94 H60 L58 76 Q38 76 30 58 Z" + circ(40, 32, 3.5))
I["dragon"] = P(poly([(50, 44), (8, 8), (18, 42), (6, 56), (28, 60), (20, 76), (50, 62), (80, 76), (72, 60), (94, 56), (82, 42), (92, 8)])) + P(poly([(40, 36), (34, 12), (46, 24), (54, 24), (66, 12), (60, 36), (50, 52)]) + circ(45, 34, 2.5) + circ(55, 34, 2.5)) + S("M50 60Q36 78 54 88Q68 94 80 86", 6)
I["horse"] = P("M30 94 L34 62 Q14 54 20 36 Q26 16 50 10 L56 2 L60 16 Q88 26 84 52 L92 64 L78 70 Q66 58 56 62 Q60 80 64 94Z" + circ(62, 34, 3.5))
I["owl"] = P(poly([(20, 10), (36, 24), (64, 24), (80, 10), (84, 56), (80, 80), (50, 94), (20, 80), (16, 56)]) + circ(36, 48, 14) + circ(64, 48, 14) + poly([(50, 56), (43, 68), (50, 78), (57, 68)])) + P(circ(36, 48, 6)) + P(circ(64, 48, 6))
# ---- nature
I["leaf"] = P("M16 84 Q8 34 58 14 Q90 8 92 10 Q94 58 52 82 Q36 90 16 84Z" + ln(30, 72, 70, 32, 3.5)) + S("M12 94L32 72", 5)
I["rose"] = P(polar(50, 50, lambda a: 33 + 12*abs(math.cos(2.5*a)), 120) + circ(50, 50, 15)) + P(circ(50, 50, 7))
I["mountain"] = P("M2 90 L34 28 L50 54 L66 20 L98 90Z" + poly([(66, 20), (55, 42), (63, 38), (67, 46), (75, 38)]) + poly([(34, 28), (27, 42), (34, 38), (40, 44)]))
I["feather"] = P("M84 6 Q38 12 20 56 L12 94 L22 90 L36 68 Q72 62 86 22Z" + ln(30, 74, 72, 26, 3.5))
I["flower"] = P(polar(50, 50, lambda a: 36 + 10*math.cos(8*a), 160) + circ(50, 50, 13)) + P(circ(50, 50, 6))
I["wheat"] = S("M50 96V24", 5) + "".join(f'<ellipse cx="{50+s*11}" cy="{y}" rx="6" ry="12" transform="rotate({s*28} {50+s*11} {y})" fill="currentColor"/>' for y in (66, 46, 28) for s in (-1, 1)) + '<ellipse cx="50" cy="12" rx="6" ry="12" fill="currentColor"/>'
# ---- celestial
I["sun"] = P(star(50, 50, 47, 33, 12, -90) + circ(50, 50, 24)) + P(circ(50, 50, 16))
I["crescent"] = P(crescent(50, 50, 42, 16, -6, 34))
I["moonstar"] = P(crescent(40, 50, 40, 16, -6, 32)) + P(star(72, 50, 15, 6.5, 5))
I["comet"] = P(circ(70, 30, 15)) + P(poly([(60, 38), (6, 94), (54, 48)]) + poly([(52, 28), (8, 66), (56, 36)]) + poly([(72, 48), (36, 96), (62, 54)]))
# ---- royal
I["castle"] = P("M8 92V34H20V42H28V34H40V22H46V30H54V22H60V34H72V42H80V34H92V92Z" + "M42 92V70Q50 58 58 70V92Z" + poly([(14, 52), (18, 52), (18, 60), (14, 60)]) + poly([(82, 52), (86, 52), (86, 60), (82, 60)]) + poly([(48, 38), (52, 38), (52, 46), (48, 46)]))
I["chalice"] = P("M20 10H80Q80 52 54 58V76Q70 80 74 94H26Q30 80 46 76V58Q20 52 20 10Z" + ln(24, 24, 76, 24, 4))
I["sceptre"] = S("M22 94L62 42", 8) + P(circ(70, 28, 17) + circ(70, 28, 8)) + P(poly([(70, 2), (74, 12), (66, 12)]) + poly([(96, 28), (86, 32), (86, 24)]) + poly([(44, 28), (54, 24), (54, 32)]))
I["fleur"] = P("M50 4Q66 22 60 44Q56 56 50 62Q44 56 40 44Q34 22 50 4Z") + P("M42 54Q14 22 6 46Q4 66 28 66Q20 56 26 50Q32 50 38 64Z") + P("M58 54Q86 22 94 46Q96 66 72 66Q80 56 74 50Q68 50 62 64Z") + P(poly([(28, 70), (72, 70), (72, 78), (28, 78)]) + "M50 80Q40 86 36 96H64Q60 86 50 80Z")
# ---- combat / magic
I["arrow"] = f'<g transform="rotate(45 50 50)">' + P(poly([(50, 2), (68, 30), (55, 30), (55, 74), (45, 74), (45, 30), (32, 30)]) + poly([(45, 74), (32, 94), (45, 90)]) + poly([(55, 74), (68, 94), (55, 90)]) + poly([(45, 60), (30, 78), (45, 74)]) + poly([(55, 60), (70, 78), (55, 74)])) + '</g>'
I["lightning"] = P(poly([(60, 2), (20, 56), (44, 56), (34, 98), (82, 40), (56, 40)]))
I["rune"] = S("M32 8V92M32 14H58L74 30L58 46H32M40 46L72 92", 9)
I["crystal"] = P(poly([(34, 8), (66, 8), (88, 36), (50, 94), (12, 36)]) + ln(24, 36, 76, 36, 3) + ln(38, 16, 44, 36, 3) + ln(62, 16, 56, 36, 3) + ln(44, 40, 50, 80, 3) + ln(56, 40, 50, 80, 3))
I["orb"] = P(circ(50, 62, 32) + ln(24, 62, 76, 62, 3.5) + ln(50, 36, 50, 88, 3.5)) + P(poly([(45, 2), (55, 2), (55, 30), (45, 30)]) + poly([(36, 10), (64, 10), (64, 17), (36, 17)]))
I["knot"] = "".join(S(circ(cx, cy, 22), 7) for cx, cy in ((50, 36), (34, 64), (66, 64)))
# ---- commerce
I["coin"] = P(circ(50, 50, 44) + circ(50, 50, 35) + circ(50, 50, 30) + star(50, 50, 18, 8, 5))
I["anvil"] = P("M4 30H94V44H66Q68 52 62 58V70H76V90H24V70H38V58Q32 52 34 44H22Q10 40 4 30Z")
I["scales"] = S("M14 26H86M50 14V82M30 92H70M14 26L6 58M14 26L26 58M86 26L74 58M86 26L94 58", 5) + P("M4 58H28Q24 74 16 74Q8 74 4 58Z") + P("M72 58H96Q92 74 84 74Q76 74 72 58Z") + P(circ(50, 12, 6))
I["barrel"] = P("M24 8Q6 50 24 92H76Q94 50 76 8Z" + ln(18, 28, 82, 28, 4) + ln(18, 72, 82, 72, 4) + ln(50, 16, 50, 84, 2.5) + ln(34, 16, 32, 84, 2.5) + ln(66, 16, 68, 84, 2.5))
I["anchor"] = S(circ(50, 16, 8), 6) + S("M50 24V88M30 40H70M14 62Q20 90 50 90Q80 90 86 62", 8) + P(poly([(6, 66), (14, 48), (24, 66)]) + poly([(94, 66), (86, 48), (76, 66)]))
# ---- knowledge
I["book"] = P("M6 20Q28 12 48 22V90Q28 80 6 88Z" + ln(14, 36, 40, 40, 3) + ln(14, 50, 40, 54, 3) + ln(14, 64, 40, 68, 3)) + P("M94 20Q72 12 52 22V90Q72 80 94 88Z" + ln(86, 36, 60, 40, 3) + ln(86, 50, 60, 54, 3) + ln(86, 64, 60, 68, 3))
I["compass"] = P(poly([(50, 2), (59, 41), (98, 50), (59, 59), (50, 98), (41, 59), (2, 50), (41, 41)]) + circ(50, 50, 7))
I["quill"] = P("M84 6Q38 12 20 56L14 88L22 84L36 66Q72 60 86 22Z" + ln(32, 68, 74, 26, 3.5)) + P(poly([(10, 94), (18, 74), (26, 82)])) + P("M58 78H94V94H58Z" + ln(66, 84, 86, 84, 3))
I["scroll"] = P("M16 10H92V22H16Z M22 22H86V78H22Z M16 78H92V90H16Z" + ln(30, 36, 78, 36, 3) + ln(30, 48, 78, 48, 3) + ln(30, 60, 66, 60, 3))
I["lantern"] = S("M34 26Q50 -4 66 26", 4) + P(poly([(28, 28), (50, 14), (72, 28)])) + P("M26 30H74V74H26Z M34 38H66V66H34Z") + P("M50 42Q60 52 50 62Q40 52 50 42Z") + P(poly([(22, 74), (78, 74), (78, 88), (22, 88)]))
# ---- technology
I["circuit"] = S("M12 24H44L56 36V62M88 24H70V44L58 56M12 78H36L48 66M88 78H66L58 70", 5) + "".join(S(circ(x, y, 6), 4) for x, y in ((12, 24), (88, 24), (12, 78), (88, 78))) + P(circ(56, 66, 9))
I["terminal"] = P("M6 12H94V88H6Z" + ln(22, 36, 40, 50, 6.5) + ln(40, 50, 22, 64, 6.5) + ln(48, 66, 72, 66, 6.5))
I["chip"] = P("M26 26H74V74H26Z M38 38H62V62H38Z") + "".join(P(poly([(x, y), (x+w, y), (x+w, y+h), (x, y+h)])) for x, y, w, h in [(34+i*14, 10, 6, 14) for i in range(3)] + [(34+i*14, 76, 6, 14) for i in range(3)] + [(10, 34+i*14, 14, 6) for i in range(3)] + [(76, 34+i*14, 14, 6) for i in range(3)])
I["glyph"] = S("M50 6L90 28V72L50 94L10 72V28Z", 6) + S("M34 38V62H66M50 38V50", 6) + P(circ(66, 38, 5))
I["power"] = S("M50 8V48M26 24A36 36 0 1 0 74 24", 9)
out = "// v0.28.3: hand-drawn heraldry symbols (generated by tools/build_icons.py, DRAFT art). Each paints with currentColor in a 100x100 box.\nexport const NEW_ICONS = {\n" + "".join(f"  {k}: {v!r},\n".replace("'", '"') if '"' not in v else f"  {k}: '{v}',\n" for k, v in I.items()) + "};\n"
(R / "js/crest_icons.js").write_text(out)
print(len(I), "icons")
