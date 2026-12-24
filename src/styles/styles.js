
  // ====================================================================================
  //  THE EIGHT STYLES. each one is its own way of making a mark
  // ====================================================================================
  const STYLES = {};
  // the shadow side of a shape, as rows: the shape, take away the same shape slid towards the sun
  const shadeRows = (E, ang, gap, far, off) => rowsLess(mow(E, ang, gap, off), mow(shift(E, SUN[0] * far, SUN[1] * far), ang, gap, off));
  const lightRows = (E, ang, gap, far, off) => rowsLess(mow(E, ang, gap, off), mow(shift(E, -SUN[0] * far, -SUN[1] * far), ang, gap, off));

  const inside = (g, P) => { g.beginPath(); trace(g, P, true); g.clip(); };

  // ---------- for looks that work dot by dot: clay, glass, oil, cave ----------
  // a new layer with q real dots for each step, and its raw dots. call show() when they are filled in
  function plate(j, q, op) { const l = j.layer(op, q / j.k), w = l.cv.width, h = l.cv.height, I = l.g.createImageData(w, h); return { l, g: l.g, w, h, d: I.data, show() { l.g.putImageData(I, 0, 0); return l; } }; }
  // blur a map of numbers. three quick box blurs look like one good soft one
  function melt(F, w, h, r, times) {
    r = max(1, round(r)); const T = new F32(w * h);
    for (let n = 0; n < (times || 2); n++) {
      for (let y = 0; y < h; y++) { const o = y * w; let s = 0; for (let x = -r; x <= r; x++) s += F[o + lim(x, 0, w - 1)]; for (let x = 0; x < w; x++) { T[o + x] = s / (2 * r + 1); s += F[o + (x + r + 1 < w ? x + r + 1 : w - 1)] - F[o + (x - r > 0 ? x - r : 0)]; } }
      const S1 = new F32(w); for (let y = -r; y <= r; y++) { const o = lim(y, 0, h - 1) * w; for (let x = 0; x < w; x++) S1[x] += T[o + x]; }
      for (let y = 0; y < h; y++) { const o = y * w, a = (y + r + 1 < h ? y + r + 1 : h - 1) * w, b = (y - r > 0 ? y - r : 0) * w; for (let x = 0; x < w; x++) { F[o + x] = S1[x] / (2 * r + 1); S1[x] += T[a + x] - T[b + x]; } }
    }
    return F;
  }
  // how far it is to the edge, turned into a rounded cushion. R: how wide the soft edge is. top: how high the middle is
  function cushion(D, w, h, R, top) { const F = new F32(w * h); for (let i = 0; i < w * h; i++) { const d = D[i]; if (d > 0) { const u = d < R ? 1 - d / R : 0; F[i] = top * sqrt(1 - u * u); } } return F; }

  // ---------- CRAYON: scribble, scribble again harder, then go round the edge ----------
  // rub lines back and forth along rows. tones: a few nearly-the-same colours
  function scribble(g, R, gap, w, tones, r, long, loose, tuck) {
    const t = (tuck === undefined ? 0.36 : tuck) * w;      // start a bit inside, because the crayon has a fat tip
    const B = tones.map(() => []);
    for (const [i, a, b] of R) { let x = a + t - loose * r(); const end = max(x + 0.5, b - t + loose * r()); while (x < end) { const e = min(end, x + long * (0.6 + 0.8 * r())), y = R.y(i) + (r() - 0.5) * gap * 0.7, y2 = R.y(i) + (r() - 0.5) * gap * 0.7; B[floor(r() * tones.length)].push(R.back(x, y), R.back((x + e) / 2, (y + y2) / 2 + (r() - 0.5) * gap * 0.8), R.back(e, y2)); if (e >= end) break; x = max(x + 1, e - gap); } }
    g.lineCap = 'round'; g.lineWidth = w; B.forEach((A, n) => { g.strokeStyle = tones[n]; g.beginPath(); for (let i = 0; i < A.length; i += 3) { g.moveTo(A[i][0], A[i][1]); g.quadraticCurveTo(A[i + 1][0], A[i + 1][1], A[i + 2][0], A[i + 2][1]); } g.stroke(); });
  }
  // nobody shades a white cat with purple: pale things get a warm brown shadow
  const waxy = (c, u) => bright(c) > 0.74 && c[2] < 236 ? mix(vivid(c, 1.9), [158, 92, 58], u * 0.85) : darker(c, u);
  STYLES.crayon = {
    drawings: 3, shake: 1.1, solidFrom: 13, bold: 0.16, pad: (s) => 9,
    fill(j, P) {
      const { s, r, o, seed, k } = j, c = j.c, E = j.hand(P, true, min(1.6, s * 0.03), 60), G = k * 0.62;
      if (s < 26) {                                  // small things: press hard, round and round
        j.sheet(j.layer().g, q => { area(q, E, css(c)); rule(q, E, true, min(3, s * 0.16), css(waxy(c, 0.22))); rubOut(q, 'tooth', 0.4, G, 1, 1); }); return;
      }
      const big = max(1, j.big / 700), gap = lim(s * 0.05, 3.4, 7) * big, a = j.dir(-0.85, 0.45), g = j.layer().g;
      area(g, E, css(mix(c, CREAM, 0.42)));
      j.sheet(g, q => { scribble(q, mow(E, a, gap, 0), gap, gap * 1.7, [css(c, 0.9), css(mix(c, WHITE, 0.14), 0.8), css(waxy(c, 0.17), 0.8), css(c, 0.9)], r, 90 * big + s * 0.3, 3); rubOut(q, 'tooth', 0.9, G, 1.5, 0.9, a); });
      if (!o.flat) {
        const d = min(s * 0.30, 44);
        j.sheet(g, q => { inside(q, E); const D = css(waxy(c, 0.42), 0.62); scribble(q, shadeRows(E, a + 0.5, gap * 1.1, d, 1), gap, gap * 1.5, [D], r, 60 * big, d * 0.5); scribble(q, shadeRows(E, a + 0.15, gap * 1.1, d * 0.5, 2), gap, gap * 1.4, [css(waxy(c, 0.6), 0.6)], r, 60 * big, d * 0.35); rubOut(q, 'tooth', 0.8, G, 1.4, 0.9, a + 0.4); });
        j.sheet(g, q => { inside(q, E); scribble(q, lightRows(E, a - 0.1, gap * 1.1, d * 0.62, 1), gap, gap * 1.3, [css(lighter(c, 0.6), 0.62)], r, 60 * big, d * 0.9); rubOut(q, 'tooth', 0.9, G, 1.5, 0.9, a); });
      }
      const w = lim(s * 0.032, 2.8, 5.4);
      j.sheet(g, q => { const D = waxy(c, 0.56); rule(q, E, true, w, css(D, 0.9)); rule(q, j.hand(P, true, min(2.4, s * 0.03), 45, 1), true, w * 0.6, css(D, 0.8)); rubOut(q, 'tooth', 0.92, G * 0.85, 1, 1); });
    },
    line(j, LS, W) {
      const c = j.c, g = j.layer().g, G = j.k * 0.62; j.sheet(g, q => { LS.forEach((P, i) => { const E = j.hand(P, false, min(1.2, W * 0.12), 40, i); rule(q, E, false, W, css(c)); if (W > 5) { rule(q, shift(E, W * 0.16, W * 0.18), false, W * 0.45, css(waxy(c, 0.28), 0.8)); } }); rubOut(q, 'tooth', W > 5 ? 0.75 : 0.5, G, 1, 1); });
      if (j.kind === 'words') j.sheet(g, q => { LS.forEach((P, i) => rule(q, j.hand(P, false, W * 0.12, 30, i + 50), false, W * 0.5, css(c, 0.9))); rubOut(q, 'tooth', 0.6, G, -1, 1); });
    },
    page(g, c, W, H, k) {
      g.fillStyle = css(CREAM); g.fillRect(0, 0, W, H); const P = [[-20, -20], [W + 20, -20], [W + 20, H + 20], [-20, H + 20]], r = dice(5), cv = g.canvas;
      const sheet = fn => scratch(0, cv.width, cv.height, k, 0, 0, fn, (t, w, h) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(t, 0, 0, w, h, 0, 0, w, h); g.restore(); });
      if (c) {
        g.fillStyle = css(mix(c, CREAM, 0.30)); g.fillRect(0, 0, W, H);
        sheet(q => { scribble(q, mow(P, -0.6, 8, 0), 8, 13, [css(c, 0.85), css(mix(c, WHITE, 0.09), 0.85), css(waxy(c, 0.16), 0.85)], r, 190, 4); rubOut(q, 'tooth', 0.8, k * 0.62, 1, 1); });
        sheet(q => { scribble(q, mow([[-20, -20], [W + 20, -20], [W + 20, H * 0.30], [W * 0.5, H * 0.42], [-20, H * 0.22]], -0.25, 11, 0), 9, 12, [css(waxy(c, 0.4), 0.5)], r, 170, 60); rubOut(q, 'tooth', 0.85, k * 0.62, -1, 1); });
      } else sheet(q => { q.fillStyle = 'rgba(150,110,60,.10)'; q.fillRect(0, 0, W, H); rubOut(q, 'tooth', 1, k * 0.62, 1, 1); });
    }
  };

  // ---------- STITCH: every line is one thread. a thread has a bright top and a dark underneath ----------
  const five = c => [darker(c, 0.44), darker(c, 0.22), c, lighter(c, 0.26), lighter(c, 0.52)];   // five spools of thread
  function sew(g, T, w, spools, dull) {                    // T[n] is a list of threads [x, y, x2, y2] in spool n
    g.lineCap = 'round';
    T.forEach((A, n) => { if (!A.length) return; const c = spools[n], go1 = (dx, dy, u0, u1) => { g.beginPath(); for (const q of A) { const X = q[2] - q[0], Y = q[3] - q[1]; g.moveTo(q[0] + X * u0 + dx, q[1] + Y * u0 + dy); g.lineTo(q[0] + X * u1 + dx, q[1] + Y * u1 + dy); } g.stroke(); };
      g.lineWidth = w; g.strokeStyle = css(darker(c, 0.42)); go1(w * 0.16, w * 0.24, 0, 1);
      g.lineWidth = w * 0.80; g.strokeStyle = css(c); go1(0, 0, 0, 1);
      g.lineWidth = w * 0.30; g.strokeStyle = css(lighter(c, dull ? 0.3 : 0.55), dull ? 0.5 : 0.8); go1(-w * 0.10, -w * 0.16, 0.18, 0.72); });
  }
  STYLES.stitch = {
    drawings: 3, shake: 0.7, solidFrom: 1e9, bold: 0.17, gap: 3, pad: (s) => 14,
    under(j, g, fn) { g.save(); for (const [d, a] of [[7, 0.10], [5, 0.14], [3, 0.2]]) { g.save(); g.translate(d * 0.7, d); g.globalAlpha = a; fn(g); g.restore(); } g.restore(); },
    fill(j, P) {
      const { s, o, c } = j, r = dice(j.seed), wig = dice(j.seed + 50 + j.v), tug = 0.35 * min(3, S.wob), E = j.hand(P, true, 0, 60), g = j.layer().g, big = max(1, j.big / 1050), w = (s < 26 ? 2.5 : 3.3) * big, C = five(c), a = j.dir(s < 26 ? -0.5 : -0.35, 0.5);
      this.under(j, g, q => area(q, E, 'rgb(10,6,24)')); area(g, E, css(darker(c, 0.5)));
      const R = mow(P, a, w * 0.94, 0), T = [[], [], [], [], []], long = s < 40 ? 1e9 : 26 * big, x0 = j.w / 2, y0 = j.h / 2, bend = o.flat ? 0 : min(0.12, 9 / s) * 0;
      for (const [i, p, q] of R) {
        let x = p; const y = R.y(i), first = long > 1e8 ? 1e9 : long * (0.35 + 0.65 * (((i * 0.382) % 1 + 1) % 1)) ; let n = 0;
        while (x < q - 0.3) {
          let e = min(q, x + (n++ ? long : first) * (0.9 + 0.2 * r())); if (q - e < long * 0.22) e = q; const A = R.back(x + 0.5, y + (r() - 0.5) * 0.5 + (wig() - 0.5) * tug), B = R.back(e - 0.5, y + (r() - 0.5) * 0.5 + (wig() - 0.5) * tug);   // the same threads every time, tugged a tiny bit
          const mx = ((A[0] + B[0]) / 2 - x0) / x0, my = ((A[1] + B[1]) / 2 - y0) / y0; let l = o.flat ? 0 : -(mx * 0.62 + my * 0.78) * 1.25 + (r() - 0.5) * 0.75;
          T[o.flat ? (r() < 0.2 ? 1 : 2) : lim(round(2 + l * 1.5), 0, 4)].push([A[0], A[1], B[0], B[1]]); x = e;
        }
      }
      sew(g, T, w, C); if (s > 22) this.rope(j, g, E, true, lim(s * 0.035, 3, 4.6) * big, darker(c, 0.48));
    },
    rope(j, g, E, close, w, c) {                     // stitches in a row that lean on each other, like a rope
      const Q = close ? E.concat([E[0]]) : E, L = lengths(Q), all = L[L.length - 1], n = max(2, round(all / (w * (all < 130 ? 1.6 : 2.7)))), N = sides(Q, false), T = [[], []]; let a = 0; const at = d => { while (a < L.length - 2 && L[a + 1] < d) a++; const u = lim((d - L[a]) / (L[a + 1] - L[a] || 1), 0, 1); return [go(Q[a][0], Q[a + 1][0], u), go(Q[a][1], Q[a + 1][1], u), N[a][0], N[a][1]]; };
      const pts = []; for (let i = 0; i <= n; i++) pts.push(at(all * i / n));
      for (let i = 0; i < n; i++) { const p = pts[i], q = pts[i + 1], m = w * 0.26; T[(p[2] * SUN[0] + p[3] * SUN[1]) * spin(E) < 0 ? 1 : 0].push([p[0] + p[2] * m, p[1] + p[3] * m, q[0] - q[2] * m, q[1] - q[3] * m]); }
      sew(g, T, w, [c, lighter(c, 0.2)]);
    },
    line(j, LS, W) {
      const c = j.c, g = j.layer().g, C = five(c), say = j.kind === 'words' && bright(c) < 0.4; this.under(j, g, q => LS.forEach(P => rule(q, P, false, W, 'rgb(10,6,24)')));
      LS.forEach((P0, i) => { const P = j.hand(P0, false, 0, 50, i);
        if (W < 7) { this.rope(j, g, P, false, max(2, W), c); return; }
        rule(g, P, false, W * 0.92, css(darker(c, 0.5)));                         // satin: threads side by side across the line
        const L = lengths(P), all = L[L.length - 1], w = lim(W * 0.17, 2.1, 3.2), n = max(2, round((all + W * 0.7) / (w * 0.92))), N = sides(P, false), T = [[], [], [], [], []]; let a = 0; const r = dice(j.seed + i * 5);
        for (let q = 0; q <= n; q++) { const d = -W * 0.35 + (all + W * 0.7) * q / n, dd = lim(d, 0, all); while (a < L.length - 2 && L[a + 1] < dd) a++; const u = (dd - L[a]) / (L[a + 1] - L[a] || 1), nx = N[a][0], ny = N[a][1], out = d - dd, x = go(P[a][0], P[a + 1][0], u) + ny * out, y = go(P[a][1], P[a + 1][1], u) - nx * out, h = sqrt(max(0.05, 1 - pow(out / (W * 0.5), 2))) * W * 0.5, sl = W * 0.13;
          const t = 2 + round((abs(nx * SUN[0] + ny * SUN[1]) - 0.5) * 1.6 + (r() - 0.5) * 1.1); T[lim(t, say ? 0 : 1, say ? 2 : 4)].push([x + nx * h + ny * sl, y + ny * h - nx * sl, x - nx * h - ny * sl, y - ny * h + nx * sl]); }
        sew(g, T, w, C, say); });
    },
    page(g, c, W, H, k) {                            // cloth: threads going over and under
      const base = c ? mix(c, [120, 110, 130], 0.10) : [226, 208, 178], N = 384, p = 6, T = always('cloth', () => { const o = new F32(N * N), r = dice(21), A = [], B = [], n = N / p; for (let i = 0; i < n; i++) { A.push(r()); B.push(r()); } const f = noiseTile('fine'), m = noiseTile('mid');
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = floor(x / p), q = floor(y / p), over = (i + q) & 1, u = (x % p + 0.5) / p * 2 - 1, v = (y % p + 0.5) / p * 2 - 1, across = over ? v : u, along = over ? u : v; o[y * N + x] = (1 - across * across) * 0.30 + (1 - along * along) * 0.16 - across * 0.07 + ((over ? A[q] : B[i]) - 0.5) * 0.16 + (f[y * 512 + x] - 0.5) * 0.30 + (m[y * 512 + x] - 0.5) * 0.10 - 0.30; } return o; });
      const t = newCanvas(N, N), q = t.getContext('2d'), D = q.createImageData(N, N), d = D.data; for (let i = 0; i < N * N; i++) { const v = 1 + T[i] * 1.0; d[i * 4] = base[0] * v; d[i * 4 + 1] = base[1] * v; d[i * 4 + 2] = base[2] * v; d[i * 4 + 3] = 255; } q.putImageData(D, 0, 0);
      g.save(); g.scale(0.72, 0.72); g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(0, 0, W / 0.72, H / 0.72); g.restore(); corners(g, W, H, 0.34); giveBack(t);
    }
  };
  function corners(g, W, H, a, c) { const q = g.createRadialGradient(W * 0.46, H * 0.42, H * 0.35, W * 0.5, H * 0.5, W * 0.66); q.addColorStop(0, css(c || [14, 8, 34], 0)); q.addColorStop(1, css(c || [14, 8, 34], a)); g.fillStyle = q; g.fillRect(0, 0, W, H); }

  // ---------- PAPER: cut it out, and the white middle of the card shows at the edge ----------
  const fibres = () => always('fibres', () => { const N = 512, c = DOC.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), D = g.createImageData(N, N), f = noiseTile('fine'), m = noiseTile('mid'); for (let i = 0; i < N * N; i++) { const v = (f[i] - 0.5) * 0.9 + (m[i] - 0.5) * 0.5; D.data[i * 4] = D.data[i * 4 + 1] = D.data[i * 4 + 2] = v > 0 ? 255 : 20; D.data[i * 4 + 3] = min(255, abs(v) * 150); } g.putImageData(D, 0, 0);
    const r = dice(33); g.lineWidth = 1; for (let i = 0; i < 520; i++) { const x = r() * N, y = r() * N, a = r() * 7, l = 5 + r() * 16; g.strokeStyle = r() < 0.6 ? 'rgba(255,255,255,.17)' : 'rgba(20,10,40,.13)'; for (const X of [0, -N]) for (const Y of [0, -N]) { g.beginPath(); g.moveTo(x + X, y + Y); g.quadraticCurveTo(x + X + cos(a) * l * 0.5 + 3, y + Y + sin(a) * l * 0.5 - 3, x + X + cos(a) * l, y + Y + sin(a) * l); g.stroke(); } } return g.createPattern(c, 'repeat'); });
  // cut a shape out. z trims a little off all round
  function snip(q, P, f, z) { area(q, P, f); if (z) { q.save(); q.globalCompositeOperation = 'destination-out'; rule(q, P, true, z * 2, '#000'); q.restore(); } }
  function rules(g, LS, w, c) { g.beginPath(); for (const P of LS) trace(g, P); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.stroke(); }
  STYLES.paper = {
    drawings: 1, shake: 0, solidFrom: 1e9, bold: 0.20, gap: 3.5, pad: (s) => 34, slides: true,
    cut(j, g, draw, c, s, lift) {                    // draw(q, grow) must paint the shape in q's colours
      const far = lift * lim(s * 0.075, 1.6, 9);
      const dark = q => draw(q, 'rgb(8,4,30)'); j.shadow(g, dark, far * 1.3, far * 0.62, far, 0.40); j.shadow(g, dark, far * 0.35, far * 0.16, far * 0.26, 0.36);
      const e = lim(s * 0.017, 0.6, 1.9); draw(g, css(mix(c, [255, 253, 246], 0.88)));
      j.sheet(g, q => { draw(q, css(c)); q.globalCompositeOperation = 'source-atop'; const L = q.createLinearGradient(0, 0, j.w * 0.55 + 20, j.h + 10); L.addColorStop(0, 'rgba(255,248,220,.20)'); L.addColorStop(0.45, 'rgba(255,248,220,0)'); L.addColorStop(1, 'rgba(30,10,70,.20)'); q.fillStyle = L; q.fillRect(-9, -9, j.w + 18, j.h + 18);
        q.save(); q.setTransform(j.k * 0.8, 0, 0, j.k * 0.8, 0, 0); q.fillStyle = fibres(); q.globalAlpha = 0.30; q.translate(-(j.seed % 400), -(j.seed % 370)); q.fillRect(j.seed % 400, j.seed % 370, q.wide / j.k / 0.8 + 2, q.high / j.k / 0.8 + 2); q.restore();
        q.globalCompositeOperation = 'destination-in'; q.setTransform(j.k, 0, 0, j.k, (j.pad + e * 0.5) * j.k, (j.pad + e * 0.7) * j.k); draw(q, '#000', e * 0.55); });
    },
    facets(P, s) { const n = lim(round(P.length / lim(s * 0.016, 1.4, 3)), 14, 90), o = []; for (let i = 0; i < n; i++) o.push(P[floor(i * P.length / n)]); return o; },   // scissors cut in little straight snips
    fill(j, P) {
      const { s, c, o } = j, g = j.layer().g, E = j.kind === 'blob' && s > 40 ? this.facets(P, s) : P, d = min(s * 0.13, 22);
      if (s < 60 || o.flat) { this.cut(j, g, (q, f, z) => snip(q, E, f, z), c, s, s < 60 ? 0.8 : 1); return; }
      this.cut(j, g, (q, f, z) => snip(q, E, f, z), darker(c, 0.30), s, 1);                 // a dark sheet, and a brighter one on top nearer the sun
      const U = shift(E, SUN[0] * d, SUN[1] * d), z0 = lim(s * 0.017, 0.6, 1.9), V = shift(E, z0 * 0.9, z0 * 1.15); g.save(); inside(g, V); this.cut(j, g, (q, f, z) => { q.save(); inside(q, V); snip(q, U, f, z); q.restore(); }, c, s, 0.55); g.restore();
    },
    line(j, LS, W) { const g = j.layer().g; this.cut(j, g, (q, f, z) => rules(q, LS, W - 2 * (z || 0), f), j.c, j.kind === 'words' ? W * 3 : W * 2.4, 1); },
    page(g, c, W, H, k) {
      const b = c || [244, 226, 196]; g.fillStyle = css(b); g.fillRect(0, 0, W, H); const L = g.createLinearGradient(0, 0, W * 0.3, H); L.addColorStop(0, css(lighter(b, 0.22), 0.55)); L.addColorStop(1, css(b, 0)); g.fillStyle = L; g.fillRect(0, 0, W, H);
      const wave = (y, a, u, n) => { const P = []; for (let x = -40; x <= W + 40; x += 20) P.push([x, y + sin(x * 0.006 + n * 2.1) * a + sin(x * 0.013 + n) * a * 0.4]); P.push([W + 40, H + 60], [-40, H + 60]); const q = mix(b, c ? [120, 130, 220] : WHITE, u); g.save(); g.beginPath(); g.rect(0, y - a * 2 - 34, W, a * 4 + 50); g.clip(); softly(g, g.canvas.width, g.canvas.height, k, 0, z => area(z, P, 'rgb(8,4,30)'), 15, 0, -5, 0.36); g.restore(); area(g, P, css(q)); g.save(); g.lineWidth = 1.8; g.strokeStyle = css(mix(q, WHITE, 0.45)); g.beginPath(); trace(g, P); g.stroke(); g.restore(); };
      wave(H * 0.30, 22, 0.07, 1); wave(H * 0.52, 26, 0.15, 2); g.save(); g.scale(0.8, 0.8); g.fillStyle = fibres(); g.globalAlpha = 0.28; g.fillRect(0, 0, W * 1.3, H * 1.3); g.restore(); corners(g, W, H, 0.30);
    }
  };

  // ---------- INK: a brush that swells when you press, and thin grey washes ----------
  const INK_ = [30, 24, 38], RICE = [246, 239, 224], inky = (c, u) => mix(vivid(c, 1.12), INK_, u);
  function brush(j, g, P, half, c, seed, dry) {      // half(u, i) is half the width. the end of the stroke runs dry
    const N = sides(P, false, 3), n = P.length; j.sheet(g, q => {
      area(q, band(P, half, 3), css(c)); if (!dry) return; q.globalCompositeOperation = 'destination-out'; const r = dice(seed + 5); q.strokeStyle = '#000'; q.lineCap = 'round';
      for (let b = 0; b < 9; b++) { const f = r() * 2 - 1, u0 = 1 - dry * (0.35 + 0.65 * r()), a = floor(u0 * n); if (n - a < 3) continue; q.lineWidth = (0.10 + 0.16 * r()) * half(0.6, floor(n * 0.6)); q.beginPath(); for (let i = a; i < n; i++) { const w = half(i / (n - 1), i) * f * 0.95, x = P[i][0] + N[i][0] * w, y = P[i][1] + N[i][1] * w; i > a ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke(); }
    });
  }
  const shiftAll = (LS, x, y) => LS.map(P => shift(P, x, y));
  STYLES.ink = {
    drawings: 3, shake: 1.2, solidFrom: 15, bold: 0.17, pad: (s) => 16,
    fill(j, P) {
      const { s, c, o, seed, k } = j, g = j.layer().g, E = j.hand(P, true, min(1.6, s * 0.02), 80), dark = bright(c) < 0.2;
      if (s < 26 || (dark && s < 60)) { area(g, E, css(dark ? INK_ : inky(c, 0.02))); if (!dark && s > (bright(c) > 0.6 ? 3 : 12)) rule(g, E, true, max(0.9, s * 0.07), css(INK_, 0.85)); return; }
      area(g, E, css(RICE)); const W1 = shift(j.hand(P, true, min(5, s * 0.04), 90, 2), min(11, s * 0.06), min(11, s * 0.06));      // the colour sits a little to one side, so a sliver of bare paper is the light
      j.sheet(g, q => {                              // first wash: thin at the top, darker where the water runs down
        const L = q.createLinearGradient(0, 0, j.w * 0.5, j.h), m = inky(c, 0); L.addColorStop(0, css(mix(m, RICE, 0.34))); L.addColorStop(0.38, css(mix(m, RICE, 0.04))); L.addColorStop(1, css(inky(c, 0.14))); area(q, W1, L); q.globalCompositeOperation = 'source-atop'; rule(q, W1, true, min(5, s * 0.05), css(inky(c, 0.4), 0.35)); q.globalCompositeOperation = 'source-over'; rubOut(q, 'cloud', 0.10, k * 2.2, 1.5, 1);
        if (s > 70 && !dark) {                       // the hairs of the brush leave dry streaks
          q.globalCompositeOperation = 'destination-out'; const z = dice(seed + 21), a = j.dir(-0.35, 0.3), cx = cos(a), sy = sin(a), R = j.big * 0.5; for (let i = 0; i < 16; i++) { const o1 = (z() - 0.5) * j.big, l = R * (0.3 + 0.9 * z()), t0 = -R + z() * R * 0.5, bx = j.w / 2 - sy * o1, by = j.h / 2 + cx * o1; q.globalAlpha = 0.14 + 0.30 * z(); rule(q, bendy([[bx + cx * t0, by + sy * t0], [bx + cx * (t0 + l * 0.5), by + sy * (t0 + l * 0.5) - 6], [bx + cx * (t0 + l), by + sy * (t0 + l)]], false), false, 0.7 + 2.6 * z() * z(), '#000'); }
        }
      }, 0.94);
      if (!o.flat) {                                 // second wash, once the first is dry: the shadow side
        const d = min(s * 0.24, 46); for (const [f, a] of [[1, 0.30], [0.5, 0.34]]) j.sheet(g, q => { area(q, E, css(inky(c, 0.62))); q.globalCompositeOperation = 'destination-out'; area(q, shift(j.hand(P, true, min(5, s * 0.05), 60, 5), SUN[0] * d * f, SUN[1] * d * f), '#000'); q.globalCompositeOperation = 'source-over'; rubOut(q, 'cloud', 0.12, k * 1.1, 1, 1); }, a);
      }
      const B = lim(s * 0.048, 2.0, 9), n = E.length, S0 = spin(E), N = sides(E, true), r = dice(seed + 9), start = floor(n * 0.03), Q = []; for (let i = 0; i <= n; i++) Q.push(E[(i + start) % n]);
      const ph = r() * 9 + j.v * 0.25, half = (u, i) => { const m = N[(i + start) % n], sh = max(0, (m[0] * SUN[0] + m[1] * SUN[1]) * S0), z = min(1, u * 14 + 0.12) * min(1, (1 - u) * 9 + 0.05); const swell = 0.5 + 0.5 * sin(i / n * 2 * PI * 3 + ph) * sin(i / n * 2 * PI * 2 + ph * 1.7); return B * (0.13 + (0.16 + 0.62 * sh) * (0.35 + 1.5 * swell * swell)) * z; };   // press, lift, press
      brush(j, g, Q, (u, i) => max(0.35, half(u, i)), INK_, seed, 0.30);
    },
    line(j, LS, W) {
      const g = j.layer().g, thin = j.kind === 'line' && W < 7 && bright(j.c) > 0.7, c = thin ? INK_ : inky(j.c, bright(j.c) > 0.6 ? 0.03 : 0.20);   // a thin pale line would vanish on paper, so it is drawn in ink
      if (j.kind === 'words' && bright(j.c) > 0.5) { const d = lim(W * 0.14, 0.7, 5), A = LS.map((P, i) => j.hand(P, false, min(1.5, W * 0.1), 50, i)); rules(g, A, W * 1.05 + lim(W * 0.34, 2.2, 7), css(INK_)); rules(g, shiftAll(A, d, d * 1.3), W * 1.05 + lim(W * 0.34, 2.2, 7), css(INK_)); }      // pale words get an ink edge, or they vanish on the paper
      LS.forEach((P0, i) => { let P = j.hand(P0, false, min(1.5, W * 0.1), 50, i); if (P.length < 6) P = evenly(P, false, 0.6); const L = lengths(P), all = L[L.length - 1]; const p = j.seed + i;
        brush(j, g, P, (u, q) => W * 0.5 * (j.kind === 'words' ? 0.66 + 0.36 * sin(PI * min(1, u * 1.1)) + 0.34 * max(0, 1 - u * 5) : 0.45 + 0.62 * pow(sin(PI * lim(u * 0.86 + 0.09, 0, 1)), 0.7)) * (1 + 0.10 * sin(q * 0.5 + p)), c, j.seed + i, j.kind === 'words' ? 0 : all > W * 3 ? 0.4 : 0); });
    },
    page(g, c, W, H, k) {
      g.fillStyle = css(RICE); g.fillRect(0, 0, W, H); const cv = g.canvas, r = dice(8);
      if (c) {                                       // wide wet strokes from the top down. each one has less ink left, until it is bare paper
        const m = inky(c, 0.26); scratch(0, cv.width, cv.height, k, 0, 0, q => {
        const G = q.createLinearGradient(0, 0, W * 0.06, H * 0.80); G.addColorStop(0, css(m, 0.80)); G.addColorStop(0.28, css(m, 0.50)); G.addColorStop(0.60, css(m, 0.16)); G.addColorStop(0.9, css(m, 0)); q.fillStyle = G; q.fillRect(0, 0, W, H);
        const hair = (y, w, a, n, dry) => {           // one long pull of a wide, half dry brush
          const P = evenly(bendy([[-40, y + r() * 16], [W * 0.3, y - r() * 20], [W * 0.7, y + r() * 20], [W + 40, y - r() * 10]], false), false, 26);
          for (let i = 0; i < n; i++) { const f = i / (n - 1) - 0.5, z0 = floor(P.length * r() * dry), z1 = floor(P.length * (1 - r() * dry)), fat = w / n * (0.3 + 0.8 * r()); if (z1 - z0 < 6) continue; q.globalAlpha = a * (0.35 + 0.65 * r()); area(q, band(shift(P.slice(z0, z1), 0, f * w * (0.9 + 0.2 * r())), u => 0.2 + fat * pow(sin(PI * u), 0.6)), css(m)); }
        };
        hair(40, 104, 0.40, 44, 0.30); hair(H * 0.33, 80, 0.30, 30, 0.75); hair(H * 0.55, 60, 0.22, 20, 0.95);
        rubOut(q, 'cloud', 0.10, k * 3, 2, 1);
        }, (t, w, h) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(t, 0, 0, w, h, 0, 0, w, h); g.restore(); });
      }
      g.save(); g.scale(0.9, 0.9); g.globalAlpha = 0.22; g.fillStyle = fibres(); g.fillRect(0, 0, W * 1.2, H * 1.2); g.restore();
    }
  };

  // ---------- CHALK: the board is the shadow, the chalk is the light ----------
  const BOARD = [34, 52, 50], boardOf = c => c ? mix(mix(c, BOARD, 0.55), [16, 22, 30], 0.35) : BOARD, chalky = c => bright(c) < 0.18 ? null : mix(vivid(c, 1.45), [255, 250, 240], 0.17);
  STYLES.chalk = {
    drawings: 3, shake: 1.2, solidFrom: 15, bold: 0.16, usesPage: true, plain: [250, 246, 236], pad: (s) => 14,
    fill(j, P) {
      const { s, o, r, k, seed } = j, c = chalky(j.c), B = boardOf(j.tint), g = j.layer().g, E = j.hand(P, true, min(1.8, s * 0.025), 55), G = k * 0.8;
      if (!c) { area(g, E, css(mix(B, [6, 8, 14], 0.45))); if (s >= 26) j.sheet(g, q => { rule(q, E, true, 3, 'rgb(236,232,222)'); rubOut(q, 'dust', 0.8, G, 1, 1); }); return; }
      if (s < 26) { j.sheet(g, q => { area(q, E, css(c)); rule(q, E, true, 1.4, css(c)); rubOut(q, 'dust', 0.32, G * 0.8, 1, 1); }); return; }
      const deep = vivid(c, 1.5).map((v, i) => v * (c[0] > c[2] + 30 ? [0.84, 0.70, 0.56] : [0.70, 0.72, 0.76])[i]); area(g, E, css(mix(deep, B, 0.10)));      // rubbed in with a finger first: a deeper chalk of the same colour, so orange stays orange
      const w = lim(s * 0.16, 9, 30), a = j.dir(-0.55, 0.4), x0 = j.w / 2, y0 = j.h / 2, R = hypot(j.w, j.h) / 2;
      j.sheet(g, q => {                              // the side of the chalk: wide, streaky, bright near the sun
        const L = q.createLinearGradient(x0 + SUN[0] * R * 0.8, y0 + SUN[1] * R * 0.8, x0 - SUN[0] * R * 0.8, y0 - SUN[1] * R * 0.8); if (o.flat) L.addColorStop(0, css(c, 0.95)); else { L.addColorStop(0, css(mix(c, WHITE, 0.18), 1)); L.addColorStop(0.5, css(c, 0.92)); L.addColorStop(0.78, css(c, 0.52)); L.addColorStop(1, css(c, 0.16)); }
        q.save(); q.beginPath(); trace(q, E, true); q.clip(); scribble(q, mow(E, a, w * 0.66, 0), w * 0.22, w, [L], r, 1e4, 0); q.restore(); rubOut(q, 'dust', 0.62, G * 0.8, 2.6, 0.5, a);
      });
      if (!o.flat) j.sheet(g, q => { inside(q, E); scribble(q, lightRows(E, a, 5.5, min(s * 0.16, 24), 0), 4, 3.4, [css(mix(c, WHITE, 0.6), 0.9)], r, 50, min(s * 0.12, 16)); rubOut(q, 'dust', 0.7, G * 0.8, 1.6, 1, a); });
      j.sheet(g, q => {                              // round the edge, twice, pressing hard
        const l = lim(s * 0.032, 3, 5.6), D = mix(c, WHITE, 0.42); rule(q, E, true, l, css(D, 0.95)); rule(q, j.hand(P, true, min(3, s * 0.03), 40, 1), true, l * 0.55, css(D, 0.75)); rubOut(q, 'dust', 0.50, G * 0.55, 1, 1);
      });
      g.fillStyle = css(c, 0.5); for (let i = 0; i < min(60, j.big * 0.12); i++) { const p = E[floor(r() * E.length)], d = r() * 1.3; g.fillRect(p[0] + (r() - 0.5) * 16, p[1] + (r() - 0.3) * 16, d, d); }
    },
    line(j, LS, W) {
      const say = j.kind === 'words' && bright(j.c) < 0.36, lit = bright(j.c) < 0.24 ? null : say ? vivid(j.c, 1.2) : chalky(j.c), c = lit || mix(boardOf(j.tint), [6, 8, 14], 0.6), g = j.layer().g, G = j.k * 0.7;   // dark colours are rubbed out down to the board
      j.sheet(g, q => { LS.forEach((P, i) => rule(q, j.hand(P, false, min(1.4, W * 0.12), 40, i), false, W, css(c))); rubOut(q, 'dust', !lit ? 0.18 : W > 5 ? 0.72 : 0.45, G, 1.4, 1, 0.5); });
      if (j.kind === 'words' && lit) j.sheet(g, q => { LS.forEach((P, i) => rule(q, j.hand(P, false, W * 0.16, 30, i + 40), false, W * 0.55, css(mix(c, WHITE, say ? 0 : 0.4)))); rubOut(q, 'dust', 0.6, G, 1, 1); });
    },
    page(g, c, W, H, k) {
      const b = boardOf(c), cv = g.canvas, r = dice(14); g.fillStyle = css(b); g.fillRect(0, 0, W, H); const t = newCanvas(cv.width / 2, cv.height / 2), q = t.getContext('2d'); q.setTransform(k / 2, 0, 0, k / 2, 0, 0); q.lineCap = 'round';
      for (let i = 0; i < 26; i++) { const y = r() * H, x = r() * W, a = (r() - 0.5) * 0.7 - 0.2, l = 160 + r() * 420; rule(q, bendy([[x - cos(a) * l, y - sin(a) * l], [x, y - 30 * r()], [x + cos(a) * l, y + sin(a) * l]], false), false, 60 + r() * 60, 'rgba(226,232,226,' + (0.012 + r() * 0.028).toFixed(3) + ')'); }
      rubOut(q, 'cloud', 0.6, k * 1.2, 2, 1, -0.2); g.drawImage(t, 0, 0, W, H); giveBack(t); g.save(); g.scale(0.9, 0.9); g.globalAlpha = 0.28; g.fillStyle = fibres(); g.fillRect(0, 0, W * 1.2, H * 1.2); g.restore(); corners(g, W, H, 0.42, [4, 8, 12]);
    }
  };

  // ---------- a map of how deep inside a shape every dot is. watercolour needs it ----------
  function depth(LP, w, h, q, pad) {                  // q dots for each step. inside is plus, outside is minus
    const D = new F32(w * h), O = new F32(w * h).fill(1e4), A = 1, B = 1.4142;
    for (const P of LP) { const Y = []; for (let y = 0; y < h; y++) Y.push([]);           // each row remembers where the edge goes down and where it comes back up
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ax = (a[0] + pad) * q, ay = (a[1] + pad) * q, bx = (b[0] + pad) * q, by = (b[1] + pad) * q; if (ay === by) continue; const lo = max(0, ceil(min(ay, by) - 0.5)), hi = min(h - 1, ceil(max(ay, by) - 0.5) - 1); for (let y = lo; y <= hi; y++) Y[y].push([ax + (bx - ax) * (y + 0.5 - ay) / (by - ay), by > ay ? 1 : -1]); }
    for (let y = 0; y < h; y++) { const L = Y[y].sort((a, b) => a[0] - b[0]); let in_ = 0; for (let k = 0; k + 1 < L.length; k++) { in_ += L[k][1]; if (!in_) continue; const a = max(0, ceil(L[k][0] - 0.5)), b = min(w - 1, ceil(L[k + 1][0] - 0.5) - 1); for (let x = a; x <= b; x++) { D[y * w + x] = 1e4; O[y * w + x] = 0; } } } }
    for (const F of [D, O]) {
      for (let y = 1; y < h; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) { let v = F[i]; if (v > 0) { const a = F[i - 1] + A, b = F[i - w] + A, c = F[i - w - 1] + B, d = F[i - w + 1] + B; if (a < v) v = a; if (b < v) v = b; if (c < v) v = c; if (d < v) v = d; F[i] = v; } }
      for (let y = h - 2; y >= 0; y--) for (let x = w - 2, i = y * w + w - 2; x > 0; x--, i--) { let v = F[i]; if (v > 0) { const a = F[i + 1] + A, b = F[i + w] + A, c = F[i + w + 1] + B, d = F[i + w - 1] + B; if (a < v) v = a; if (b < v) v = b; if (c < v) v = c; if (d < v) v = d; F[i] = v; } }
    }
    for (let i = 0; i < w * h; i++) D[i] -= O[i]; return D;
  }

  // ---------- WATER: colour floats in the water and gathers at the edge as it dries ----------
  // more colour in one place means darker AND richer, the way real paint works
  function wash(j, F, w, h, q, op) {                 // F: depth map in dots. q: dots for each step
    const lift = j.layer('source-over', q / j.k), pig = j.layer('multiply', q / j.k), n = w * h, g1 = lift.g, g2 = pig.g, I1 = g1.createImageData(w, h), I2 = g2.createImageData(w, h), a = I1.data, b = I2.data, low = noiseTile('low'), mid = noiseTile('mid'), fine = noiseTile('fine');
    const c = j.c.map(v => lim(v, 9, 250)), A = c.map(v => -log(v / 255)), r = dice(j.seed + 4), ox = floor(r() * 512), oy = floor(r() * 512), vx = j.v * 2, U = op.edge, sx = 1 / w, sy = 1 / h, f = 1 / q, shade = op.flat ? 0 : 1, deep = op.deep || 0, sky = op.sky || 0, sure = op.sure;
    const bl = []; for (let i = 0; i < op.blooms; i++) bl.push([w * (0.2 + 0.6 * r()), h * (0.25 + 0.6 * r()), min(w, h) * (0.16 + 0.16 * r()) * (op.sky ? 0.42 : 1) + 6 * q]);
    // look up tables, because working out exp() for every dot is slow
    const LUT = [new U8(1024), new U8(1024), new U8(1024)]; for (let i = 0; i < 1024; i++) for (let k = 0; k < 3; k++) LUT[k][i] = 255 * exp(-A[k] * i / 341);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      let d0 = F[i] * f; if (d0 < -13) continue;
      const m = mid[(((y + oy + vx) & 511) << 9) | ((x + ox) & 511)], L = low[(((y + oy) & 511) << 9) | ((x + ox + vx) & 511)], fi = fine[((y & 511) << 9) | (x & 511)], d = d0 + (m - 0.5) * U * 2.6 + (fi - 0.5) * 1.1;
      // outside the line: wet fingers that creep into the next colour
      if (d < 0.0) { const e = (L - 0.44) * 48 + d * 1.1; if (e > 0) { const z = min(1, e * 0.09) * 0.46; a[i * 4] = 252; a[i * 4 + 1] = 249; a[i * 4 + 2] = 240; a[i * 4 + 3] = 255 * z * 0.25; b[i * 4] = LUT[0][200]; b[i * 4 + 1] = LUT[1][200]; b[i * 4 + 2] = LUT[2][200]; b[i * 4 + 3] = 255 * z; } if (d < -0.9) continue; }
      const cov = d < 0 ? 1 + d / 0.9 : 1, u = x * sx, v = y * sy;
      let D = 0.80 + deep + (L - 0.5) * 0.95 + (m - 0.5) * 0.24 + (fi - 0.5) * 0.17 + shade * ((v - 0.5) * 0.42 + (u - 0.5) * 0.26);
      if (sky) D += sky * (0.42 - v * 1.05); if (d < 9) D += (1 - d / 9) * (1 - d / 9) * 0.14; if (d < U) { const e = 1 - abs(d - U * 0.32) / (U * 0.68); if (e > 0) D += e * op.pool; }
      for (let k = 0; k < bl.length; k++) { const B = bl[k], X = x - B[0], Y = y - B[1], R = B[2], rr = X * X + Y * Y; if (rr < R * R * 2.6) { const z = sqrt(rr) + (m - 0.5) * min(R * 0.85, 26 * q) + (L - 0.5) * R * 2.2 + (fi - 0.5) * 5 * q, e = z / R; if (e < 1) { D -= 0.26 * (1 - e * e * 0.7); if (e > 0.86) D += (e - 0.86) * 3.0; } else if (e < 1.12) D += (1.12 - e) * 1.6; } }
      D = D < 0.10 ? 0.10 : D > 2.6 ? 2.6 : D; const t = (D * 341) | 0, wet = sure ? 1 : d < 20 ? 0.40 + 0.56 * sqrt(d / 20) + (L - 0.5) * 1.1 : 0.96 + (L - 0.5) * 0.10;
      a[i * 4] = 253; a[i * 4 + 1] = 250; a[i * 4 + 2] = 242; a[i * 4 + 3] = 255 * cov * (wet > 1 ? 1 : wet < 0.12 ? 0.12 : wet); b[i * 4] = LUT[0][t]; b[i * 4 + 1] = LUT[1][t]; b[i * 4 + 2] = LUT[2][t]; b[i * 4 + 3] = 255 * cov;
    }
    if (!op.flatten) { g1.putImageData(I1, 0, 0); g2.putImageData(I2, 0, 0); return; }
    for (let i = 0; i < n * 4; i += 4) {             // big shapes: work out paint and water together, so there is only one picture to lay down
      const pa = b[i + 3] / 255; if (!pa) continue; const la = a[i + 3] / 255, m = (b[i] + b[i + 1] + b[i + 2]) / 765, see = (1 - la) * (1 - pa * (1 - m)), al = 1 - see, z = la / (al || 1);
      for (let k = 0; k < 3; k++) b[i + k] = a[i + k] * z * (1 - pa * (1 - b[i + k] / 255)); b[i + 3] = 255 * al;
    }
    g2.putImageData(I2, 0, 0); const W = j.layers[1].cv; j.layers.length = 0; const o = j.layer().g; o.setTransform(1, 0, 0, 1, 0, 0); o.imageSmoothingEnabled = true; o.drawImage(W, 0, 0, w / q * j.k, h / q * j.k); giveBack(W); giveBack(lift.cv);
  }
  STYLES.water = {
    drawings: 3, shake: 1.0, solidFrom: 7, bold: 0.17, gap: 3, pad: (s) => s < 26 ? 6 : 16,
    fill(j, P) {
      const { s } = j, q = min(j.k, s < 26 ? 1.5 : j.big > 700 ? 0.75 : 1), w = max(1, ceil(ceil((j.w + 2 * j.pad) * j.k) * q / j.k)), h = max(1, ceil(ceil((j.h + 2 * j.pad) * j.k) * q / j.k)), E = j.hand(P, true, min(3, s * 0.035), 60);
      wash(j, depth([E], w, h, q, j.pad), w, h, q, { edge: lim(s * 0.06, 0.8, 4.2), pool: s < 26 ? 0.3 : 0.66, blooms: s < 60 ? 0 : s < 160 ? 1 : 3, flat: j.o.flat, sure: s < 26, flatten: j.big > 420, deep: s < 26 && bright(j.c) > 0.8 ? -0.3 : 0 });
    },
    line(j, LS, W) {
      const q = min(j.k, 1.5), w = max(1, ceil(ceil((j.w + 2 * j.pad) * j.k) * q / j.k)), h = max(1, ceil(ceil((j.h + 2 * j.pad) * j.k) * q / j.k)); const F = depth(LS.map((P, i) => band(j.hand(P, false, min(1, W * 0.06), 40, i), u => W * 0.5 * (0.88 + 0.16 * sin(u * 5 + i)))), w, h, q, j.pad);
      wash(j, F, w, h, q, { edge: lim(W * 0.16, 0.6, 1.6), pool: 0.5, blooms: 0, flat: true, sure: true, deep: bright(j.c) > 0.7 ? -0.2 : 0.35 });
    },
    page(g, c, W, H, k) {
      g.fillStyle = 'rgb(252,249,241)'; g.fillRect(0, 0, W, H);
      if (c) { const q = 0.75, w = ceil(W * q), h = ceil(H * q), F = new F32(w * h).fill(60), L = [], j = { k: q, c, v: 0, seed: 77, layer: (op) => { const cv = newCanvas(w, h), l = { cv, op, g: cv.getContext('2d') }; L.push(l); return l; } }; wash(j, F, w, h, q, { edge: 3, pool: 0, blooms: 2, flat: true, sky: 1 }); g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(L[1].cv, 0, 0, W, H); g.restore(); L.forEach(l => giveBack(l.cv)); }
      g.save(); g.scale(0.9, 0.9); g.globalAlpha = 0.30; g.globalCompositeOperation = 'multiply'; g.fillStyle = fibres(); g.fillRect(0, 0, W * 1.2, H * 1.2); g.restore();
    }
  };

  // ---------- PIXEL: a tiny picture, 320 dots wide, made big without blurring ----------
  // sixteen little families of colour. every colour you ask for is swapped for the nearest one
  const FAMILY = ['0b0a1a17142b2a2545443c66', '0e1034202660384a9c6480d0', '153a6e2d6fb855a9e8a5e0fb', '0e3a4417666b2fa08f7fe0b5', '1238301f6a3c4aa847a6dc5c', '2f33185a642494993ad6d36a', '8a4a16d08a1ef8c93cfff2a0', '6e2418b8481ff2852fffc46b', '4a1030961c3ae23e48ff8a78', '5c1a52a93470ee6a9affb5c2', '28124e5123828a48c2cf92f0', '2c162055303a8c5540c98f62', '7a3a34bf6e50f0ab78ffe0b0', '8d7458cfae7cf6e2b0fffbe8', '23263a4b50688288a0c2c8d6', '6a74a0a6b2d4e2e8f6ffffff']
    .map(s => [0, 6, 12, 18].map(i => [0, 2, 4].map(k => parseInt(s.substr(i + k, 2), 16))));
  // eyes notice the KIND of colour first (yellow, orange, blue) and how light it is second
  const eye = c => { const [r, g, b] = c.map(v => pow(v / 255, 2.2)), l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.6300 * b); return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; };
  let seen = null;
  function nearest(c) { seen = seen || FAMILY.map(F => F.map(eye)); const e = eye(c); let b = [1, 2], d = 1e9; seen.forEach((F, i) => F.forEach((q, n) => { const z = 0.30 * pow(q[0] - e[0], 2) + pow(q[1] - e[1], 2) + pow(q[2] - e[2], 2) + (n === 2 ? 0 : 0.0004); if (z < d) { d = z; b = [i, n]; } })); return b; }
  const DOTS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);   // the checkerboard that mixes two colours
  STYLES.pixel = {
    bold: 0.2,
    stamp(g, key, w, h, X, Y, paint) {               // w and h in fat dots
      const s = keep(key, () => { const cv = newCanvas(w, h), q = cv.getContext('2d'), I = q.createImageData(w, h); paint(I.data, w, h); q.putImageData(I, 0, 0); return { layers: [{ cv }] }; }), z = g.canvas.width / 320; g.setTransform(z, 0, 0, z, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(s.layers[0].cv, X, Y);
    },
    direct(g, kind, dots, x, y, w, h, c, o, W, pivot) {
      const z = g.canvas.width / 320, m = g.getTransform(), co = cos(+o.turn || 0), si = sin(+o.turn || 0), to = p => { const u = p[0] - pivot[0], v = p[1] - pivot[1], X = x + pivot[0] + u * co - v * si, Y = y + pivot[1] + u * si + v * co; return [(m.a * X + m.c * Y + m.e) / z, (m.b * X + m.d * Y + m.f) / z]; };
      const line = kind === 'line', Q = (line ? dots[0] : dots).map(to), wide = line ? max(1, W * hypot(m.a, m.b) / z) : 0, b = corner(Q, wide / 2), X0 = floor(b[0]) - 2, Y0 = floor(b[1]) - 2, w1 = min(700, ceil(b[2]) + 6), h1 = min(500, ceil(b[3]) + 6), P = Q.map(p => [round((p[0] - X0) * 4) / 4, round((p[1] - Y0) * 4) / 4]), [f, n] = nearest(c), mid = max(1, n), R = FAMILY[f];
      this.stamp(g, PRINT + 'px' + kind + f + n + '|' + w1 + 'x' + h1 + '|' + round(wide * 4) + (o.flat ? 'f' : '') + (X0 & 3) + (Y0 & 3) + '|' + P.join(';'), w1, h1, X0, Y0, (d, w, h) => {
        const M = new U8(w * h), set = (i, q) => { d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2]; d[i * 4 + 3] = 255; };
        if (line) { const E = evenly(P, false, 0.25), rr = wide / 2; if (wide < 1.8) { const A = []; for (const p of E) { const a = floor(p[0]), b = floor(p[1]), z = A[A.length - 1]; if (!z || z[0] !== a || z[1] !== b) A.push([a, b]); }
          for (let i = 0; i < A.length; i++) { const p = A[i - 1], q = A[i], u = A[i + 1]; if (p && u && p[0] !== u[0] && p[1] !== u[1] && (p[0] === q[0] || p[1] === q[1]) && (u[0] === q[0] || u[1] === q[1])) { A.splice(i, 1); i--; continue; } M[q[1] * w + q[0]] = 1; }   // no doubled up corners
        } else for (const p of E) for(let b = floor(p[1] - rr); b <= p[1] + rr; b++) for (let a = floor(p[0] - rr); a <= p[0] + rr; a++) if (hypot(a + 0.5 - p[0], b + 0.5 - p[1]) <= rr && a >= 0 && b >= 0 && a < w && b < h) M[b * w + a] = 1; }
        else { const F = depth([P], w, h, 1, 0); for (let i = 0; i < w * h; i++) M[i] = F[i] > 0 ? 1 : 0; if (min(w, h) > 14) for (let i = w; i < w * h - w; i++) if (M[i] && M[i - 1] + M[i + 1] + M[i - w] + M[i + w] < 2) M[i] = 0; }   // no lonely dots sticking out
        const s = min(w, h) - 4, K = line ? max(0, floor(wide * 0.45)) : lim(round(s * 0.36), 0, 11), edge = s > 6 || (line && wide > 4), at = (a, b) => a >= 0 && b >= 0 && a < w && b < h && M[b * w + a];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!M[i]) continue; let q = mid;
          if (edge && !(at(x - 1, y) && at(x + 1, y) && at(x, y - 1) && at(x, y + 1))) { set(i, R[(!at(x - 1, y) || !at(x, y - 1)) && at(x + 1, y) && at(x, y + 1) && mid > 1 ? mid - 1 : max(0, mid - 2)]); continue; }
          if (K > 1 && !o.flat) { let a = 0, b = 0; while (a < K && at(x + round(a * 0.62), y + round(a * 0.78))) a++; while (b < K && at(x - round(b * 0.62), y - round(b * 0.78))) b++; const dk = 1 - a / K, lt = 1 - b / K, dd = DOTS[((y + Y0 & 3) << 2) | (x + X0 & 3)] * 0.55 + 0.02; if (dk > dd + 0.05 && a <= b) q--; else if (lt > dd + 0.32 && b < a) q++; }
          set(i, R[lim(q, 0, 3)]); }
      });
    },
    words(g, say, x, y, z, c, o) {                   // each letter is up to 5 dots by 7. bigger letters get their corners rounded
      const m = g.getTransform(), q = g.canvas.width / 320, k = hypot(m.a, m.b) / q, n = lim(round(z * k / 7), 1, 12), [f, i] = nearest(c), R = FAMILY[f], b = lim(i, 1, 3), L = [];
      let W = 0; for (const ch of say) { const B = BITS[ch] || '', G = []; let lo = 5, hi = -1; for (let y = 0; y < 9; y++) { const v = parseInt(B[y] || '0', 32), r = []; for (let a = 0; a < 5; a++) { const on = (v >> (4 - a)) & 1; r.push(on); if (on) { lo = min(lo, a); hi = max(hi, a); } } G.push(r); } const w = hi < 0 ? 3 : hi - lo + 1; L.push([G.map(r => r.slice(min(lo, 4), min(lo, 4) + w)), W, w]); W += w + 1; }
      W = (W - 1) * n; const X = round((m.a * x + m.c * y + m.e) / q - W / 2), Y = round((m.b * x + m.d * y + m.f) / q - 3.5 * n);
      this.stamp(g, PRINT + 'pw' + f + b + n + say, W + 3, 10 * n + 3, X, Y, (d, w, h) => {
        const M = new U8(w * h); for (const [G0, at, wide] of L) { let G = G0, e = 1;
          while (e * 2 <= n && n % (e * 2) === 0) {    // twice as big, and shave the corners
            const N = []; for (let y = 0; y < G.length * 2; y++) N.push([]);
            G.forEach((r, y) => r.forEach((p, a) => { const u = G[y - 1] ? G[y - 1][a] : 0, dn = G[y + 1] ? G[y + 1][a] : 0, lf = r[a - 1] || 0, rt = r[a + 1] || 0; N[y * 2][a * 2] = lf === u && lf !== dn && u !== rt ? u : p; N[y * 2][a * 2 + 1] = u === rt && u !== lf && rt !== dn ? rt : p; N[y * 2 + 1][a * 2] = dn === lf && dn !== rt && lf !== u ? lf : p; N[y * 2 + 1][a * 2 + 1] = rt === dn && rt !== u && dn !== lf ? rt : p; })); G = N; e *= 2; }
          const s = n / e; for (let y = 0; y < 9 * n; y++) for (let a = 0; a < wide * n; a++) if (G[floor(y / s)][floor(a / s)]) M[y * w + at * n + a] = 1; }
        const set = (x, y, c) => { const i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }, sh = max(1, floor(n / 2)); if (b > 1) for (let y = 0; y + sh < h; y++) for (let x = 0; x + sh < w; x++) if (M[y * w + x]) set(x + sh, y + sh, R[0]); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (M[y * w + x]) set(x, y, R[y < 3 * n && b === 2 ? 3 : b]);
      });
    },
    page(g, c, W, H, k) {
      const [f, n] = nearest(c || [32, 38, 96]), R = FAMILY[f], w = 320, h = ceil(H / 4), cv = newCanvas(w, h), q = cv.getContext('2d'), I = q.createImageData(w, h), d = I.data, lo = max(0, n - 1), hi = min(3, n + 1);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = lo + (hi - lo) * pow(y / h, 1.25) * 0.95, a = floor(v), z = v - a, u = lim((z - 0.5) * 2.2 + 0.5, 0, 1), s = R[min(3, a + (u > DOTS[(y & 3) << 2 | (x & 3)] ? 1 : 0))], i = (y * w + x) * 4; d[i] = s[0]; d[i + 1] = s[1]; d[i + 2] = s[2]; d[i + 3] = 255; }
      q.putImageData(I, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, W, h * 4); giveBack(cv);
    }
  };

  // ---------- NEON: glass tubes full of light, on a brick wall at night ----------
  const glowing = c => { const hi = max(c[0], c[1], c[2]), lo = min(c[0], c[1], c[2]); if (hi < 70) return [120, 214, 255]; if (hi - lo < 42) return [226, 236, 255]; const o = c.map(v => { const u = (v - lo) / (hi - lo); return 255 * pow(u, 0.85) * 0.90 + 26; }); return mix(o, WHITE, max(0, 0.42 - bright(o)) * 0.9); };
  STYLES.neon = {
    drawings: 1, shake: 0, solidFrom: 27, bold: 0.125, gap: 3.4, plain: [255, 80, 160], pad: (s) => s < 31 ? 38 : 64,
    halo(j, fn, a) {                                 // light spills out. drawing it tiny then making it big is a free blur
      const l = j.layer('lighter', 0.125), g = l.g; g.globalAlpha = 1; fn(g, 24, 0.10 * a); fn(g, 13, 0.20 * a); fn(g, 6, 0.42 * a); const W = l.cv.width, H = l.cv.height;
      for (let i = 0; i < 2; i++) scratch(1, ceil(W / 2), ceil(H / 2), 1, 0, 0, q => q.drawImage(l.cv, 0, 0, ceil(W / 2), ceil(H / 2)), (t, w, h) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.drawImage(t, 0, 0, w, h, 0, 0, W, H); g.restore(); });
      l.live = seed => { if (S.wob <= 0) return 1; const n = floor(clock() * 8 + 1e-4), r = dice(n * 7 + seed)(); return r < 0.03 ? 0.62 : 0.90 + 0.10 * r; };   // the light buzzes a little
      return l;
    },
    tube(g, P, close, w, c) { rule(g, P, close, w * 1.28, css(mix(c, NIGHT, 0.62))); rule(g, P, close, w, css(c)); rule(g, P, close, w * 0.60, css(mix(c, WHITE, 0.55))); rule(g, P, close, w * 0.28, css(mix(c, WHITE, 0.96))); },
    cap(g, p, q, w) { const x = p[0] - q[0], y = p[1] - q[1], m = hypot(x, y) || 1, u = x / m, v = y / m; rule(g, [[p[0] - u * w * 0.3, p[1] - v * w * 0.3], [p[0] + u * w * 0.45, p[1] + v * w * 0.45]], false, w * 1.3, 'rgb(34,30,52)'); rule(g, [[p[0] - u * w * 0.3 - v * w * 0.3, p[1] - v * w * 0.3 + u * w * -0.3], [p[0] + u * w * 0.5 - v * w * 0.3, p[1] + v * w * 0.5 - u * w * 0.3]], false, w * 0.35, 'rgba(170,176,210,.6)'); },
    fill(j, P) {
      const { s, o } = j, c = glowing(j.c);
      if (s < 31 && j.big < 60) { this.halo(j, (q, w, a) => { area(q, P, css(c, a)); rule(q, P, true, w * 0.6, css(c, a)); }, 0.8); const l = j.layer().g; area(l, P, css(c)); if (s > 5) { rule(l, P, true, s * 0.12, css(mix(c, WHITE, 0.3))); const m = P.map(p => [j.w / 2 + (p[0] - j.w / 2) * 0.62, j.h / 2 + (p[1] - j.h / 2) * 0.62]); area(l, m, css(mix(c, WHITE, 0.85))); } return; }
      const w = lim(min(j.w, j.h) * 0.045, 3.6, 6.0), n = P.length;
      let low = 0; for (let i = 0; i < n; i++) if (P[i][1] * 2 + P[i][0] * 0.3 > P[low][1] * 2 + P[low][0] * 0.3) low = i; const L0 = lengths(P), all = L0[n - 1], gapN = all > 170 ? max(1, round(w * 2.6 / (all / n))) : 0, Q = []; for (let i = 0; i <= n - gapN; i++) Q.push(P[(low + i + ceil(gapN / 2)) % n]);
      const H = this.halo(j, (q, z, a) => rule(q, Q, false, w + z * 1.5, css(c, a)), 1); j.layers.pop(); const t = j.layer().g, glow = () => t.drawImage(H.cv, -j.pad, -j.pad, H.cv.width / H.res / j.k, H.cv.height / H.res / j.k);
      j.shadow(t, q => area(q, P, 'rgb(2,0,14)'), 11, 4, 8, 0.6); glow(); area(t, P, css(mix(NIGHT, c, 0.07), 0.93));      // a dark glass back, so you can tell what is in front
      t.save(); inside(t, P); const L = t.createLinearGradient(0, 0, j.w * 0.7, j.h); L.addColorStop(0, css(c, o.flat ? 0.10 : 0.24)); L.addColorStop(0.55, css(c, 0.09)); L.addColorStop(1, css(c, 0.03)); area(t, P, L); t.globalCompositeOperation = 'lighter'; glow(); t.globalCompositeOperation = 'source-over';
      if (!o.flat && s > 90) (j.big > 700 ? [[30, 0.62], [70, 0.40], [118, 0.24]] : [[13, 0.5]]).forEach(([d, a], i) => {   // thin dim tubes inside make it look round. a hill gets three
        const X = j.big > 700 ? shift(P, -SUN[0] * d * 0.5, d) : shift(P, SUN[0] * d, SUN[1] * d), D = mix(c, NIGHT, 1 - a), z = w * (0.55 - i * 0.08); t.globalAlpha = 0.9; rule(t, X, true, z * 1.4, css(mix(D, NIGHT, 0.5))); rule(t, X, true, z, css(D)); rule(t, X, true, z * 0.35, css(mix(D, WHITE, 0.45))); t.globalAlpha = 1; });
      t.restore();
      this.tube(t, Q, false, w, c); if (gapN) { this.cap(t, Q[0], Q[2], w); this.cap(t, Q[Q.length - 1], Q[Q.length - 3], w); } giveBack(H.cv);
    },
    line(j, LS, W) { const c = j.kind === 'words' ? mix(glowing(j.c), WHITE, 0.30) : glowing(j.c), w = min(W, 8.5); this.halo(j, (q, z, a) => LS.forEach(P => rule(q, P, false, w + z, css(c, a))), 0.95); const t = j.layer().g; LS.forEach(P => this.tube(t, P, false, w, c)); },
    page(g, c, W, H, k) {
      const b = c ? mix(c, NIGHT, 0.62) : [30, 22, 56], r = dice(12), bw = 64, bh = 24; g.fillStyle = css(mix(b, [4, 2, 16], 0.62)); g.fillRect(0, 0, W, H);
      for (let y = 0, n = 0; y < H; y += bh, n++) for (let x = n & 1 ? -bw / 2 : 0; x < W; x += bw) { const q = mix(b, r() < 0.5 ? [8, 4, 24] : [70, 50, 110], r() * 0.30), X = x + 1.6 + r(), Y = y + 1.6 + r() * 0.8, w = bw - 3.6, h = bh - 3.4; g.fillStyle = css(q); g.fillRect(X, Y, w, h); g.fillStyle = css(mix(q, [150, 140, 200], 0.16)); g.fillRect(X, Y, w, 1.3); g.fillStyle = css(mix(q, [0, 0, 8], 0.4)); g.fillRect(X, Y + h - 1.6, w, 1.6); }
      g.save(); g.globalAlpha = 0.5; g.fillStyle = fibres(); g.fillRect(0, 0, W, H); g.restore(); corners(g, W, H, 0.66, [4, 2, 16]);
    }
  };
