  // ENGRAVE: a print from a copper plate. there is no grey ink, only black. dark places are made of fat lines, light places of thin ones
  const SHEET = [243, 233, 210], BLACK = [27, 22, 24];
  const hue = c => { const m = max(c[0], c[1], c[2], 1); return vivid(c.map(v => v * 246 / m), 1.12); };      // the colour itself, however dark it was
  const hold = c => 1 - lim(bright(c) * 1.10, 0, 1);      // how dark a colour is by itself
  // rule lines across a shape. each one swells where it is dark. dark(x, y) says how dark, 0 to 1, or -1 for outside. bulge bends them round the form
  function rulings(g, w, h, ang, gap, bulge, dark, wob, seed) {
    const ca = cos(ang), sa = sin(ang), cx = w / 2, cy = h / 2, R = hypot(w, h) / 2 + 4, st = lim(gap * 1.1, 2.4, 6), r = dice(seed), n = ceil((R + abs(bulge)) / gap); g.beginPath();
    for (let i = -n; i <= n; i++) {
      const v0 = i * gap, ph = r() * 7, f1 = 0.02 + r() * 0.02; let A = [], B = []; const end = () => { if (A.length > 1) { g.moveTo(A[0][0], A[0][1]); for (let q = 1; q < A.length; q++) g.lineTo(A[q][0], A[q][1]); for (let q = B.length - 1; q >= 0; q--) g.lineTo(B[q][0], B[q][1]); g.closePath(); } A = []; B = []; };
      for (let u = -R; u <= R; u += st) {
        const z = u / R, v = v0 + bulge * (1 - z * z * 1.6) + sin(u * f1 + ph) * wob, x = cx + u * ca - v * sa, y = cy + u * sa + v * ca, t = dark(x, y); if (t < 0.055) { if (A.length) { A.push([x, y]); B.push([x, y]); } end(); continue; }
        const e = gap * lim(0.10 + t * 0.80, 0.10, 0.92) * 0.5, tip = A.length ? 1 : 0.15; A.push([x - sa * e * tip, y + ca * e * tip]); B.push([x + sa * e * tip, y - ca * e * tip]);
      }
      end();
    }
    g.fill();
  }
  STYLES.engrave = {
    drawings: 1, slides: true, shake: 0.5, solidFrom: 9, bold: 0.15, gap: 3.2, plain: [120, 110, 100], pad: s => 9,
    fill(j, P) {
      const { s, c, o } = j, g = j.layer().g, E = j.hand(P, true, min(0.8, s * 0.012), 80), local = hold(c), tint = hue(c);
      if (s < 20 || (local > 0.78 && s < 70)) {      // an eye is a black dot. a star is a paper dot with a ring
        if (local > 0.55) area(g, E, css(BLACK)); else { if (s > 5) rule(g, E, true, 2.6, css(SHEET)); area(g, E, css(mix(SHEET, WHITE, 0.4))); if (s > 5) { area(g, E, css(tint, 0.22)); rule(g, E, true, lim(s * 0.09, 0.8, 1.6), css(BLACK)); } } return;
      }
      rule(g, E, true, 5.5, css(SHEET)); area(g, E, css(SHEET));                    // a thin line of bare paper all round keeps things apart
      j.sheet(g, q => { area(q, shift(E, 1.6, 1.2), css(tint, 0.46)); q.globalCompositeOperation = 'destination-in'; area(q, E, '#000'); });      // somebody tinted it by hand, a bit out of place
      // how dark it is at every spot: a round form lit from the top left
      const f = min(0.5, 160 / j.big), w = ceil((j.w + 8) * f) + 2, h = ceil((j.h + 8) * f) + 2, D = depth([E], w, h, f, 4), R = max(3, min(s * 0.42, 90) * f), F = melt(cushion(D, w, h, R, R), w, h, max(1, R * 0.2), 2), flat = o.flat;
      const dark = (x, y) => { const X = lim(round((x + 4) * f), 1, w - 2), Y = lim(round((y + 4) * f), 1, h - 2), i = Y * w + X; if (D[i] <= 0) return -1; if (flat) return local * 0.92 - 0.05; const nx = (F[i - 1] - F[i + 1]) * 0.5, ny = (F[i - w] - F[i + w]) * 0.5, m = 1 / sqrt(nx * nx + ny * ny + 1), L = (nx * SUN[0] * 0.72 + ny * SUN[1] * 0.72 + 0.69) * m, sd = 0.5 - ((x / j.w - 0.5) * SUN[0] + (y / j.h - 0.5) * SUN[1]) * 0.55; return lim((1 - L) * 0.80 + (sd - 0.5) * 0.35 - 0.16, 0, 1) * (1 - local * 0.3) + local * 0.50 - 0.04; };
      const gap = lim(s * 0.034, 3.3, 4.6) * max(1, j.big / 1300), a = j.dir(j.w > j.h * 2.6 ? 0.02 : -0.42, 0.5), bend = flat ? 0 : min(j.w, j.h) * 0.16; g.save(); inside(g, E); g.fillStyle = css(BLACK);
      rulings(g, j.w, j.h, a, gap, bend, dark, 0.35 + S.wob * 0.1 * j.v, j.seed);
      rulings(g, j.w, j.h, a + 1.05, gap * 1.06, -bend * 0.7, (x, y) => { const t = dark(x, y); return t < 0 ? -1 : (t - 0.50) * 1.25; }, 0.35, j.seed + 1);      // cross them in the shadow
      if (local > 0.6) rulings(g, j.w, j.h, a - 0.72, gap, bend * 0.4, (x, y) => { const t = dark(x, y); return t < 0 ? -1 : (t - 0.66) * 1.5; }, 0.3, j.seed + 2);
      g.restore();
      const N = sides(E, true, 2), S0 = spin(E), B = lim(s * 0.016, 1.0, 2.7); g.fillStyle = css(BLACK); const Q = E.concat([E[0]]); g.beginPath(); for (let i = 0; i < Q.length - 1; i++) { const n0 = N[i], n1 = N[(i + 1) % E.length], w0 = B * (0.62 + 0.62 * max(0, (n0[0] * SUN[0] + n0[1] * SUN[1]) * S0)), w1 = B * (0.62 + 0.62 * max(0, (n1[0] * SUN[0] + n1[1] * SUN[1]) * S0)), p = Q[i], z = Q[i + 1]; g.moveTo(p[0] + n0[0] * w0, p[1] + n0[1] * w0); g.lineTo(z[0] + n1[0] * w1, z[1] + n1[1] * w1); g.lineTo(z[0] - n1[0] * w1, z[1] - n1[1] * w1); g.lineTo(p[0] - n0[0] * w0, p[1] - n0[1] * w0); g.closePath(); } g.fill('nonzero'); rule(g, E, true, B * 0.7, css(BLACK));
    },
    line(j, LS, W) {
      const g = j.layer().g, c = j.c, light = hold(c) < 0.42, E = LS.map((P, i) => j.hand(P, false, 0.4, 50, i)); if (j.kind === 'words') {
        if (!light) { rules(g, E, W + 4, css(SHEET)); rules(g, E, W, css(BLACK)); if (W > 9) rules(g, E.map(P => shift(P, -W * 0.14, -W * 0.16)), W * 0.14, css(SHEET)); return; }
        const d = lim(W * 0.16, 1, 5); rules(g, E.map(P => shift(P, d, d * 1.2)), W + 3.2, css(BLACK)); rules(g, E, W + 3.2, css(BLACK)); rules(g, E, W, css(mix(SHEET, WHITE, 0.45))); rules(g, E, W, css(vivid(c, 1.2), bright(c) > 0.9 ? 0 : 0.42)); return;      // open letters with a hard shadow
      }
      if (light) { rules(g, E, W + lim(W * 0.5, 1.6, 3), css(BLACK)); rules(g, E, W, css(mix(SHEET, WHITE, 0.4))); if (bright(c) < 0.9) rules(g, E, W, css(vivid(c, 1.2), 0.4)); return; }
      rules(g, E, W + 3, css(SHEET)); for (const P0 of E) { const P = P0.length < 6 ? evenly(P0, false, 1) : P0; area(g, band(P, u => W * (0.30 + 0.26 * sin(PI * lim(u * 0.96 + 0.02, 0, 1)))), css(BLACK)); }
    },
    page(g, c, W, H, k) {
      g.fillStyle = css(SHEET); g.fillRect(0, 0, W, H); const lo = noiseTile('low'), mi = noiseTile('mid'), b = c || SHEET, local = hold(b); g.fillStyle = css(hue(b), c ? 0.30 : 0); g.fillRect(0, 0, W, H); g.save(); g.scale(0.9, 0.9); g.globalAlpha = 0.45; g.fillStyle = fibres(); g.fillRect(0, 0, W * 1.2, H * 1.2); g.restore(); corners(g, W, H, 0.22, [120, 80, 36]);
      if (local < 0.12) return; g.fillStyle = css(BLACK);          // the sky: level lines, fat at the top, thin low down, with soft holes for clouds
      rulings(g, W + 40, H + 40, 0, 6, 0, (x, y) => { const n = lo[((y * 0.9 & 511) << 9) | (x * 0.42 & 511)] * 0.75 + mi[((y * 0.8 & 511) << 9) | (x * 0.22 & 511)] * 0.25; return lim(local * (1.02 - y / H * 0.98) - ease(0.50, 0.66, n) * 0.40, 0, 0.92); }, 0.25, 3);
    }
  };
