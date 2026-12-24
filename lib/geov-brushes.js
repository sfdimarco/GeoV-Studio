// GeoV STYLE BRUSHES. every look in the style library is also a brush you can hold.
// Draw in the flipbook: when you lift your finger, the line is made again properly, in thread or chalk or neon.
// This file only needs lib/geov-styles.js. It wraps four of the flipbook's own functions and adds one button.
(function () {
  if (!window.GEOV_STYLES || typeof FB_BRUSHES === 'undefined' || !document.getElementById('fb-tools')) return;
  const KIT = GEOV_STYLES.kit, ABOUT = GEOV_STYLES.about, el = id => document.getElementById(id);
  const now = () => performance.now(), isLook = () => (FB_BRUSHES[fb.tool] || {}).look;
  const ST = { look: ABOUT[0].name, mode: 'line', pts: [], press: 0, cost: 0, sized: false };
  for (const a of ABOUT) FB_BRUSHES['look:' + a.name] = { look: a.name, alphaMul: 1 };

  // ---------- making the mark ----------
  // one-off drawings must not fill up the drawer where the engine keeps things it will need again
  function once(fn) { const B = window.__looksBag, had = B ? new Set(B.kept.keys()) : null; fn(); if (B) for (const k of [...B.kept.keys()]) if (!had.has(k) && !k.includes('page|')) { B.dots -= B.kept.get(k).dots || 0; B.kept.delete(k); } }
  function begin(ctx, name) { KIT.drawOn(ctx, 0); KIT.look(name); KIT.wobble(1); }
  // a hand gives hundreds of points. a few good ones make a better line
  function tidy(P, gap) { const o = [P[0]]; for (const p of P) { const q = o[o.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= gap) o.push(p); } const e = P[P.length - 1], q = o[o.length - 1]; if (q !== e && (o.length < 2 || Math.hypot(e[0] - q[0], e[1] - q[1]) > 1.5)) o.push(e); return o; }
  function long(P) { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; }
  const wide = () => Math.max(3, fb.size * (0.45 + 1.1 * (ST.press || 0.5)));
  function mark(ctx, name, mode, P, w, colour) {
    begin(ctx, name);
    const all = long(P);
    if (all < Math.max(3, w * 0.2)) { const d = mode === 'shape' ? Math.max(60, w * 3) : w * 1.15; KIT.blob(P[0][0], P[0][1], d, d, colour); }
    else if (mode === 'shape' && all > 24) KIT.shape(tidy(P, 9), colour, { curvy: true });
    else KIT.path(tidy(P, Math.max(5, w * 0.35)), w, colour);
  }
  function box(P, pad) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of P) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } return [a - pad, b - pad, c + pad, d + pad]; }
  const room = () => (ST.mode === 'shape' ? 40 : 0) + wide() + 70;      // neon glows a long way past its line

  // ---------- 1. while the finger moves ----------
  const seg0 = fbStrokeSeg;
  fbStrokeSeg = function (a, b, pressure) {
    if (!isLook()) return seg0(a, b, pressure);
    if (a === b) { ST.pts = [[a.x, a.y]]; ST.press = pressure; ST.cost = Math.min(ST.cost, 30); hidePanel(); }
    else { ST.pts.push([b.x, b.y]); ST.press += (pressure - ST.press) * 0.12; }
    const w = ST.mode === 'shape' ? 4 : wide(), c = fbStrokeCtx; c.save(); c.globalAlpha = 0.9; c.lineCap = c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = c.fillStyle = fb.color;
    c.beginPath(); if (a === b) { c.arc(a.x, a.y, w / 2, 0, 7); c.fill(); } else { c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); } c.restore();
    return w / 2 + 3;
  };
  const flush0 = flushStroke;
  flushStroke = function () {
    const had = ST.pts.length; flush0();
    if (!isLook() || !fbStroking || ST.pts.length === had) return;
    if (ST.mode === 'shape') {                         // show the shape it will become
      const c = fbStrokeCtx, P = ST.pts; c.clearRect(0, 0, FB_W, FB_H); c.save(); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = c.strokeStyle = fb.color; c.globalAlpha = 0.45; c.fill(); c.globalAlpha = 1; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); c.restore();
      repaintStrokeRegion(...box(P, 12)); return;
    }
    if (ST.cost > 14) return;                          // too slow to do live on this machine: it settles when the finger lifts
    const t0 = now(); fbStrokeCtx.clearRect(0, 0, FB_W, FB_H); once(() => mark(fbStrokeCtx, isLook(), 'line', ST.pts, wide(), fb.color)); reset(fbStrokeCtx);
    ST.cost = ST.cost * 0.5 + (now() - t0) * 0.5; repaintStrokeRegion(...box(ST.pts, room()));
  };
  const reset = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };

  // ---------- 2. when it lifts: make it properly ----------
  const commit0 = commitFbStroke;
  commitFbStroke = function () {
    const name = isLook(); if (!name || !ST.pts.length) return commit0();
    fbStrokeCtx.clearRect(0, 0, FB_W, FB_H);
    try { once(() => mark(fbStrokeCtx, name, ST.mode, ST.pts, wide(), fb.color)); } catch (e) { console.warn('style brush', e); }
    reset(fbStrokeCtx); fbGrowStrokeBox(...box(ST.pts, room())); commit0(); loadFbViewBaseOnly(); ST.pts = [];
  };

  // ---------- 3. the button and its panel ----------
  const css = document.createElement('style');
  css.textContent = `
  #fb-looks-btn{padding:0;overflow:hidden;flex:0 0 auto}
  #fb-looks-btn canvas{width:100%;height:100%;display:block}
  #fb-looks{position:absolute;left:66px;top:10px;bottom:10px;width:min(392px,calc(100% - 80px));z-index:40;background:var(--panel);border:2px solid var(--pink);border-radius:14px;box-shadow:0 14px 44px rgba(0,0,0,.55);display:none;flex-direction:column;overflow:hidden;color:var(--text)}
  #fb-looks.open{display:flex}
  #fb-looks header{display:flex;align-items:center;gap:8px;padding:10px 12px 8px;font-weight:700;font-size:15px}
  #fb-looks header span{flex:1}
  #fb-looks button{font-family:inherit;color:var(--text);cursor:pointer}
  #fb-looks .x{width:44px;height:44px;border-radius:10px;border:0;background:transparent;font-size:20px}
  #fb-looks .two{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 12px 10px}
  #fb-looks .two button{min-height:48px;border-radius:10px;border:2px solid var(--border);background:var(--card);font-size:14px;font-weight:700}
  #fb-looks .two button[aria-pressed=true]{border-color:var(--pink);background:color-mix(in srgb,var(--pink) 22%,var(--card))}
  #fb-looks .all{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;padding:2px 12px 12px;align-content:start;grid-auto-rows:max-content;-webkit-overflow-scrolling:touch}
  #fb-looks .all button{display:block;height:max-content;padding:0;border-radius:10px;border:2px solid var(--border);background:var(--card);overflow:hidden;text-align:left;font-size:13px;font-weight:700}
  #fb-looks .all button canvas{display:block;width:100%;height:auto;aspect-ratio:16/10;background:#2a2a36}
  #fb-looks .all button i{display:block;font-style:normal;padding:6px 8px 7px;line-height:1.15}
  #fb-looks .all button[aria-pressed=true]{border-color:var(--pink);box-shadow:0 0 0 2px var(--pink)}
  #fb-looks footer{padding:10px 12px;border-top:1px solid var(--border)}
  #fb-looks footer button{width:100%;min-height:48px;border-radius:10px;border:2px solid var(--border);background:var(--card);font-size:14px;font-weight:700}
  #fb-looks button:focus-visible{outline:3px solid #fff;outline-offset:1px}`;
  document.head.appendChild(css);
  const btn = document.createElement('div'); btn.className = 'fb-tool'; btn.id = 'fb-looks-btn'; btn.title = 'style brushes: draw in chalk, thread, neon and more'; btn.tabIndex = 0; btn.setAttribute('role', 'button'); btn.setAttribute('aria-label', 'style brushes');
  const face = document.createElement('canvas'); face.width = face.height = 88; btn.appendChild(face); el('fb-crayon-btn').after(btn);
  const box_ = document.createElement('div'); box_.id = 'fb-looks'; box_.setAttribute('role', 'dialog'); box_.setAttribute('aria-label', 'Style brushes');
  box_.innerHTML = '<header><span>Style brushes</span><button class="x" aria-label="close">✕</button></header><div class="two"><button data-m="line">〰️ Draw lines</button><button data-m="shape">⬟ Fill shapes</button></div><div class="all"></div><footer><button></button></footer>';
  el('fb-main').appendChild(box_);
  const all = box_.querySelector('.all'), foot = box_.querySelector('footer button');

  // a little picture of each brush, made by the brush itself
  const pad = document.createElement('canvas'); pad.width = 1280; pad.height = 260; const pc = pad.getContext('2d');
  function sample(cv, name, colour, zoom) {
    pc.setTransform(1, 0, 0, 1, 0, 0); pc.clearRect(0, 0, 1280, 260);
    once(() => { begin(pc, name); KIT.page(); KIT.path([[44, 168], [96, 84], [150, 156], [206, 76], [262, 150]], 30, colour); KIT.blob(334, 128, 92, 92, colour); }); reset(pc);
    const c = cv.getContext('2d'); if (zoom) c.drawImage(pad, 60, 50, 150, 150, 0, 0, cv.width, cv.height); else c.drawImage(pad, 0, 0, 410, 256, 0, 0, cv.width, cv.height);
  }
  const good = () => { const m = /^#(..)(..)(..)/.exec(fb.color) || [0, 'ff', '17', '44'], v = [1, 2, 3].map(i => parseInt(m[i], 16)); return Math.max(...v) < 70 ? '#e8455a' : fb.color; };
  let jobs = [], timer = 0;
  function work() { timer = 0; const j = jobs.shift(); if (!j || !box_.classList.contains('open')) { jobs = []; return; } try { j(); } catch (e) { console.warn(e); } timer = setTimeout(work, 12); }
  function show() {
    for (const b of box_.querySelectorAll('.two button')) b.setAttribute('aria-pressed', b.dataset.m === ST.mode);
    for (const b of all.children) b.setAttribute('aria-pressed', isLook() === b.dataset.k);
    const a = ABOUT.find(x => x.name === ST.look); foot.textContent = 'Put ' + a.title.toLowerCase() + ' paper behind my drawing';
  }
  function openPanel() {
    if (!all.children.length) for (const a of ABOUT) { const b = document.createElement('button'), c = document.createElement('canvas'), i = document.createElement('i'); c.width = 240; c.height = 150; b.dataset.k = a.name; b.title = a.blurb; i.textContent = a.title; b.append(c, i); b.addEventListener('click', () => { pick(a.name); hidePanel(); toast('🖌 ' + a.title.toLowerCase() + ': now draw on the page'); }); all.appendChild(b); }
    box_.classList.add('open'); if (!isLook()) pick(ST.look, true); show(); const col = good(); if (all.dataset.c !== col) { all.dataset.c = col; jobs = [...all.children].map(b => () => sample(b.firstChild, b.dataset.k, col)); if (!timer) timer = setTimeout(work, 30); }
  }
  function hidePanel() { box_.classList.remove('open'); if (jobs.length) all.dataset.c = ''; }
  function pick(name, quiet) {
    ST.look = name; ST.cost = 0; fb.tool = 'look:' + name;
    if (!ST.sized && fb.size < 22) { ST.sized = true; fb.size = 28; el('fb-size').value = 28; el('fb-size-val').textContent = 28; }     // these are fat brushes: a thin line hides what they do
    buildFbTools(); try { sample(face, name, good(), true); } catch (e) {} show();
  }
  const tools0 = buildFbTools; buildFbTools = function () { tools0(); btn.classList.toggle('on', !!isLook()); if (box_.classList.contains('open')) { if (!isLook()) hidePanel(); else show(); } };
  const flip = () => box_.classList.contains('open') ? hidePanel() : openPanel();
  btn.addEventListener('click', flip); btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  box_.querySelector('.x').addEventListener('click', hidePanel);
  for (const b of box_.querySelectorAll('.two button')) b.addEventListener('click', () => { ST.mode = b.dataset.m; if (!isLook()) pick(ST.look); show(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && box_.classList.contains('open')) { e.stopPropagation(); hidePanel(); btn.focus(); } }, true);

  // ---------- 4. the paper. it goes on a layer of its own, under everything, on every frame ----------
  foot.addEventListener('click', () => {
    const m = fbMedia(); if (!m) return; const a = ABOUT.find(x => x.name === ST.look), c = newFrameCanvas(); begin(c.getContext('2d'), a.name); KIT.page(); reset(c.getContext('2d'));
    let l = m.layers.find(x => /^paper: /.test(x.name)); const first = !l; if (first) { l = newDrawLayer('', m.frameCount); m.layers.unshift(l); }
    l.name = ('paper: ' + a.title.toLowerCase()).slice(0, 18); l.cells = new Array(m.frameCount).fill('H'); l.cells[0] = c; if (fb.activeLid === l.lid) { const up = m.layers.find(x => x !== l); if (up) fb.activeLid = up.lid; }
    bumpFb(m); fbNav(fb.cur); toast('📄 ' + a.title.toLowerCase() + ' paper is behind every frame. it has its own layer'); hidePanel();
  });
  sample(face, ST.look, '#e8455a', true);
  window.GEOV_BRUSHES = { state: ST, open: openPanel, close: hidePanel, pick };
})();
