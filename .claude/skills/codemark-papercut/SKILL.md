---
name: codemark-papercut
description: Use when drawing or improving CODEMARK sprites in sprite-studio (people, mobs, animals, props). Layered paper-cut look with depth, cast shadows, paper grain and irregular edges, drawn in plain canvas 2D with no dependencies.
---

# CODEMARK paper-cut sprites

Sprites are drawn in code (`sprite-studio/versions/v6/art.js`, `fauna.js`, `engine.js`), not SVG and not images. Keep it that way: no p5, no Remotion, no build step (see CLAUDE.md).

## Principles (distilled from papercut-explainer, svg-design and vector-art ideas)

1. **Stable layers, back to front.** Draw in a fixed order and name each pass in a comment: far limbs, body, near limbs, head, face, props. Never reorder passes between frames, or sheets will flicker during walk cycles.
2. **Every sheet gets a cast shadow.** A short, soft, down-right offset shadow under each stacked piece (head over body, ear over head). In canvas: `ctx.shadowColor='rgba(0,0,0,.28)'; ctx.shadowBlur=1.5; ctx.shadowOffsetY=1;` set before the fill and reset after. Keep the offset the same for every sprite so the light source is consistent (upper left).
3. **Paper grain, subtly.** Pre-render one small noise tile (value noise, seeded) and multiply it at about 6 to 8 percent over fills. Seed it so frames stay stable. Never animate the grain.
4. **Irregular edges.** Cut shapes with a tiny seeded wobble (under 1px at 32px art) so edges look scissor-cut, not vector-perfect. Same seed per creature, so animation does not shimmer.
5. **Few, flat colors per sheet.** One primary, one darker edge, one highlight. Paper is matte: no gradients.
6. **Face direction.** Creature art faces left; set `face` in the recipe (-1, 0, 1).
7. **Readable at 32 to 96px.** Check the sprite shrunk, on dark and light ground. Dark creatures need a visible eye and a lighter outline (the black bear lesson).

## Workflow

1. Edit the family file (`fauna.js` for animals and creatures) or the recipe in `tools/build_v6_people.py`.
2. Run `python3 tools/build_v6_people.py` to regenerate `data/sprites.json`.
3. Serve with `python3 -m http.server 8000`, look at it in the game at desktop and 390px widths.
4. Run `node tools/test_paper.mjs` and the other `tools/test_*.mjs`.
5. Frozen `versions/<v>/` folders are never edited.

## Draft status

Any new creature names or lore stay DRAFT (mark `proposed: true`). No em dashes in player text.
