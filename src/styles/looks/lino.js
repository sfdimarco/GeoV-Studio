  // ---------- LINO: carve a block, roll ink on it, press it on paper. what you cut away stays the colour underneath ----------
  const CARD = [243, 233, 211], KEY = [31, 27, 48], TIN = { gold: [233, 170, 52], red: [214, 69, 46], teal: [30, 124, 134], leaf: [52, 128, 78], plum: [116, 54, 98], wood: [140, 66, 44] };   // only three tins of ink. leaf, plum and wood are two inks on top of each other
  const hueOf = c => { const hi = max(c[0], c[1], c[2]), lo = min(c[0], c[1], c[2]), d = hi - lo; if (d < 1) return [0, 0]; const h = hi === c[0] ? (c[1] - c[2]) / d : hi === c[1] ? 2 + (c[2] - c[0]) / d : 4 + (c[0] - c[1]) / d; return [(h * 60 + 360) % 360, d / hi]; };
  // which inks make this colour? [the ink below, the ink on top, how much to carve away]
  function inks(c) {
    const [h, sat] = hueOf(c), b = bright(c), I = (u, o, cut) => ({ under: u, over: mix(o, c, lim(0.62 - sat, 0.14, 0.42)), cut });
    if (b < 0.17) return { under: mix(KEY, [120, 130, 160], 0.55), over: KEY, cut: 0.35, dark: true };
    if (sat < 0.16) return b > 0.62 ? { under: CARD, over: mix(CARD, WHITE, 0.35), cut: 0, pale: true } : I(CARD, mix(KEY, CARD, 0.32), 0.8);
    if (b > 0.80 && sat < 0.36) return { under: CARD, over: mix(mix(CARD, TIN.gold, 0.10), WHITE, 0.2), cut: 0, pale: true };
    if (h < 16 || h > 335) return b > 0.52 ? I(mix(CARD, TIN.red, 0.18), mix(TIN.red, CARD, 0.22), 1) : I(TIN.gold, TIN.red, 0.75);
    if (h < 36) return b < 0.46 ? I(TIN.gold, TIN.wood, 0.7) : I(TIN.gold, mix(TIN.red, TIN.gold, 0.34), 0.95);
    if (h < 68) return I(mix(CARD, TIN.gold, 0.35), TIN.gold, 1);
    if (h < 165) return I(mix(TIN.gold, CARD, 0.15), TIN.leaf, 0.9);
    if (h < 258) return b < 0.3 ? I(TIN.teal, mix(TIN.teal, KEY, 0.6), 0.8) : I(mix(CARD, TIN.teal, 0.2), TIN.teal, b > 0.5 ? 1.15 : 0.9);
    return b > 0.5 ? I(mix(CARD, TIN.red, 0.2), mix(TIN.plum, CARD, 0.2), 1) : I(mix(TIN.red, CARD, 0.35), TIN.plum, 0.8);
  }
  // one push of the gouge: thin, fat, thin
  const gouge = (g, P, half) => { if (P.length < 2) return; const N = sides(P, false), A = [], B = [], n = P.length; for (let i = 0; i < n; i++) { const w = half(i / (n - 1), i); A.push([P[i][0] + N[i][0] * w, P[i][1] + N[i][1] * w]); B.push([P[i][0] - N[i][0] * w, P[i][1] - N[i][1] * w]); } trace(g, A.concat(B.reverse()), true); };
  // lines that wrap round the shape like the lines on a globe. fat where the sun is, gone in the shade
  function globe(g, j, E, gap, much, r) {
    const a = j.dir(atan(SUN[1] / SUN[0]) + 0.12, 0.25), co = cos(a), si = sin(a), R = mow(E, a, gap, 0); if (!R.length) return; let lo = 1e9, hi = -1e9; for (const q of R) { lo = min(lo, q[1]); hi = max(hi, q[2]); }
    const xc = (lo + hi) / 2, rx = (hi - lo) / 2 || 1, y0 = R.y(R[0][0]), y1 = R.y(R[R.length - 1][0]), yc = (y0 + y1) / 2, ry = (y1 - y0) / 2 || 1, put = (x, y) => { const u = (x - xc) / rx; return R.back(x, yc + (y - yc) * (1.04 - 0.30 * u * u)); };
    g.beginPath();
    for (const [i, p, q] of R) {
      const y = R.y(i), v = (y - yc) / ry; let x = p + gap * (0.5 + 1.6 * r()); const end = q - gap * 0.6;
      while (x < end) { const e = min(end, x + (0.35 + 0.75 * r()) * rx), n = max(4, ceil((e - x) / 7)), P = [], L = []; for (let k = 0; k <= n; k++) { const z = go(x, e, k / n); P.push(put(z, y + (r() - 0.5) * gap * 0.10)); const u = (z - xc) / rx; L.push(lim(0.62 - u * 0.95 - v * v * 0.25, 0, 1)); }
        if (max(...L) > 0.08) gouge(g, P, (u, k) => gap * 0.40 * much * L[k] * pow(sin(PI * lim(u, 0.02, 0.98)), 0.55)); x = e + gap * (0.25 + 0.5 * r()); }
    }
    g.fill();
  }
  // lines that run beside the edge, for long things: tails, hills, scarves
  function beside(g, j, E, gap, much, r) {
    const n0 = E.length, hop = max(1, floor(n0 / 220)), Q = E.filter((p, i) => i % hop === 0), n = Q.length, S0 = spin(Q), N = sides(Q, true, 2), deep = j.s < min(j.w, j.h) * 0.8 ? j.s * 0.62 : min(j.h * 0.62, 150), far = (x, y) => { let d = 1e9; for (let i = 0; i < n; i++) { const X = Q[i][0] - x, Y = Q[i][1] - y, z = X * X + Y * Y; if (z < d) d = z; } return sqrt(d); };
    g.beginPath();
    for (let d = gap * 0.9, k = 0; d < deep; d += gap * (1 + k * 0.10), k++) {
      let P = [], L = [], left = 0; const flush = () => { if (P.length > 3) gouge(g, P, (u, i) => gap * 0.42 * much * L[i] * pow(sin(PI * lim(u, 0.02, 0.98)), 0.5)); P = []; L = []; left = (3 + 12 * r()) * (1 + k * 0.1); };
      flush(); for (let i = 0; i < n; i++) { const nx = -N[i][0] * S0, ny = -N[i][1] * S0, l = nx * SUN[0] + ny * SUN[1], lit = lim(l * 0.95 + 0.12 - d / deep * 0.45, 0, 1), x = Q[i][0] - nx * d, y = Q[i][1] - ny * d; if (left-- < 0) { flush(); i += floor(r() * 2); continue; } if (lit < 0.1 || far(x, y) < d * 0.94) { flush(); continue; } P.push([x, y]); L.push(lit); } flush();
    }
    g.fill();
  }
  // the ink never lands perfectly: little bald specks, and a thin patch where the roller was dry
  const salt = () => always('salt', () => { const N = 512, c = DOC.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), D = g.createImageData(N, N), f = noiseTile('fine'), m = noiseTile('mid'), l = noiseTile('low'); for (let i = 0; i < N * N; i++) { const dry = lim((l[i] - 0.46) * 5, 0, 1) * 0.10 + (m[i] - 0.5) * 0.22; D.data[i * 4 + 3] = 255 * lim(((f[i] + f[((i & 511) << 9 | i >> 9) ^ 77]) * 0.5 - 0.685 + dry) * 16, 0, 1); } g.putImageData(D, 0, 0); return g.createPattern(c, 'repeat'); });
  const patchy = (q, k, much) => { q.save(); q.setTransform(k * 0.72, 0, 0, k * 0.72, 0, 0); q.globalCompositeOperation = 'destination-out'; q.globalAlpha = 0.85 * much; q.fillStyle = salt(); q.fillRect(0, 0, q.wide / k / 0.72 + 2, q.high / k / 0.72 + 2); q.restore(); rubOut(q, 'cloud', 0.09 * much, k * 2.4, 2, 1); };
  const { atan } = Math;
  STYLES.lino = {
    drawings: 2, shake: 0.5, solidFrom: 15, bold: 0.19, gap: 4, usesPage: true, pad: (s) => 12,
    fill(j, P) {
      const { s, o, k, w, h } = j, I = inks(j.c), r = dice(j.seed), g = j.layer().g, E = j.hand(P, true, min(1.8, s * 0.02), 26), long = s < min(w, h) * 0.8 || w > h * 3, slip = min(2.6, 0.7 + s * 0.02), edge = lim(s * 0.03, 1.4, 3.4);
      const lone = I.pale && s < 24; rule(g, j.hand(P, true, edge * 0.5, 22, 3), true, lone ? min(3, s * 0.3) : edge * 2, css(lone ? KEY : CARD)); area(g, E, css(CARD));                                     // the paper that shows all round
      if (s < 24) { j.sheet(g, q => { area(q, E, css(I.over)); if (s > 9) patchy(q, k, 0.5); }); return; }
      area(g, shift(E, -slip, slip * 0.7), css(I.under));                                                                                 // first ink, a bit off
      const gap = lim(s * 0.062, 5.5, 13) * max(1, j.big / 900), U = shift(j.hand(P, true, min(1.4, s * 0.02), 30, 5), slip * 0.35, 0);
      j.sheet(g, q => { area(q, U, css(I.over)); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; if (I.cut && !o.flat) (long ? beside : globe)(q, j, U, gap, I.cut, r); q.globalCompositeOperation = 'source-over'; patchy(q, k, 1); });
      // the dark block, printed last: teeth that bite in from the shady side
      const far = min(s * 0.30, 46), a = atan(SUN[1] / SUN[0]), z = gap * 0.72, D = I.dark ? null : KEY; if (o.flat || !D) return;
      j.sheet(g, q => { q.beginPath(); const R = shadeRows(E, a, z, far, 0), all = new Set(), ends = new Set(); for (const q of mow(E, a, z, 0)) { all.add(q[0] + '|' + round(q[1])); ends.add(q[0] + '|' + round(q[2])); } for (const [i, x0, x1] of R) { if (!ends.has(i + '|' + round(x1))) continue; const y = R.y(i), x = (all.has(i + '|' + round(x0)) ? go(x0, x1, 0.5) : x0) + (r() - 0.35) * min(far, x1 - x0) * 0.7, t = z * 0.56, e = x1 + 1; if (e - x < 2) continue; const m = go(x, e, 0.55); trace(q, [[x, y], [m, y - t * 0.42], [e, y - t], [e, y + t], [m, y + t * 0.42]].map(p => R.back(p[0], p[1])), true); } q.fillStyle = css(KEY); q.save(); q.clip(); area(q, E, css(KEY)); q.restore();
        rule(q, E, true, lim(s * 0.016, 1, 2.4), css(KEY)); patchy(q, k, 0.8); });
    },
    line(j, LS, W) {
      const c = j.c, g = j.layer().g, say = j.kind === 'words', b = bright(c), I = inks(c), pale = I.pale, ink = I.dark || (say && b < 0.3) ? KEY : pale ? (say ? mix(CARD, WHITE, 0.5) : CARD) : I.over, back = pale || b > 0.45 ? KEY : CARD, e = say ? lim(W * 0.22, 1.5, 4) : lim(W * 0.2, 1, 2);
      const cut = (q, L, w, f) => { q.beginPath(); for (const P of L) trace(q, P); q.lineWidth = w; q.lineCap = 'square'; q.lineJoin = 'bevel'; q.strokeStyle = f; q.stroke(); }, L = LS.map((P, i) => j.hand(P, false, min(1, W * 0.05), 24, i));
      cut(g, L.map((P, i) => j.hand(P, false, e * 0.4, 18, i + 9)), W + e * 2, css(back)); if (!pale && W > 5) cut(g, L.map(P => shift(P, -W * 0.08 - 0.6, W * 0.06 + 0.4)), W * 0.96, css(I.dark ? CARD : I.under));
      j.sheet(g, q => { cut(q, L, W * 0.94, css(ink)); patchy(q, j.k, say ? 0.45 : W > 6 ? 0.7 : 0.3); });
    },
    page(g, c, W, H, k) {
      const b = c || [226, 205, 165], dark = bright(b) < 0.36, over = dark ? mix(b, KEY, 0.42) : mix(b, inks(b).over, 0.35), under = dark ? mix(mix(b, TIN.teal, 0.35), CARD, 0.26) : mix(b, CARD, 0.62), r = dice(23), cv = g.canvas;
      g.fillStyle = css(under); g.fillRect(0, 0, W, H);
      scratch(0, cv.width, cv.height, k, 0, 0, q => { q.fillStyle = css(over); q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.beginPath();
        // stray marks from clearing the block. they flow round like water
        for (let y = -10; y < H + 20; y += 17) for (let x = -40 + (y % 34); x < W + 40; x += 44) { const X = x + r() * 40, Y = y + r() * 14, m = sin(X * 0.0047 + 1.3) * cos(Y * 0.0068 - 0.6) + 0.45 * sin(X * 0.011 - Y * 0.009); if (m < -0.12 + r() * 0.75) { continue; } const P = []; let px = X, py = Y; const n = 5 + floor(r() * 8); for (let i = 0; i < n; i++) { P.push([px, py]); const a = 0.55 * sin(px * 0.0052 + 0.4) + 0.5 * cos(py * 0.012 + px * 0.002); px += 5.5 * cos(a); py += 5.5 * sin(a); } const w = 0.9 + 1.7 * r(); gouge(q, P, u => w * pow(sin(PI * lim(u, 0.02, 0.98)), 0.6)); }
        q.fill(); q.globalCompositeOperation = 'source-over'; patchy(q, k, 1); }, (t, w, h) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(t, 0, 0, w, h, 0, 0, w, h); g.restore(); });
      g.save(); g.scale(0.9, 0.9); g.globalAlpha = 0.16; g.fillStyle = fibres(); g.fillRect(0, 0, W * 1.2, H * 1.2); g.restore();
    }
  };
