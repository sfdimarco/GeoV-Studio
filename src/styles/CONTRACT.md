# The look contract
One look = one file, `src/styles/looks/NAME.js`, that sets `STYLES.NAME = { ... }`, plus one line in `order.json`:
`{"name":"potato","title":"Potato print","blurb":"stamped on brown paper","tags":["craft","hand"]}` (title and blurb are read by kids: plain words, no em dashes). Put it where it should stand in the library.
The file is wrapped in its own `{ }`, so your helper names can never clash with another look's. All shared helpers below are simply there.

**Build and look:** `python3 src/styles/try.py NAME out.jpg both --port N [--wk] [--w 960 --cols 2] [--crop x0,y0,x1,y1]`. It builds, draws the cat and a test card at full size, and prints milliseconds. `python3 src/styles/test.py chrome|safari NAME[,NAME]` tests it inside GeoV. `--wk` is Safari's engine. Read the header of `try.py`.
**A comment must be the last thing on its line.** Code after a comment is silently lost (it bit us three times). `build.py` now refuses such lines.

## What the engine does for you
Everything arrives in a 1280 x 720 space with the corner of the drawing at 0,0: you never see x, y, tilt, camera or film size. You draw a thing ONCE into layers; the engine keeps it and stamps it down every frame. So a look must give the same drawing for the same input: no Math.random, no clock, no memory between calls. Use `j.r()` or `dice(seed)`.

| you write | when it is called |
|---|---|
| `fill(j, P)` | blob(), shape(), and any path() at least `solidFrom` wide. `P` is a closed outline, a list of `[x, y]`, evenly spaced, last dot does not repeat the first |
| `line(j, LS, W)` | thinner path() and all words(). `LS` is a LIST of open lines, `W` the width. `j.kind` is `'line'` or `'words'` (words: `LS.letters` = strokes per letter, `LS.say` = the text) |
| `page(g, c, W, H, k)` | page(). `g` is already scaled to W=1280, H=720. `c` is the colour or **null** (then choose your own ground). `k` = real dots per step. Kept too, so it may be slow (under 0.5 s) |

| settings | meaning |
|---|---|
| `drawings` | how many slightly different drawings to swap between, 8 a second. 3 is good. 1 = never redrawn |
| `shake` | how far `j.hand()` wobbles between them, in steps. about 1 |
| `slides: true` | with `drawings: 1`: the finished piece is nudged about instead (paper does this). Cheap |
| `solidFrom` | paths this wide go to `fill()`. 13 to 27, or `1e9` for never |
| `bold`, `gap` | letter stroke as a part of letter height (0.10 to 0.23), and space between letters (about 3) |
| `pad: (s, kind, o) => n` | empty margin round the drawing. Must hold shadows, glow and wobble, or they are cut off in a box |
| `plain` | the colour when none is given |
| `usesPage: true` | your drawing depends on `j.tint`, the page colour |

## The job, `j`
- `j.c` colour `[r,g,b]`. `j.w j.h` size. `j.s` how chunky (the short side; for a fat bent line its width). `j.big` the long side. `j.k` real dots per step.
- `j.o` the options: `o.flat` (NO light and shadow side, always obey it), `o.dir` (use `j.dir(angle, spread)`: your angle, unless the sketch gave one).
- `j.seed` belongs to this thing and stays; `j.v` is which drawing, 0,1,2; `j.r()` dice from the seed. **Keep threads, blooms, cracks on `j.seed` and let only the wobble use `j.v`**, or the look flickers.
- `j.layer(op, res)` a new layer; draw on its `.g`. `op` = `'multiply'`, `'lighter'`... is how the layer lands on the page (slow in Safari when big: prefer one plain layer). `res` 0.125 = tiny and soft. `layer.live = seed => 0..1` changes its strength over time with no redrawing. Most looks need one layer.
- `j.sheet(g, q => {...}, alpha)` draw on a spare sheet, then lay it on `g`. This is how you rub holes in ONE coat and not in what is under it. **Do not call j.sheet inside j.sheet** (there is only one spare).
- `j.shadow(g, q => area(q, P, '#000'), blur, dx, dy, alpha)` a cheap soft shadow. Never use `shadowBlur` on big things and never `ctx.filter`.
- `j.hand(P, closed, off, wave, n)` the outline as a hand would draw it. `off` = how far off it always is, `n` = give a second line another number.

## Helpers
- Sums: `lim(v,a,b)` `go(a,b,u)` `ease(a,b,v)` `dice(seed)` and `sin cos abs min max hypot floor ceil round sqrt exp log pow PI`, `F32 U8 DOC`.
- Colour `[r,g,b]`: `css(c, alpha)` `mix(a,b,u)` `bright(c)` 0..1, `vivid(c,k)` `darker(c,u)` (leans violet) `lighter(c,u)` (leans yellow), `WHITE CREAM NIGHT`.
- Outlines: `area(g,P,css)` fill, `rule(g,P,closed,width,css)` stroke, `rules(g,LS,w,css)` many lines as one, `trace(g,P,closed)`, `inside(g,P)` clip, `shift(P,x,y)`, `bendy(P,closed)` smooth curve, `evenly(P,closed,step)`, `lengths(P)`, `sides(P,closed,reach)` the sideways arrow at every dot, `spin(P)` 1 or -1 (arrow * spin points out or in), `band(P, u => half)` a line with changing width as a shape, `shaky(P,closed,much,wave,seed)`, `corner(P,grow)` box.
- **Light comes from the top left**: `SUN` points to it. Shadow side of a shape = the shape minus itself slid to the sun: `shadeRows(P,angle,gap,far,off)`, `lightRows(...)`.
- Rows: `mow(P,angle,gap,off)` cuts a shape into rows `[row, from, to]`; `R.y(row)`, `R.back(x,y)` turns a point back to the page. `rowsLess(A,B)`. `scribble(g,R,gap,w,[css..],r,long,loose)`.
- Depth map: `depth([P..], w, h, q, pad)` -> Float32Array, how deep inside (+) or outside (-) every dot is, `q` dots per step. For dot by dot looks; see WATER.
- Textures: `noiseTile('low'|'mid'|'fine')` 512x512 floats 0..1, repeats; `rubOut(g,'tooth'|'dust'|'cloud',much,size,sx,sy,angle)` rubs holes; `fibres()` a paper pattern; `corners(g,W,H,alpha,c)` dark corners; `always(key, make)` make a thing once for ever (start the key with your look's name).

- Dot by dot looks (CLAY, GLASS, OIL, CAVE use these): `plate(j, q, op)` a layer with raw dots `d`, size `w h`, then `show()`; `melt(F,w,h,r,times)` blurs a map; `cushion(depthMap,w,h,R,top)` a rounded height map to shine a lamp on.

## One last thing over the whole picture
`after(g, c, W, H, k, t, base)` runs once when draw() is over, only if the sketch called page(). In REAL dots, not 1280. For film grain or the bumps of a wall. `t` is seconds: use `dice(floor(t * 12))`, never a clock. `base` is the camera (or null). It runs every frame, so keep ready made sheets with `keep()` and stamp once: each full picture stamp costs 10 ms or more.

## Direct mode
`direct(g, kind, dots, x, y, w, h, c, o, W, pivot)` + `words(g, say, x, y, size, c, o)` replace fill and line when a look must know its place on the page (PIXEL snaps to one grid). You then do the keeping yourself with `keep(key, make)`. Avoid it if you can.

## Rules a look must pass
1. Lay an undercoat before any coat with holes, or the hill shows through the cat (unless that is the style).
2. `s < 26` needs its own simple way: a 2 dot star and an eye must still be there and be the right colour.
3. White on dark, dark on light and 24 tall words are readable. A light word never turns dark by itself unless the ground turned too.
4. `o.flat` has no light side. The colour asked for is the colour you see (unless the style is about losing it).
5. Speed at 1920x1080, cat scene, Chrome: kept under 30 ms, first picture under 1.2 s, each new hand drawing under 400 ms. A giant shape must not be slower than a page.
6. Same input, same picture, in Chrome and Safari's engine. No box edges: raise the brightness of a crop four times and look.

## A complete small look
```js
  // POTATO: cut a shape in half a potato, dip it in paint, press it on brown paper
  const SACK = [214, 186, 142];                      // helpers up here belong to this look only
  STYLES.potato = {
    drawings: 3,                                     // three drawings of each thing, swapped 8 times a second
    shake: 0.8,                                      // how far the hand wobbles between them
    solidFrom: 14,                                   // a path this wide or wider is drawn by fill(), as a shape
    bold: 0.2, gap: 3.2,                             // letters: stroke is 0.2 of their height, space between them
    pad: s => 10,                                    // room round the drawing for anything that sticks out
    fill(j, P) {
      const { s, c, o, k } = j, g = j.layer().g, E = j.hand(P, true, min(2, s * 0.03), 60);
      if (s < 26) { area(g, E, css(c)); return; }    // tiny things: just the colour, or they get lost
      area(g, E, css(mix(c, SACK, 0.55)));           // undercoat first! without it the hill shows through the cat
      j.sheet(g, q => {                              // the first press: thin paint, with the paper showing in the holes
        area(q, E, css(c)); rubOut(q, 'cloud', 0.5, k, 1, 1); rubOut(q, 'dust', 0.35, k, 1, 1);
      });
      if (!o.flat) j.sheet(g, q => {                 // the shadow side: the shape, minus the same shape slid to the sun
        const d = min(s * 0.22, 40); area(q, E, css(darker(c, 0.4), 0.7)); q.globalCompositeOperation = 'destination-out'; area(q, shift(E, SUN[0] * d, SUN[1] * d), '#000');
        q.globalCompositeOperation = 'source-over'; rubOut(q, 'dust', 0.6, k, 1, 1);
      });
      j.sheet(g, q => { rule(q, E, true, 2.4, css(darker(c, 0.3))); rubOut(q, 'dust', 0.6, k, 1, 1); });      // paint squeezed out at the rim
    },
    line(j, LS, W) {                                 // thin lines and words. LS is a list of lines
      j.sheet(j.layer().g, q => { LS.forEach((P, i) => rule(q, j.hand(P, false, min(1, W * 0.1), 40, i), false, W, css(j.c))); rubOut(q, 'dust', W > 5 ? 0.45 : 0.25, j.k, 1, 1); });
    },
    page(g, c, W, H, k) {                            // c is null when page() was called with no colour
      g.fillStyle = css(c ? mix(c, SACK, 0.15) : SACK); g.fillRect(0, 0, W, H);
      g.save(); g.globalAlpha = 0.5; g.fillStyle = fibres(); g.fillRect(0, 0, W, H); g.restore(); corners(g, W, H, 0.25);
    }
  };
```
