  // CLAY: every shape is a real lump. we make a map of how high it is, press thumbs into it, then shine a lamp on it
  // the lamp: h is a height map, all measured in real dots. writes the lit colour into d
  function lit(d, H, w, h, c, o) {
    const [lx, ly, lz] = [-0.50, -0.60, 0.62], hx = lx * 0.62, hy = ly * 0.62, hz = 0.80, m = noiseTile('mid'), lo = noiseTile('low'), f = noiseTile('fine'), dark = darker(c, bright(c) > 0.72 ? 0.40 : 0.52), pale = bright(c) > 0.72 && c[2] < 236 ? mix(dark, [176, 128, 96], 0.55) : dark, hot = lighter(c, 0.42), z = o.zoom || 1, sx = o.at || 0;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const p = i * 4; if (o.D && o.D[i] < -2.5) continue;
      const a = H[x > 0 ? i - 1 : i], b = H[x < w - 1 ? i + 1 : i], t = H[y > 0 ? i - w : i], u = H[y < h - 1 ? i + w : i]; let nx = (a - b) * 0.5, ny = (t - u) * 0.5; const n = 1 / sqrt(nx * nx + ny * ny + 1); nx *= n; ny *= n;
      const N = (((y * z + sx) & 511) << 9) | ((x * z + sx * 3) & 511), L = nx * lx + ny * ly + n * lz, S = nx * hx + ny * hy + n * hz;
      let k = 0.50 + L * 0.80 + (lo[N] - 0.5) * 0.16 + (f[N] - 0.5) * 0.10; const s2 = S > 0.9 ? (S - 0.9) * 10 : 0, sh = s2 * s2 * (0.16 + 0.24 * m[N]) * (o.shine === undefined ? 1 : o.shine), smear = (m[N] - 0.5) * 0.12;      // k: 1 is the plain colour
      for (let q = 0; q < 3; q++) { const v = k < 1 ? pale[q] + (c[q] - pale[q]) * (k < 0 ? 0 : k) : c[q] + (hot[q] - c[q]) * min(1, (k - 1) * 2.4); d[p + q] = v * (1 + smear) + 255 * sh * 0.9; }
      d[p + 3] = 255;
    }
  }
  // a thumb: a shallow dish with ridges in it, like a fingerprint
  function thumb(H, w, h, X, Y, R, ang, deep, r) {
    const ca = cos(ang), sa = sin(ang), ph = r() * 6, step = 5.4;
    for (let y = max(0, floor(Y - R * 1.3)); y < min(h, Y + R * 1.3); y++) for (let x = max(0, floor(X - R * 1.3)); x < min(w, X + R * 1.3); x++) {
      const i = y * w + x; if (H[i] <= 0) continue; const dx = x - X, dy = y - Y, a = (dx * ca + dy * sa) / R, b = (-dx * sa + dy * ca) / (R * 0.74), e = a * a + b * b; if (e > 1) continue;
      const v = (1 - e) * (1 - e), loop = hypot(a * R * 0.62, (b + 0.9) * R * 0.74); H[i] -= deep * v - sin(loop * 2 * PI / step + ph) * 0.30 * min(1, v * 2.6);
    }
  }
  STYLES.clay = {
    drawings: 1, slides: true, shake: 0, solidFrom: 1, bold: 0.21, gap: 3.6, plain: [224, 122, 76], pad: s => 22,
    lump(j, LP, mask, s) {                           // LP: outlines. mask(g): draws the exact shape. s: how fat it is
      const q = min(j.k, j.big > 1000 ? 1 : 1.5), z = q / 1.5, W = ceil(ceil((j.w + 2 * j.pad) * j.k) * q / j.k), h0 = ceil(ceil((j.h + 2 * j.pad) * j.k) * q / j.k), D = depth(LP, W, h0, q, j.pad), r = dice(j.seed + 3), flat = j.o.flat;
      const R = max(2, min(s * 0.46, 30) * q) * (flat ? 0.5 : 1), H = cushion(D, W, h0, R, R * (flat ? 0.42 : 0.66)), lo = noiseTile('low'), mi = noiseTile('mid'), ox = floor(r() * 512), oy = floor(r() * 512); melt(H, W, h0, max(1, R * 0.16), 2);
      if (s > 20) for (let i = 0; i < W * h0; i++) if (H[i] > 0) { const x = i % W, y = (i / W) | 0, N = (((y + oy) & 511) << 9) | ((x + ox) & 511); H[i] += (lo[N] - 0.5) * min(16, s * 0.16) * q + (mi[N] - 0.5) * min(1.8, s * 0.02) * q; }      // never quite even
      if (s > 48) { const n = lim(round(j.w * j.h / 9000), 1, 26); for (let i = 0; i < n; i++) { for (let t = 0; t < 12; t++) { const X = r() * W, Y = r() * h0, i0 = (Y | 0) * W + (X | 0); if (D[i0] > 9 * q) { thumb(H, W, h0, X, Y, (17 + r() * 9) * q, r() * 6, (3.4 + r() * 2.2) * q, r); break; } } } }
      const T = newCanvas(W, h0), t = T.getContext('2d'), I = t.createImageData(W, h0); lit(I.data, H, W, h0, j.c, { D, at: ox, shine: s < 20 ? 1.4 : 1 }); t.putImageData(I, 0, 0);
      const g = j.layer().g, f = lim(s * 0.07, 1.2, 9); j.shadow(g, mask, f * 1.5, f * 0.7, f * 1.05, 0.42); j.shadow(g, mask, lim(s * 0.05, 1.6, 4), 0.3, 0.6, 0.62);      // a soft shadow, and a tight dark one all round where it is pressed on
      j.sheet(g, z1 => { mask(z1); z1.globalCompositeOperation = 'source-in'; z1.setTransform(1, 0, 0, 1, 0, 0); z1.imageSmoothingEnabled = true; z1.drawImage(T, 0, 0, W * j.k / q, h0 * j.k / q); }); giveBack(T);
    },
    fill(j, P) { const E = j.hand(P, true, min(2.4, j.s * 0.025), 70); this.lump(j, [E], g => area(g, E, '#000'), j.s); },
    line(j, LS, W) { const E = LS.map((P, i) => j.hand(P, false, min(1, W * 0.05), 60, i)); this.lump(j, E.map(P => band(P, u => W * 0.5 * (0.94 + 0.1 * sin(u * 9 + j.seed)))), g => { for (const P of E) area(g, band(P, u => W * 0.5 * (0.94 + 0.1 * sin(u * 9 + j.seed))), '#000'); }, W); },
    page(g, c, W, H, k) {                            // a big slab, smeared flat with the side of a hand
      const b = c || [120, 168, 190], q = 1, w = W, h = ceil(H), r = dice(19), F = new F32(w * h), lo = noiseTile('low'), mi = noiseTile('mid'); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const wob = lo[((y >> 1 & 511) << 9) | (x >> 1 & 511)] * 90; F[i] = 60 + lo[(((y * 1.1 + (wob | 0)) & 511) << 9) | (x * 0.8 & 511)] * 26 + mi[(((y * 0.9 + wob) & 511) << 9) | (x * 0.16 & 511)] * 1.5; }
      melt(F, w, h, 2, 1); for (let i = 0; i < 34; i++) thumb(F, w, h, r() * w, r() * h, 17 + r() * 12, r() * 6, 2.2 + r() * 1.4, r);
      const T = newCanvas(w, h), t = T.getContext('2d'), I = t.createImageData(w, h); lit(I.data, F, w, h, b, { at: 40, shine: 0.7 }); t.putImageData(I, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(T, 0, 0, W, H); giveBack(T); corners(g, W, H, 0.30);
    }
  };
