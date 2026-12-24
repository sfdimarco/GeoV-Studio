  // CAVE: three colours of earth, a burnt stick and white clay, on a wall lit by a torch
  const CLAY = [238, 228, 206], COAL = [40, 33, 32];
  // earths, in order round the colour wheel. every colour you ask for is ground up into the nearest earth
  const EARTH = [[0, 164, 54, 32], [24, 200, 100, 40], [46, 220, 160, 58], [70, 168, 146, 60], [120, 104, 122, 70], [180, 82, 112, 108], [225, 74, 92, 118], [280, 112, 66, 92], [335, 160, 62, 62], [360, 164, 54, 32]];
  function earth(c) {
    const hi = max(c[0], c[1], c[2]), lo = min(c[0], c[1], c[2]), b = bright(c), sat = hi - lo; if (b < 0.17) return COAL; let h = 0; if (sat > 0) { if (hi === c[0]) h = 60 * ((c[1] - c[2]) / sat); else if (hi === c[1]) h = 60 * ((c[2] - c[0]) / sat + 2); else h = 60 * ((c[0] - c[1]) / sat + 4); if (h < 0) h += 360; }
    let i = 0; while (i < EARTH.length - 2 && EARTH[i + 1][0] < h) i++; const A = EARTH[i], B = EARTH[i + 1], e = mix(A.slice(1), B.slice(1), (h - A[0]) / (B[0] - A[0])), k = 0.62 + b * 0.72, dull = mix(COAL, CLAY, ease(0.12, 0.85, b));
    return mix(dull, mix(c, e.map(v => lim(v * k, 0, 250)), 0.66), ease(26, 96, sat));
  }
  // the wall. gives two pictures: the bare rock, and a see-through one with only its bumps, pits and cracks, to lay over the paint
  const wall = (W, H, c) => keep(PRINT + 'cave-wall' + W + 'x' + H + (c ? c.join() : ''), () => {
    const w = 1280, h = ceil(H / W * 1280), F = new F32(w * h), lo = noiseTile('low'), mi = noiseTile('mid'), fi = noiseTile('fine'), dim = c ? go(0.58, 1.04, ease(0.10, 0.80, bright(c))) : 0.86, base = mix([196, 146, 98], c ? earth(c) : [196, 146, 98], 0.34);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const n = lo[((y * 0.55 + 40 & 511) << 9) | (x * 0.40 + 90 & 511)], a = mi[((y & 511) << 9) | (x * 0.8 & 511)], cr = abs(lo[((y * 0.9 + n * 60 & 511) << 9) | (x * 0.5 + 200 & 511)] - 0.5); F[i] = n * 120 + a * 13 + fi[((y & 511) << 9) | (x & 511)] * 2.6 - (cr < 0.011 && a > 0.40 ? (0.011 - cr) * 900 : 0); }
    melt(F, w, h, 1, 1); const mk = () => { const cv = newCanvas(w, h), g = cv.getContext('2d'); return [cv, g, g.createImageData(w, h)]; }, [A, ga, Ia] = mk(), [B, gb, Ib] = mk(), a = Ia.data, b = Ib.data;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const p = i * 4, nx = F[x > 0 ? i - 1 : i] - F[x < w - 1 ? i + 1 : i], ny = F[y > 0 ? i - w : i] - F[y < h - 1 ? i + w : i], L = lim((nx * SUN[0] + ny * SUN[1]) * 0.17, -0.75, 0.8), tone = lo[((y * 0.7 & 511) << 9) | (x * 0.3 & 511)], g1 = fi[((y & 511) << 9) | (x & 511)], m = mi[((y & 511) << 9) | (x * 0.8 & 511)], far = hypot((x - w * 0.44) / (w * 0.66), (y - h * 0.46) / (h * 0.80)), torch = lim(1.16 - far * far * 0.62, 0.30, 1.16) * dim;
      for (let q = 0; q < 3; q++) a[p + q] = (base[q] * (0.80 + tone * 0.42) + (q === 0 ? 16 : q === 2 ? -12 : 0) * (tone - 0.5) * 2) * (1 + L * 0.85) * torch; a[p + 3] = 255;
      const pit = lim((g1 * 0.55 + (1 - m) * 0.45 - 0.575) * 9, 0, 1) * 0.62;                 // paint never got down into the pits
      if (pit > 0.12) { b[p] = a[p] * 0.86; b[p + 1] = a[p + 1] * 0.84; b[p + 2] = a[p + 2] * 0.82; b[p + 3] = 255 * min(0.72, pit + (L < 0 ? -L * 0.3 : 0)); } else if (L > 0) { b[p] = 255; b[p + 1] = 226; b[p + 2] = 178; b[p + 3] = 255 * L * 0.34 * min(1, torch); } else { b[p] = 20; b[p + 1] = 10; b[p + 2] = 8; b[p + 3] = 255 * min(0.6, -L * 0.62 + (1.16 - min(1.16, torch / dim)) * 0.42); }
    }
    ga.putImageData(Ia, 0, 0); gb.putImageData(Ib, 0, 0); return { layers: [{ cv: A }, { cv: B }] };
  });
  STYLES.cave = {
    drawings: 3, shake: 0.9, solidFrom: 12, bold: 0.19, gap: 3.1, plain: [200, 110, 50], pad: s => s < 26 ? 9 : 22,
    // rub and blow the powder on, dot by dot
    powder(j, LP, c, s) {
      const q = min(j.k, j.big > 700 ? 0.75 : 1.1), p = plate(j, q), { w, h, d } = p, D = depth(LP, w, h, q, j.pad), lo = noiseTile('low'), mi = noiseTile('mid'), fi = noiseTile('fine'), r = dice(j.seed + 6), ox = floor(r() * 512), oy = floor(r() * 512), a = j.dir(-0.5, 0.6), ca = cos(a), sa = sin(a), f = 1 / q, flat = j.o.flat, small = s < 26, blow = small ? 3 : 12, coal = mix(c, COAL, 0.62), clay = mix(c, CLAY, bright(c) > 0.7 ? 0.7 : 0.46), R = max(4, s * 0.20), vx = j.v * 3;
      for (let y = 1, i = w; y < h - 1; y++) for (let x = 0; x < w; x++, i++) {
        const dd = D[i] * f; if (dd < -blow) continue; const N = (((y + oy) & 511) << 9) | ((x + ox + vx) & 511), g1 = fi[N], m = mi[N], n = lo[N], o = i * 4;
        if (dd < 0 && !small) { const u = (g1 - 0.60) * 4 + dd / blow * 0.9 + (n - 0.42) * 0.8; if (u > 0) { d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255 * min(0.75, u * 0.9) * (1 + dd / blow); } if (dd < -1.6) continue; }      // powder that was blown past the edge
        const e = dd + (m - 0.5) * (small ? 1.4 : 5) + (g1 - 0.5) * (small ? 1 : 3), cov = lim((e + 0.9) / (small ? 1.2 : 2.6), 0, 1); if (cov <= 0) continue;
        const st = mi[((((-x * sa + y * ca) * 0.9 + 800 | 0) & 511) << 9) | ((x * ca + y * sa) * 0.15 + 900 & 511)], nx = D[i + 1] - D[i - 1] || 0, ny = (D[i + w] - D[i - w]) || 0, near = exp(-max(0, dd) / R); let k = flat || small ? 0 : ((x / w - 0.5) * SUN[0] + (y / h - 0.5) * SUN[1]) * 0.85 - (nx * SUN[0] + ny * SUN[1]) * 0.5 * near * 0.62; k += (st - 0.5) * 0.62 + (n - 0.5) * 0.34;
        const to = k < 0 ? coal : clay, u = min(k < 0 ? 0.78 : 0.62, abs(k) * 1.05); for (let z = 0; z < 3; z++) d[o + z] = c[z] + (to[z] - c[z]) * u; const A = 255 * cov * lim(0.97 + (g1 - 0.62) * (small ? 0 : 0.9), 0.7, 1); if (A > d[o + 3]) d[o + 3] = A;
      }
      p.show(); return p.l;
    },
    fill(j, P) {
      const { s, k } = j, c = earth(j.c), E = j.hand(P, true, min(2.6, s * 0.03), 60); this.powder(j, [E], c, s); if (s < 26 || (c === COAL && s < 70)) return;
      const N = sides(E, true, 3), S0 = spin(E), n = E.length, B = lim(s * 0.034, 1.8, 5), r = dice(j.seed + 8), ph = r() * 7, col = bright(c) < 0.3 ? mix(COAL, [18, 14, 16], 0.5) : COAL;      // a line with a burnt stick. it skips where the light is
      j.sheet(j.layer().g, q => { q.fillStyle = css(col, 0.92); q.beginPath(); const wd = i => { const m = N[i % n], sh = (m[0] * SUN[0] + m[1] * SUN[1]) * S0, u = i / n * 2 * PI; return max(0, B * (0.50 + 0.52 * sh + 0.34 * sin(u * 3 + ph) * sin(u * 5 + ph * 2))); }; for (let i = 0; i < n; i++) { const a = E[i], b = E[(i + 1) % n], w0 = wd(i), w1 = wd(i + 1), m0 = N[i], m1 = N[(i + 1) % n]; if (w0 + w1 < 0.3) continue; q.moveTo(a[0] + m0[0] * w0, a[1] + m0[1] * w0); q.lineTo(b[0] + m1[0] * w1, b[1] + m1[1] * w1); q.lineTo(b[0] - m1[0] * w1, b[1] - m1[1] * w1); q.lineTo(a[0] - m0[0] * w0, a[1] - m0[1] * w0); q.closePath(); } q.fill(); rubOut(q, 'tooth', 0.85, k * 0.8, 1, 1); });
    },
    line(j, LS, W) {
      const c = earth(j.c), light = bright(c) > 0.42, g = j.layer().g, E = LS.map((P, i) => j.hand(P, false, min(1.2, W * 0.08), 44, i)); if (j.kind === 'words') j.shadow(g, q => rules(q, E, W * (light ? 1.5 : 1.7), light ? 'rgb(26,14,10)' : css(CLAY)), W * 0.35 + 2, 0, 0, light ? 0.62 : 0.30);      // rub a little dark or light behind the words, so they can be read on any rock
      j.sheet(g, q => { for (const P0 of E) { const P = P0.length < 6 ? evenly(P0, false, 1) : P0; area(q, band(P, (u, i) => W * 0.46 + min(W * 0.10, 0.9) * (0.6 * sin(i * 0.9 + j.seed) + 0.4 * sin(i * 2.3))), css(c)); } rubOut(q, 'tooth', W > 4 ? 0.62 : 0.35, j.k * 0.85, 1, 1); });
      j.sheet(g, q => { rules(q, E, W * 0.55, css(light ? mix(c, CLAY, 0.4) : c, 0.92)); rubOut(q, 'dust', 0.4, j.k * 0.8, 1, 1); });
    },
    page(g, c, W, H, k) { g.imageSmoothingEnabled = true; g.drawImage(wall(g.canvas.width, g.canvas.height, c).layers[0].cv, 0, 0, W, H); },
    // the bumps of the wall come through everything, and the torch flickers
    after(g, c, W, H, k, t, base) { if (base) g.setTransform(base); g.drawImage(wall(W, H, c).layers[1].cv, 0, 0, W, H); if (S.wob > 0) { const n = floor(t * 8 + 1e-4), v = dice(n + 3)() * 0.5 + 0.5 * (0.5 + 0.5 * sin(t * 2.1)); g.fillStyle = 'rgba(30,10,0,' + (0.10 * v).toFixed(3) + ')'; g.fillRect(0, 0, W, H); } }
  };
