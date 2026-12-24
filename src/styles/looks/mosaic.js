  // ---------- MOSAIC: little tiles pressed into wet cement. first a row all round the edge, then the next row inside it, and the next ----------
  const CEMENT = [66, 60, 68], SAND = [214, 204, 186];
  // how far inside is every place? then walk along everywhere that is exactly so far in, like the lines on a map of a hill
  function hill(P, w, h, step) {
    const W = ceil(w / step) + 3, H = ceil(h / step) + 3, D = new F32(W * H), n = P.length, X = P.map(p => p[0]), Y = P.map(p => p[1]); let top = 0;
    for (let y = 0; y < H; y++) { const py = (y - 1) * step, cut = []; for (let i = 0; i < n; i++) { const a = Y[i], k = (i + 1) % n, b = Y[k]; if ((a <= py) !== (b <= py)) cut.push(X[i] + (X[k] - X[i]) * (py - a) / (b - a)); }
      for (let x = 0; x < W; x++) { const px = (x - 1) * step; let d = 1e12, ins = 0; for (const c of cut) if (c > px) ins ^= 1; for (let i = 0; i < n; i++) { const a = X[i] - px, b = Y[i] - py, q = a * a + b * b; if (q < d) d = q; } d = sqrt(d); D[y * W + x] = ins ? d : -d; if (ins && d > top) top = d; } }
    const walk = lv => {
      const next = new Map(), at = id => { const v = id & 1, c = id >> 1, x = c % W, y = floor(c / W), a = D[c] - lv, b = D[v ? c + W : c + 1] - lv, u = a / (a - b || 1); return v ? [(x - 1) * step, (y - 1 + u) * step] : [(x - 1 + u) * step, (y - 1) * step]; };
      const WAY = [[], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [2, 0], [0, 1, 2, 3], [2, 1], [1, 3], [1, 0], [0, 3], []];
      for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const c = y * W + x, m = (D[c] > lv ? 1 : 0) | (D[c + 1] > lv ? 2 : 0) | (D[c + W + 1] > lv ? 4 : 0) | (D[c + W] > lv ? 8 : 0); if (m === 0 || m === 15) continue; const E = [c * 2, (c + 1) * 2 + 1, (c + W) * 2, c * 2 + 1], q = WAY[m]; for (let i = 0; i < q.length; i += 2) next.set(E[q[i]], E[q[i + 1]]); }
      const loops = []; while (next.size) { let id = next.keys().next().value; const L = []; while (next.has(id)) { L.push(at(id)); const to = next.get(id); next.delete(id); id = to; } if (L.length > 2) loops.push(L); } return loops;
    };
    return { top, walk };
  }
  // the box of tiles. each one goes in a pile of its own shade, then every pile is painted in one go: much quicker
  function box(c, r, calm) {
    const T = new Map(), hi = [], lo = [], shine = [], hues = [mix(c, vivid(c, 1.5), 0.6), c, mix(c, [c[1], c[2], c[0]].map((v, i) => go(c[i], v, 0.17)), 0.8), mix(c, [c[2], c[0], c[1]].map((v, i) => go(c[i], v, 0.17)), 0.8)], up = (q, s) => mix(q.map(v => min(255, v * (1 + s * 0.10) + s * 4)), WHITE, s * 0.045);
    return { add(Q, l) {
        const h = floor(r() * 4), s = lim(round((l + (r() - 0.5) * (calm ? 0.45 : 0.9)) * 3), -4, 4), key = h * 16 + s + 8; let A = T.get(key); if (!A) T.set(key, A = []); A.push(Q); const cx = (Q[0][0] + Q[1][0] + Q[2][0] + Q[3][0]) / 4, cy = (Q[0][1] + Q[1][1] + Q[2][1] + Q[3][1]) / 4;
        for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], z = ((p[0] + q[0]) / 2 - cx) * SUN[0] + ((p[1] + q[1]) / 2 - cy) * SUN[1], m = hypot((p[0] + q[0]) / 2 - cx, (p[1] + q[1]) / 2 - cy) || 1; if (z / m > 0.5) hi.push([p, q]); else if (z / m < -0.5) lo.push([p, q]); }
        if (r() < 0.03) shine.push([cx, cy, Q]);
      },
      paint(g, w) {
        T.forEach((A, key) => { const s = (key & 15) - 8, q = hues[key >> 4], f = s > 0 ? up(q, s) : darker(q, -s * 0.085); g.fillStyle = css(f); g.beginPath(); for (const Q of A) trace(g, Q, true); g.fill(); });
        g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = 'rgba(255,250,230,.42)'; g.beginPath(); for (const L of hi) trace(g, L); g.stroke(); g.strokeStyle = 'rgba(16,8,34,.34)'; g.beginPath(); for (const L of lo) trace(g, L); g.stroke();
        return shine; } };
  }
  // light caught on a few tiles: they go bright from one corner. a very few get a tiny star
  function sparkle(g, S, t, c, stars) {
    S.forEach(([x, y, Q], n) => { const L = g.createLinearGradient(x + SUN[0] * t * 0.6, y + SUN[1] * t * 0.6, x - SUN[0] * t * 0.6, y - SUN[1] * t * 0.6); L.addColorStop(0, 'rgba(255,253,244,.85)'); L.addColorStop(0.55, 'rgba(255,250,232,.25)'); L.addColorStop(1, 'rgba(255,250,232,0)'); area(g, Q, L); if (n >= stars) return;
      g.fillStyle = 'rgba(255,255,255,.95)'; const a = t * 0.72, b = t * 0.09; x += SUN[0] * t * 0.2; y += SUN[1] * t * 0.2; g.beginPath(); trace(g, [[x, y - a], [x + b, y - b], [x + a, y], [x + b, y + b], [x, y + a], [x - b, y + b], [x - a, y], [x - b, y - b]], true); g.fill(); });
  }
  // tiles in a row along a line. half(d) is half the height of the row there
  function lay(B, L, close, t, long, gap, r, half, light, ends) {
    const Q = close ? L.concat([L[0]]) : L, D = lengths(Q), all = D[D.length - 1], n = max(1, round(all / long)), N = sides(close ? L : Q, close, 1); if (close) N.push(N[0]); if (ends) { const fix = (i, e) => { if (e) { const z = N[i][0] * e[0] + N[i][1] * e[1] < 0 ? -1 : 1; N[i] = [e[0] * z, e[1] * z]; } }; fix(0, ends[0]); fix(N.length - 1, ends[1]); } let a = 0; const at = d => { while (a < D.length - 2 && D[a + 1] < d) a++; const u = lim((d - D[a]) / (D[a + 1] - D[a] || 1), 0, 1); return [go(Q[a][0], Q[a + 1][0], u), go(Q[a][1], Q[a + 1][1], u), go(N[a][0], N[a + 1][0], u), go(N[a][1], N[a + 1][1], u)]; };
    for (let i = 0; i < n; i++) { const p = at(all * i / n + gap / 2), q = at(all * (i + 1) / n - gap / 2), h0 = half(all * i / n) - gap / 2, h1 = half(all * (i + 1) / n) - gap / 2, z = () => (r() - 0.5) * t * 0.09; if (h0 < 0.4 && h1 < 0.4) continue;
      B.add([[p[0] + p[2] * h0 + z(), p[1] + p[3] * h0 + z()], [q[0] + q[2] * h1 + z(), q[1] + q[3] * h1 + z()], [q[0] - q[2] * h1 + z(), q[1] - q[3] * h1 + z()], [p[0] - p[2] * h0 + z(), p[1] - p[3] * h0 + z()]], light((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, (p[3] + q[3]) / 2)); }
  }
  // sharp corners of a shape, and which way is in. tiles meet there like the corner of a picture frame
  function points(P) {
    const n = P.length, S0 = spin(P), o = [], turn = i => { const a = P[(i + n - 2) % n], b = P[i], c = P[(i + 2) % n], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], m = hypot(u[0], u[1]) || 1, q = hypot(v[0], v[1]) || 1; return [u[0] / m, u[1] / m, v[0] / q, v[1] / q]; };
    for (let i = 0; i < n; i++) { const [a, b, c, d] = turn(i), z = (a * d - b * c) * S0, f = a * c + b * d; if (z <= 0 || f > 0.86) continue; let best = true; for (const k of [-2, -1, 1, 2]) { const [e, x, y, w] = turn((i + k + n) % n), q = e * y + x * w; if (q < f - 1e-6 || (abs(q - f) < 1e-6 && k < 0)) best = false; } if (!best) continue; const m = hypot(c - a, d - b) || 1, l = min(2.6, 1 / sqrt(max(0.05, (1 + f) / 2))); o.push([P[i], (c - a) / m * l, (d - b) / m * l]); }
    return o;
  }
  const gritty = (g, w, h, a) => { g.save(); g.scale(0.7, 0.7); g.globalAlpha = a; g.fillStyle = fibres(); g.fillRect(-20, -20, w / 0.7 + 40, h / 0.7 + 40); g.restore(); };
  const glassy = c => bright(c) < 0.16 ? mix(c, [70, 74, 120], 0.30) : c;       // black tiles are black glass, so you can still see them
  // a tiny thing is one smooth pebble
  function pebble(g, P, w, h, c) { rule(g, P, true, max(3, min(w, h) * 0.14), css(CEMENT)); const L = g.createLinearGradient(0, 0, w * 0.7, h); L.addColorStop(0, css(lighter(c, 0.35))); L.addColorStop(0.45, css(c)); L.addColorStop(1, css(darker(c, 0.32))); area(g, P, L); const s = min(w, h); if (s > 7) { g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(w * 0.34, h * 0.32, s * 0.13, s * 0.08, -0.7, 0, 7); g.fill(); } }
  STYLES.mosaic = {
    drawings: 1, shake: 0, solidFrom: 1e9, bold: 0.21, gap: 4.4, pad: (s) => 9,
    fill(j, P) {
      const { s, w, h, o } = j, c = glassy(j.c), g = j.layer().g, r = dice(j.seed); if (s < 26) { pebble(g, P, w, h, c); return; }
      const want = s < 44 ? 6.6 : lim(5.6 + s * 0.036, 7.5, 13.5) * max(1, j.big / 1100), n0 = P.length, hop = max(1, floor(n0 / 420)), H = hill(hop > 1 ? P.filter((p, i) => i % hop === 0) : P, w, h, want * (s < 60 ? 0.34 : 0.5)), rows = max(1, round(H.top / want)), t = H.top / rows, gap = lim(t * 0.15, 1, 2), B = box(c, r), ox = w / 2, oy = h / 2, tips = points(P);
      rule(g, P, true, 4.4, css(CEMENT)); area(g, P, css(mix(CEMENT, darker(c, 0.35), 0.5))); for (const L of H.walk(t * 0.95)) area(g, L, css(mix(CEMENT, darker(c, 0.3), 0.55)));
      for (let k = 0; k < rows; k++) for (const L of H.walk(t * (k + 0.5))) {
        const Z = lengths(L), all = Z[Z.length - 1]; if (all < t * 1.6) { if (k === rows - 1 && L.length > 3) { const m = max(1, floor(L.length / 4)); B.add([L[0], L[m], L[min(L.length - 1, m * 2)], L[min(L.length - 1, m * 3)]].map(p => [p[0], p[1]]), 0.3); } continue; }
        const light = (x, y) => { const u = ((x - ox) / ox * SUN[0] + (y - oy) / oy * SUN[1]) * 0.62; return o.flat ? (k ? 0 : -0.4) : k ? u * 1.1 + 0.1 : u * 0.5 - 0.95; }, long = t * (0.92 + 0.12 * (k % 2)), cuts = [];
        for (const [p, x, y] of tips) { const X = p[0] + x * t * (k + 0.5), Y = p[1] + y * t * (k + 0.5); let a = 0, d = 1e9; L.forEach((q, i) => { const z = hypot(q[0] - X, q[1] - Y); if (z < d) { d = z; a = i; } }); if (d < t * 0.8 && !cuts.some(q => abs(q[0] - a) < 2)) { L[a] = [X, Y]; cuts.push([a, [x, y]]); } }
        if (cuts.length) {
          cuts.sort((a, b) => a[0] - b[0]); cuts.forEach(([a, e], i) => { const [b, f] = cuts[(i + 1) % cuts.length], S = []; for (let q = a, z = 0; z <= L.length; q = (q + 1) % L.length, z++) { S.push(L[q]); if (z && q === b) break; } if (S.length > 1) lay(B, S, false, t, long, gap, r, () => t / 2, light, [e, f]); }); continue;
        }
        // always start near the same spot, so moving things keep their tiles
        let a = 0, d = 1e9; L.forEach((p, i) => { const z = hypot(p[0] - P[0][0], p[1] - P[0][1]); if (z < d) { d = z; a = i; } });
        lay(B, L.slice(a).concat(L.slice(0, a)), true, t, long, gap, r, () => t / 2, light);
      }
      sparkle(g, B.paint(g, lim(t * 0.09, 0.7, 1.2)), t, c, s > 60 ? 3 : 1); gritty(g, w, h, 0.10);
    },
    line(j, LS, W) {
      const c = glassy(j.c), say = j.kind === 'words', g = j.layer().g, r = dice(j.seed), dark = bright(j.c) < 0.36, bed = say && dark ? SAND : say ? mix(CEMENT, [10, 8, 20], 0.5) : CEMENT; rules(g, LS, W + (say ? lim(W * 0.6, 3, 8) : min(3.4, W * 0.4 + 1)), css(bed));
      if (W < 3.2) { rules(g, LS, W, css(c)); return; }
      const rows = max(1, round(W / 13)), t = W / rows, long = lim(rows > 1 ? t : W * (say ? 1.0 : 1.5), 5, 16), gap = lim(t * 0.14, 0.8, 1.8);
      const bits = []; for (const P of LS) { let a = 0; for (let i = 1; i < P.length - 1; i++) { const x = P[i][0] - P[i - 1][0], y = P[i][1] - P[i - 1][1], u = P[i + 1][0] - P[i][0], v = P[i + 1][1] - P[i][1]; if ((x * u + y * v) / (hypot(x, y) * hypot(u, v) || 1) < 0.76) { bits.push(P.slice(a, i + 1)); a = i; } } bits.push(P.slice(a)); }      // a sharp bend is two lines
      for (const P of bits) {
        const B = box(c, r, say); if (say) { rule(g, P, false, W + gap * 0.8, css(mix(c, bed, dark ? 0.42 : 0.8))); rule(g, P, false, W * 0.94, css(mix(c, bed, dark ? 0.24 : 0.42))); } const Z = lengths(P), all = Z[Z.length - 1] || 0, e = min(W * 0.40, 12), a = P[0], b = P[min(1, P.length - 1)], y = P[P.length - 1], x = P[max(0, P.length - 2)], out = (p, q) => { const m = hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + (p[0] - q[0]) / m * e, p[1] + (p[1] - q[1]) / m * e]; };
        const Q = [out(a, all ? b : [a[0] - 1, a[1]])].concat(P, [out(y, all ? x : [y[0] + 1, y[1]])]), full = all + 2 * e, N = sides(Q, false, 1), curve = d => { const q = d < e ? e - d : d > full - e ? d - full + e : 0; return sqrt(max(0.12, 1 - pow(q / (W * 0.52), 2))); };
        if (all < W * 0.5) { const m = [(a[0] + y[0]) / 2, (a[1] + y[1]) / 2], z = W * 0.46; B.add([[m[0] - z, m[1] - z * 0.8], [m[0] + z * 0.8, m[1] - z], [m[0] + z, m[1] + z * 0.8], [m[0] - z * 0.8, m[1] + z]], 0.1); B.paint(g, 0.8); continue; }      // the dot of an i
        for (let k = 0; k < rows; k++) { const off = (k + 0.5) * t - W / 2; let run = 0; const L = Q.map((p, i) => { if (i) run += hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1]); const z = off * curve(run); return [p[0] + N[i][0] * z, p[1] + N[i][1] * z]; }); lay(B, L, false, t, long, gap, r, d => t / 2 * curve(d), (x, y, nx, ny) => say ? (dark ? -0.1 : 0.12) : j.o.flat ? 0 : (rows > 1 ? ((nx * SUN[0] + ny * SUN[1]) * (off > 0 ? 1 : off < 0 ? -1 : 0)) * 0.75 : 0)); }
        const S = B.paint(g, lim(t * 0.08, 0.6, 1.1)); if (!say) sparkle(g, S, t, c, 1);
      }
    },
    page(g, c, W, H, k) {                              // rows of tiles that run in long waves
      const b = glassy(c || [92, 150, 160]), t = 15.5, r = dice(41), B = box(b, r); g.fillStyle = css(CEMENT); g.fillRect(0, 0, W, H); const wave = (x, y) => y + 26 * sin(x * 0.0052 + y * 0.0045) + 11 * sin(x * 0.0123 - y * 0.008 + 1.7);
      for (let i = -4; i * t < H + 60; i++) { const L = []; for (let x = -30 - (i & 1) * t * 0.5 - r() * 6; x <= W + 40; x += 12) L.push([x, wave(x, i * t)]); lay(B, L, false, t, t * (0.95 + 0.4 * r()), 1.9, r, d => { const x = L[0][0] + d; return (wave(x, (i + 1) * t) - wave(x, i * t)) * 0.5; }, (x, y) => 0.42 - y / H * 0.8 + 0.35 * sin(x * 0.004 + y * 0.011)); }
      sparkle(g, B.paint(g, 1.1), t, b, 0); gritty(g, W, H, 0.14); corners(g, W, H, 0.30);
    }
  };
