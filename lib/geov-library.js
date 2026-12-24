// GeoV STYLE LIBRARY. pick a picture, pick a style, and it lands in your movie already moving. no typing.
// needs lib/geov-styles.js (the styles), lib/geov-scenes.js (the pictures), lib/geov-thumbs.js (small photos of both).
(function () {
  if (!window.GEOV_STYLES || !window.GEOV_SCENES || !document.getElementById('bin')) return;
  const ABOUT = GEOV_STYLES.about, SCENES = window.GEOV_SCENES, TH = window.GEOV_THUMBS || { styles: {}, scenes: {} }, el = id => document.getElementById(id);
  const styleOf = n => ABOUT.find(a => a.name === n) || ABOUT[0], title = n => styleOf(n).title;

  // ---------- 1. the knobs of a sketch:  const HATS = 3;  // @number how many hats 1 to 6 ----------
  const KNOB = /^([ \t]*(?:const|let) (\w+) = )(.+?)(;[ \t]*\/\/ @(look|colou?r|words|number|pick)[ \t]*(.*))$/gm;
  function knobs(code) {
    const out = []; for (const m of code.matchAll(KNOB)) {
      let raw = m[3].trim(), say = m[6].trim(), k = { name: m[2], kind: m[5].replace('color', 'colour'), value: /^['"`]/.test(raw) ? raw.slice(1, -1).replace(/\\(.)/g, '$1') : parseFloat(raw) };
      if (k.kind === 'number') { const r = /(-?[\d.]+)\s*(?:to|-)\s*(-?[\d.]+)\s*$/.exec(say); k.lo = r ? +r[1] : 0; k.hi = r ? +r[2] : 10; if (r) say = say.slice(0, r.index).trim(); k.step = k.hi - k.lo <= 1.5 ? 0.1 : 1; }
      if (k.kind === 'pick') { const c = say.indexOf(':'); k.of = (c < 0 ? say : say.slice(c + 1)).split(',').map(s => s.trim()).filter(Boolean); say = c < 0 ? '' : say.slice(0, c).trim(); }
      k.say = say || k.name.toLowerCase(); out.push(k);
    } return out;
  }
  const quote = v => typeof v === 'number' ? String(Math.round(v * 1000) / 1000) : "'" + String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/[\r\n]+/g, ' ') + "'";
  const turn = (code, name, v) => code.replace(KNOB, (all, a, n, old, end) => n === name ? a + quote(v) + end : all);
  const DIRECT = /\blook\(\s*(['"`])([\w ]+)\1\s*\)/g;
  function lookOf(code) { const k = knobs(code || '').find(x => x.kind === 'look'); if (k) return k.value; const m = [...(code || '').matchAll(DIRECT)]; return m.length && new Set(m.map(x => x[2])).size === 1 ? m[0][2] : null; }
  const wear = (code, name) => { const k = knobs(code).find(x => x.kind === 'look'); return k ? turn(code, k.name, name) : code.replace(DIRECT, "look('" + name + "')"); };
  const own = /(?:function|const|let|var)\s+look\b/, styled = m => m && m.kind === 'code' && lookOf(m.code) && !own.test(m.code) && !own.test(projectBlocks || '');

  // ---------- 2. undo. GeoV's own back arrow also gives a clip its old style back ----------
  let touched = false; const state0 = undoState, back0 = restore;
  undoState = function (like) { const j = state0(like); if (!touched) return j; const v = JSON.parse(j), o = Array.isArray(v) ? { tl: v } : v; o.codes = {}; for (const m of media) if (styled(m)) o.codes[m.id] = m.code; return JSON.stringify(o); };
  restore = function (json) { const v = JSON.parse(json); if (v.codes) for (const id in v.codes) { const m = media.find(x => x.id === +id); if (m && m.code !== v.codes[id]) recode(m, v.codes[id]); } back0(json); };
  function recode(m, code) { m.code = code; const old = styleOf(ST.was[m.id]).title, now = title(lookOf(code)); if (ST.was[m.id] && m.name.endsWith(' · ' + old)) m.name = m.name.slice(0, -old.length) + now; ST.was[m.id] = lookOf(code); photo(m); }
  function photo(m) { try { const c = document.createElement('canvas'); c.width = 240; c.height = 135; const g = c.getContext('2d'); g.fillStyle = '#181822'; g.fillRect(0, 0, 240, 135); g.drawImage(renderCodeFrame(m, 0.6), 0, 0, 240, 135); m.thumbURL = c.toDataURL('image/jpeg', 0.8); } catch (e) {} }

  // ---------- 3. the screen ----------
  const ST = { open: false, scene: null, look: ABOUT[0].name, code: '', edit: null, studio: false, was: {}, t0: 0, raf: 0, shown: '' };
  const css = document.createElement('style'); css.textContent = `
  #lib-btn{grid-column:1/-1;flex:1 1 100%;position:relative;overflow:hidden;min-height:58px;border:2px solid var(--pink)!important;border-style:solid!important;background:#2a1230 center/cover no-repeat!important;color:#fff!important;font-weight:800;text-shadow:0 1px 3px #000,0 0 10px #000}
  #lib{position:fixed;inset:0;z-index:9000;display:none;background:var(--bg);color:var(--text);grid-template:"head head" auto "view cards" minmax(0,1fr) "foot foot" auto / minmax(0,1.15fr) minmax(0,1fr)}
  #lib.open{display:grid;outline:0} #lib *{box-sizing:border-box}
  #lib button,#lib input{font-family:inherit;color:var(--text)} #lib button{cursor:pointer}
  #lib header{grid-area:head;display:flex;align-items:center;gap:12px;padding:10px 12px 10px 18px;border-bottom:1px solid var(--border)}
  #lib header b{font-size:20px} #lib header span{color:var(--muted);font-size:15px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #lib .x{width:48px;height:48px;border:0;border-radius:12px;background:var(--card);font-size:20px;flex:none}
  #lib .view{grid-area:view;min-height:0;overflow-y:auto;padding:14px 8px 14px 18px}
  #lib .stage{position:relative;border-radius:14px;overflow:hidden;background:#15151f center/cover no-repeat;aspect-ratio:16/9;border:2px solid var(--border)}
  #lib .stage canvas{display:block;width:100%;height:100%;opacity:0;transition:opacity .18s} #lib .stage canvas.on{opacity:1}
  #lib .stage em{position:absolute;left:10px;bottom:10px;font-style:normal;font-weight:700;font-size:14px;padding:6px 12px;border-radius:99px;background:rgba(8,8,16,.78);color:#fff;pointer-events:none;transition:opacity .5s} #lib .stage em.gone{opacity:0}
  #lib .see{position:absolute;right:10px;top:10px;min-height:44px;padding:0 16px;border-radius:99px;border:2px solid #fff;background:rgba(8,8,16,.82);font-size:15px;font-weight:700} #lib .stage.film{border-color:var(--green)}
  #lib .knobs{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:8px;margin-top:12px}
  #lib .knobs>div{display:flex;align-items:center;gap:8px;min-height:52px;padding:4px 6px 4px 14px;border-radius:12px;background:var(--panel);border:1px solid var(--border);font-size:15px}
  #lib .knobs>div>label{flex:1;line-height:1.2} #lib .knobs>.wide{grid-column:1/-1;flex-wrap:wrap}
  #lib .knobs input[type=color]{width:64px;height:42px;padding:0;border:2px solid var(--border);border-radius:10px;background:none;cursor:pointer}
  #lib .knobs input[type=text]{flex:2;min-width:120px;height:42px;font-size:16px;padding:0 12px;border-radius:10px;border:2px solid var(--border);background:var(--bg)}
  #lib .knobs .s{flex:none;width:44px;height:42px;border-radius:10px;border:2px solid var(--border);background:var(--card);font-size:20px;font-weight:700} #lib .knobs output{min-width:28px;text-align:center;font-weight:700;font-size:17px}
  #lib .knobs .p{height:42px;padding:0 14px;border-radius:10px;border:2px solid var(--border);background:var(--card);font-size:15px;font-weight:600}
  #lib .cards{grid-area:cards;min-height:0;overflow-y:auto;padding:8px 18px 14px 8px;-webkit-overflow-scrolling:touch}
  #lib h3{margin:8px 2px;font-size:16px;font-weight:700} #lib .row{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px;grid-auto-rows:max-content;margin-bottom:14px}
  #lib .sc{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:132px;overflow-x:auto;padding:3px 3px 8px;margin:0 -3px 6px;-webkit-overflow-scrolling:touch}
  #lib .row button{display:block;height:max-content;padding:0;text-align:left;border-radius:12px;border:2px solid var(--border);background:var(--card);overflow:hidden;font-size:13.5px;font-weight:700}
  #lib .row i{display:block;aspect-ratio:16/9;background:#22222e center/cover no-repeat} #lib .row u{display:block;text-decoration:none;padding:7px 9px 8px;line-height:1.15}
  #lib [aria-pressed=true]{border-color:var(--pink)!important;box-shadow:0 0 0 2px var(--pink)}
  #lib footer{grid-area:foot;display:flex;gap:10px;padding:10px 18px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--border)}
  #lib footer button{min-height:54px;padding:0 18px;border-radius:14px;border:2px solid var(--border);background:var(--card);font-size:16px;font-weight:700}
  #lib footer .go{flex:1;border:0;background:linear-gradient(90deg,var(--pink),var(--purple));color:#fff;font-size:18px;font-weight:800}
  #lib button:focus-visible,#lib input:focus-visible{outline:3px solid #fff;outline-offset:1px}
  @media(max-width:760px){
    #lib{grid-template:"head" auto "view" auto "cards" minmax(0,1fr) "foot" auto / minmax(0,1fr)} #lib header span{display:none} #lib header b{flex:1}
    #lib .view{padding:10px 12px 6px;overflow:visible} #lib .cards{padding:0 0 10px;display:flex;flex-direction:column} #lib h3{margin:8px 14px 6px}
    #lib .row{display:flex;flex:none;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding:3px 14px;margin:0 0 4px;scroll-snap-type:x proximity} #lib .row button{flex:0 0 128px;scroll-snap-align:center} #lib .row::-webkit-scrollbar{display:none} #lib h3{flex:none}
    #lib .knobs{flex:none;padding:6px 12px;margin:0;grid-template-columns:repeat(auto-fit,minmax(165px,1fr))} #lib .knobs .num{grid-column:1/-1} #lib footer{padding:10px 12px calc(10px + env(safe-area-inset-bottom));flex-wrap:wrap} #lib footer button{padding:0 12px;font-size:15px} #lib footer .go{font-size:16px;flex:1 1 170px} #lib footer .every{order:3;flex:1 0 100%;min-height:46px}
  }`; document.head.appendChild(css);
  const btn = document.createElement('button'); btn.id = 'lib-btn'; btn.title = 'pick a picture, pick a style, no typing'; btn.textContent = '🪄 STYLE LIBRARY'; if (TH.button) btn.style.setProperty('background-image', 'linear-gradient(rgba(20,8,30,.35),rgba(20,8,30,.55)),url(' + TH.button + ')', 'important');
  document.querySelector('#bin .bin-btns').prepend(btn);
  const L = document.createElement('div'); L.id = 'lib'; L.setAttribute('role', 'dialog'); L.setAttribute('aria-modal', 'true'); L.tabIndex = -1; L.setAttribute('aria-label', 'Style library');
  L.innerHTML = '<header><b>🪄 Style library</b><span></span><button class="x" aria-label="close">✕</button></header><div class="view"><div class="stage"><canvas width="960" height="540"></canvas><em></em><button class="see"></button></div></div><div class="cards"><h3 class="ph">1. Pick a picture</h3><div class="row sc"></div><h3 class="sh">2. Pick a style</h3><div class="row st"></div></div><footer><button class="dice">🎲 Surprise me</button><button class="every">🎬 Whole movie</button><button class="go"></button></footer>';
  document.body.appendChild(L);
  const q = s => L.querySelector(s), view = q('.view'), cards = q('.cards'), cv = q('canvas'), cx = cv.getContext('2d'), tag = q('.stage em'), KN = document.createElement('div'); KN.className = 'knobs';
  const narrow = matchMedia('(max-width:760px)'), place = () => { (narrow.matches ? cards : view).appendChild(KN); }; place(); narrow.addEventListener ? narrow.addEventListener('change', place) : narrow.addListener(place);
  function card(box, key, say, pic, tip, act) { const b = document.createElement('button'), i = document.createElement('i'), u = document.createElement('u'); if (pic) i.style.backgroundImage = 'url(' + pic + ')'; u.textContent = say; b.title = tip || say; b.dataset.k = key; b.append(i, u); b.addEventListener('click', act); box.appendChild(b); }
  let built = false;
  function build() { if (built) return; built = true; for (const a of ABOUT) card(q('.st'), a.name, a.title, TH.styles[a.name], a.blurb, () => setLook(a.name)); for (const s of SCENES) card(q('.sc'), s.name, s.title, TH.scenes[s.name], s.title, () => setScene(s.name)); }

  // ---------- 4. choosing ----------
  // the live picture is a real GeoV sketch, only drawn at half size so it is quick
  const demo = { id: -995, kind: 'code', name: '_library', seed: 1, code: '' };
  const small = (code, w, h) => code.replace(/createCanvas\([^)]*\)/, 'createCanvas(' + w + ', ' + h + ')');
  function changed(slow) { if (ST.watch) { ST.watch = false; q('.stage').classList.remove('film'); } demo.code = small(ST.code, 960, 540); ST.t0 = performance.now(); if (slow) { cv.classList.remove('on'); q('.stage').style.backgroundImage = 'none'; } marks(); wake(slow ? 40 : 0); }
  function marks() {
    for (const b of L.querySelectorAll('.st button')) b.setAttribute('aria-pressed', b.dataset.k === ST.look); for (const b of L.querySelectorAll('.sc button')) b.setAttribute('aria-pressed', !ST.edit && !!ST.scene && b.dataset.k === ST.scene.name);
    const a = styleOf(ST.look); tag.textContent = a.title + ': ' + a.blurb; const n = media.filter(styled).length, ed = !!ST.edit; L.querySelector('header span').textContent = ed ? 'changing "' + ST.edit.name + '"' : 'pick a picture, pick a style, add it to your movie';
    q('.go').textContent = ed ? '✅ Use this style' : '＋ Add to my movie'; q('.every').style.display = n > 1 || (n === 1 && !ed) ? '' : 'none'; q('.every').title = 'draw every picture in your movie in this style'; q('.every').textContent = '🎬 Whole movie in ' + title(ST.look).toLowerCase(); q('.dice').textContent = ed ? '🎲 Surprise me' : '🎲 Surprise me'; q('.ph').style.display = q('.sc').style.display = ed ? 'none' : ''; q('.sh').textContent = ed ? 'Pick a style' : '2. Pick a style'; q('.see').style.display = timeline.length ? '' : 'none'; q('.see').textContent = ST.watch ? '⏹ Stop' : '▶ Watch my movie'; tag.classList.toggle('gone', !!ST.watch); clearTimeout(ST.tag); ST.tag = setTimeout(() => tag.classList.add('gone'), 2600);
  }
  function setLook(n) { ST.look = n; ST.code = wear(ST.code, n); changed(true); }
  function setScene(n) { ST.scene = SCENES.find(s => s.name === n) || SCENES[0]; ST.code = wear(ST.scene.code, ST.look); changed(true); draw_(); }
  function draw_() {                                                  // the knobs, as things to touch
    KN.textContent = ''; for (const k of knobs(ST.code)) {
      if (k.kind === 'look') continue; const d = document.createElement('div'), l = document.createElement('label'); l.textContent = k.say; d.appendChild(l); const set = v => { k.value = v; ST.code = turn(ST.code, k.name, v); changed(false); };
      if (k.kind === 'colour') { const i = document.createElement('input'); i.type = 'color'; i.value = /^#[0-9a-f]{6}$/i.test(k.value) ? k.value : '#888888'; i.setAttribute('aria-label', k.say); let w = 0; i.addEventListener('input', () => { clearTimeout(w); w = setTimeout(() => set(i.value), 90); }); d.appendChild(i); }
      else if (k.kind === 'words') { d.className = 'wide'; const i = document.createElement('input'); i.type = 'text'; i.maxLength = 28; i.value = k.value; i.setAttribute('aria-label', k.say); let w = 0; i.addEventListener('input', () => { clearTimeout(w); w = setTimeout(() => set(i.value), 260); }); d.appendChild(i); }
      else if (k.kind === 'number') { d.className = 'num'; const o = document.createElement('output'), mk = (s, by, say) => { const b = document.createElement('button'); b.className = 's'; b.textContent = s; b.setAttribute('aria-label', say + ' ' + k.say); b.addEventListener('click', () => { const v = Math.max(k.lo, Math.min(k.hi, Math.round((k.value + by) * 10) / 10)); if (v !== k.value) { set(v); o.textContent = v; } }); return b; }; o.textContent = k.value; d.append(mk('−', -k.step, 'less'), o, mk('＋', k.step, 'more')); }
      else { d.className = 'wide'; for (const v of k.of) { const b = document.createElement('button'); b.className = 'p'; b.textContent = v; b.setAttribute('aria-pressed', v === k.value); b.addEventListener('click', () => { set(v); for (const x of d.querySelectorAll('.p')) x.setAttribute('aria-pressed', x === b); }); d.appendChild(b); } }
      KN.appendChild(d);
    }
  }
  // draw, then rest at least as long as it took, so the buttons always answer
  function watch(on) { ST.watch = on; ST.t0 = performance.now(); q('.stage').classList.toggle('film', on); marks(); wake(20); }
  function wake(ms) { clearTimeout(ST.raf); ST.raf = setTimeout(tick, ms || 0); }
  function tick() {
    if (!ST.open) return; const a = performance.now(), len = ST.edit ? ST.edit.duration || 4 : (ST.scene && ST.scene.length) || 4;
    if (ST.watch) {
      const s = (a - ST.t0) / 1000; if (s >= totalDuration()) { watch(false); return; }
      cx.fillStyle = '#000'; cx.fillRect(0, 0, 960, 540); try { for (const k of activeClipsAt(s)) if (k.track >= 0) drawClipLayer(cx, 960, 540, k, k.in + (s - k.start), false, false); } catch (e) { console.warn('library', e); } cv.classList.add('on');
    } else try { const c = renderCodeFrame(demo, ((a - ST.t0) / 1000 + 0.02) % len); cx.clearRect(0, 0, 960, 540); cx.drawImage(c, 0, 0, 960, 540); cv.classList.add('on'); if (demo._err) tag.textContent = demo._err; } catch (e) { console.warn('library', e); }
    const cost = performance.now() - a; ST.raf = setTimeout(tick, Math.max(12, Math.min(260, cost)));
  }

  // ---------- 5. open, close, and the three things you can do ----------
  function open(m, studio) {
    build(); if (typeof playing !== 'undefined' && playing) stopPlayback(); ST.studio = !!studio; ST.edit = styled(m) ? m : null; ST.open = true; L.classList.add('open');
    if (ST.edit) { ST.code = m.code; ST.look = styleOf(lookOf(m.code)).name; ST.was[m.id] = ST.look; draw_(); changed(true); } else if (ST.scene) { ST.code = wear(ST.scene.code, ST.look); setScene(ST.scene.name); } else { const s = SCENES[0]; ST.look = (s.best && ABOUT.find(a => s.best.includes(a.name)) || ABOUT[0]).name; setScene(s.name); }
    const on = q('.st [aria-pressed=true]'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' }); L.focus({ preventScroll: true });
  }
  function close() { ST.open = ST.watch = false; q('.stage').classList.remove('film'); clearTimeout(ST.raf); L.classList.remove('open'); disposeCodeInstance(demo); demo.code = ''; }
  const chosen = () => { const m = media.find(x => { const c = timeline.find(k => k.tid === selTid); return c && x.id === c.mediaId; }); return styled(m) ? m : null; };
  btn.addEventListener('click', () => open(chosen()));
  q('.x').addEventListener('click', close); document.addEventListener('keydown', e => { if (!ST.open) return; e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); close(); } }, true);
  q('.see').addEventListener('click', () => watch(!ST.watch)); q('.sc').addEventListener('wheel', e => { if (!e.deltaX && e.deltaY && !narrow.matches) { q('.sc').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  q('.dice').addEventListener('click', () => { const any = (A, not) => { let v; do v = A[Math.floor(Math.random() * A.length)]; while (A.length > 1 && v.name === not); return v.name; }; ST.look = any(ABOUT, ST.look); if (ST.edit) setLook(ST.look); else setScene(any(SCENES, ST.scene && ST.scene.name)); for (const s of ['.st', '.sc']) { const b = q(s + ' [aria-pressed=true]'); if (b) b.scrollIntoView({ block: 'nearest', inline: 'center' }); } });
  q('.go').addEventListener('click', () => {
    const code = ST.code, m = ST.edit;
    if (m) { touched = true; if (ST.studio) { close(); codeEd.value = code; updateGutter(); tkRenderHl(); codeApply(); ST.was[m.id] = lookOf(code); return; } snapshot(); recode(m, code); close(); refresh(); drawFrame(); toast('🪄 now in ' + title(lookOf(code)).toLowerCase()); return; }
    const len = ST.scene.length || 4, it = { id: ++mediaCounter, kind: 'code', name: ST.scene.title + ' · ' + title(ST.look), fileName: null, fileSize: 0, file: null, url: null, duration: len < 4 ? len * 2 : len, width: CODE_W, height: CODE_H, thumbURL: null, previewOK: true, proxy: null, code: touchDevice ? small(code, 1280, 720) : code, seed: 1 };
    const at = totalDuration(), stay = narrow.matches; if (!stay) close(); media.push(it); ST.was[it.id] = ST.look; photo(it); addToTimeline(it.id, at); seekTo(at + 0.02); toast('🪄 "' + it.name + '" is in your movie. ' + (stay ? 'add another, or watch it' : 'press play')); if (stay) { clearTimeout(ST.raf); marks(); wake(30); }
  });
  q('.every').addEventListener('click', () => { const all = media.filter(styled); touched = true; snapshot(); for (const m of all) { if (!ST.was[m.id]) ST.was[m.id] = lookOf(m.code); recode(m, wear(m.code, ST.look)); } close(); refresh(); drawFrame(); toast('🪄 ' + all.length + ' picture' + (all.length > 1 ? 's' : '') + ', now all in ' + title(ST.look).toLowerCase() + '. the ↩ arrow takes it back'); });
  // the same door from inside the CODE studio
  const cb = document.createElement('button'); cb.className = 'tlb-btn'; cb.id = 'code-look-btn'; cb.textContent = '🪄 STYLE'; cb.title = 'draw this sketch in another style'; el('code-blocks-btn').after(cb);
  cb.addEventListener('click', () => { const m = codeMedia(); clearTimeout(codeS.debounce); codeApply(); if (styled(m)) open(m, true); else toast('🪄 this works on sketches that say look(\'crayon\')'); });
  window.GEOV_LIBRARY = { open, close, knobs, lookOf, wear, state: ST };
})();
