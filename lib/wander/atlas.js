/* atlas.js: a wall of walks without planning any. Global `WanderAtlas`; in node: import './feel.js', './atlas.data.js', './atlas.js'.
   Thousands of motions were planned and measured beforehand and folded into a tree (build/atlas_build.mjs). A node that one flat rule describes within a tolerance is a leaf.
   A leaf's address is its interleaved key: one bit per halving, the dial that explains most first. So any region is a prefix, a run of neighbours in one sorted list.
   Here a wall is a cut of that tree inside the box the request allows. Needs WanderFeel (for aim(): what a request turns, what a lock holds). ATLAS.md says what is Geo's idea and what is not. */
(function (root) {
'use strict';
const ACTS = ['walk', 'run', 'hop', 'skip'], ND = 17, BITS = 24, DIAL = { swing: 0, stride: 1, lead: 2, lift: 3, snap: 4, arms: 5, pace: 6 };   // 16 dials in feel.js order, then stop
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const stepOf = d => { let x = 1; for (let i = 0; i < 60; i++) x = Math.pow(1 + x, 1 / (d + 1)); return Array.from({ length: d }, (_, k) => Math.pow(1 / x, k + 1)); };
const now = () => performance.now(), clamp = x => x < 0 ? 0 : x > .999999 ? .999999 : x;
/* the interleaved key: 24 bits, `order` says which dial gives each bit */
const V = new Float64Array(ND);
function address(x, order) { for (let k = 0; k < ND; k++) V[k] = clamp(x[k]); let key = 0; for (let i = 0; i < BITS; i++) { const d = order[i], b = V[d] >= .5 ? 1 : 0; V[d] = V[d] * 2 - b; key = key * 2 + b; } return key; }
/* what an engine and a measure really give, as one short word: a data file made from other motion than this is stale */
function fingerprint(E, F) {
  let h = 2166136261; for (let i = 0; i < 12; i++) { const g = k => (i * (k + 3) * .137 + .21 * k) % 1, w = E.plan({ act: ACTS[i % 4], stop: 0, pace: g(6), u: [0, 1, 2, 3, 4, 5].map(g), b: [7, 8, 9, 10, 11, 12, 13, 14, 15].map(g) });
    for (const v of F.features(w)) h = Math.imul(h ^ Math.round(v * 50), 16777619) >>> 0; } return h.toString(16); }

function open(data) {
  const s = atob(data.bin), raw = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) raw[i] = s.charCodeAt(i);
  const kinds = { Uint32Array, Float32Array, Int16Array, Int8Array, Uint8Array }, NO = data.features + 1, NQ = 1 + ND + ND * (ND + 1) / 2;
  return data.acts.map(a => {
    const T = { ...a }; for (const [name, kind, at, n] of a.parts) T[name] = new kinds[kind](raw.buffer, at, n);
    const Q = T.Q; T.Q = new Float32Array(Q.length); for (let q = 0; q < NQ; q++) for (let c = 0; c < NO; c++) T.Q[q * NO + c] = Q[q * NO + c] * T.sQ[q];
    T.mid = new Float32Array(T.leaves * ND);                                    // each leaf's middle, in -1..1, read off its address
    for (let l = 0; l < T.leaves; l++) { const lo = Array(ND).fill(-1), hi = Array(ND).fill(1); for (let i = 0; i < T.deep[l]; i++) { const k = T.sched[i], m = (lo[k] + hi[k]) / 2; if (T.code[l] >>> (BITS - 1 - i) & 1) lo[k] = m; else hi[k] = m; } for (let k = 0; k < ND; k++) T.mid[l * ND + k] = (lo[k] + hi[k]) / 2; }
    // how much each dial moves the feel here on average: the weights for "nearest", and the steps of the plan cache
    T.sens = new Float64Array(ND); const g = new Float32Array(ND * NO); const hop = Math.max(1, T.leaves >> 5); let few = 0; for (let l = 0; l < T.leaves; l += hop, few++) { slopes(T, NO, T.mid.subarray(l * ND, l * ND + ND), l, g); for (let k = 0; k < ND; k++) for (let c = 0; c < NO - 1; c++) T.sens[k] += g[k * NO + c] ** 2; } for (let k = 0; k < ND; k++) T.sens[k] = 2 * Math.sqrt(T.sens[k] / few);
    T.mK = new Uint32Array(T.kept); const x = new Float64Array(ND); for (let r = 0; r < T.kept; r++) { for (let k = 0; k < ND; k++) x[k] = T.mS[r * ND + k] / 255; T.mK[r] = address(x, T.sched); }
    T.mN = new Float32Array(T.kept * ND); for (let r = 0; r < T.kept; r++) for (let k = 0; k < ND; k++) T.mN[r * ND + k] = T.mS[r * ND + k] / 255 * T.sens[k];
    return T; });
}
/* last entry of a sorted list that is <= key, looking only in from..to */
const seek = (list, key, from, to) => { while (from < to) { const m = (from + to + 1) >> 1; if (list[m] <= key) from = m; else to = m - 1; } return from; };
const pairAt = (k, j) => { if (k > j) { const t = k; k = j; j = t; } return 1 + ND + k * ND - k * (k - 1) / 2 + j - k; };
/* slope of every feature along every dial at z: the broad curve's, plus the leaf's own */
function slopes(T, NO, z, leaf, out) {
  const Q = T.Q, W = T.W, sW = T.sW; for (let k = 0; k < ND; k++) { const o = k * NO, w = leaf * (1 + ND) * NO + (1 + k) * NO; for (let c = 0; c < NO; c++) out[o + c] = Q[(1 + k) * NO + c] + W[w + c] * sW[(1 + k) * NO + c];
    for (let j = 0; j < ND; j++) { const q = pairAt(k, j) * NO, v = z[j] * (j === k ? 2 : 1); if (v) for (let c = 0; c < NO; c++) out[o + c] += Q[q + c] * v; } }
}
/* A reader for one request: the dials that stay put are summed once, so a guess costs only what moves. x is 17 numbers in 0..1; live = the dials that will change. */
function reader(T, NO, x, live) {
  const Q = T.Q, z = Float64Array.from(x, v => v * 2 - 1), n = live.length, on = new Uint8Array(ND); for (const k of live) on[k] = 1;
  const base = new Float32Array(NO), line = new Float32Array(n * NO), pair = [];
  for (let c = 0; c < NO; c++) base[c] = Q[c];
  for (let k = 0; k < ND; k++) if (!on[k]) { const o = (1 + k) * NO; for (let c = 0; c < NO; c++) base[c] += z[k] * Q[o + c]; for (let j = k; j < ND; j++) if (!on[j]) { const q = pairAt(k, j) * NO, v = z[k] * z[j]; if (v) for (let c = 0; c < NO; c++) base[c] += v * Q[q + c]; } }
  live.forEach((k, i) => { const o = i * NO, q = (1 + k) * NO; for (let c = 0; c < NO; c++) line[o + c] = Q[q + c]; for (let j = 0; j < ND; j++) if (!on[j]) { const p = pairAt(k, j) * NO; for (let c = 0; c < NO; c++) line[o + c] += z[j] * Q[p + c]; } for (let j = i; j < n; j++) pair.push(pairAt(k, live[j]) * NO); });
  // a leaf's own rule, joined to the broad curve once per request and leaf: [middle value, one line per live dial]
  const seen = new Map(), join = leaf => { let r = seen.get(leaf); if (r) return r; r = new Float64Array((1 + n) * NO); const W = T.W, sW = T.sW, w = leaf * (1 + ND) * NO, m = leaf * ND; for (let c = 0; c < NO; c++) r[c] = base[c] + W[w + c] * sW[c];
    for (let k = 0; k < ND; k++) { const v = (on[k] ? 0 : z[k]) - T.mid[m + k], o = (1 + k) * NO; if (v) for (let c = 0; c < NO; c++) r[c] += v * W[w + o + c] * sW[o + c]; }
    live.forEach((k, i) => { const o = (1 + k) * NO, q = (1 + i) * NO; for (let c = 0; c < NO; c++) r[q + c] = line[i * NO + c] + W[w + o + c] * sW[o + c]; }); seen.set(leaf, r); return r; };
  /* y: values of the live dials (0..1); leaf: which leaf they fall in; writes NO numbers at out[at] */
  const sum = new Float64Array(NO), zl = new Float64Array(n);
  return (y, leaf, out, at) => {
    const r = join(leaf); let p = 0; for (let i = 0; i < n; i++) zl[i] = y[i] * 2 - 1; for (let c = 0; c < NO; c++) sum[c] = r[c];
    for (let i = 0; i < n; i++) { const v = zl[i]; if (v) add(sum, 0, r, (1 + i) * NO, v, NO); for (let j = i; j < n; j++, p++) { const w = v * zl[j]; if (w) add(sum, 0, Q, pair[p], w, NO); } }
    for (let c = 0; c < NO; c++) out[at + c] = sum[c];
  };
}

const apart2 = (G, p, q, n) => { let s = 0, i = 0; for (; i + 3 < n; i += 4) { const a = G[p + i] - G[q + i], b = G[p + i + 1] - G[q + i + 1], c = G[p + i + 2] - G[q + i + 2], d = G[p + i + 3] - G[q + i + 3]; s += a * a + b * b + c * c + d * d; } for (; i < n; i++) { const a = G[p + i] - G[q + i]; s += a * a; } return s; };
/* v[at + c] += Q[from + c] * w, for all outputs */
const add = (v, at, Q, from, w, n) => { for (let c = 0; c < n; c++) v[at + c] += Q[from + c] * w; };

function create(E, opt = {}) {
  const F = opt.feel || root.WanderFeel, data = opt.data || root.WanderAtlasData; if (!F || !F.aim) throw new Error('atlas: load feel.js first'); if (!data) throw new Error('atlas: load atlas.data.js first');
  const T4 = open(data), NF = data.features, NO = NF + 1, treeOf = act => T4[ACTS.indexOf(act)];
  const COL = {}; F.FEATURES.forEach((f, i) => { (COL[f[0]] = COL[f[0]] || []).push(i); if (f[1] !== f[0]) (COL[f[1]] = COL[f[1]] || []).push(i); });
  /* the locks feel.js checks on features can be checked on the guess too; feet and timing hold because every dial that moves them is held */
  const SEEN = { arms: ['arms'], lean: ['lean'], chest: ['chest carry'], hips: ['hip sway'], shoulders: ['twist'], weight: ['drop'], head: ['head carry'], pace: ['travel speed', 'pause'] };
  const full = c => [...c.u, c.pace, ...c.b, c.stop], leafOf = (T, x) => seek(T.code, address(x, T.sched), 0, T.leaves - 1);
  /* why a request is not for the atlas; null = it is. rough: true answers a held weight anyway, to have something moving while feel.js folds: about one walk in five breaks that lock */
  function outside(o) { const c = o.center; if (!c) return 'no center'; if (c.beats || c.act && !ACTS.includes(c.act)) return 'takes and other acts'; if ((o.acts || []).some(a => !ACTS.includes(a))) return 'other acts'; if (o.locks && o.locks.weight && !o.rough) return 'weight held: how he recovers from a drop cannot be guessed well enough'; if ((o.count || 16) > 48) return 'more than 48 walks'; return null; }

  function fold(o) {
    const t0 = now(), not = outside(o); if (not) return { states: null, fallback: not, tolerance: 0, planned: 0, ms: 0 };
    const { center, from, focus, locks, acts, reach, count = 16, seed = 1, hold } = o, looks = Math.max(count, o.looks || 128), { c, x: x16, pull, main, stay } = F.aim({ center, from, focus, locks });
    const x = [...x16, c.stop], k = .04 + .96 * Math.min(1, Math.max(0, reach)), live = pull.map((_, i) => i).filter(i => pull[i] > 0), dn = live.length, mix = stay.has('act') ? [c.act] : [...new Set([c.act, ...(acts || [])])];
    const lo = live.map(i => x[i] * (1 - k * pull[i])), wd = live.map(i => k * pull[i]), solid = (y, act) => ({ act, pace: y[6], stop: c.stop, u: y.slice(0, 6), b: y.slice(7, 16) }), about = { focus: main, varied: live.map(i => F.DIALS[i]), acts: mix, dropped: 0, broke: [], planned: 0 };
    if (!dn) return { states: mix.map(a => solid(x, a)), tolerance: 0, ...about, ms: now() - t0 };
    const y = x.slice(), v = new Float64Array(dn), step = locks && locks.feet && data.feet;
    /* a place in the box (0..1 along each live dial) -> the dials themselves, in v and y */
    const place = (a, t, at) => {
      for (let j = 0; j < dn; j++) { let w = lo[j] + t[at + j] * wd[j]; if (mix[a] !== c.act && live[j] === 6) w = Math.max(.25, x[6]); v[j] = y[live[j]] = w < 0 ? 0 : w > 1 ? 1 : w; }
      if (step) { let s = 0; for (let j = 0; j < dn; j++) s += step[live[j]] * Math.abs(v[j] - x[live[j]]); if (s > .55) for (let j = 0; j < dn; j++) if (step[live[j]]) v[j] = y[live[j]] = x[live[j]] + (v[j] - x[live[j]]) * .55 / s; }   // feet held: hips and weight move only as far as the ankles allow
    };
    const held = Object.keys(locks || {}).filter(q => locks[q] && SEEN[q]).map(q => [SEEN[q].flatMap(s => COL[s]), q === 'weight' ? .15 : .25]), breaks = (G, i) => { for (const [cols, most] of held) { let s = 0; for (const q of cols) s += (G[i * NO + q] - G[q]) ** 2; if (s > most * most) return true; } return false; };   // feel.js allows .3 on the real motion; a guess needs a margin, most of all for the hip drop
    // 0. while a finger drags: keep the same places of the last wall and slide them with the box. Nothing jumps, nothing is chosen again.
    const grip = [live, mix, count, seed, Object.keys(locks || {}).filter(q => locks[q])].join('|');
    if (hold && hold.grip && hold.grip.key === grip) {
      const h = hold.grip, m = h.kind.length, G = new Float32Array(m * NO), states = []; let bad = false; const read = mix.map(a => reader(treeOf(a), NO, x, live));
      for (let i = 0; i < m && !bad; i++) { const T = treeOf(mix[h.kind[i]]); if (i) place(h.kind[i], h.t, i * dn); else live.forEach((d, j) => { v[j] = y[d] = x[d]; }); read[h.kind[i]](v, leafOf(T, y), G, i * NO); bad = i > 0 && breaks(G, i); states.push(solid(y, mix[h.kind[i]])); }
      if (!bad) return { states, tolerance: h.tolerance * k / h.k, ...about, held: true, grip: h, features: states.map((_, i) => G.slice(i * NO, i * NO + NF)), ms: now() - t0 };
    }
    // 1. points in the box, spread evenly, each read off the atlas: address -> leaf -> its rule
    const n = looks, Y = new Float64Array(n * dn), G = new Float32Array(n * NO), kind = new Uint8Array(n), r = rng(Math.imul((seed | 0) + 1, 7919)), off = live.map(() => r()), STEP = stepOf(dn), read = mix.map(a => reader(treeOf(a), NO, x, live)), leaf = new Uint16Array(n), P01 = new Float64Array(n * dn);
    // the part of the tree the box lies in is one prefix: the run of leaves first..last
    const span = mix.map(a => { const T = treeOf(a), p = x.slice(), q = x.slice(); live.forEach((i, j) => { p[i] = lo[j]; q[i] = lo[j] + wd[j]; }); if (a !== c.act && !stay.has('pace')) p[6] = q[6] = 0, q[6] = 1; const A = address(p, T.sched), B = address(q, T.sched), same = Math.clz32(A ^ B) - (32 - BITS), mask = same >= BITS ? 0 : (1 << (BITS - same)) - 1; return [seek(T.code, (A & ~mask) >>> 0, 0, T.leaves - 1), seek(T.code, (A | mask) >>> 0, 0, T.leaves - 1), same]; });
    for (let i = 0; i < n; i++) {
      const a = i ? (i - 1) % mix.length : 0, T = treeOf(mix[a]); kind[i] = a;
      if (i) { for (let j = 0; j < dn; j++) P01[i * dn + j] = (off[j] + (i - 1) * STEP[j]) % 1; place(a, P01, i * dn); } else live.forEach((d, j) => { v[j] = y[d] = x[d]; });
      for (let j = 0; j < dn; j++) Y[i * dn + j] = v[j];
      leaf[i] = seek(T.code, address(y, T.sched), span[a][0], span[a][1]); read[a](v, leaf[i], G, i * NO);
    }
    // a lock is a promise about the motion: points whose guessed motion would break one are left out
    const okay = new Uint8Array(n).fill(1); if (held.length) for (let i = 1; i < n; i++) if (breaks(G, i)) { okay[i] = 0; about.dropped++; }
    let pts = []; for (let i = 0; i < n; i++) if (okay[i]) pts.push(i); if (pts.length < count) { pts = Array.from({ length: n }, (_, i) => i); about.broke = Object.keys(locks || {}).filter(q => locks[q] && SEEN[q]); }
    const D = new Float32Array(n * n); for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) { const p = pts[a], q = pts[b], P = p * NO, R = q * NO; D[p * n + q] = D[q * n + p] = Math.sqrt(apart2(G, P, R, NF)); }
    // 2. the cut: open the loosest node until `count` are left
    const box = (q, ids) => { let loose = 0; for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) { const d = D[ids[a] * n + ids[b]]; if (d > loose) loose = d; } q.ids = ids; q.loose = loose; return q; };
    const L = mix.map((act, a) => box({ act: a, a: lo.map((s, j) => mix[a] !== c.act && live[j] === 6 ? 0 : s), b: lo.map((s, j) => mix[a] !== c.act && live[j] === 6 ? 1 : s + wd[j]), deep: 0, na: new Float64Array(ND), nb: new Float64Array(ND).fill(1), first: 0, last: treeOf(act).leaves - 1 }, pts.filter(i => kind[i] === a))), g = new Float32Array(ND * NO), even = count / mix.length;
    const halves = (q, j, m) => { const s = [[], []]; for (const i of q.ids) s[Y[i * dn + j] >= m ? 1 : 0].push(i); return s; }, kid = (q, up, j, m, ids, more) => { const w = { ...q, ...more, a: q.a.slice(), b: q.b.slice() }; (up ? w.a : w.b)[j] = m; return box(w, ids); };
    const split = q => {
      const T = treeOf(mix[q.act]);
      if (o.cut !== 'box') for (; q.deep < T.depth && q.first < q.last;) {      // follow the address down: a halving that misses the box costs nothing, one that crosses it splits the node
        const d = T.sched[q.deep], m = (q.na[d] + q.nb[d]) / 2, j = live.indexOf(d), at = 1 << (BITS - 1 - q.deep), path = (T.code[q.first] | 0) & ~(at * 2 - 1), turn = seek(T.code, (path | at) - 1, q.first, q.last), go = up => { const e = { deep: q.deep + 1, na: q.na.slice(), nb: q.nb.slice(), first: up ? turn + 1 : q.first, last: up ? q.last : turn }; (up ? e.na : e.nb)[d] = m; return e; };
        const cross = j >= 0 && q.a[j] < m && q.b[j] > m; if (!cross) { Object.assign(q, go((j >= 0 ? (q.a[j] + q.b[j]) / 2 : y0(q, d)) >= m)); continue; }
        const [s, e] = halves(q, j, m); if (!s.length || !e.length) { Object.assign(q, go(e.length > 0)); (e.length ? q.a : q.b)[j] = m; continue; }
        return [kid(q, 0, j, m, s, go(false)), kid(q, 1, j, m, e, go(true))];
      }
      // past the tree's own leaves its rule is flat, so halve along the dial with the steepest slope across what is left
      const z = new Float64Array(ND); for (let i = 0; i < ND; i++) z[i] = x[i] * 2 - 1; live.forEach((i, j) => { z[i] = q.a[j] + q.b[j] - 1; }); slopes(T, NO, z, leaf[q.ids[0]], g);
      const way = live.map((i, j) => { let s = 0; for (let e = 0; e < NF; e++) s += g[i * NO + e] ** 2; return [j, s * (q.b[j] - q.a[j]) ** 2]; }).sort((a, b) => b[1] - a[1]);
      for (const [j] of way) { const m = (q.a[j] + q.b[j]) / 2, [s, e] = halves(q, j, m); if (s.length && e.length) return [kid(q, 0, j, m, s), kid(q, 1, j, m, e)]; }
      const j = way[0][0], s = q.ids.slice().sort((a, b) => Y[a * dn + j] - Y[b * dn + j]), h = s.length >> 1, m = (Y[s[h - 1] * dn + j] + Y[s[h] * dn + j]) / 2; return [kid(q, 0, j, m, s.slice(0, h)), kid(q, 1, j, m, s.slice(h))];
    }, y0 = (q, d) => mix[q.act] !== c.act && d === 6 ? Math.max(.25, x[6]) : clamp(x[d]);
    while (L.length < count) {
      L.sort((p, q) => q.loose - p.loose || q.ids.length - p.ids.length); const can = L.filter(q => q.ids.length > 1), has = a => L.filter(q => q.act === a).length; if (!can.length) break;
      const q = can.find(b => has(b.act) < Math.floor(even / 2)) || can.find(b => has(b.act) < Math.ceil(even * 1.5)) || can[0]; L.splice(L.indexOf(q), 1); L.push(...split(q));
    }
    const tolerance = L.reduce((m, q) => Math.max(m, q.loose), 0);
    // 3. one point per node, chosen so nothing in the box is left far from the wall (ordinary pick by swapping, as in feel.js); the center stands for its own node
    const m = pts.length, keep = L.map(q => q.ids.includes(0) ? 0 : q.ids[0]), one = new Float32Array(m), two = new Float32Array(m), own = new Int16Array(m), RISK = o.risk === undefined ? .35 : o.risk, NEAR = o.near === undefined ? .5 : o.near;
    const rank = () => { for (let s = 0; s < m; s++) { const p = pts[s]; let a = 1e9, b = 1e9, w = 0; for (let e = 0; e < keep.length; e++) { const d = D[keep[e] * n + p]; if (d < a) { b = a; a = d; w = e; } else if (d < b) b = d; } one[s] = a; two[s] = b; own[s] = w; } };   // each point's nearest and second nearest on the wall
    rank();
    for (let pass = 0, moved = true; moved && pass < 5; pass++) { moved = false;
      for (let b = 0; b < L.length; b++) { const ids = L[b].ids; if (keep[b] === 0 || ids.length < 2) continue; let best = 1e9, was = 1e9, who = keep[b];
        for (const p of ids) { let s = 0; const row = p * n; for (let e = 0; e < m; e++) { const d = D[row + pts[e]], w = own[e] === b ? two[e] : one[e]; s += d < w ? d : w; } s /= m;
          if (NEAR) { let alone = tolerance / 2; for (let e = 0; e < keep.length; e++) if (e !== b && D[row + keep[e]] < alone) alone = D[row + keep[e]]; s -= NEAR * alone / count; }
          s += RISK * Math.max(0, Math.min(1, G[p * NO + NF])) / count; if (p === keep[b]) was = s; if (s < best) { best = s; who = p; } }
        if (who !== keep[b] && best < was - 1e-6) { keep[b] = who; moved = true; rank(); } } }
    // 4. center first, then a path of look-alikes
    const path = [0], left = keep.filter(p => p); while (left.length) { const q = path[path.length - 1]; let b = 0; for (let i = 1; i < left.length; i++) if (D[q * n + left[i]] < D[q * n + left[b]]) b = i; path.push(left.splice(b, 1)[0]); }
    for (let go = true, t = 0; go && t < 8; t++) { go = false; for (let i = 1; i < path.length - 1; i++) for (let j = i + 1; j < path.length; j++) { const e = j + 1 < path.length, was = D[path[i - 1] * n + path[i]] + (e ? D[path[j] * n + path[j + 1]] : 0), is = D[path[i - 1] * n + path[j]] + (e ? D[path[i] * n + path[j + 1]] : 0); if (is < was - 1e-6) { path.splice(i, j - i + 1, ...path.slice(i, j + 1).reverse()); go = true; } } }
    const states = path.map(i => { const q = x.slice(); live.forEach((d, j) => { q[d] = Y[i * dn + j]; }); return solid(q, mix[kind[i]]); });
    return { states, tolerance, ...about, leaves: span.map(s => s[1] - s[0] + 1), grip: { key: grip, k, tolerance, kind: path.map(i => kind[i]), t: Float64Array.from({ length: path.length * dn }, (_, q) => P01[path[q / dn | 0] * dn + q % dn]) }, features: path.map(i => G.slice(i * NO, i * NO + NF)), ms: now() - t0 };
  }

  /* what S would feel like, guessed from the leaf it falls in (no planning) */
  const all = Array.from({ length: ND }, (_, i) => i), whole = new Map();
  function guess(S) { const c = F.stateOf(S), T = treeOf(c.act), x = full(c), out = new Float32Array(NO); let rd = whole.get(c.act); if (!rd) whole.set(c.act, rd = reader(T, NO, x, all)); const l = leafOf(T, x); rd(x, l, out, 0); return { features: out.subarray(0, NF), risk: Math.max(0, Math.min(1, out[NF])), off: T.err[l] / 100 }; }
  /* the nearest stored motion: go to its address, then look among its neighbours in the list. Ordinary nearest neighbour search, started in the right place. */
  function near(S, wide = 1200) {
    const c = F.stateOf(S), T = treeOf(c.act), x = full(c), N = T.kept, at = seek(T.mK, address(x, T.sched), 0, N - 1), M = T.mN; for (let k = 0; k < ND; k++) V[k] = x[k] * T.sens[k];
    let best = 1e9, who = at; const a = Math.max(0, Math.min(N - wide, at - (wide >> 1))), b = Math.min(N, a + wide); for (let r = a; r < b; r++) { let s = 0; const o = r * ND; for (let k = 0; k < ND && s < best; k++) { const d = M[o + k] - V[k]; s += d * d; } if (s < best) { best = s; who = r; } }
    const f = new Float32Array(NF); for (let i = 0; i < NF; i++) f[i] = T.mF[who * NF + i] * T.sF[i]; const q = Array.from(T.mS.subarray(who * ND, who * ND + ND), v => v / 255);
    return { features: f, S: { act: c.act, pace: q[6], stop: q[16], u: q.slice(0, 6), b: q.slice(7, 16) }, faults: T.mB[who], apart: Math.sqrt(best) };
  }
  /* a plan() that shares walks: two states whose every dial sits in the same small step get the same walk. A dial's step is short where it shows, long where it does not.
     tol: about how different two walks may be and still share one (feel units; 1 = just clearly different). keep(S, true) plans S itself: use it for the walk he keeps. */
  function cache(plan, { tol = .25, size = 600 } = {}) {
    const box = new Map(), step = ACTS.map(a => Array.from(treeOf(a).sens, v => tol / 2 / Math.max(.3, v))), count = { asked: 0, hit: 0 };
    const keyOf = S => { const c = F.stateOf(S), st = step[ACTS.indexOf(c.act)]; return st ? c.act + full(c).map((v, k) => Math.round(v / st[k])).join() : null; };
    const get = (S, exact) => { const id = keyOf(S), key = exact || !id ? 'x' + JSON.stringify(S) : id; count.asked++; let w = box.get(key); if (w) { count.hit++; box.delete(key); } else w = plan(S); box.set(key, w); if (box.size > size) box.delete(box.keys().next().value); return w; };
    return Object.assign(get, { count, has: S => box.has(keyOf(S)), clear: () => box.clear() });
  }
  /* run the code a few times before anyone waits for it: the first call in a fresh page is about ten times slower than the rest */
  function warm() { const c = { u: [.5, .4, .5, .3, .2, .4], b: [.6, .6, .3, .3, .3, .6, .3, 0, 0] }, list = [{ center: { u: c.u } }, { center: c }, { center: c, locks: { arms: true } }, { center: { u: c.u }, acts: ACTS }]; let i = 0; const go = () => { fold({ ...list[i % 4], reach: .3 + i % 5 * .15, seed: i }); near(c); guess(c); if (++i < 24) setTimeout(go, 8); }; setTimeout(go, 8); }
  if (opt.warm !== false) warm();
  return { fold, guess, near, cache, outside, sens: act => treeOf(act).sens, stale: () => fingerprint(E, F) !== data.print, info: { motions: data.motions, stored: T4.reduce((s, t) => s + t.kept, 0), leaves: T4.map(t => t.leaves), tolerance: data.tol } };
}
root.WanderAtlas = { create, address, fingerprint };
if (typeof module === 'object' && module.exports) module.exports = root.WanderAtlas;
})(typeof globalThis !== 'undefined' ? globalThis : this);
