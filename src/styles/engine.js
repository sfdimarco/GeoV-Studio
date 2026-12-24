
  // ---------- the part that answers when you call look(), blob() and the others ----------
  const S = { name: 'crayon', oops: null, wob: 1, tint: null, ctx: null, time: null, base: null, paged: '', ground: null };
  function useLook(name) {
    if (name === undefined) return S.name;
    const n = String(name).trim().toLowerCase(); S.oops = null;
    if (NAMES.indexOf(n) >= 0) S.name = n;
    else {                                           // never heard of it: find the nearest name, and draw in crayon
      const far = (a, b) => { let R = []; for (let j = 0; j <= b.length; j++) R.push(j); for (let i = 1; i <= a.length; i++) { const Q = [i]; for (let j = 1; j <= b.length; j++) Q.push(min(R[j] + 1, Q[j - 1] + 1, R[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))); R = Q; } return R[b.length]; };
      let best = '', d = 99; for (const k of NAMES) { const q = n && (k.startsWith(n) || n.startsWith(k)) ? 1 : far(n, k); if (q < d) { d = q; best = k; } }
      S.name = 'crayon'; S.oops = [n.slice(0, 16), d <= max(2, n.length * 0.45) ? best : ''];
    }
    return S.name;
  }
  const clock = () => S.ctx ? S.time : typeof t === 'number' ? t : typeof millis === 'function' ? millis() / 1000 : 0;
  // eight times a second the hand draws it again. four drawings, in a mixed up order, so you never see it loop
  function whichDrawing(n) { if (S.wob <= 0 || n < 2) return 0; const s = floor(clock() * 8 + 1e-4), r = floor(s / n), d = dice(r + 11), e = dice(r + 10), O = [], Q = []; for (let i = 0; i < n; i++) { O.push([d(), i]); Q.push([e(), i]); } O.sort((a, b) => a[0] - b[0]); Q.sort((a, b) => a[0] - b[0]); if (O[0][1] === Q[n - 1][1]) O.reverse(); return O[((s % n) + n) % n][1]; }
  // find the canvas, and make it behave as if it were 1280 wide
  function start() {
    began = performance.now();
    const g = S.ctx || drawingContext, k = g.canvas.width / 1280, m = g.getTransform(); g.save();
    if (S.base) { if (k !== 1) g.setTransform(S.base.scale(k).multiply(S.base.inverse()).multiply(m)); }      // a camera is looking: first the camera, then our 1280, then whatever the sketch moved
    else if (k !== 1) { const inside = !S.ctx && typeof __cam !== 'undefined' && __cam; if (inside) g.scale(k, k); else g.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, m.e * k, m.f * k); }
    return g;
  }
  function done(g) {
    if (S.oops) {                                    // the friendly hint, always on top
      const s = keep(PRINT + 'oops' + S.oops.join(), () => {
        const cv = newCanvas(1200, 150), q = cv.getContext('2d'); q.fillStyle = '#fff6d8'; q.fillRect(0, 0, 1200, 150); q.fillStyle = '#e4572e'; q.fillRect(0, 0, 14, 150); q.fillStyle = '#2a2440'; q.textBaseline = 'middle';
        q.font = 'bold 40px system-ui, sans-serif'; q.fillText('I do not know the look "' + S.oops[0] + '".' + (S.oops[1] ? ' Did you mean "' + S.oops[1] + '"?' : ''), 44, 50); q.font = '34px system-ui, sans-serif'; q.fillText('You can use:  ' + NAMES.join('   '), 44, 106); return { layers: [{ cv }] };
      });
      g.setTransform(g.canvas.width / 1280, 0, 0, g.canvas.width / 1280, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(s.layers[0].cv, 40, 24, 1200, 150);
    }
    g.restore();
  }
  // put a finished drawing on the page
  function put(g, s, x, y, turn, px, py, small) {
    g.imageSmoothingEnabled = true; g.translate(x, y); if (turn) { g.translate(px || 0, py || 0); g.rotate(turn); g.translate(-(px || 0), -(py || 0)); }
    const m = g.getTransform(), straight = abs(m.b) + abs(m.c) < 1e-6 && abs(m.a - s.k) < 1e-3 && abs(m.d - s.k) < 1e-3, a = g.globalAlpha;
    if (straight) { const X = round(m.a * -s.pad + m.e), Y = round(m.d * -s.pad + m.f); g.setTransform(1, 0, 0, 1, 0, 0); for (const l of s.layers) { g.globalCompositeOperation = l.op; g.globalAlpha = a * (l.live ? l.live(small) : 1); g.drawImage(l.cv, X, Y, l.cv.width / l.res, l.cv.height / l.res); } }
    else for (const l of s.layers) { g.globalCompositeOperation = l.op; g.globalAlpha = a * (l.live ? l.live(small) : 1); g.drawImage(l.cv, -s.pad, -s.pad, l.cv.width / l.res / s.k, l.cv.height / l.res / s.k); }
  }
  function softly(to, W, H, k, off, fn, blur, dx, dy, a) {
    const n = max(1.5, blur * k * 0.45), q = k / n, w = ceil(W / n) + 1, h = ceil(H / n) + 1;
    scratch(1, w, h, q, off / n, off / n, fn, tiny => { to.save(); to.setTransform(1, 0, 0, 1, 0, 0); to.imageSmoothingEnabled = true; to.globalAlpha = a / 4; for (const [x, y] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) to.drawImage(tiny, 0, 0, w, h, dx * k + x * n, dy * k + y * n, w * n, h * n); to.restore(); });
  }
  // a job is everything a style needs to know to draw one thing
  function makeJob(L, kind, w, h, k, c, o, v, seed, fat) {
    const big = max(w, h), s = max(1, min(w, h, fat || 1e9));      // s: how chunky it is. a long bent tail is only as chunky as its line
    if (w * h * k * k > 3.4e6) k *= sqrt(3.4e6 / (w * h * k * k));
    const pad = L.pad(s, kind, o), W = ceil((w + 2 * pad) * k), H = ceil((h + 2 * pad) * k), layers = [];
    const j = { kind, w, h, s, big, k, pad, c, o, v, seed, layers, tint: S.tint, r: dice(seed),
      layer(op, res) { const cv = newCanvas(W * (res || 1), H * (res || 1)), g = cv.getContext('2d'), q = k * (res || 1); g.setTransform(q, 0, 0, q, pad * q, pad * q); const l = { cv, op: op || 'source-over', res: res || 1, g }; layers.push(l); return l; },
      // draw on a spare sheet first, then lay it on top
      sheet(to, fn, a) { scratch(0, W, H, k, pad * k, pad * k, fn, (cv, w, h) => { to.save(); to.setTransform(1, 0, 0, 1, 0, 0); to.globalAlpha = a === undefined ? 1 : a; to.drawImage(cv, 0, 0, w, h, 0, 0, w, h); to.restore(); }); },
      // a soft shadow: draw the shape tiny, then make it big again, and it comes out blurry for free
      shadow(to, fn, blur, dx, dy, a) { softly(to, W, H, k, pad * k, fn, blur, dx, dy, a); },
      // the outline as this hand would draw it: a bit off, and a bit different in each drawing
      hand(P, close, off, wave, n) { return shaky(shaky(P, close, off, wave || 70, seed + (n || 0) * 31), close, L.shake * S.wob * min(1, 0.25 + s / 60), 60, seed + 977 + v * 131 + (n || 0) * 31); },
      dir(a, spread) { return typeof o.dir === 'number' ? o.dir : a + (dice(seed + 3)() * 2 - 1) * (spread || 0); } };
    j.finish = () => ({ k, pad, layers: layers.map(l => ({ cv: l.cv, op: l.op, res: l.res, live: l.live })) });
    return j;
  }
  // how sharp to make a drawing. at normal size: exactly right. zoomed: the nearest of a few steps, or a slow zoom would make every drawing again in every frame
  const sharpness = (z, k0) => lim(round((abs(z / k0 - 1) < 0.004 ? k0 : k0 * pow(2, ceil(log(z / k0) / log(2) * 2 - 0.3) / 2)) * 200) / 200, 0.2, 3);
  const quarter = v => round(v * 4) / 4;
  function drawThing(kind, dots, x, y, w, h, colour, o, extra, pivot, count) {
    const L = STYLES[S.name], g = start(), c = readColour(colour, L.plain || [255, 150, 60]);
    if (L.direct) { L.direct(g, kind, dots, x, y, w, h, c, o, extra, pivot); done(g); return; }
    const m = g.getTransform(), k = sharpness(hypot(m.a, m.b), g.canvas.width / 1280), v = whichDrawing(L.drawings || 1), seed = (hashOf(S.name + kind + c.join() + (count || 0)) % 99991) + (o.seed || 0) * 101;
    const key = PRINT + S.name + kind + '|' + v + '|' + k + '|' + S.wob + '|' + c.join() + '|' + (L.usesPage && S.tint ? S.tint.join() : '') + '|' + (extra || '') + '|' + (o.curvy === undefined ? '' : o.curvy) + (o.flat ? 'f' : '') + (o.dir === undefined ? '' : o.dir) + '|' + seed + '|' + dots.join(';') + '|' + w + ',' + h;
    const s = keep(key, () => { const j = makeJob(L, kind, w, h, k, c, o, v, seed, kind === 'shape' ? +extra : 0); if (kind === 'line' || kind === 'words') L.line(j, dots, extra); else L.fill(j, dots); return j.finish(); });
    if (L.slides && S.wob > 0) { const r = dice(floor(clock() * 8 + 1e-4) * 31 + hashOf(kind + w + ',' + h + c) % 9973), z = 1.5 * S.wob * min(1, 0.3 + min(w, h) / 90); x += (r() - 0.5) * z; y += (r() - 0.5) * z; }   // somebody nudged the paper
    put(g, s, x, y, +o.turn || 0, pivot[0], pivot[1], seed); done(g);
  }
  // when the whole picture is done, a look may do one last thing to all of it: film grain, the bumps of a wall.
  // only if the sketch painted a page. a see-through card must stay see-through
  function finish() {
    const L = STYLES[S.paged], g = S.ctx; S.paged = ''; if (!L || !L.after || !g) return; const W = g.canvas.width, H = g.canvas.height;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; L.after(g, S.ground, W, H, W / 1280, clock(), S.base); g.restore();
  }
  const good = P => Array.isArray(P) ? P.filter(p => p && +p[0] === +p[0] && +p[1] === +p[1]).map(p => [+p[0], +p[1]]) : [];
  function corner(P, grow) { let x = 1e9, y = 1e9, X = -1e9, Y = -1e9; for (const p of P) { x = min(x, p[0]); y = min(y, p[1]); X = max(X, p[0]); Y = max(Y, p[1]); } return [x - grow, y - grow, X - x + 2 * grow, Y - y + 2 * grow]; }
  function paintBlob(x, y, w, h, colour, more) {
    const o = more || {}; w = quarter(abs(+w || 40)); h = quarter(abs(h === undefined ? w : +h || 1)); if (!w || !h) return; w = min(w, 4000); h = min(h, 4000);
    const n = lim(round((w + h) / 4), 24, 160), P = [], r = dice(w * 7 + h * 13 + (o.seed || 0)), p = r() * 6, q = r() * 6, soft = S.name === 'neon' || S.name === 'pixel' || min(w, h) < 24 ? 0 : 0.008;
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI - 2.2, c = cos(a), s = sin(a), e = 0.92, k = 1 + soft * (sin(a * 2 + p) + 0.6 * sin(a * 3 + q)); P.push([quarter(w / 2 + (c < 0 ? -1 : 1) * pow(abs(c), e) * w / 2 * k), quarter(h / 2 + (s < 0 ? -1 : 1) * pow(abs(s), e) * h / 2 * k)]); }
    drawThing('blob', P, (+x || 0) - w / 2, (+y || 0) - h / 2, w, h, colour, o, '', [w / 2, h / 2]);
  }
  function paintShape(dots, colour, more) {
    const o = more || {}, many = dots && dots.length; let P = good(dots); if (P.length < 3) { if (P.length) paintPath(P, 4, colour, o); return; }
    const b0 = corner(P, 0); P = P.map(p => [quarter(p[0] - b0[0]), quarter(p[1] - b0[1])]); if (o.curvy) P = bendy(P, true);
    P = evenly(P, true, max(3, (b0[2] + b0[3]) / 500)); const b = corner(P, 0); P = P.map(p => [quarter(p[0] - b[0]), quarter(p[1] - b[1])]);
    drawThing('shape', P, b0[0] + b[0], b0[1] + b[1], quarter(b[2]) || 1, quarter(b[3]) || 1, colour, o, '', [b[2] / 2, b[3] / 2], many);
  }
  function paintPath(dots, width, colour, more) {
    const o = more || {}, W = lim(quarter(abs(+width || 4)), 0.5, 400); let P = good(dots); const many = P.length; if (!many) return; if (P.length === 1) { paintBlob(P[0][0], P[0][1], W, W, colour, o); return; }
    const b0 = corner(P, 0), L = STYLES[S.name]; P = P.map(p => [quarter(p[0] - b0[0]), quarter(p[1] - b0[1])]); if (o.curvy !== false && P.length > 2) P = bendy(P, false); P = evenly(P, false, max(2.5, (b0[2] + b0[3]) / 400));
    if (W >= L.solidFrom) {                          // a fat line is really a shape
      let Q = band(P, () => W / 2); const b = corner(Q, 0); Q = Q.map(p => [quarter(p[0] - b[0]), quarter(p[1] - b[1])]);
      drawThing('shape', Q, b0[0] + b[0], b0[1] + b[1], quarter(b[2]), quarter(b[3]), colour, o, W, [P[0][0] - b[0], P[0][1] - b[1]], many); return;
    }
    const b = corner(P, W / 2), Q = P.map(p => [quarter(p[0] - b[0]), quarter(p[1] - b[1])]); drawThing('line', [Q], b0[0] + b[0], b0[1] + b[1], quarter(b[2]), quarter(b[3]), colour, o, W, Q[0], many);
  }
  function paintWords(say, x, y, size, colour, more) {
    const o = more || {}, z = lim(+size || 60, 6, 600); say = String(say === undefined ? '' : say).slice(0, 80); if (!say.trim()) return; const L = STYLES[S.name];
    if (L.direct) { const g = start(); L.words(g, say, +x || 0, +y || 0, z, readColour(colour, L.plain || [40, 34, 60]), o); done(g); return; }
    const W = z * (o.bold || L.bold || 0.15), T = writing(say, z - W, L.gap || 2.9), H = z * 1.3, A = []; for (const l of T.letters) for (const s of l) A.push(evenly(s.map(p => [quarter(p[0] + W / 2), quarter(p[1] + W / 2)]), false, max(1.5, z / 40))); A.say = say;
    A.letters = T.letters.map(l => l.length); const w = quarter(T.w + W); drawThing('words', A, (+x || 0) - w / 2, (+y || 0) - z / 2, w, quarter(H), colour, o, quarter(W), [w / 2, z / 2]);
  }
  function paintPage(colour) {
    const g = start(), L = STYLES[S.name], c = S.tint = readColour(colour, null), W = g.canvas.width, H = g.canvas.height; S.paged = S.name; S.ground = c;
    const s = keep(PRINT + S.name + 'page|' + W + 'x' + H + '|' + (c ? c.join() : ''), () => { const cv = newCanvas(W, H), q = cv.getContext('2d'); q.setTransform(W / 1280, 0, 0, W / 1280, 0, 0); L.page(q, c, 1280, H / W * 1280, W / 1280); return { layers: [{ cv }] }; });
    if (S.base) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s.layers[0].cv, 0, 0); g.setTransform(S.base); g.drawImage(s.layers[0].cv, 0, 0); }      // once plain, so a camera can never look past the edge of the page
    else if (!S.ctx && typeof __cam !== 'undefined' && __cam) g.drawImage(s.layers[0].cv, 0, 0, 1280, H / W * 1280); else { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s.layers[0].cv, 0, 0); }
    done(g);
  }
