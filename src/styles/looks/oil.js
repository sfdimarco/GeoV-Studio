  // OIL: thick paint, put on in short strokes that follow the shape. every stroke has ridges, and the ridges catch the light
  const LINEN = [203, 184, 150];
  // an easel has two sheets: one for the colour of the paint, one for how thick it is
  function easel(w, h, k, ox, oy) {
    const mk = () => { const cv = newCanvas(w, h), g = cv.getContext('2d', { willReadFrequently: true }); g.setTransform(k, 0, 0, k, ox, oy); g.lineCap = 'round'; g.lineJoin = 'round'; return [cv, g]; }, [A, a] = mk(), [B, b] = mk();
    return {
      a, b, w, h,
      under(P, c, thick) { area(a, P, css(c)); area(b, P, css([thick, thick, thick])); },
      // one stroke of a loaded brush: a bundle of hairs, each with a little more or less paint on it
      dab(P, bw, c, r, load) {
        const n = lim(round(bw / 2.2), 3, 7), N = sides(P, false), L = P.length - 1, base = 92 + 70 * r() + (load || 0), skew = r() - 0.5;
        for (let i = 0; i < n; i++) { const f = (i + 0.5) / n - 0.5, e = abs(f) * 2, z0 = r() * 0.16 + e * e * 0.12, z1 = 1 - r() * 0.22 - e * e * 0.14, Q = []; for (let q = 0; q <= 4; q++) { const u = go(z0, z1, q / 4) * L, m = min(L - 1, floor(u)), t = u - m; Q.push([go(P[m][0], P[m + 1][0], t) + N[m][0] * f * bw, go(P[m][1], P[m + 1][1], t) + N[m][1] * f * bw]); }
          const v = (r() - 0.5) * 0.16 + skew * f * 0.22, col = v > 0 ? mix(c, WHITE, v) : mix(c, [20, 10, 40], -v), H = lim(base + (i & 1 ? 34 : -26) + (e > 0.6 ? 30 : 0) + (r() - 0.5) * 34, 8, 250); a.lineWidth = b.lineWidth = bw / n * 1.75; a.strokeStyle = css(col); b.strokeStyle = css([H, H, H]);
          for (const g of [a, b]) { g.beginPath(); trace(g, Q); g.stroke(); } }
      },
      // turn the lamp on. thin: how much bare canvas may show
      light(thin, gloss) {
        const Ia = a.getImageData(0, 0, w, h), d = Ia.data, t = b.getImageData(0, 0, w, h).data, lo = noiseTile('low'), mi = noiseTile('mid'), fi = noiseTile('fine');
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
          if (!d[i + 3]) continue; const T = t[i], hx = (x < w - 1 ? t[i + 4] || T : T) - (x > 0 ? t[i - 4] || T : T), hy = (y < h - 1 ? t[i + w * 4] || T : T) - (y > 0 ? t[i - w * 4] || T : T), N = ((y & 511) << 9) | (x & 511);
          let L = (hx * 0.62 + hy * 0.78) * 0.0042; L = L > 0.42 ? 0.42 : L < -0.36 ? -0.36 : L; const sh = L > 0.17 ? (L - 0.17) * gloss : 0, bare = (lo[N] * 0.7 + mi[N] * 0.3 - 0.56) * 5 * thin - T * 0.004, wv = 0.86 + 0.16 * ((x + (y & 2)) & 2 ? 1 : 0) * ((y & 1) ? 1 : 0.4) + (fi[N] - 0.5) * 0.2;
          for (let q = 0; q < 3; q++) { let v = d[i + q]; if (bare > 0) v += (LINEN[q] * wv - v) * min(0.62, bare); d[i + q] = L > 0 ? v + (255 - v) * L * 0.75 + 255 * sh : v * (1 + L * 1.25); }
        }
        a.setTransform(1, 0, 0, 1, 0, 0); a.putImageData(Ia, 0, 0); giveBack(B); return A;
      }
    };
  }
  const warmer = (c, r) => { const z = r(); return z < 0.13 ? mix(c, [255, 176, 72], 0.20) : z < 0.26 ? mix(c, [84, 96, 214], 0.17) : z < 0.34 ? mix(c, [222, 84, 120], 0.14) : c; };      // broken colour: a stroke of something else here and there
  STYLES.oil = {
    drawings: 1, slides: true, shake: 0, solidFrom: 17, bold: 0.20, gap: 3.4, plain: [226, 120, 60], pad: s => 16,
    fill(j, P) {
      const { s, c, o } = j, r = dice(j.seed + 2), q = min(j.k, j.big > 1000 ? 1 : 1.5), W = ceil(ceil((j.w + 2 * j.pad) * j.k) * q / j.k), H = ceil(ceil((j.h + 2 * j.pad) * j.k) * q / j.k), E = shaky(P, true, min(2.2, s * 0.02), 60, j.seed), M = easel(W, H, q, j.pad * q, j.pad * q);
      if (s < 24) {                                  // a tiny thing is one fat blob, with a light on it
        M.under(E, c, 120); if (s > 7) { const d = s * 0.2, m = [j.w / 2, j.h / 2], arc = (a0, a1, f) => { const A = []; for (let i = 0; i <= 6; i++) { const a = go(a0, a1, i / 6); A.push([m[0] + cos(a) * j.w * f, m[1] + sin(a) * j.h * f]); } return A; }; M.dab(arc(0.1, 1.9, 0.32), d * 1.4, darker(c, 0.30), r, 20); M.dab(arc(3.3, 5.0, 0.28), d * 1.2, lighter(c, 0.5), r, 70); }
      } else {
        const f = q / 4, w3 = ceil(W / 4) + 1, h3 = ceil(H / 4) + 1, D = depth([E], w3, h3, f, j.pad).map(v => max(v, -9)), F = melt(D.slice(), w3, h3, max(1, s * f * 0.05), 2), bw = lim(s * 0.10, 4.2, 15) * max(1, j.big / 760), len = bw * 4.4, a0 = j.dir(j.w > j.h * 2.4 ? 0.06 : 0.9, 0.5), at = (x, y) => lim(round((y + j.pad) * f), 1, h3 - 2) * w3 + lim(round((x + j.pad) * f), 1, w3 - 2), R = max(6, s * 0.22);
        M.under(E, mix(darker(c, o.flat ? 0.06 : 0.14), [150, 84, 60], 0.12), 40);
        const step = bw * 0.92, S1 = []; for (let y = -step; y < j.h + step; y += step) for (let x = -step; x < j.w + step; x += step) S1.push([x + r() * step, y + r() * step, r()]); S1.sort((a, b) => a[2] - b[2]);
        const go1 = (x, y) => { const i = at(x, y), gx = (F[i + 1] - F[i - 1]) * 0.5, gy = (F[i + w3] - F[i - w3]) * 0.5, m = min(1, hypot(gx, gy) * 1.25) * exp(-max(0, D[i]) / f / (s * 0.17)), b = cos(a0) * -gy + sin(a0) * gx < 0 ? -1 : 1; return [-gy * b * m + cos(a0) * (1 - m) * 0.8, gx * b * m + sin(a0) * (1 - m) * 0.8, gx, gy, D[i] / f]; };      // go along the edge near the edge, and with the brush in the middle
        const put1 = (x, y, w1, l1, mk) => { const g0 = go1(x, y); if (g0[4] < w1 * 0.42) return; const L = [[x, y]]; for (const way of [1, -1]) { let X = x, Y = y, ux = 0, uy = 0; for (let n = 0; n < 2; n++) { const g1 = go1(X, Y), m = (hypot(g1[0], g1[1]) || 1) * way; let vx = g1[0] / m, vy = g1[1] / m; if (n && vx * ux + vy * uy < 0) { vx = -vx; vy = -vy; } ux = vx; uy = vy; const nx = X + vx * l1 / 4, ny = Y + vy * l1 / 4; if (go1(nx, ny)[4] < w1 * 0.34) break; X = nx; Y = ny; way > 0 ? L.push([X, Y]) : L.unshift([X, Y]); } }      // feel the way forwards, then backwards
          if (L.length < 3) { const m = hypot(g0[0], g0[1]) || 1, e = w1 * 0.4; L.push([x + g0[0] / m * e, y + g0[1] / m * e]); L.unshift([L[0][0] - g0[0] / m * e, L[0][1] - g0[1] / m * e]); }
          const near = exp(-g0[4] / R), t = o.flat ? 0 : lim((((x - j.w / 2) / j.w * SUN[0] + (y - j.h / 2) / j.h * SUN[1]) * 1.15) + (-(g0[2] * SUN[0] + g0[3] * SUN[1])) * near * 0.75, -1, 1); mk(L, t, w1); };
        for (const p of S1) put1(p[0], p[1], bw * (0.8 + 0.4 * r()), len * (0.7 + 0.6 * r()), (L, t, w1) => { const u = t + (r() - 0.5) * 0.34; M.dab(L, w1, warmer(u < 0 ? mix(c, darker(c, 0.52), min(1, -u * 1.05)) : mix(c, lighter(c, 0.62), min(1, u * 0.95)), r), r, t > 0.2 ? 26 : 0); });
        if (!o.flat && s > 40) for (const p of S1) if (p[2] < 0.5) put1(p[0], p[1], bw * 0.62, len * 0.7, (L, t, w1) => { if (t > 0.42 && r() < 0.7) M.dab(L, w1, lighter(c, 0.70), r, 88); });      // last of all, thick light paint where the sun hits
      }
      const A = M.light(s > 60 ? 0.55 : 0, 0.9), g = j.layer().g; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(A, 0, 0, W * j.k / q, H * j.k / q); giveBack(A);
    },
    line(j, LS, W) {                                 // a line is one long pull of the brush
      const q = j.k, w = j.layer().cv; j.layers.pop(); const M = easel(w.width, w.height, q, j.pad * q, j.pad * q), r = dice(j.seed + 7), c = j.c, say = j.kind === 'words';
      LS.forEach(P0 => { const P = P0.length < 8 ? evenly(P0, false, 1) : P0; rule(M.a, P, false, W * 0.86, css(mix(c, darker(c, 0.4), say ? 0.16 : 0.3))); rule(M.b, P, false, W * 0.86, 'rgb(70,70,70)');
        const n = max(2, round(W / 1.5)), N = sides(P, false, 2); for (let i = 0; i < n; i++) { const f = (i + 0.5) / n - 0.5, v = (r() - 0.5) * 0.18 - f * 0.18, cc = v > 0 ? mix(c, WHITE, v) : mix(c, [20, 10, 40], -v), H = lim(140 + (i & 1 ? 40 : -34) + (r() - 0.5) * 50, 10, 250), Q = P.map((p, z) => [p[0] + N[z][0] * f * W * 0.92, p[1] + N[z][1] * f * W * 0.92]); rule(M.a, Q, false, W / n * 1.5, css(cc)); rule(M.b, Q, false, W / n * 1.5, css([H, H, H])); } });
      const A = M.light(0, 0.8), g = j.layer().g; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(A, 0, 0); giveBack(A); giveBack(w);
    },
    page(g, c, W, H, k) {
      const b = c || [214, 178, 120], r = dice(29), q = 1.25, w = ceil(W * q), h = ceil(H * q), M = easel(w, h, q, 0, 0), lo = noiseTile('low'), at = (x, y) => lo[((y * 0.42 + 60 & 511) << 9) | (x * 0.42 + 30 & 511)]; M.a.fillStyle = css(mix(b, LINEN, 0.30)); M.a.fillRect(0, 0, W, H); M.b.fillStyle = 'rgb(20,20,20)'; M.b.fillRect(0, 0, W, H);
      const S1 = [], step = 31; for (let y = -step; y < H + step; y += step) for (let x = -step; x < W + step; x += step) S1.push([x + r() * step, y + r() * step, r()]); S1.sort((p, z) => p[2] - z[2]);
      for (const p of S1) { const L = [[p[0], p[1]]]; let [x, y] = p; for (let n = 0; n < 4; n++) { const e = 14, vx = (at(x, y + e) - at(x, y - e)) * 5.5 + 0.75, vy = -(at(x + e, y) - at(x - e, y)) * 5.5 + 0.10, m = hypot(vx, vy) || 1; x += vx / m * 26; y += vy / m * 26; L.push([x, y]); }      // the sky flows round soft hills of noise, like wind
        const t = (p[1] / H - 0.42) * 0.9 + (at(p[0], p[1]) - 0.5) * 1.5 + (r() - 0.5) * 0.30; M.dab(L, 27 + r() * 11, warmer(t < 0 ? mix(b, darker(b, 0.5), min(1, -t)) : mix(b, lighter(b, 0.42), min(1, t * 0.72)), r), r, 0); }
      const A = M.light(0.8, 0.5); g.imageSmoothingEnabled = true; g.drawImage(A, 0, 0, W, H); giveBack(A); corners(g, W, H, 0.20);
    }
  };
