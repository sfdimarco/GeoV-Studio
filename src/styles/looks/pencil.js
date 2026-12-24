  // ---------- PENCIL: look, draw it lightly, draw it again a bit better, then shade with little strokes that bend round the shape ----------
  const SHEET = [247, 243, 233], LEAD = [54, 52, 60];
  const grey = c => { const b = bright(c) * 255; return [b, b * 0.98, b * 1.02]; }, soften = c => mix(mix(c, grey(c), 0.34), SHEET, 0.06), rich = c => mix(vivid(c, 1.12), SHEET, 0.08);      // mostly lead, and a hint of coloured pencil
  // a lot of little strokes along rows, each one bent like the side of a ball. press: how dark
  function strokes(g, R, gap, w, col, r, long, bend, loose) {
    let many = 0; g.beginPath(); g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = col;      // a few at a time: one giant path is very slow in Safari
    for (const [i, a, b] of R) { let x = a - loose * r() * 0.5; const y = R.y(i), end = b + loose * r() * 0.4; while (x < end) { const e = min(end, x + long * (0.55 + 0.9 * r())), y1 = y + (r() - 0.5) * gap * 0.9, y2 = y + (r() - 0.5) * gap * 0.9, p = R.back(x, y1), q = R.back((x + e) / 2, (y1 + y2) / 2 - (e - x) * bend), z = R.back(e, y2); g.moveTo(p[0], p[1]); g.quadraticCurveTo(q[0], q[1], z[0], z[1]); if (++many > 48) { g.stroke(); g.beginPath(); many = 0; } if (e >= end) break; x = e - gap * r(); } }
    g.stroke();
  }
  const tooth = (q, k, much, quick) => { rubOut(q, 'tooth', much, k * 0.55, 1, 1); if (!quick) rubOut(q, 'dust', much * 0.30, k * 0.6, 1, 1); };
  STYLES.pencil = {
    drawings: 2, shake: 0.6, solidFrom: 13, bold: 0.13, gap: 3.4, pad: (s) => 14,
    fill(j, P) {
      const { s, o, k, r, w, h } = j, c = soften(j.c), b = bright(j.c), g = j.layer().g, E = j.hand(P, true, min(1.2, s * 0.02), 70), dark = b < 0.2, D = mix(c, LEAD, 0.72);
      if (s < 26) { area(g, E, css(b > 0.72 ? mix(SHEET, c, 0.4) : dark ? LEAD : mix(c, SHEET, 0.1))); j.sheet(g, q => { rule(q, E, true, lim(s * 0.1, 0.9, 1.7), css(LEAD, 0.9)); if (s > 12) rubOut(q, 'tooth', 0.4, k * 0.5, 1, 1); }); return; }
      const big = max(1, j.big / 620), gap = lim(s * 0.03, 2.8, 5) * big, a = j.dir(-0.88, 0.35), bend = j.big > 700 ? 0.02 : 0.10, far = min(s * 0.34, 62), long = lim(s * 0.42, 16, 74) * big;
      area(g, E, css(dark ? mix(SHEET, LEAD, 0.66) : mix(SHEET, c, 0.24)));
      if (!o.flat) j.shadow(g, q => { area(q, E, css(D)); q.globalCompositeOperation = 'destination-out'; area(q, shift(E, SUN[0] * far * 0.6, SUN[1] * far * 0.6), '#000'); }, 9, 0, 0, 0.20);      // a thumb smudged it
      // the coloured pencil everywhere softly, then again away from the light, then the lead: more and more strokes where it is darker
      j.sheet(g, q => {
        strokes(q, mow(E, a, gap, 0), gap, gap * 0.72, dark ? css(LEAD, 0.85) : css(c, 0.58), r, long * 1.6, bend, 3);
        if (o.flat) strokes(q, mow(E, a + 0.3, gap, 1), gap, gap * 0.7, css(dark ? LEAD : c, 0.5), r, long, bend, 3);
        else {
          strokes(q, shadeRows(E, a + 0.12, gap, min(150, s * 0.62), 1), gap, gap * 0.7, dark ? css(LEAD, 0.8) : css(mix(c, LEAD, 0.30), 0.60), r, long, bend, 14);
          const G = gap * 0.95, W = lim(gap * 0.42, 1.1, 2.2), I = css(dark ? [28, 26, 34] : D, 0.78); strokes(q, shadeRows(E, a - 0.10, G, far, 0), G, W, I, r, long * 0.8, bend * 1.4, far * 0.55); strokes(q, shadeRows(E, a + 0.12, G, far * 0.55, 1), G, W, I, r, long * 0.6, bend * 1.4, far * 0.3); strokes(q, shadeRows(E, a + 0.75, G * 1.1, far * 0.30, 0), G, W, I, r, long * 0.4, bend, far * 0.2);
        }
        q.globalCompositeOperation = 'destination-in'; area(q, E, '#000'); q.globalCompositeOperation = 'source-over'; rubOut(q, 'tooth', 0.62, k * 0.55, 1, 1);
      });
      j.sheet(g, q => {                                // the searching lines: three quick tries, and the one you meant
        for (let i = 1; i < 4; i++) rule(q, j.hand(P, true, lim(s * 0.032, 1.4, 5), 60 + i * 45, i), true, 0.95, css(LEAD, 0.55));
        rule(q, E, true, 1.3, css(LEAD, 0.85)); if (s > 34) { const S0 = spin(E), N = sides(E, true, 2), n = E.length; q.beginPath(); let on = false; for (let i = 0; i <= n; i++) { const m = i % n, d = (N[m][0] * SUN[0] + N[m][1] * SUN[1]) * S0 > 0.1; if (d) on ? q.lineTo(E[m][0], E[m][1]) : q.moveTo(E[m][0], E[m][1]); on = d; } q.lineWidth = lim(s * 0.018, 1.8, 3.2); q.lineCap = 'round'; q.strokeStyle = css(LEAD, 0.9); q.stroke(); } if (s > 60) rubOut(q, 'tooth', 0.5, k * 0.55, 1, 1);
      });
    },
    line(j, LS, W) {
      const say = j.kind === 'words', g = j.layer().g, k = j.k, b = bright(j.c), c = rich(j.c), pale = b > 0.62, L = LS.map((P, i) => j.hand(P, false, min(0.9, W * 0.07), 45, i)), again = LS.map((P, i) => j.hand(P, false, min(1.4, W * 0.14), 32, i + 60)), e = lim(W * 0.16, 0.9, 2.4);
      if (pale) {                                      // white is the paper itself, so shade all round it
        if (say) j.sheet(g, q => { rules(q, again, W + e * 2 + lim(W * 0.9, 5, 13), css(LEAD, 0.55)); tooth(q, k, 0.5); }); j.sheet(g, q => { rules(q, L, W + e * 2, css(LEAD)); rubOut(q, 'tooth', 0.25, k * 0.5, 1, 1); }); rules(g, L, W, css(mix(SHEET, c, say ? 0.75 : 0.45))); return;
      }
      if (say) rules(g, L, W + lim(W * 0.7, 3, 9), css(SHEET, 0.94)); else if (W > 2) rules(g, L, W + 1.2, css(SHEET, 0.55));
      const I = b < 0.25 ? LEAD : mix(c, LEAD, 0.14); rules(g, L, W * 0.92, css(mix(I, SHEET, 0.26))); j.sheet(g, q => { rules(q, L, W, css(I)); if (W > 3) rules(q, again, W * 0.5, css(mix(I, LEAD, 0.4), 0.9)); tooth(q, k, say ? 0.34 : 0.45); });
    },
    page(g, c, W, H, k) {
      const cv = g.canvas, r = dice(17), lay = (fn, a) => scratch(0, cv.width, cv.height, k, 0, 0, fn, (t, w, h) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(t, 0, 0, w, h, 0, 0, w, h); g.restore(); }); g.fillStyle = css(SHEET); g.fillRect(0, 0, W, H);
      if (c) {                                         // rubbed on with the side of the pencil. it stops before the edge of the paper
        const q0 = soften(c), deep = lim(0.82 - bright(c), 0, 0.6), m = 22, P = shaky(evenly([[m, m], [W - m, m], [W - m, H - m], [m, H - m]], true, 12), true, 6, 40, 5); lay(q => { area(q, P, css(q0)); rubOut(q, 'cloud', 0.4, k * 3, 2, 1); }, 0.42);
        lay(q => { strokes(q, mow(P, -0.62, 6.4, 0), 6.4, 5.2, css(q0, 0.75), r, 150, 0.03, 16); tooth(q, k, 0.7, true); }, 0.85); if (deep > 0.1) lay(q => { strokes(q, mow(P, -0.42, 7.4, 2), 7.4, 4.2, css(mix(q0, LEAD, 0.55), 0.85), r, 120, 0.04, 20); tooth(q, k, 0.6, true); q.globalCompositeOperation = 'destination-in'; const G = q.createLinearGradient(0, 0, W * 0.12, H); G.addColorStop(0, 'rgba(0,0,0,1)'); G.addColorStop(1, 'rgba(0,0,0,.25)'); q.fillStyle = G; q.fillRect(0, 0, W, H); }, min(0.95, 0.25 + deep));
      }
      lay(q => { q.fillStyle = css([120, 112, 104]); q.fillRect(0, 0, W, H); rubOut(q, 'tooth', 1, k * 0.55, 1, 1); rubOut(q, 'dust', 0.7, k * 0.6, 1, 1); }, 0.12); corners(g, W, H, 0.08, [90, 76, 60]);
    }
  };
