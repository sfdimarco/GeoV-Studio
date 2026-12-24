/* intuition.js: a small guesser that sits beside the atlas of Wander. Global `GeoIntuition`; no network, no model, no DOM.
   It holds a cloud of maybes: walks he might be after, each with its own idea of what his eye cares about.
   Every pick re-weighs the cloud ("the cache is the model"). Every idea can be switched off, so each one can be tested. */
(function (root) {
'use strict';
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* cloud: [{ s: state, f: features }], groups: group index of every feature. */
function create({ cloud, groups, seed = 1, count = 16, eyes = 3, tau = .2, exhale = .06, fuel = false, wild = 1, cover = 'near', answers = null, guess = null, young = 300, recall = true, moves = 3, fade = .85 }) {
  const old = cloud.length; if (guess) cloud = cloud.concat(Array.from({ length: young }, (_, i) => cloud[i % old]));   // room for children; the first maybes always stay, so a change of mind has somewhere to go
  const r = rng(seed), gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(6.283185 * r()), NF = groups.length, NG = Math.max(...groups) + 1, N = cloud.length * eyes;
  const who = new Uint16Array(N), W = new Float32Array(N * NG), p = Float64Array.from({ length: N }, (_, i) => i % cloud.length < old ? 1 / (old * eyes) : 0);
  for (let i = 0; i < N; i++) { who[i] = i % cloud.length; let m = 0; for (let g = 0; g < NG; g++) m += W[i * NG + g] = i < cloud.length ? 1 : Math.exp(.8 * gauss()); for (let g = 0; g < NG; g++) W[i * NG + g] *= NG / m; }
  const past = []; let tank = .5, round = 0;                                              // tank: the fuel idea. Fed = go straight there. Starving = search wide.
  const part = new Float64Array(NG);
  const dist = (i, f) => { const c = cloud[who[i]].f; part.fill(0); for (let k = 0; k < NF; k++) { const d = c[k] - f[k]; part[groups[k]] += d * d; } let s = 0; for (let g = 0; g < NG; g++) s += part[g] * W[i * NG + g]; return Math.sqrt(s); };
  const plain = (a, b) => { let s = 0; for (let k = 0; k < NF; k++) s += (a[k] - b[k]) ** 2; return Math.sqrt(s); };
  /* answers: [{ a: features, b: features, same }]. Maybes whose eye would have answered otherwise start out less likely. */
  if (answers && answers.length) { let s = 0; for (let i = 0; i < N; i++) { for (const q of answers) { part.fill(0); for (let k = 0; k < NF; k++) { const d = q.a[k] - q.b[k]; part[groups[k]] += d * d; } let e = 0; for (let g = 0; g < NG; g++) e += part[g] * W[i * NG + g]; const differ = 1 / (1 + Math.exp(-(Math.sqrt(e) - 1) / .25)); p[i] *= .05 + .9 * (q.same ? 1 - differ : differ); } s += p[i]; } for (let i = 0; i < N; i++) p[i] /= s; }
  const first = Float64Array.from(p);
  /* chance he takes each tile, averaged over every maybe */
  const like = (i, wall, out) => { let m = 1e9; for (let t = 0; t < wall.length; t++) { out[t] = dist(i, wall[t].f); if (out[t] < m) m = out[t]; } let s = 0; for (let t = 0; t < wall.length; t++) s += out[t] = Math.exp(-(out[t] - m) / tau); for (let t = 0; t < wall.length; t++) out[t] /= s; };
  /* how well walk f, seen with maybe i's eye, explains the picks so far. Older picks count less, so a change of mind stays possible. */
  const eye = (i, a, b) => { part.fill(0); for (let k = 0; k < NF; k++) { const d = a[k] - b[k]; part[groups[k]] += d * d; } let s = 0; for (let g = 0; g < NG; g++) s += part[g] * W[i * NG + g]; return Math.sqrt(s); };
  function explains(i, f) { let sum = 0, w = 1; for (let h = past.length - 1; h >= 0; h--, w *= fade) { const { wall, t } = past[h], d = wall.map(x => eye(i, f, x)), m = Math.min(...d); let s = 0; for (const v of d) s += Math.exp(-(v - m) / tau); sum += w * Math.log(.02 / wall.length + .98 * Math.exp(-(d[t] - m) / tau) / s); } return sum; }
  function predict(wall) { const o = new Float64Array(wall.length), q = new Float64Array(wall.length); for (let i = 0; i < N; i++) if (p[i] > 1e-9) { like(i, wall, q); for (let t = 0; t < q.length; t++) o[t] += p[i] * q[t]; } return o; }
  /* he took tile t. The exhale lets old certainty fade so a change of mind is not a fight. */
  function took(wall, t) { const said = predict(wall), q = new Float64Array(wall.length); let s = 0; for (let i = 0; i < N; i++) { like(i, wall, q); s += p[i] *= .02 / wall.length + .98 * q[t]; } for (let i = 0; i < N; i++) p[i] = p[i] / s * (1 - exhale) + exhale * first[i];
    const surprise = -Math.log2(said[t] * wall.length); if (fuel) { tank = Math.min(1, Math.max(0, tank + (surprise < 0 ? .2 : -.25))); if (surprise > 1.5) soften(.35); } if (guess && recall) { past.push({ wall: wall.map(x => x.f), t }); if (past.length > 14) past.shift(); } if (guess) breed(young / 3 | 0); round++; return { chance: said[t], surprise, tank }; }
  /* guess: state -> features. After a pick, likely maybes have children: one likely walk, moved part way to a second and along the gap between two more. A dial all of them share stays put, so holds hold.
     recall: a child is kept only if it explains the earlier picks about as well as its parent did (a Metropolis step), `moves` tries each. */
  const DS = s => [...s.u, s.pace, ...s.b, s.stop || 0], cl = v => v < 0 ? 0 : v > 1 ? 1 : v; let slot = 0;
  function breed(n) {
    const by = []; let acc = 0; for (let i = 0; i < N; i++) by.push(acc += p[i]); const draw = () => { const x = r() * acc; let a = 0, b = N - 1; while (a < b) { const m = (a + b) >> 1; if (by[m] < x) a = m + 1; else b = m; } return a; }, kids = [];
    for (let q = 0; q < n; q++) { const i = draw(); let { s: A, f } = cloud[who[i]], fit = recall ? explains(i, f) : 0;
      for (let m = 0; m < (recall ? moves : 1); m++) { const a = DS(A), [b, c, d] = [0, 0, 0].map(() => DS(cloud[who[draw()]].s)), t = r() * .6, z = .5 * r(), x = a.map((v, k) => cl(v + t * (b[k] - v) + z * (c[k] - d[k]))), s = { ...A, u: x.slice(0, 6), pace: x[6], b: x.slice(7, 16), stop: x[16] }, g = Float32Array.from(guess(s));
        if (recall) { const now = explains(i, g); if (Math.log(r() + 1e-12) > now - fit) continue; fit = now; } A = s; f = g; }
      kids.push([i, { s: A, f }]); }
    for (const [i, kid] of kids) { const at = old + slot; slot = (slot + 1) % young; cloud[at] = kid; const share = p[i] / (eyes + 1); p[i] = share; for (let e = 0; e < eyes; e++) { const j = at + e * cloud.length; p[j] = share; for (let g = 0; g < NG; g++) W[j * NG + g] = W[(e ? i % cloud.length + ((i / cloud.length | 0) + e) % eyes * cloud.length : i) * NG + g]; } }
    let s = 0; for (let i = 0; i < N; i++) s += p[i]; for (let i = 0; i < N; i++) p[i] /= s;
  }
  /* he left the wall with nothing: whatever was near these tiles is less likely */
  function left(wall) { let s = 0; for (let i = 0; i < N; i++) { let m = 1e9; for (const w of wall) m = Math.min(m, dist(i, w.f)); s += p[i] *= .15 + .85 * (1 - Math.exp(-m)); } for (let i = 0; i < N; i++) p[i] /= s; if (fuel) { tank = Math.max(0, tank - .35); soften(.2); } }
  const soften = a => { for (let i = 0; i < N; i++) p[i] = p[i] * (1 - a) + a / N; };
  /* the next wall: draw maybes by weight, keep a spread set. When hungry, draws are flatter. `wild` tiles are what the cloud expects him NOT to take. */
  function wall(center) {
    const heat = fuel ? 1.15 - .5 * (1 - tank) : 1, c = new Float64Array(cloud.length); for (let i = 0; i < N; i++) c[who[i]] += p[i]; let s = 0; for (let i = 0; i < c.length; i++) s += c[i] = Math.pow(c[i], heat);
    const draw = () => { let x = r() * s; for (let i = 0; i < c.length; i++) if ((x -= c[i]) <= 0) return i; return c.length - 1; }, pool = [...new Set(Array.from({ length: 160 }, draw))], out = center ? [center] : [];
    if (!out.length) out.push(cloud[pool.reduce((a, b) => c[b] > c[a] ? b : a)]);
    /* near: every tile is the one that brings the nearest tile closest, averaged over 160 maybes drawn by weight and seen with their own eyes */
    if (cover === 'near') { const M = 160, own = [], P = [...pool]; let acc = 0, at = 0; const u = r() / M; for (let i = 0; i < N && at < M; i++) { acc += p[i]; while (at < M && acc >= u + at / M) { own.push(i); at++; } }
      const m = own.map(i => Math.min(...out.map(o => dist(i, o.f)))), D = P.map(q => Float32Array.from(own, i => dist(i, cloud[q].f)));
      while (out.length < count - wild && P.length) { let b = 0, best = 1e9; for (let q = 0; q < P.length; q++) { let s = 0; const d = D[q]; for (let j = 0; j < m.length; j++) s += d[j] < m[j] ? d[j] : m[j]; if (s < best) { best = s; b = q; } } for (let j = 0; j < m.length; j++) m[j] = Math.min(m[j], D[b][j]); out.push(cloud[P.splice(b, 1)[0]]); D.splice(b, 1); } }
    while (out.length < count - wild && pool.length) { let b = 0, best = -1; for (let i = 0; i < pool.length; i++) { let m = 1e9; for (const o of out) m = Math.min(m, plain(cloud[pool[i]].f, o.f)); const v = m * Math.pow(c[pool[i]] / s, .25); if (v > best) { best = v; b = i; } } out.push(cloud[pool.splice(b, 1)[0]]); }
    while (out.length < count) { let b = 0, best = -1; for (let q = 0; q < 200; q++) { const i = r() * old | 0; let m = 1e9; for (const o of out) m = Math.min(m, plain(cloud[i].f, o.f)); const v = m / (1e-6 + c[i] * c.length / s + .2); if (v > best) { best = v; b = i; } } out.push({ ...cloud[b], wild: true }); }
    return out;
  }
  const sure = () => { let h = 0; for (let i = 0; i < N; i++) if (p[i] > 0) h -= p[i] * Math.log2(p[i]); return 1 - h / Math.log2(N); };
  return { predict, took, left, wall, sure, get tank() { return tank; }, get rounds() { return round; } };
}
root.GeoIntuition = { create }; if (typeof module === 'object' && module.exports) module.exports = root.GeoIntuition;
})(typeof globalThis !== 'undefined' ? globalThis : this);
