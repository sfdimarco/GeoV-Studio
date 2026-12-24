  // ---------- SCOPE: an old vector screen. one thin beam draws every line, and it glows brighter where it has to slow down and turn ----------
  const GLASS = [5, 9, 11], PHOS = [120, 255, 170];
  // every colour becomes a light. dark colours are turned up, because a beam cannot draw black
  const beam = c => { const hi = max(c[0], c[1], c[2]), lo = min(c[0], c[1], c[2]); if (hi - lo < 38 || hi < 60) return hi < 90 ? [96, 206, 255] : [214, 244, 255]; const o = c.map(v => 36 + 219 * pow((v - lo) / (hi - lo), 0.9)); return mix(o, WHITE, max(0, 0.50 - bright(o)) * 0.7); };
  // keep only the corners that matter, so a round thing becomes a few straight lines
  function corners_(P, close, tol) {
    const n = P.length, keepIt = new U8(n + 1), Q = close ? P.concat([P[0]]) : P, m = Q.length, S = []; let far = 0; if (close) { let d = 0; Q.forEach((p, i) => { const z = hypot(p[0] - Q[0][0], p[1] - Q[0][1]); if (z > d) { d = z; far = i; } }); S.push([0, far], [far, m - 1]); keepIt[far] = 1; } else S.push([0, m - 1]); keepIt[0] = keepIt[m - 1] = 1;
    while (S.length) { const [a, b] = S.pop(); if (b - a < 2) continue; const x = Q[b][0] - Q[a][0], y = Q[b][1] - Q[a][1], l = hypot(x, y) || 1; let d = 0, k = a; for (let i = a + 1; i < b; i++) { const z = abs((Q[i][0] - Q[a][0]) * y - (Q[i][1] - Q[a][1]) * x) / l; if (z > d) { d = z; k = i; } } if (d > tol) { keepIt[k] = 1; S.push([a, k], [k, b]); } }
    const o = []; for (let i = 0; i < (close ? n : m); i++) if (keepIt[i]) o.push(Q[i]); return o;
  }
  // where the beam stops for a moment: both ends, sharp turns, and now and then on a long bend
  function stops(LS, close, apart) {
    const o = []; for (const P of LS) { const n = P.length; let last = null; P.forEach((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], end = !close && (i === 0 || i === n - 1), x = p[0] - a[0], y = p[1] - a[1], u = b[0] - p[0], v = b[1] - p[1], sharp = end || (x * u + y * v) / (hypot(x, y) * hypot(u, v) || 1) < 0.72; if (!sharp && last && hypot(p[0] - last[0], p[1] - last[1]) < apart) return; if (!sharp && apart > 1e3) return; o.push(p); last = p; }); } return o;
  }
  // a glow is the same line again, fatter and fainter. then the thin bright line, then a hot white dot at each corner
  function shine(g, LS, close, w, c, a, hot, apart) {
    const go1 = (z, col) => { g.beginPath(); for (const P of LS) trace(g, P, close); g.lineWidth = z; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(); };
    go1(w + 15, css(c, 0.05 * a)); go1(w + 8, css(c, 0.09 * a)); go1(w + 3.4, css(c, 0.22 * a)); go1(w, css(mix(c, WHITE, 0.28), a)); if (!hot) return; const D = stops(LS, close, apart || 15);
    g.fillStyle = css(c, 0.26 * a); g.beginPath(); for (const p of D) { g.moveTo(p[0] + w * 2.3, p[1]); g.arc(p[0], p[1], w * 2.3, 0, 7); } g.fill(); g.fillStyle = css(mix(c, WHITE, 0.85), a); g.beginPath(); for (const p of D) { g.moveTo(p[0] + w * hot, p[1]); g.arc(p[0], p[1], w * hot, 0, 7); } g.fill();
  }
  STYLES.scope = {
    drawings: 2, shake: 0.5, solidFrom: 15, bold: 0.062, gap: 3.6, plain: PHOS, pad: (s) => s < 26 ? 14 : 20,
    fill(j, P) {
      const { s, w, h, o, r } = j, c = beam(j.c), g = j.layer().g, dim = bright(j.c) < 0.2;
      if (s < 9) { const R = max(1, s / 2), x = w / 2, y = h / 2, G = g.createRadialGradient(x, y, 0, x, y, R + 7); G.addColorStop(0, css(c, 0.8)); G.addColorStop(R / (R + 7), css(c, 0.35)); G.addColorStop(1, css(c, 0)); g.fillStyle = G; g.fillRect(x - R - 8, y - R - 8, 2 * R + 16, 2 * R + 16); area(g, P, css(mix(c, WHITE, 0.7))); return; }
      const E = corners_(j.hand(P, true, 0, 80), true, lim(s * 0.018, 0.5, 2.6)), wide = lim(1.1 + s * 0.006, 1.3, 2.1);
      area(g, E, css(mix(GLASS, c, dim ? 0 : 0.045)));                                 // black glass inside, so you can tell what is in front
      if (s < 26) { if (!dim) area(g, E, css(c, bright(j.c) > 0.7 ? 0.75 : 0.30)); shine(g, [E], true, 1.2, c, 0.95, 0); return; }
      g.save(); inside(g, E); const thin = (R, a) => { g.beginPath(); for (const [i, x, y] of R) { const p = R.back(x, R.y(i)), q = R.back(y, R.y(i)); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } g.lineWidth = 3; g.strokeStyle = css(c, a * 0.22); g.stroke(); g.lineWidth = 0.9; g.strokeStyle = css(c, a); g.stroke(); };
      if (!o.flat && !dim) { if (j.big > 700) { thin(mow(E, PI / 2 + 0.18, 74, 0), 0.24); for (const d of [26, 62, 108]) { g.globalAlpha = 0.34 - d * 0.0016; rule(g, shift(E, 0, d), true, 1, css(c)); } g.globalAlpha = 1; } else if (s > 40) thin(shadeRows(E, j.dir(-0.85), lim(s * 0.055, 6, 10), min(s * 0.24, 44), 0), 0.46); }
      if (!dim) for (const [d, a] of [[2.6, 0.30], [5.4, 0.17], [8.6, 0.09]]) rule(g, shift(E, d * 0.9, d * 0.5), true, 1.3, css(c, a));      // the last few drawings, still fading
      g.restore(); shine(g, [E], true, wide, c, dim ? 0.7 : 1, 1.15);
    },
    line(j, LS, W) {
      const say = j.kind === 'words', g = j.layer().g, c = beam(j.c), L = LS.map((P, i) => corners_(j.hand(P, false, 0, 60, i), false, say ? lim(W * 0.10, 0.12, 0.9) : lim(W * 0.12, 0.35, 1.4))); if (say) rules(g, L, W + 13, css(GLASS, 0.62));
      if (W >= 6.5 && !say) { const B = L.map((P, i) => corners_(band(evenly(P, false, 4), () => W / 2), true, 0.7)); for (const E of B) area(g, E, css(mix(GLASS, c, 0.06))); shine(g, B, true, 1.3, c, 1, 1.1); return; }
      shine(g, L, false, say ? lim(W, 1.5, 5) : lim(W * 0.5, 1, 2.4), say ? mix(c, WHITE, 0.30) : c, 1, say ? 0.85 : 1.1, say ? 1e9 : 0);
    },
    page(g, c, W, H, k) {
      const t = c ? mix(PHOS, beam(c), 0.75) : PHOS; g.fillStyle = css(mix(GLASS, t, 0.035)); g.fillRect(0, 0, W, H); const G = g.createRadialGradient(W * 0.5, H * 0.48, 0, W * 0.5, H * 0.5, W * 0.6); G.addColorStop(0, css(t, 0.10)); G.addColorStop(1, css(t, 0)); g.fillStyle = G; g.fillRect(0, 0, W, H);
      // the glass bulges, so the grid bulges too
      const bulge = (x, y) => { const u = (x - W / 2) / (W / 2), v = (y - H / 2) / (H / 2), q = 1 - 0.055 * (u * u + v * v); return [W / 2 + u * q * W * 0.535, H / 2 + v * q * H * 0.535]; }, grid = (a, z) => { g.beginPath(); for (let x = 0; x <= W; x += 80) { const P = []; for (let y = 0; y <= H; y += 30) P.push(bulge(x, y)); trace(g, P); } for (let y = 0; y <= H; y += 80) { const P = []; for (let x = 0; x <= W; x += 32) P.push(bulge(x, y)); trace(g, P); } g.lineWidth = z; g.strokeStyle = css(t, a); g.stroke(); }; grid(0.035, 4); grid(0.13, 1);
      g.fillStyle = css(t, 0.30); g.beginPath(); for (let x = 0; x <= W; x += 80) for (let y = 0; y <= H; y += 80) { const p = bulge(x, y); g.moveTo(p[0] + 1.2, p[1]); g.arc(p[0], p[1], 1.2, 0, 7); } g.fill();
      // the dark frame round the glass, and a window shining on it
      corners(g, W, H, 0.62, [0, 1, 2]); const m = 14, F = [], f = (x, y, u, v) => { for (let i = 0; i < 24; i++) { const z = i / 24; F.push([x + (u - x) * z, y + (v - y) * z]); } }; f(0, 0, W, 0); f(W, 0, W, H); f(W, H, 0, H); f(0, H, 0, 0); const I = F.map(p => { const u = (p[0] - W / 2) / (W / 2), v = (p[1] - H / 2) / (H / 2), q = 1 - 0.020 * u * u * v * v * 2; return [W / 2 + u * q * (W / 2 - m * abs(u) + m * 0.5 * (1 - v * v) * abs(u)), H / 2 + v * q * (H / 2 - m * abs(v) + m * 0.5 * (1 - u * u) * abs(v))]; });
      g.beginPath(); g.rect(-2, -2, W + 4, H + 4); trace(g, I, true); g.fillStyle = 'rgb(1,2,3)'; g.fill('evenodd'); rule(g, I, true, 1.4, css(t, 0.22)); const S = g.createLinearGradient(0, 0, W * 0.34, H * 0.5); S.addColorStop(0, 'rgba(220,240,255,.075)'); S.addColorStop(1, 'rgba(220,240,255,0)'); g.save(); inside(g, I); g.fillStyle = S; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.42, 0); g.quadraticCurveTo(W * 0.20, H * 0.25, W * 0.10, H * 0.8); g.lineTo(0, H * 0.8); g.fill(); g.restore();
    }
  };
