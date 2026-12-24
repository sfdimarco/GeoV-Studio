  // ---------- COMIC: cheap yellow paper, four inks. colour is only dots of pink, blue and yellow. black goes on last ----------
  const NEWS = [241, 230, 203], BLACK = [26, 21, 30], CYAN = [18, 150, 214], PINK = [232, 46, 116], YELLOW = [255, 212, 36], STEP = 6.6;
  // how much of each ink does this colour need? how dark it is goes to a fourth, black tint, so the three bright inks stay clean
  function plates(c) {
    const hi = max(c[0], c[1], c[2], 1), v = vivid(c.map(q => q * 255 / hi), 1.12).map(q => 1 - q / 255), top = max(...v), a = v.map((q, i) => i === 2 ? lim(q * 1.42 - 0.10, 0, 1) : q < 0.10 ? 0 : q > 0.84 || (hi < 150 && q === top && v.indexOf(top) === i) ? 1 : min(q, 0.8)); a.push(pow(1 - hi / 255, 1.45)); return a;
  }
  const pure = c => c.map(q => q / max(c[0], c[1], c[2], 1) * 255), tinted = (ink, c) => mix(ink, pure(c), 0.22);       // the ink leans a little to the colour you asked for
  const soot = K => mix(WHITE, [44, 36, 66], K);
  // one ink as rows of dots at an angle. amount(x, y) says how much ink is wanted: small dots, big dots, then holes
  function dots(g, w, h, m, ang, step, ink, amount) {
    const co = cos(ang), si = sin(ang), R = hypot(w, h) / 2 + m, x0 = w / 2, y0 = h / 2, few = [], lots = []; g.fillStyle = css(ink); g.beginPath();
    const n = ceil(R / step) + 1, nb = ceil(R / step / 0.866) + 1; for (let b = -nb; b <= nb; b++) for (let a = -n; a <= n; a++) { const u = (a + (b & 1) * 0.5) * step, v = b * step * 0.866, x = x0 + u * co - v * si, y = y0 + u * si + v * co; if (x < -m || y < -m || x > w + m || y > h + m) continue; const t = amount(x, y); if (t <= 0.02) continue; const r = step * sqrt(min(t, 1) * 0.866 / PI); g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); }
    g.fill();
  }
  // print the colour of one thing: paper, a flat tint of yellow, then pink dots and blue dots, each a little out of place
  function print_(g, w, h, m, c, clip, slip, shade, step) {
    const [C, M, Y, K] = plates(c), warm = C < 0.45, pale = C + M + Y < 0.35 && K < 0.2, L = (x, y) => ((x / w - 0.5) * -SUN[0] + (y / h - 0.5) * -SUN[1]) * 1.25, put = (dx, dy, fn) => { g.save(); clip(g, dx, dy); fn(); g.restore(); };
    g.save(); g.globalCompositeOperation = 'multiply';
    if (K > 0.04) put(0, 0, () => { g.fillStyle = css(soot(K)); g.fillRect(-m, -m, w + 2 * m, h + 2 * m); });
    if (Y) put(-slip * 0.5, slip * 0.7, () => { g.fillStyle = css(mix(WHITE, YELLOW, Y)); g.fillRect(-m, -m, w + 2 * m, h + 2 * m); });
    const one = (a, ink, ang, dx, dy, more) => { if (a <= 0 && !more) return; put(dx, dy, () => { if (a >= 1 && !more) { g.fillStyle = css(ink); g.fillRect(-m, -m, w + 2 * m, h + 2 * m); return; } dots(g, w, h, m, ang, step, ink, (x, y) => { const l = shade ? L(x, y) : 0; return a >= 1 ? 1.4 : a * (1 + 0.55 * l) + more * max(0, l + 0.12); }); }); };
    one(M, tinted(PINK, c), 1.31, slip, -slip * 0.6, shade && warm && !pale ? 0.34 : 0); one(C, tinted(CYAN, c), 0.26, -slip * 0.8, -slip * 0.3, shade && (!warm || pale) ? (pale ? 0.42 : 0.30) : 0);
    g.restore();
  }
  const flatOf = c => { const [C, M, Y, K] = plates(c), q = [CYAN, PINK, YELLOW], z = soot(K); let o = NEWS.map((v, k) => v * z[k] / 255); [C, M, Y].forEach((a, i) => { const t = mix(WHITE, q[i], a); o = o.map((v, k) => v * t[k] / 255); }); return o; };
  const inkOnly = c => bright(c) < 0.21 && (max(c[0], c[1], c[2]) - min(c[0], c[1], c[2]) < 50 || bright(c) < 0.09);
  const worn = (q, k) => rubOut(q, 'dust', 0.05, k * 0.6, 1, 1);
  STYLES.comic = {
    drawings: 3, shake: 0.9, solidFrom: 15, bold: 0.19, gap: 4.4, pad: (s) => 12,
    fill(j, P) {
      const { s, o, k, w, h, c } = j, g = j.layer().g, E = j.hand(P, true, min(1.4, s * 0.02), 80), dark = inkOnly(c), n = E.length;
      if (s < 26) { area(g, E, css(dark ? BLACK : mix(flatOf(c), c, 0.5))); if (!dark && s > 8) rule(g, E, true, max(1.2, s * 0.09), css(BLACK)); return; }
      area(g, E, css(dark ? BLACK : mix(NEWS, pure(c), 0.36))); const slip = lim(s * 0.02, 0.8, 2.4), step = s < 60 ? STEP * 0.8 : STEP;
      if (dark) {                                                                       // black things shine blue on the sunny side
        if (s > 50 && !o.flat) { g.save(); inside(g, E); dots(g, w, h, 0, 0.26, step, [70, 128, 206], (x, y) => { const u = x / w, v = y / h, d = hypot(u - 0.34, v - 0.30) * 2.4; return 0.75 * (1 - d); }); g.restore(); } return;
      }
      if (s < 40 && j.big < 90) { g.save(); inside(g, shift(E, slip * 0.5, -slip * 0.5)); area(g, E, css(flatOf(c))); g.restore(); }
      else print_(g, w, h, 4, c, (q, x, y) => inside(q, shift(E, x, y)), slip, !o.flat, step);
      g.save(); inside(g, E); g.scale(0.8, 0.8); g.globalAlpha = 0.20; g.fillStyle = fibres(); g.fillRect(-9, -9, w * 1.25 + 18, h * 1.25 + 18); g.restore();
      const S0 = spin(E), N = sides(E, true, 2), B = lim(s * 0.030, 1.7, 5.2), r = dice(j.seed + 3), ph = r() * 6, H = []; for (let i = 0; i <= n; i++) { const q = i % n, lit = -(N[q][0] * SUN[0] + N[q][1] * SUN[1]) * S0; H.push(B * (0.42 + 0.62 * lim(-lit * 0.5 + 0.5, 0, 1) + 0.26 * sin(i / n * 4 * PI + ph) * sin(i / n * 6 * PI + ph * 2))); }
      j.sheet(g, q => {
        if (!o.flat && s > 48) {                                                        // the solid black shadow, with a few licks of the brush
          const d = min(s * 0.13, 24), a = Math.atan(SUN[1] / SUN[0]), gap = lim(s * 0.045, 5, 9); q.save(); inside(q, E); area(q, E, css(BLACK)); q.globalCompositeOperation = 'destination-out'; area(q, shift(j.hand(P, true, min(2, s * 0.02), 60, 4), SUN[0] * d, SUN[1] * d), '#000'); q.restore();
          const ends = new Set(mow(E, a, gap, 0).map(z => z[0] + '|' + round(z[2]))), R = shadeRows(E, a, gap, d * 0.94, 0).filter(z => ends.has(z[0] + '|' + round(z[2])) && z[2] - z[1] > d * 0.3), m = R.length; q.fillStyle = css(BLACK); q.beginPath();
          R.forEach(([i, x0, x1], e) => { const u = e / max(1, m - 1), long = (0.4 + 0.6 * r()) * d * 1.5 * pow(sin(PI * lim(u * 1.1 - 0.05, 0, 1)), 1.5); if (long < 3) return; const y = R.y ? 0 : 0, Y = i * gap, t = gap * 0.42; const back = (x, z) => [x * cos(a) - z * sin(a), x * sin(a) + z * cos(a)]; trace(q, [[x0 - long, Y], [x0, Y - t * 0.5], [x0 + 5, Y - t], [x0 + 5, Y + t], [x0, Y + t * 0.5]].map(z => back(z[0], z[1])), true); }); q.fill();
        }
        const O = E.map((p, i) => [p[0] + N[i][0] * H[i], p[1] + N[i][1] * H[i]]), I = E.map((p, i) => [p[0] - N[i][0] * H[i], p[1] - N[i][1] * H[i]]); q.fillStyle = css(BLACK); q.beginPath(); trace(q, O, true); trace(q, I, true); q.fill('evenodd'); rule(q, E, true, B * 0.8, css(BLACK)); worn(q, k);
      });
    },
    line(j, LS, W) {
      const c = j.c, say = j.kind === 'words', g = j.layer().g, dark = inkOnly(c) || (say && bright(c) < 0.3), L = LS.map((P, i) => j.hand(P, false, min(1, W * 0.06), 50, i)), e = say ? lim(W * 0.24, 1.6, 6) : lim(W * 0.22, 1.2, 2.6), low = lim(W * 0.22, 1, 5);
      if (dark) { if (say) rules(g, L, W + e * 1.4, css(NEWS)); L.forEach((P, i) => say ? rule(g, P, false, W, css(BLACK)) : area(g, band(P, u => W * (0.30 + 0.32 * sin(PI * lim(u * 0.9 + 0.05, 0, 1))) + 0.2), css(BLACK))); return; }
      if (say) rules(g, L.map(P => shift(P, low, low)), W + e * 2, css(BLACK)); rules(g, L, W + e * 2, css(BLACK));
      if (W < 8) { rules(g, L, W, css(mix(flatOf(c), c, 0.5))); return; }
      j.sheet(g, q => { rules(q, L, W, css(NEWS)); q.globalCompositeOperation = 'source-atop'; const F = mix(flatOf(c), c, 0.5), hot = plates(c); q.fillStyle = css(F); q.fillRect(-9, -9, j.w + 18, j.h + 18); if (say && W > 9) dots(q, j.w, j.h, 4, 0.26, STEP * 0.8, mix(F, hot[0] > 0.4 || hot[2] < 0.2 ? CYAN : PINK, bright(F) > 0.75 ? 0.5 : 0.7).map(v => v * 0.92), (x, y) => lim((y / j.h - 0.45) * 1.0, 0, 0.55)); });
    },
    page(g, c, W, H, k) {
      g.fillStyle = css(NEWS); g.fillRect(0, 0, W, H);
      if (c) {
        const [C, M, Y, K] = plates(c), fade = (a, y) => a >= 1 ? 1.5 : lim(a * (1.22 - 0.50 * y / H), 0, 0.96), all = f => { g.fillStyle = css(f); g.fillRect(0, 0, W, H); }; all(mix(NEWS, pure(c), 0.36)); g.save(); g.globalCompositeOperation = 'multiply';
        if (Y) all(mix(WHITE, YELLOW, Y)); if (K > 0.04) all(soot(K * 0.92)); if (C >= 1) all(tinted(CYAN, c)); if (M >= 1) all(tinted(PINK, c));
        if (M && M < 1) dots(g, W, H, 8, 1.31, STEP * 1.15, tinted(PINK, c), (x, y) => fade(M, y)); if (C && C < 1) dots(g, W, H, 8, 0.26, STEP * 1.15, tinted(CYAN, c), (x, y) => fade(C, y)); g.restore();
      }
      g.save(); g.scale(0.8, 0.8); g.globalAlpha = 0.34; g.fillStyle = fibres(); g.fillRect(0, 0, W * 1.3, H * 1.3); g.restore(); corners(g, W, H, 0.22, [86, 52, 20]);
    }
  };
