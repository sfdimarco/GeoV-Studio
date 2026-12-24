// LOOKS: change one word and the whole drawing changes its art style.
//
//   function draw() {
//     look('crayon');                        // the magic word. try 'neon'
//     page('#28336b');                       // paint the background
//     blob(640, 300, 200, 160, 'orange');    // a round thing:  x, y, wide, tall, colour
//     shape([[500,500],[640,380],[780,500]], 'brown');       // join up the dots
//     path([[400,600],[640,560],[880,600]], 12, 'white');    // a line, 12 thick
//     words('HELLO', 640, 660, 60, 'gold');  // writing, 60 tall
//   }
//
// Looks: crayon  stitch  paper  ink  chalk  water  pixel  neon
// The page is always 1280 wide and 720 tall, whatever size the film is.
// Extras go last, in curly brackets:
//   { curvy: true }   soft corners for shape()       { curvy: false }  straight lines for path()
//   { turn: 0.3 }     tilt it. a path swings from its first dot
//   { flat: true }    no light side and shadow side  { dir: 1.2 }  which way the strokes run
// wobble(0) holds the hand still. wobble(3) is a very shaky hand.

function look(name) { return LOOKS.look(name); }
function page(colour) { LOOKS.page(colour); }
function blob(x, y, w, h, colour, more) { LOOKS.blob(x, y, w, h, colour, more); }
function shape(dots, colour, more) { LOOKS.shape(dots, colour, more); }
function path(dots, width, colour, more) { LOOKS.path(dots, width, colour, more); }
function words(say, x, y, size, colour, more) { LOOKS.words(say, x, y, size, colour, more); }
function wobble(much) { LOOKS.wobble(much); }
// only for ordinary web pages: say which canvas to draw on, and what time it is
function drawOn(ctx, seconds) { LOOKS.drawOn(ctx, seconds); }

const LOOKS = (function theKit() {
  // GeoV stops any loop that runs for 2.5 seconds, in case it is stuck. Making every drawing for the very first time
  // can take longer than that on an old tablet, so the loops in THIS file get a more patient alarm: 15 seconds.
  // Loops in your own sketch still have GeoV's alarm.
  let turns = 0, began = performance.now();
  const __guard = () => { if ((++turns & 65535) === 0 && performance.now() - began > 15000) { const e = new Error('loop ran away'); e.__loop = true; throw e; } return true; };
  const { PI, sin, cos, abs, min, max, hypot, floor, ceil, round, sqrt, exp, log, pow } = Math;
  const F32 = Float32Array, U8 = Uint8Array, WIN = window, DOC = document;
  const NAMES = ['crayon', 'stitch', 'paper', 'ink', 'chalk', 'water', 'pixel', 'neon'];
  const SUN = [-0.62, -0.78];                       // the light always comes from the top left

  // ---------- small sums ----------
  const lim = (v, a, b) => v < a ? a : v > b ? b : v;
  const go = (a, b, u) => a + (b - a) * u;           // from a to b
  const ease = (a, b, v) => { const u = lim((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  // dice that always roll the same numbers if you start them with the same seed
  const dice = seed => { let a = (seed * 2654435761) >>> 0 || 7; return () => { a = (a + 0x6D2B79F5) | 0; let z = Math.imul(a ^ (a >>> 15), 1 | a); z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z; return ((z ^ (z >>> 14)) >>> 0) / 4294967296; }; };
  const hashOf = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  // ---------- colours are [red, green, blue], 0 to 255 ----------
  const css = (c, a) => a === undefined ? 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')' : 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a.toFixed(3) + ')';
  const mix = (a, b, u) => [go(a[0], b[0], u), go(a[1], b[1], u), go(a[2], b[2], u)];
  const bright = c => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
  const WHITE = [255, 255, 255], CREAM = [250, 240, 219], NIGHT = [22, 18, 46];
  const vivid = (c, k) => { const m = (c[0] + c[1] + c[2]) / 3; return c.map(v => lim(m + (v - m) * k, 0, 255)); };
  const darker = (c, u) => mix(vivid(c, 1 + u * 0.4), [38, 16, 74], u);       // shadows lean to violet
  const lighter = (c, u) => mix(vivid(c, 1 + u * 0.3), [255, 246, 206], u);   // light leans to yellow
  let pen0 = null; const known = new Map();
  function readColour(q, spare) {                    // any way of writing a colour
    if (q === undefined || q === null || q === '') return spare;
    if (typeof q === 'number') return [q, q, q];
    if (Array.isArray(q)) return [+q[0] || 0, +(q[1] === undefined ? q[0] : q[1]) || 0, +(q[2] === undefined ? q[0] : q[2]) || 0];
    const s = String(q); let c = known.get(s);
    if (!c) {
      pen0 = pen0 || DOC.createElement('canvas').getContext('2d');
      pen0.fillStyle = '#010203'; pen0.fillStyle = s; const v = pen0.fillStyle;
      if (v === '#010203' && s !== '#010203') c = spare;
      else if (v[0] === '#') c = [1, 3, 5].map(i => parseInt(v.substr(i, 2), 16));
      else c = v.slice(v.indexOf('(') + 1).split(',').slice(0, 3).map(parseFloat);
      known.set(s, c);
    }
    return c;
  }

  // ---------- the drawer: finished drawings are kept here so they are only made once ----------
  const PRINT = hashOf(theKit.toString()).toString(36);       // changes when this file changes
  const BAG = WIN.__looksBag || (WIN.__looksBag = { kept: new Map(), dots: 0, spare: [], always: {} });
  const ROOM = 44e6;                                 // how many dots of drawings to keep
  function newCanvas(w, h) { const c = BAG.spare.pop() || DOC.createElement('canvas'); c.width = max(1, ceil(w)); c.height = max(1, ceil(h)); return c; }
  function giveBack(c) { if (BAG.spare.length < 10) BAG.spare.push(c); else c.width = c.height = 1; }
  function keep(key, make) {
    let s = BAG.kept.get(key);
    if (s) { BAG.kept.delete(key); BAG.kept.set(key, s); return s; }
    s = make(); s.dots = 0; for (const l of s.layers) s.dots += l.cv.width * l.cv.height;
    BAG.kept.set(key, s); BAG.dots += s.dots;
    while (BAG.dots > ROOM && BAG.kept.size > 1) {   // full: throw away the one nobody used for longest
      const old = BAG.kept.entries().next().value; if (old[0] === key) break;
      BAG.kept.delete(old[0]); BAG.dots -= old[1].dots; for (const l of old[1].layers) giveBack(l.cv);
    }
    return s;
  }
  // two scratch sheets we wipe and use again and again. making new ones is slow
  function scratch(n, w, h, k, x, y, fn, use) {
    const Z = BAG.sheets || (BAG.sheets = []), cv = Z[n] || (Z[n] = DOC.createElement('canvas')); w = ceil(w); h = ceil(h); if (cv.width < w || cv.height < h) { cv.width = max(cv.width, w); cv.height = max(cv.height, h); }
    const g = cv.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w + 16, h + 16); g.wide = w; g.high = h; g.setTransform(k, 0, 0, k, x, y); fn(g); g.restore(); use(cv, w, h);
  }
  const always = (key, make) => BAG.always[PRINT + key] || (BAG.always[PRINT + key] = make());

  // ---------- noise: soft random hills, 512 x 512, that repeat without a seam ----------
  const noiseTile = kind => always('noise' + kind, () => {
    const [cells, oct, seed] = { low: [5, 4, 3], mid: [30, 3, 5], fine: [190, 2, 9] }[kind], N = 512, out = new F32(N * N); let amp = 1, tot = 0, n = cells;
    for (let o = 0; o < oct; o++) {
      const r = dice(seed + o * 17), G = new F32(n * n); for (let i = 0; i < n * n; i++) G[i] = r();
      const I0 = new Int32Array(N), I1 = new Int32Array(N), U = new F32(N);
      for (let i = 0; i < N; i++) { const f = i * n / N, a = floor(f), u = f - a; I0[i] = a % n; I1[i] = (a + 1) % n; U[i] = u * u * (3 - 2 * u); }
      for (let y = 0; y < N; y++) { const a = I0[y] * n, b = I1[y] * n, v = U[y]; for (let x = 0; x < N; x++) { const p = I0[x], q = I1[x], u = U[x], t0 = G[a + p] + (G[a + q] - G[a + p]) * u, t1 = G[b + p] + (G[b + q] - G[b + p]) * u; out[y * N + x] += (t0 + (t1 - t0) * v) * amp; } }
      tot += amp; amp *= 0.5; n *= 2;
    }
    for (let i = 0; i < N * N; i++) out[i] /= tot;
    return out;
  });
  // a rubbing-out stamp: the noisier the paper, the more gets rubbed away
  const grain = kind => always('grain' + kind, () => {
    const f = noiseTile('fine'), m = noiseTile('mid'), N = 512, c = DOC.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), D = g.createImageData(N, N), d = D.data;
    const [a, b, k] = { tooth: [0.53, 0.70, 0.40], dust: [0.44, 0.60, 0.30], cloud: [0.40, 0.72, 0.95] }[kind];
    for (let i = 0; i < N * N; i++) { const v = f[i] * (1 - k) + m[(i * 1 + 7777) % (N * N)] * k; d[i * 4 + 3] = 255 * lim((v - a) / (b - a), 0, 1); }
    g.putImageData(D, 0, 0); return g.createPattern(c, 'repeat');
  });
  function rubOut(g, kind, much, k, sx, sy, ang) {   // k: size of the grain
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const W = g.wide || g.canvas.width, H = g.high || g.canvas.height; g.globalCompositeOperation = 'destination-out'; g.globalAlpha = much;
    if (ang) g.rotate(ang); g.scale(k * (sx || 1), k * (sy || 1)); g.fillStyle = grain(kind); if (ang) { const a = W * cos(ang), b = H * sin(ang), c = -W * sin(ang), d = H * cos(ang), X = k * (sx || 1), Y = k * (sy || 1), x0 = min(0, a, b, a + b) / X, x1 = max(0, a, b, a + b) / X, y0 = min(0, c, d, c + d) / Y, y1 = max(0, c, d, c + d) / Y; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4); } else g.fillRect(0, 0, W / k / (sx || 1), H / k / (sy || 1)); g.restore();
  }

  // ---------- lines and dots ----------
  function bendy(P, close) {                         // a smooth curve through every dot
    const n = P.length, o = [], at = i => close ? P[(i + n) % n] : P[lim(i, 0, n - 1)];
    for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m = max(3, min(24, ceil(hypot(c[0] - b[0], c[1] - b[1]) / 9)));
      for (let k = 0; k < m; k++) { const u = k / m, q = u * u, w = q * u; o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * q + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * w))); } }
    if (!close) o.push(P[n - 1]); return o;
  }
  function evenly(P, close, step) {                  // the same line, with lots of dots along it
    const o = [], n = P.length, m = close ? n : n - 1;
    for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % n], L = hypot(b[0] - a[0], b[1] - a[1]), k = max(1, round(L / step)); for (let q = 0; q < k; q++) o.push([go(a[0], b[0], q / k), go(a[1], b[1], q / k)]); }
    if (!close) o.push(P[n - 1].slice()); return o;
  }
  const lengths = P => { const L = new F32(P.length); for (let i = 1; i < P.length; i++) L[i] = L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
  function shaky(P, close, much, wave, seed) {       // push the line about a little, smoothly
    if (much <= 0) return P; const L = lengths(P), all = (L[L.length - 1] || 1), n = max(3, round(all / wave)), r = dice(seed), A = [], B = []; for (let i = 0; i <= n + 1; i++) { A.push(r() * 2 - 1); B.push(r() * 2 - 1); } if (close) { A[n] = A[0]; B[n] = B[0]; }
    return P.map((p, i) => { const f = L[i] / all * n * (close ? P.length / (P.length + 1) : 1), a = min(n - 1, floor(f)), u = f - a, e = u * u * (3 - 2 * u); return [p[0] + go(A[a], A[a + 1], e) * much, p[1] + go(B[a], B[a + 1], e) * much]; });
  }
  function sides(P, close, reach) {                         // which way is sideways at every dot
    const n = P.length; return P.map((p, i) => { const k = reach || 1, a = close ? P[(i + n * k - k) % n] : P[max(0, i - k)], b = close ? P[(i + k) % n] : P[min(n - 1, i + k)], x = b[0] - a[0], y = b[1] - a[1], m = hypot(x, y) || 1; return [-y / m, x / m]; });
  }
  const spin = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s > 0 ? 1 : -1; };
  function trace(g, P, close) { for (let i = 0; i < P.length; i++) i ? g.lineTo(P[i][0], P[i][1]) : g.moveTo(P[i][0], P[i][1]); if (close) g.closePath(); }
  function area(g, P, c) { g.beginPath(); trace(g, P, true); if (c) g.fillStyle = c; g.fill(); }
  function rule(g, P, close, w, c) { g.beginPath(); trace(g, P, close); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; if (c) g.strokeStyle = c; g.stroke(); }
  const shift = (P, x, y) => P.map(p => [p[0] + x, p[1] + y]);
  function band(P, wide, reach) {                           // turn a line into a long thin shape. wide(u) is half the width
    const N = sides(P, false, reach), n = P.length, A = [], B = []; for (let i = 0; i < n; i++) { const k = wide(i / (n - 1), i); A.push([P[i][0] + N[i][0] * k, P[i][1] + N[i][1] * k]); B.push([P[i][0] - N[i][0] * k, P[i][1] - N[i][1] * k]); }
    const tip = (p, m, k, s) => { const o = []; for (let i = 1; i < 6; i++) { const a = PI * i / 6; o.push([p[0] + m[0] * cos(a) * k + s * m[1] * sin(a) * k, p[1] + m[1] * cos(a) * k - s * m[0] * sin(a) * k]); } return o; };
    const e = tip(P[n - 1], N[n - 1], wide(1, n - 1), 1), f = tip(P[0], [-N[0][0], -N[0][1]], wide(0, 0), 1);
    return A.concat(e, B.reverse(), f);
  }
  // cut a shape into rows, like mowing a lawn. gives [row, from, to]
  function mow(P, ang, gap, off) {
    const c = cos(ang), s = sin(ang), Q = P.map(p => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c]), n = Q.length; let lo = 1e9, hi = -1e9; for (const q of Q) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    const first = ceil((lo - (off || 0)) / gap), last = floor((hi - (off || 0)) / gap), R = []; for (let i = first; i <= last; i++) R.push([]);
    for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; if (a[1] === b[1]) continue; const t = min(a[1], b[1]), m = max(a[1], b[1]); for (let k = max(first, ceil((t - (off || 0)) / gap)); k <= last; k++) { const y = k * gap + (off || 0); if (y >= m) break; R[k - first].push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } }
    const out = []; for (let i = 0; i < R.length; i++) { const X = R[i].sort((a, b) => a - b); for (let k = 0; k + 1 < X.length; k += 2) if (X[k + 1] - X[k] > 0.4) out.push([i + first, X[k], X[k + 1]]); }
    out.back = (x, y) => [x * c - y * s, x * s + y * c]; out.y = i => i * gap + (off || 0); return out;
  }
  // the rows of one shape that are NOT in another: that is how we find the shadow side
  function rowsLess(A, B) {
    const by = new Map(); for (const b of B) { if (!by.has(b[0])) by.set(b[0], []); by.get(b[0]).push(b); }
    const out = []; for (const a of A) { let S = [[a[1], a[2]]]; for (const b of by.get(a[0]) || []) { const T = []; for (const s of S) { if (b[2] <= s[0] || b[1] >= s[1]) { T.push(s); continue; } if (b[1] > s[0]) T.push([s[0], b[1]]); if (b[2] < s[1]) T.push([b[2], s[1]]); } S = T; } for (const s of S) if (s[1] - s[0] > 1.5) out.push([a[0], s[0], s[1]]); }
    out.back = A.back; out.y = A.y; return out;
  }
//@@LETTERS@@
//@@STYLES@@
//@@ENGINE@@
  return { names: NAMES.slice(), look: useLook, page: paintPage, blob: paintBlob, shape: paintShape, path: paintPath, words: paintWords, finish, wobble: much => { S.wob = lim(+much === +much ? +much : 1, 0, 8); }, drawOn: (ctx, seconds, sketch) => { S.ctx = ctx; S.time = +seconds || 0; S.base = sketch && sketch.base || null; if (!sketch) ctx.setTransform(1, 0, 0, 1, 0, 0); } };
})();
