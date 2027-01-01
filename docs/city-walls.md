# City walls, gates and moats (DRAFT)
One table drives everything: `CITIES` in `tools/build_city_walls.py`. To wall a city, add one entry and run the builder chain.

```python
dict(id="zelt_walls", name="Zelt", ring=(443, 821, 515, 849), style="stone",
     color="#c9a25a", shade="#a8823e", trim="#9a2a2a", cap="#e6c878", moat=True)
```
- `ring` is the rectangle the wall follows (x0, y0, x1, y1). Anything inside is the city.
- `color`, `shade`, `trim`, `cap` give the wall its own colors (face, darker brick lines, the colored band and pennants, the battlements).
- `moat: True` digs a one tile moat just outside the wall. Roads that cross it at a gate become bridges. Moats are swimmable water.
- `style: "stone"` is a city wall. `style: "wood"` draws a palisade of pointed logs and is there for the later wooden forts.
- A road that crosses the ring becomes a gate (up to four tiles wide; a wide road gets a four tile gate in the middle; a very wide open run such as a harbor front stays open).
- The builder never walls over buildings, doors, people, schedule spots or signs. It is idempotent: run it twice and nothing changes.

How it plays: the wall is stone in the map, so collisions, routes and tests already work. `js/citywalls.js` draws the colored walls, taller gate towers with pennants, arches and the gate grille. A gate rises when you come within four tiles and drops when you leave. The route helper treats gates as passable.

Not done yet: the drawbridge does not lift (the bridge deck stays down and the gate does the blocking), no guards stand at gates, no night closing, and no wooden fort is placed anywhere.
