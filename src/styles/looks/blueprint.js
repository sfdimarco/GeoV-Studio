  // ---------- BLUEPRINT: a plan for building the thing. only white lines on blue paper: how thick, and which way the hatching runs, tells you the colour ----------
  const PLAN = [22, 62, 128], LINE = [238, 246, 255], FAINT = [142, 184, 232];
  const planOf = c => c ? mix(PLAN, mix(c, [10, 30, 80], 0.35), 0.16) : PLAN;
  // every colour has its own hatching: red leans one way, blue the other, and dark colours have more of it
  const hueAt = c => { const hi = max(c[0], c[1], c[2]), d = hi - min(c[0], c[1], c[2]); if (d < 26) return -1; const h = hi === c[0] ? (c[1] - c[2]) / d : hi === c[1] ? 2 + (c[2] - c[0]) / d : 4 + (c[0] - c[1]) / d; return (h * 60 + 360) % 360; };
  const leanOf = c => { const h = hueAt(c); return h < 0 ? -PI / 4 : h < 20 || h > 330 ? -0.60 : h < 42 ? -0.95 : h < 70 ? -1.30 : h < 165 ? 0.62 : h < 262 ? 0.98 : 1.32; };
  // a ruled line: it goes a bit too far at both ends, and is a bit darker where the pen stopped
  const ruled = (g, a, b, over) => { const x = b[0] - a[0], y = b[1] - a[1], m = hypot(x, y) || 1, u = x / m * over, v = y / m * over; g.moveTo(a[0] - u, a[1] - v); g.lineTo(b[0] + u, b[1] + v); };
  const hatch = (g, R, w, col, r, miss) => { g.beginPath(); for (const [i, a, b] of R) { if (r() < miss) continue; const p = R.back(a + 0.8, R.y(i)), q = R.back(b - 0.8, R.y(i)); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } g.lineWidth = w; g.lineCap = 'butt'; g.strokeStyle = col; g.stroke(); };
  // little numbers, like the ones on a real plan
  const note = (g, say, x, y, size, col, turn) => { const T = writing(say, size, 3.4); g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.translate(-T.w / 2, -size / 2); g.beginPath(); for (const L of T.letters) for (const s of L) trace(g, s); g.lineWidth = size * 0.12; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(); g.restore(); return T.w; };
  const arrow = (g, x, y, dx, dy) => { g.moveTo(x, y); g.lineTo(x + dx * 7 - dy * 2.4, y + dy * 7 + dx * 2.4); g.lineTo(x + dx * 7 + dy * 2.4, y + dy * 7 - dx * 2.4); g.closePath(); };
  function bends(P) {                                  // the corners of a shape made of straight sides
    const n = P.length, o = [], turn = i => { const a = P[(i + n - 2) % n], b = P[i % n], c = P[(i + 2) % n], x = b[0] - a[0], y = b[1] - a[1], u = c[0] - b[0], v = c[1] - b[1]; return (x * u + y * v) / (hypot(x, y) * hypot(u, v) || 1); };
    for (let i = 0; i < n; i++) { const f = turn(i); if (f > 0.90) continue; let top = true; for (const k of [-2, -1, 1, 2]) { const q = turn(i + k + n); if (q < f - 1e-6 || (abs(q - f) < 1e-6 && k < 0)) top = false; } if (top) o.push(i); } return o;
  }
  STYLES.blueprint = {
    drawings: 2, shake: 0.35, solidFrom: 15, bold: 0.125, gap: 3.8, usesPage: true, plain: [240, 246, 255], pad: (s, kind) => kind === 'words' ? 10 : s < 26 ? 8 : s < 60 ? 18 : 30,
    fill(j, P) {
      const { s, w, h, o, k } = j, c = j.c, g = j.layer().g, b = bright(c), base = planOf(j.tint), E = j.hand(P, true, min(0.7, s * 0.01), 90), r = dice(j.seed), thick = lim(1.3 + (1 - b) * 2.0, 1.3, 3) * lim(0.7 + s / 260, 0.75, 1.25), body = b < 0.2 ? mix(base, [4, 14, 44], 0.62) : mix(base, LINE, lim((b - 0.45) * 0.26, 0, 0.13));
      if (s < 26) { area(g, E, css(b < 0.2 ? body : mix(base, LINE, 0.30 + b * 0.68))); if (s > 5) rule(g, E, true, max(1, min(1.6, s * 0.1)), css(LINE)); return; }
      const lean = typeof o.dir === 'number' ? o.dir : leanOf(c), gap = lim(4 + s * 0.012, 4.2, 6.4) * max(1, j.big / 1000), cx = w / 2, cy = h / 2, at = bends(P), box = at.length > 2 && at.length < 9 && s >= min(w, h) * 0.8, round_ = j.kind === 'blob';
      area(g, E, css(body)); if (b > 0.2) { g.save(); inside(g, E); const L = g.createRadialGradient(w * 0.3, h * 0.26, 0, w * 0.4, h * 0.4, max(w, h) * 0.8); L.addColorStop(0, css(LINE, o.flat ? 0.04 : 0.10)); L.addColorStop(1, css(LINE, 0)); g.fillStyle = L; g.fillRect(0, 0, w, h); g.restore(); }
      j.sheet(g, q => {
        // the thin lines you draw first, to find where things go. they cross at the corners and run on
        q.lineCap = 'butt'; q.strokeStyle = css(FAINT, 0.62); q.lineWidth = 0.9; q.beginPath();
        if (box) at.forEach((a, i) => { const p = P[a], z = P[at[(i + 1) % at.length]]; if (hypot(z[0] - p[0], z[1] - p[1]) > 24) ruled(q, p, z, min(22, 8 + s * 0.08)); }); q.stroke();
        if (s > 44 && j.big < 520) {                   // the middle: a long dash, a short dash
          q.save(); q.setLineDash([13, 4, 3, 4]); q.beginPath(); const e = min(16, 7 + s * 0.05); q.moveTo(cx, cy); q.lineTo(cx, -e); q.moveTo(cx, cy); q.lineTo(cx, h + e); q.moveTo(cx, cy); q.lineTo(-e, cy); q.moveTo(cx, cy); q.lineTo(w + e, cy); if (!box) { q.strokeStyle = css(FAINT, 0.42); q.stroke(); } q.restore();
        }
        if (o.flat) { if (b < 0.7 && b > 0.2) hatch(q, mow(E, lean, gap * 1.6, 0), 0.8, css(FAINT, 0.45), r, 0); }
        else {
          const d = min(s * 0.26, 52); if (b > 0.2 && b < 0.62) hatch(q, mow(E, lean, gap * (b < 0.4 ? 1.3 : 2.1), 0), 0.8, css(FAINT, 0.40), r, 0);
          hatch(q, shadeRows(E, lean, gap, d, 0), 1.05, css(LINE, 0.78), r, 0.02); hatch(q, shadeRows(E, lean + 1.15, gap, d * 0.46, 0), 0.95, css(LINE, 0.66), r, 0.02);
        }
      });
      // the real line, on top: thicker on the side away from the light
      j.sheet(g, q => { rule(q, E, true, thick, css(LINE)); if (!o.flat && s > 40) { const S0 = spin(E), N = sides(E, true, 2), n = E.length; q.beginPath(); let on = false; for (let i = 0; i <= n; i++) { const m = i % n, dark = (N[m][0] * SUN[0] + N[m][1] * SUN[1]) * S0 > 0.25; if (dark) on ? q.lineTo(E[m][0], E[m][1]) : q.moveTo(E[m][0], E[m][1]); on = dark; } q.lineWidth = thick * 1.7; q.strokeStyle = css(LINE); q.lineCap = 'round'; q.stroke(); } });
      if (s > 44 && j.big < 520 && !box) { g.beginPath(); g.strokeStyle = css(LINE, 0.9); g.lineWidth = 1.1; g.moveTo(cx - 6, cy); g.lineTo(cx + 6, cy); g.moveTo(cx, cy - 6); g.lineTo(cx, cy + 6); g.stroke(); }
      if (round_ && s > 118 && !o.flat && j.big < 700) {      // how wide is it? an arrow each side, and the number
        const y = -20, T = String(round(w)); g.strokeStyle = g.fillStyle = css(FAINT, 0.85); g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, cy * 0.72); g.lineTo(0, y - 6); g.moveTo(w, cy * 0.72); g.lineTo(w, y - 6); g.globalAlpha = 0.55; g.stroke(); g.globalAlpha = 1; g.beginPath(); g.moveTo(1, y); g.lineTo(cx - 20, y); g.moveTo(cx + 20, y); g.lineTo(w - 1, y); g.stroke(); g.beginPath(); arrow(g, 0, y, 1, 0); arrow(g, w, y, -1, 0); g.fill(); note(g, T, cx, y, 9.5, css(LINE, 0.9));
      }
    },
    line(j, LS, W) {
      const c = j.c, say = j.kind === 'words', g = j.layer().g, b = bright(c), base = planOf(j.tint), L = LS.map((P, i) => j.hand(P, false, min(0.6, W * 0.05), 80, i));
      if (say) { const D = mix(base, [6, 20, 58], 0.55); rules(g, L, W * 2.1 + 3, css(D, 0.9)); rules(g, L, W, css(mix(LINE, c, b > 0.35 ? 0.22 : 0.04))); return; }
      if (b < 0.2) { rules(g, L, W + 2.2, css(LINE)); rules(g, L, max(0.8, W - 0.6), css(mix(base, [4, 14, 44], 0.6))); return; }
      if (W < 6.5) { rules(g, L, max(1, W * 0.62), css(mix(FAINT, LINE, lim(b * 1.2, 0.3, 1)))); return; }
      rules(g, L, W, css(LINE)); rules(g, L, W - lim(W * 0.26, 2.2, 3.4), css(mix(base, LINE, lim((b - 0.45) * 0.3, 0, 0.14)))); g.save(); g.setLineDash([12, 4, 3, 4]); g.lineCap = 'butt'; g.lineWidth = 0.9; g.strokeStyle = css(FAINT, 0.9); g.beginPath(); for (const P of L) trace(g, P); g.stroke(); g.restore();
    },
    page(g, c, W, H, k) {
      const b = planOf(c), r = dice(31); g.fillStyle = css(b); g.fillRect(0, 0, W, H); const cv = g.canvas;
      // the paper was dipped in blue by hand, so it is not quite even
      scratch(0, cv.width, cv.height, k, 0, 0, q => { q.fillStyle = css(mix(b, [120, 170, 230], 0.55), 0.5); q.fillRect(0, 0, W, H); rubOut(q, 'cloud', 0.9, k * 3.4, 2, 1); rubOut(q, 'dust', 0.6, k * 0.9, 1, 1); }, (t, w, h) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.40; g.drawImage(t, 0, 0, w, h, 0, 0, w, h); g.restore(); });
      const grid = (gap, a, w) => { g.beginPath(); for (let x = W / 2 % gap; x < W; x += gap) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = H / 2 % gap; y < H; y += gap) { g.moveTo(0, y); g.lineTo(W, y); } g.lineWidth = w; g.strokeStyle = css(FAINT, a); g.stroke(); }; grid(16, 0.10, 0.7); grid(80, 0.24, 0.9);
      const m = 20; g.strokeStyle = css(LINE, 0.75); g.lineWidth = 1.6; g.strokeRect(m, m, W - 2 * m, H - 2 * m); g.lineWidth = 0.8; g.strokeRect(m - 6, m - 6, W - 2 * m + 12, H - 2 * m + 12);
      g.beginPath(); for (let x = W / 2 % 16; x < W - m; x += 16) if (x > m) { const l = abs((x - W / 2) % 80) < 0.1 ? 11 : 5; g.moveTo(x, m); g.lineTo(x, m + l); g.moveTo(x, H - m); g.lineTo(x, H - m - l); } for (let y = H / 2 % 16; y < H - m; y += 16) if (y > m) { const l = abs((y - H / 2) % 80) < 0.1 ? 11 : 5; g.moveTo(m, y); g.lineTo(m + l, y); g.moveTo(W - m, y); g.lineTo(W - m - l, y); } g.lineWidth = 0.9; g.strokeStyle = css(LINE, 0.55); g.stroke();
      // folded in four and opened again
      for (const [x, y, w, h] of [[W * 0.5, 0, 9, H], [0, H * 0.5, W, 9]]) { const u = w < h, L = u ? g.createLinearGradient(x - 9, 0, x + 9, 0) : g.createLinearGradient(0, y - 9, 0, y + 9); L.addColorStop(0, 'rgba(200,225,255,0)'); L.addColorStop(0.47, 'rgba(200,225,255,.13)'); L.addColorStop(0.53, 'rgba(0,10,40,.20)'); L.addColorStop(1, 'rgba(0,10,40,0)'); g.fillStyle = L; g.fillRect(u ? x - 9 : 0, u ? 0 : y - 9, u ? 18 : W, u ? H : 18); }
      g.save(); g.scale(0.8, 0.8); g.globalAlpha = 0.20; g.fillStyle = fibres(); g.fillRect(0, 0, W * 1.3, H * 1.3); g.restore(); corners(g, W, H, 0.34, [4, 14, 48]);
    }
  };
