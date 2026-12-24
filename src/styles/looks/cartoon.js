  // CARTOON: a film from a hundred years ago. fat rubbery black lines, grey washes, and no colour at all
  // every colour becomes a grey. pushed apart a little, so orange and blue do not end up the same
  const grey = c => { const v = lim(c[0] * 0.36 + c[1] * 0.56 + c[2] * 0.08, 0, 255) / 255, u = lim(0.46 + (v - 0.42) * 1.42, 0.04, 0.97); return [u * 250, u * 249, u * 245]; };
  const INKY = [16, 15, 16], tone = (c, u) => mix(c, u < 0 ? [252, 251, 246] : [22, 21, 22], abs(u));
  // a brush line that is fat below and on the right, and thin where the light is
  function rubber(j, q, E, B, c, n) {
    const N = sides(E, true, 2), S0 = spin(E), m = E.length, r = dice(j.seed + 5), ph = r() * 7, O = [], I = [];
    for (let i = 0; i <= m; i++) { const k = i % m, a = N[k], sh = (a[0] * SUN[0] + a[1] * SUN[1]) * S0, w = B * (0.72 + 0.46 * sh + 0.10 * sin(k / m * 2 * PI * 3 + ph + j.v * 0.3)); O.push([E[k][0] - a[0] * S0 * w * 0.62, E[k][1] - a[1] * S0 * w * 0.62]); I.push([E[k][0] + a[0] * S0 * w * 0.62, E[k][1] + a[1] * S0 * w * 0.62]); }
    q.beginPath(); trace(q, O, true); trace(q, I.reverse(), true); q.fillStyle = css(c); q.fill(); rule(q, E, true, B * 0.34, css(c));
  }
  STYLES.cartoon = {
    drawings: 3, shake: 1.5, solidFrom: 15, bold: 0.20, gap: 3.1, plain: [235, 235, 235], pad: s => 14,
    fill(j, P) {
      const { s, o, k } = j, c = grey(j.c), v = c[0] / 250, g = j.layer().g, E = j.hand(P, true, min(1.4, s * 0.02), 90);
      if (s < 13) { area(g, E, css(c)); if (v < 0.75 && s > 7) rule(g, E, true, 1.2, css(INKY)); return; }
      if (s < 30 || (v < 0.16 && s < 90)) {          // eyes and buttons: solid, with a clean edge
        area(g, E, css(v < 0.2 ? INKY : c)); rule(g, E, true, lim(s * 0.09, 1.4, 3), css(INKY)); return;
      }
      area(g, E, css(c));
      if (!o.flat) j.sheet(g, q => {                 // one soft wash for the shadow side, and a paler one where the light lands
        inside(q, E); const d = min(s * 0.26, 54);
        for (const [f, a] of [[1, 0.16], [0.72, 0.14], [0.45, 0.16]]) { q.save(); q.globalAlpha = a; q.beginPath(); trace(q, E, true); trace(q, shift(E, SUN[0] * d * f, SUN[1] * d * f).reverse(), true); q.fillStyle = css(tone(c, 0.85)); q.fill('evenodd'); q.restore(); }
        const L = q.createRadialGradient(j.w * 0.32, j.h * 0.26, 0, j.w * 0.32, j.h * 0.26, max(j.w, j.h) * 0.62); L.addColorStop(0, css(tone(c, -0.62), 0.75)); L.addColorStop(0.5, css(tone(c, -0.4), 0.22)); L.addColorStop(1, css(c, 0)); q.fillStyle = L; q.fillRect(0, 0, j.w, j.h);
      });
      j.sheet(g, q => { inside(q, E); q.fillStyle = 'rgba(20,20,20,.20)'; q.fillRect(-9, -9, j.w + 18, j.h + 18); rubOut(q, 'cloud', 1, k * 2.6, 1.5, 1, 0.2); });      // the wash dried a little uneven
      rubber(j, g, E, lim(s * 0.052, 3.4, 9.5), INKY);
    },
    line(j, LS, W) {
      const c = grey(j.c), g = j.layer().g, words_ = j.kind === 'words', light = c[0] > 118, E = LS.map((P, i) => j.hand(P, false, min(0.8, W * 0.06), 46, i));
      if (words_) {                                  // light letters get a black shadow, like a title card
        if (light) { rules(g, E.map(P => shift(P, W * 0.20, W * 0.26)), W * 1.34, css(INKY)); rules(g, E, W * 1.34, css(INKY)); rules(g, E, W * 0.94, css(tone(c, -0.5))); }
        else rules(g, E, W, css(INKY));
        return;
      }
      if (W >= 7) { rules(g, E, W + 3.6, css(INKY)); rules(g, E, max(1, W - 1.6), css(c)); return; }
      const col = light ? c : INKY; for (const P of E) area(g, band(P.length < 6 ? evenly(P, false, 1) : P, u => W * (0.30 + 0.34 * pow(sin(PI * lim(u * 0.9 + 0.05, 0, 1)), 0.6))), css(col));
    },
    page(g, c, W, H, k) {
      const b = c ? grey(c) : [206, 205, 200], u = tone(b, b[0] < 110 ? 0.05 : 0.03), L = g.createLinearGradient(0, 0, 0, H); L.addColorStop(0, css(tone(u, 0.20))); L.addColorStop(0.75, css(tone(u, -0.22))); L.addColorStop(1, css(tone(u, -0.28))); g.fillStyle = L; g.fillRect(0, 0, W, H);
      const cv = g.canvas, r = dice(41); scratch(0, cv.width, cv.height, k, 0, 0, q => {      // big soft washes, wet edge to wet edge
        q.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = H * (i + 0.5) / 9 + (r() - 0.5) * 40; q.globalAlpha = 0.16; rule(q, bendy([[-60, y + r() * 30], [W * 0.3, y - r() * 40], [W * 0.7, y + r() * 40], [W + 60, y - r() * 20]], false), false, 60 + r() * 60, css(i & 1 ? tone(u, 0.5) : tone(u, -0.6))); }
        rubOut(q, 'cloud', 0.8, k * 3, 2, 1);
      }, (t, w, h) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(t, 0, 0, w, h, 0, 0, w, h); g.restore(); });
    },
    // the old projector: the picture sways, flickers, and has dust on it
    after(g, c, W, H, k, t) {
      const n = floor(t * 12 + 1e-4), r = dice(n + 77), still = S.wob <= 0, m = still ? 0 : 1;
      g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';      // greys only, even if the sketch drew something red itself
      if (m) { const dx = round((sin(n * 1.9) * 0.5 + r() - 0.5) * 1.3 * k), dy = round((sin(n * 1.3) * 0.5 + r() - 0.5) * 1.9 * k); if (dx || dy) g.drawImage(g.canvas, dx, dy); }      // the film does not sit quite still in the gate
      // three ready made sheets with the grain and the dark edges on them, so one stamp does it all
      const which = m * (n % 3), film = keep(PRINT + 'film' + which + '|' + W + 'x' + H, () => {
        const cv = newCanvas(W, H), q = cv.getContext('2d'), N = 256, tl = newCanvas(N, N), z = tl.getContext('2d'), D = z.createImageData(N, N), f = noiseTile('fine'), d = dice(9 + which);
        for (let i = 0; i < N * N; i++) { const v = (d() + d() - 1) * 0.75 + (f[(i * 2 + which * 9973) & 262143] - 0.5) * 0.6; D.data[i * 4] = D.data[i * 4 + 1] = D.data[i * 4 + 2] = v > 0 ? 255 : 0; D.data[i * 4 + 3] = min(255, abs(v) * 88); }
        z.putImageData(D, 0, 0); q.fillStyle = q.createPattern(tl, 'repeat'); q.save(); q.scale(k * 0.8, k * 0.8); q.translate(-90 * which, -60 * which); q.fillRect(0, 0, W * 2, H * 2); q.restore(); giveBack(tl);
        const G = q.createRadialGradient(W / 2, H / 2, H * 0.40, W / 2, H / 2, W * 0.62); G.addColorStop(0, 'rgba(8,8,8,0)'); G.addColorStop(0.55, 'rgba(8,8,8,.12)'); G.addColorStop(1, 'rgba(8,8,8,.78)'); q.fillStyle = G; q.fillRect(0, 0, W, H); return { layers: [{ cv }] };
      });
      g.globalAlpha = m ? 0.90 + 0.10 * r() : 0.95; g.drawImage(film.layers[0].cv, 0, 0); g.globalAlpha = 1; if (!m) return;
      const s0 = dice(floor(n / 9) + 5), long = s0() < 0.4; if (long) { const x = W * (0.08 + 0.84 * s0()) + (r() - 0.5) * 5 * k, P = []; for (let y = 0; y <= H; y += H / 9) P.push([x + sin(y * 0.01 / k + s0() * 0.2) * 2 * k, y]); rule(g, P, false, (0.7 + s0()) * k, s0() < 0.7 ? 'rgba(245,245,240,.42)' : 'rgba(10,10,10,.45)'); }
      for (let i = 0; i < 5; i++) if (r() < 0.5) { const x = r() * W, y = r() * H, d = (1 + r() * 3) * k; g.fillStyle = r() < 0.6 ? 'rgba(12,12,12,.75)' : 'rgba(248,248,242,.8)'; g.beginPath(); g.ellipse(x, y, d, d * (0.4 + 0.6 * r()), r() * 3, 0, 7); g.fill(); }
      if (r() < 0.10) { const x = r() * W, y = r() * H; rule(g, bendy([[x, y], [x + (20 + r() * 30) * k, y + (r() - 0.5) * 50 * k], [x + (50 + r() * 30) * k, y + (r() - 0.5) * 40 * k]], false), false, 1.1 * k, 'rgba(10,10,10,.7)'); }
    }
  };
