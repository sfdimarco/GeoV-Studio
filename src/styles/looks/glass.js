  // GLASS: a window. pieces of coloured glass with the sun behind them, held by strips of dark lead
  const glassy = c => { const b = bright(c); if (b < 0.16) return [26, 23, 44]; const v = vivid(c, 1.5), m = max(v[0], v[1], v[2]); return b > 0.80 && m - min(v[0], v[1], v[2]) < 90 ? mix(c, [255, 246, 214], 0.45) : v.map(x => lim(x * (m < 150 ? 1.25 : 1.05), 6, 255)); };
  // paint glass and lead, dot by dot. D: how deep inside. cell: how big the pieces are (0 is one piece). lead: half the width of the strips
  function window_(d, w, h, q, c, D, o) {
    const r = dice(o.seed), lo = noiseTile('low'), mi = noiseTile('mid'), fi = noiseTile('fine'), G = glassy(c), deep = darker(G, 0.55), sunny = mix(G, [255, 250, 206], bright(G) > 0.7 ? 0.42 : 0.52), lead = o.lead * q, cell = o.cell * q, nx = cell ? ceil(w / cell) + 3 : 0, ny = cell ? ceil(h / cell) + 3 : 0, SX = [], SY = [], SV = [];
    for (let i = 0; i < nx * ny; i++) { SX.push(((i % nx) - 1 + 0.16 + 0.68 * r()) * cell); SY.push((floor(i / nx) - 1 + 0.16 + 0.68 * r()) * cell); SV.push(r()); }
    const a = o.dir || 0.5, ca = cos(a), sa = sin(a), ox = floor(r() * 512), oy = floor(r() * 512), V0 = r(), bendK = cell ? 2.6 / cell : 0, calm = o.calm || 1, cx = w * o.sun[0], cy = h * o.sun[1], R = 1 / (max(w, h) * o.sun[2]);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const dd = D ? D[i] : 1e4, p = i * 4; if (dd < -lead - 2) continue;
      let e = dd, V = V0, join = 1e4, ex = 0, ey = 0;       // e: how far to the nearest strip of lead
      if (cell && dd > 0) {
        const wx = x + sin(y * bendK + V0 * 6) * cell * 0.09, wy = y + sin(x * bendK * 1.2 + V0 * 9) * cell * 0.09, gx = floor(wx / cell) + 1, gy = floor(wy / cell) + 1; let b1 = 1e9, b2 = 1e9, b3 = 1e9, n1 = 0, n2 = 0;
        for (let v = max(0, gy - 1); v <= min(ny - 1, gy + 1); v++) for (let u = max(0, gx - 1); u <= min(nx - 1, gx + 1); u++) { const n = v * nx + u, X = SX[n] - wx, Y = SY[n] - wy, t = X * X + Y * Y; if (t < b1) { b3 = b2; b2 = b1; n2 = n1; b1 = t; n1 = n; } else if (t < b2) { b3 = b2; b2 = t; n2 = n; } else if (t < b3) b3 = t; }
        const X = SX[n2] - SX[n1], Y = SY[n2] - SY[n1], m = hypot(X, Y) || 1, t = (b2 - b1) / (2 * m); if (t < e) { e = t; ex = X / m; ey = Y / m; } join = hypot(t, (sqrt(b3) - sqrt(b1)) * 0.5); V = SV[n1]; if (dd < lead * 3) join = min(join, hypot(dd, t));
      }
      const inLead = D && dd < lead ? 1 - abs(dd) / lead : 0, solder = join < lead * 2.1 ? 1 : 0, N = (((y + oy) & 511) << 9) | ((x + ox) & 511);
      if (e < lead || dd < lead || solder) {                 // lead: a round dark strip that shines along its top. solder: a fat silver blob
        let t = 0, nX = 0, nY = 0; const useOut = D && dd < lead && !(e < dd);
        if (useOut) { t = dd / lead; nX = (D[i + 1] || 0) - (D[i - 1] || 0); nY = (D[i + w] || 0) - (D[i - w] || 0); const m = hypot(nX, nY) || 1; nX = nX / m * t; nY = nY / m * t; } else { t = 1 - e / lead; nX = ex * t; nY = ey * t; }
        const lum = (-nX * 0.62 - nY * 0.78), bump = (mi[N] - 0.5) * 24; let v = 46 + 62 * lum + bump * 0.6; if (lum > 0.32 && lum < 0.62) v += 74; if (solder) { const u = join / (lead * 2.1), s = 1 - u * u; v = max(v, 60 + 92 * s + bump); if (u < 0.34) v += 60; }
        d[p] = v * 0.94; d[p + 1] = v * 0.96; d[p + 2] = v * 1.08; d[p + 3] = 255; continue;
      }
      // the glass itself: streaks, a slow change of thickness, seeds of air, and light from behind
      const along = (x * ca + y * sa) * 0.16, across = -x * sa + y * ca, st = mi[(((across * 1.1 + 900 | 0) & 511) << 9) | ((along + V * 300 | 0) & 511)], th = lo[N], g0 = hypot(x - cx, y - cy) * R; let k = 0.72 + ((V - 0.5) * 0.44 + (st - 0.5) * 0.85 + (th - 0.5) * 0.55 + (fi[N] - 0.5) * 0.10) * calm + (0.62 - g0) * o.glow; const edge = e - lead; if (edge < 9 * q) k -= (1 - edge / (9 * q)) * 0.30;      // darker where the light has to squeeze past the lead
      const bub = o.bubbles ? bubble(x, y, q) : 0; k += bub;
      for (let z = 0; z < 3; z++) d[p + z] = k < 0.62 ? deep[z] + (G[z] - deep[z]) * max(0, k / 0.62) : G[z] + (sunny[z] - G[z]) * min(1, (k - 0.62) * 0.95); d[p + 3] = 255;
    }
  }
  // little seeds of air, each one a dark ring with a bright middle
  const seeds = () => always('glass-seeds', () => { const N = 512, F = new F32(N * N), r = dice(61); for (let n = 0; n < 130; n++) { const X = r() * N, Y = r() * N, R = 1.4 + r() * r() * 4.2, el = 1 + r() * 0.8; for (let y = -8; y <= 8; y++) for (let x = -10; x <= 10; x++) { const t = hypot(x / el, y) / R; if (t < 1.25) F[((Y + y | 0) & 511) * N + ((X + x | 0) & 511)] = t > 0.72 ? -0.34 * (1 - abs(t - 1) * 3) : hypot(x / el + R * 0.25, y + R * 0.25) / R < 0.42 ? 0.75 : 0.20; } } return F; });
  const bubble = (x, y, q) => { const z = 1.5 / q; return seeds()[((y * z & 511) << 9) | (x * z & 511)]; };
  STYLES.glass = {
    drawings: 1, shake: 0, solidFrom: 1, bold: 0.18, gap: 4, plain: [255, 196, 60], pad: s => 40,
    pane(j, LP, s, mask) {
      const q = j.k * j.k * j.w * j.h > 9e5 ? min(j.k, 1) : j.k, dark = bright(j.c) < 0.16, lead = lim(s * 0.045, 1.1, 4.4), p = plate(j, q), D = depth(LP, p.w, p.h, q, j.pad), T = p.l; j.layers.pop();
      window_(p.d, p.w, p.h, q, j.c, D, { seed: j.seed, cell: j.big > 420 && j.kind === 'shape' && !(+j.o.whole) ? 185 : 0, calm: dark ? 0.25 : s < 30 || j.kind !== 'blob' && s < 60 ? 0.45 : 1, lead, dir: j.dir(0.5, 0.9), sun: [0.36, 0.30, 0.95], glow: j.o.flat ? 0.05 : 0.62, bubbles: s > 44 }); p.show();
      if (s > 16 && !dark) { const b = j.layer('lighter', 0.125), c = glassy(j.c); mask(b.g, css(c, 0.07), 30); mask(b.g, css(c, 0.08), 14); b.live = seed => { const u = S.wob <= 0 ? 0.5 : 0.5 + 0.5 * sin(clock() * 0.9 + seed % 7); return 0.72 + 0.28 * u; }; }      // colour spills out into the air, and breathes as clouds go by
      const g = j.layer().g; j.sheet(g, z => { mask(z, '#000', lead * 1.55); z.globalCompositeOperation = 'source-in'; z.setTransform(1, 0, 0, 1, 0, 0); z.imageSmoothingEnabled = true; z.drawImage(T.cv, 0, 0, T.cv.width * j.k / q, T.cv.height * j.k / q); }); giveBack(T.cv);
    },
    fill(j, P) { this.pane(j, [P], j.s, (g, c, grow) => { g.beginPath(); trace(g, P, true); g.fillStyle = g.strokeStyle = c; g.lineWidth = grow; g.lineJoin = 'round'; if (c === '#000') { g.fill(); g.stroke(); } else { g.lineWidth = grow * 2; g.stroke(); } }); },
    line(j, LS, W) {
      if (bright(j.c) < 0.3 || W < 2.2) {            // dark lines and dark letters are made of lead itself. very thin ones too, but in their own colour
        const g = j.layer().g, c = bright(j.c) < 0.3 ? [38, 36, 48] : j.c; if (bright(j.c) < 0.3) { j.shadow(g, q => rules(q, LS, W + 9, 'rgb(255,248,226)'), 5, 0, 0, 0.62); j.shadow(g, q => rules(q, LS, W + 5, 'rgb(255,248,226)'), 2, 0, 0, 0.5); }      // light creeps round dark letters
        j.shadow(g, q => rules(q, LS, W, '#000'), 2, 0.8, 1.2, 0.4); rules(g, LS, W, css(c)); if (W > 3) rules(g, LS.map(P => shift(P, -W * 0.13, -W * 0.16)), W * 0.22, css(mix(c, [190, 196, 220], 0.62), 0.85)); return;
      }
      this.pane(j, LS.map(P => band(P, () => W / 2)), min(W * 2.2, 60), (g, c, grow) => rules(g, LS, W + (c === '#000' ? grow : grow * 1.4), c));
    },
    page(g, c, W, H, k) {
      const q = 1, w = W, h = ceil(H), T = newCanvas(w, h), t = T.getContext('2d'), I = t.createImageData(w, h), b = c || [70, 110, 190]; window_(I.data, w, h, q, mix(b, [40, 60, 130], c ? 0 : 0.2), null, { seed: 23, cell: 196, lead: 2.5, calm: 0.72, dir: 1.2, sun: [0.30, 0.26, 0.62], glow: 0.55, bubbles: true }); t.putImageData(I, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(T, 0, 0, W, H); giveBack(T); corners(g, W, H, 0.42, [6, 4, 20]);
    }
  };
