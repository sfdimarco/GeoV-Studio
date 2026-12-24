/* feel.js: how a walk FEELS to an eye, and a fold of the six-number walk space that uses it.
   Global `WanderFeel`; in node: import './feel.js' and read globalThis.WanderFeel (or its default export).
   The measure reads the motion only: walk.J (knees, ankles, elbows, wrists), walk.T (pelvis, chest, head) and how far walk.root travels.
   It never looks at walk.u or walk.S. A walk without T is read as round 1's neutral body. */
(function (root) {
'use strict';
const FPS = 24, TAIL = 4;               // the last 4 frames of a take are the settle, not the walk
/* name, group, sd. The sds were measured ONCE over 500 uniform random Pip walks (calib in FEEL.md) and are frozen here.
   The four `uneven` rows are chosen by hand instead: Pip never limps, so his sd there is only frame noise. */
const FEATURES = [
  ['step gap',       'rhythm', 0.397], ['air time',       'rhythm', 0.584], ['both feet down', 'rhythm', 0.15],
  ['dart',           'foot',   0.368], ['hold',           'foot',   0.111], ['dart speed',     'foot',   0.268],
  ['foot height',    'lift',   0.529], ['knee drive',     'lift',   0.0334],
  ['reach ahead',    'reach',  0.0654], ['trail behind',   'reach',  0.0616],
  ['arm swing',      'arms',   0.901], ['arm speed',      'arms',   1.05], ['arm hold',       'arms',   0.134],
  ['foot drag',      'weight', 0.124], ['landing speed',  'weight', 0.11], ['stillness',      'weight', 0.0984],
  ['limp reach',     'uneven', .03], ['limp height',  'uneven', .02], ['limp time',    'uneven', .05], ['uneven beat', 'uneven', .25],
  /* round 2, the torso: sds over 400 random whole states S (walks). The rows marked * are set by hand, because they are zero in most walks. */
  ['lean',           'posture', 0.239], ['chest carry',    'posture', 0.0579], ['head carry',     'posture', 0.342],
  ['hip height',     'drop',    0.0114], ['hip drop',       'drop',    0.0207], ['slow recovery',  'drop',    0.0804],
  ['hip sway',       'sway',    0.0217], ['chest sway',     'sway',    0.0379], ['twist',          'sway',    0.285],
  ['torso wobble',   'loose',   0.0626], ['head wobble',    'loose',   0.054],
  ['squash',         'elastic', 0.0726], ['limb stretch',   'elastic', 0.051],
  ['travel speed',   'travel',  0.582], ['pause',          'travel',  .25 /* * */], ['off the ground', 'travel', .2 /* * */],
];
const GROUPS = ['rhythm', 'foot', 'lift', 'reach', 'arms', 'weight', 'uneven', 'posture', 'drop', 'sway', 'loose', 'elastic', 'travel'];
const SHARE = 7;   // each group counts for one part in seven, as in round 1: the torso adds to a distance, it does not dilute the old ones
/* 1.0 = the typical distance made by moving ONE word by half its range. A stand-in until Mook's same/different answers set it. */
const UNIT = .615;
const SCALE = FEATURES.map(([, g, sd]) => 1 / (sd * UNIT * Math.sqrt(FEATURES.filter(f => f[1] === g).length * SHARE)));

const sum = a => { let s = 0; for (const x of a) s += x; return s; };
const mean = a => a.length ? sum(a) / a.length : 0;
const sorted = a => Array.from(a).sort((x, y) => x - y);
const med = a => { if (!a.length) return 0; const s = sorted(a), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const pct = (a, p) => { const s = sorted(a); return s[Math.round(p * (s.length - 1))]; };
const lg = (x, c) => Math.log2(Math.max(0, x) + c);   // eyes judge ratios; c keeps "none at all" finite
const mid = a => { const s = sorted(a), c = s.length >> 2; return mean(s.slice(c, s.length - c)); };   // mean of the middle half: steadier than a median
const soft = (x, a, b) => Math.min(1, Math.max(0, (b - x) / (b - a || 1e-9)));   // 1 below a, 0 above b, no hard edge: a hair's change must not flip a count
const span = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* Raw numbers an animator would read, before scaling. Lengths are in units of the ankle's standing depth, so size does not matter. */
function measure(walk) {
  const J = walk.J, n = J.length / 24, end = n - TAIL, at = (f, j, c) => J[f * 24 + j * 3 + c];
  const G = pct(span(2 * n, i => at(i >> 1, i & 1 ? 3 : 1, 1)), .9);            // the ground, as the feet show it
  const z = [1, 3].map(j => span(n, f => at(f, j, 2) / G)), h = [1, 3].map(j => span(n, f => Math.max(0, 1 - at(f, j, 1) / G)));
  const back = [];                                                              // a planted foot slides back at the body's speed
  for (let k = 0; k < 2; k++) for (let f = 0; f < end - 1; f++) { const d = z[k][f] - z[k][f + 1]; if (h[k][f] < .01 && h[k][f + 1] < .01 && d > .004) back.push(d); }
  const v = med(back), S = [[], []];
  for (let k = 0; k < 2; k++) for (let f = 3; f < end - 1;) {                   // every complete swing of each foot
    const Z = z[k], H = h[k]; if (Z[f + 1] <= Z[f]) { f++; continue; }
    let a = f, b = f + 1; while (b < end - 1 && (Z[b + 1] > Z[b] || (b + 2 < end && Z[b + 2] > Z[b]))) b++;
    const top = b; if (Z[top] - Z[a] < .04) { f = b + 1; continue; }
    while (a > 1 && H[a] > .008) a--; while (b < end - 1 && H[b] > .008) b++;
    if (H[b] > .008) break;                                                    // cut off by the end of the take
    const s = []; let air = 0; for (let g = a; g < b; g++) { s.push(Math.max(0, Z[g + 1] - Z[g] + v)); air += Math.min(1, (H[g] + H[g + 1]) / .04); }
    const peak = Math.max(...s) || 1e-6, T = sum(s) || 1e-6; air = Math.max(1, air);
    S[k].push({ td: b, air: air / FPS, dart: peak * s.length / T, hold: sum(s.map(x => soft(x, .15 * peak, .6 * peak))) / air, peak: peak * FPS,
      land: mean(s.slice(-Math.max(2, Math.round(s.length / 4)))) / peak, h: Math.max(...H.slice(a, b + 1)), reach: Z[b], trail: Math.min(...Z.slice(a, top + 1)) });
    f = Math.max(b, f + 1);
  }
  const all = [...S[0], ...S[1]], m = q => mid(all.map(x => x[q]));
  /* a step only 3 frames long has no readable speed shape at 24 fps, only which frames it happened to land on: fade shape toward average there */
  const clear = 1 - soft(m('air') * FPS, 2, 6), shape = (q, usual) => usual + (m(q) - usual) * clear;
  const td = all.map(x => x.td).sort((a, b) => a - b), gaps = td.slice(1).map((x, i) => (x - td[i]) / FPS), gap = gaps.length ? mean(gaps) : n / FPS;
  const ws = [5, 7].map(j => span(n, f => f ? Math.hypot(at(f, j, 0) - at(f - 1, j, 0), at(f, j, 1) - at(f - 1, j, 1), at(f, j, 2) - at(f - 1, j, 2)) / G * FPS : 0));
  let both = 0, down = 0, drag = 0, still = 0, hold = 0; const N = end - 6;
  for (let f = 6; f < end; f++) {
    const d = [0, 1].map(k => h[k][f] < .01 && h[k][f - 1] < .01), sp = [0, 1].map(k => Math.abs(z[k][f] - z[k][f - 1] + v) * FPS);
    if (d[0] && d[1]) both++; for (let k = 0; k < 2; k++) if (d[k]) { down++; drag += Math.min(1, sp[k] / (v * FPS + 1e-6)); }
    still += soft(Math.max(sp[0], sp[1], ws[0][f], ws[1][f]), .1, .6);
  }
  const amp = mean([5, 7].map(j => { const a = span(N, i => at(i + 6, j, 2) / G); return pct(a, .95) - pct(a, .05); }));
  const wsp = mean(ws.map(a => pct(a.slice(6, end), .9))); for (const a of ws) for (let f = 6; f < end; f++) hold += soft(a[f], .1 * wsp, .4 * wsp);
  const knee = mean([0, 2].map((j, i) => pct(span(N, q => at(q + 6, j, 2) / G - z[i][q + 6] / 2), .95)));
  const lr = q => S[0].length && S[1].length ? Math.abs(mid(S[0].map(x => x[q])) - mid(S[1].map(x => x[q]))) : 0;
  const gm = mean(gaps), gsd = Math.sqrt(Math.max(0, mean(gaps.map(x => (x - gm) ** 2)) - (0.5 / FPS) ** 2));   // half a frame is rounding, not rhythm
  return [lg(gap, .05), lg(m('air'), .05), both / N, shape('dart', 2.3), shape('hold', .53), lg(m('peak'), .5), lg(m('h'), .04), knee, m('reach'), m('trail'),
    lg(amp, .06), lg(wsp, .2), hold / (2 * N) * amp / (amp + .05), down ? drag / down : 0, shape('land', .25), still / N,
    lr('reach'), lr('h'), Math.max(0, lr('air') - .5 / FPS), gap > 0 ? gsd / gap : 0, ...torso(walk, n, end, G)];
}
/* the torso. Every row is a constant for round 1's neutral body, so round 1 distances do not move. */
const STILL = [0, 0, 0, .518, 0, 0, 0, 0, 0, 0, 0, 0, 0, Math.log2(2.2 / 3 / 1.12 + .2), 0, 0];
function torso(walk, n, end, G) {
  const T = walk.T; if (!T) return STILL;
  const A = 8, N = end - A, col = c => span(N, i => T[(i + A) * 12 + c]), wide = a => pct(a, .95) - pct(a, .05), dev = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
  const px = col(0), py = col(1), pz = col(2), cx = col(3), cy = col(4), cz = col(5), hy = col(7), hz = col(8), tip = col(10);
  const back = px.map((_, i) => Math.atan2(cz[i] - pz[i], cy[i] - py[i])), neck = px.map((_, i) => Math.atan2(hz[i] - cz[i], hy[i] - cy[i]));
  const drop = wide(py) / G; let rise = 0, fall = 0; for (let i = 1; i < N; i++) { const d = py[i] - py[i - 1]; if (d > .03) rise++; else if (d < -.03) fall++; }
  // stretch: a shin whose length changes while the foot is in the air. On a raw v38 walk only a SHORT shin counts: there the planner itself lengthens a reaching leg by up to 12%, with no stretch asked
  const shin = walk.world ? [0, 1].flatMap(k => { const o = k * 6, a = []; for (let f = A; f < end; f++) if (!walk.world[f * 8 + k * 4 + 3]) { const q = f * 24 + o; a.push(Math.hypot(walk.J[q] - walk.J[q + 3], walk.J[q + 1] - walk.J[q + 4], walk.J[q + 2] - walk.J[q + 5])); } const m = med(a); return a.map(x => walk.raw === false ? Math.abs(1 - x / m) : 1 - x / m); }) : [];
  const r = walk.root, go = span(n - 1, f => Math.hypot(r[f * 3 + 3] - r[f * 3], r[f * 3 + 4] - r[f * 3 + 1]) * 100 / G * FPS), sp = pct(go, .9);
  let air = 0; if (walk.world) for (let f = A; f < end; f++) if (!walk.world[f * 8 + 3] && !walk.world[f * 8 + 7]) air++;
  return [mean(tip), mean(back) - mean(tip), mean(neck) - mean(tip), mean(py) / G, drop, rise + fall ? (rise - fall) / (rise + fall) * Math.min(1, drop / .03) : 0,
    wide(px) / G, wide(cx) / G, wide(col(11)), dev(tip), dev(neck.map((x, i) => x - tip[i])), pct(col(9), .95), shin.length ? Math.max(0, pct(shin, .9) - .005) : 0,
    Math.log2(sp + .2), sp > 0 ? go.filter(x => x < .3 * sp).length / go.length : 1, air / N];
}
const memo = new WeakMap();
function features(walk) {
  let f = memo.get(walk); if (!f) { f = walk.beats ? takeFeatures(walk) : Float32Array.from(measure(walk), (x, i) => x * SCALE[i]); memo.set(walk, f); } return f;
}
const gapOf = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s); };
/* ---- takes: what each beat is like, how it changes inside the beat, and how the whole thing is timed. 1 / step = the change in one row that should read clearly; steps set by hand. ---- */
const BEAT = [['length', 2.5], ['speed', 1.6], ['top speed', 1.2], ['hip height', .28], ['lowest hips', .22], ['hip travel', .2], ['lean', 5], ['lean travel', 4], ['foot height', .14], ['in the air', 3], ['steps a second', .7], ['arm swing', .04], ['twist', 2.2], ['sway', .3], ['wobble', 9], ['speeds up', .015], ['rises', .15]], WHOLE = [['length', 2.5], ['contrast', .015], ['when it changes', 5]];
function takeFeatures(w) {
  const { T, J, root: r, world: W, toe } = w, n = W.length / 8, B = w.beats, o = new Float32Array(B.length * BEAT.length + WHOLE.length), v = new Float64Array(n), means = []; for (let f = 1; f < n; f++) v[f] = Math.abs(r[f * 3] - r[f * 3 - 3]) * 100 * FPS; v[0] = v[1] || 0;
  const share = 1 / Math.sqrt(5), per = 1 / Math.sqrt(Math.max(1, B.length) / 1.6);     // about five rows move when one thing changes; a long take is not a different take for having more beats
  B.forEach((b, q) => { const a = Math.max(0, b.from), e = Math.min(n - 1, Math.max(b.from, b.to)), L = e - a + 1, h = a + (L >> 1); let sv = 0, tv = 0, s1 = 0, s2 = 0, hy = 0, h1 = 0, h2 = 0, lo = 1e9, hi = -1e9, ln = 0, l1 = 1e9, l2 = -1e9, up = 0, air = 0, st = 0, a1 = 1e9, a2 = -1e9, t1 = 1e9, t2 = -1e9, x1 = 1e9, x2 = -1e9, wob = 0;
    for (let f = a; f <= e; f++) { const i = f * 12, y = T[i + 1], tip = Math.atan2(T[i + 5] - T[i + 2], T[i + 4] - y), arm = J[f * 24 + 17], x = T[i]; sv += v[f]; if (v[f] > tv) tv = v[f]; if (f < h) { s1 += v[f]; h1 += y; } else { s2 += v[f]; h2 += y; } hy += y; if (y < lo) lo = y; if (y > hi) hi = y; ln += tip; if (tip < l1) l1 = tip; if (tip > l2) l2 = tip; up = Math.max(up, toe ? toe[f * 6 + 1] : W[f * 8 + 1] - 9.6, toe ? toe[f * 6 + 4] : W[f * 8 + 5] - 9.6);
      const p = W[f * 8 + 3] > 0, k = W[f * 8 + 7] > 0; if (!p && !k) air++; if (f > a) { if (p && !(W[f * 8 - 5] > 0)) st++; if (k && !(W[f * 8 - 1] > 0)) st++; wob += Math.abs(tip - Math.atan2(T[i - 7] - T[i - 10], T[i - 8] - T[i - 11])); } if (arm < a1) a1 = arm; if (arm > a2) a2 = arm; if (T[i + 11] < t1) t1 = T[i + 11]; if (T[i + 11] > t2) t2 = T[i + 11]; if (x < x1) x1 = x; if (x > x2) x2 = x; }
    const m1 = h > a ? s1 / (h - a) : sv / L, m2 = s2 / (e - h + 1), row = [Math.log2(L / FPS + .1), Math.log2(sv / L / 100 + .15), Math.log2(tv / 100 + .15), hy / L, lo, hi - lo, ln / L, l2 - l1, up, air / L, st / L * FPS, a2 - a1, t2 - t1, x2 - x1, wob / L * 10 / 3, m2 - m1, h2 / (e - h + 1) - (h > a ? h1 / (h - a) : hy / L)]; means.push([sv / L, (a + e) / 2 / n]);
    row.forEach((x, i) => { o[q * BEAT.length + i] = x * BEAT[i][1] * share * per; }); });
  let c = 0, at = 0; for (let i = 1; i < means.length; i++) { const d = Math.abs(means[i][0] - means[i - 1][0]); if (d > c) { c = d; at = B[i].from / n; } } const k = B.length * BEAT.length; [Math.log2(n / FPS), c, at].forEach((x, i) => { o[k + i] = x * WHOLE[i][1] * share; }); return o;
}
/* two takes with a different number of beats: each beat of the longer is held against the beat at the same place in the shorter, and every extra beat costs 1 */
function takeGap(a, b) {
  const p = features(a), q = features(b), z = BEAT.length, n = (p.length - WHOLE.length) / z, m = (q.length - WHOLE.length) / z; if (n === m) return gapOf(p, q); if (n < m) return takeGap(b, a);
  let s = 0; for (let i = 0; i < n; i++) { const j = Math.min(m - 1, Math.floor((i + .5) * m / n)); for (let k = 0; k < z; k++) s += (p[i * z + k] - q[j * z + k]) ** 2; } for (let k = 0; k < WHOLE.length; k++) s += (p[n * z + k] - q[m * z + k]) ** 2; return Math.sqrt(s + (n - m) ** 2);
}
const distance = (a, b) => a.beats && b.beats ? takeGap(a, b) : a.beats || b.beats ? gapOf(measured(a), measured(b)) : gapOf(features(a), features(b)), measured = w => Float32Array.from(measure(w), (x, i) => x * SCALE[i]);   // a take against a plain walk: both read as a walk

/* ---------- the fold ----------
   Hybrid, stated plainly (see FEEL.md): 1) plan a seeded even scatter of real walks in the allowed box; 2) STCP: a box whose walks all sit within
   the tolerance folds, any other box splits in half along the word that changes the feel most there; the tolerance is the one that leaves `count`
   boxes; 3) each folded box keeps ONE of its own real walks, picked so the wall as a whole leaves nothing far from a kept walk. */
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const stepOf = d => { let x = 1; for (let i = 0; i < 60; i++) x = Math.pow(1 + x, 1 / (d + 1)); return span(d, k => Math.pow(1 / x, k + 1)); };   // even scatter in d dimensions
/* every number a wall can vary, by name */
const WORDS = ['swing', 'stride', 'lead', 'lift', 'snap', 'arms'], BODY = ['lean', 'chest', 'hips', 'shoulders', 'weight', 'head', 'loose', 'squash', 'stretch'], B0 = [.5, .5, 0, 0, 0, .5, 0, 0, 0], PACE0 = (2.2 / 3 - .35) / 1.85;
const DIALS = [...WORDS, 'pace', ...BODY];
const GROUPED = { feet: ['swing', 'stride', 'lead', 'lift', 'snap'], timing: ['swing', 'stride', 'pace'], body: BODY, torso: ['lean', 'chest', 'hips', 'shoulders'], legs: ['swing', 'stride', 'lead', 'lift', 'snap'] };
/* what a lock holds still. Wider than its own dial where the engine lets another dial move that part. */
const HOLD = { feet: ['swing', 'stride', 'lead', 'lift', 'snap', 'pace', 'stop', 'act', 'stretch'], arms: ['arms', 'snap', 'shoulders', 'loose', 'stretch', 'swing', 'stride', 'pace', 'stop', 'act'], timing: ['swing', 'stride', 'lead', 'pace', 'stop', 'act'],
  act: ['act'], pace: ['pace', 'stop'], lean: ['lean'], chest: ['chest'], hips: ['hips'], shoulders: ['shoulders', 'hips'], weight: ['weight', 'squash'], head: ['head', 'lean', 'chest'] };
const stateOf = c => { const a = Array.isArray(c) || ArrayBuffer.isView(c), s = a ? { u: c } : c || {}, in01 = (x, d) => Number.isFinite(+x) && x !== null ? Math.min(1, Math.max(0, +x)) : d;
  const act = s.act || 'walk'; return { act, pace: in01(s.pace, act === 'walk' ? PACE0 : .4), stop: in01(s.stop, 0), u: span(6, i => in01(s.u && s.u[i], .5)), b: span(9, i => in01(s.b && s.b[i], B0[i])) }; };
const flat = s => [...s.u, s.pace, ...s.b], solid = (s, x, act) => ({ act, pace: x[6], stop: s.stop, u: x.slice(0, 6), b: x.slice(7) });
const held = locks => new Set(Object.keys(locks || {}).filter(k => locks[k] && HOLD[k]).flatMap(k => HOLD[k]));
/* did a lock really hold? Measured on the motion. Returns how far it moved, in units of what is allowed (over 1 = broke). */
const part = (a, b, names) => { const x = features(a), y = features(b); let s = 0; FEATURES.forEach((f, i) => { if (names.includes(f[0]) || names.includes(f[1])) s += (x[i] - y[i]) ** 2; }); return Math.sqrt(s); };
function drift(a, b, lock) {
  const ank = () => { const p = a.world || a.J, q = b.world || b.J, ix = a.world ? [0, 1, 2, 4, 5, 6] : [3, 4, 5, 9, 10, 11], w = a.world ? 8 : 24; let m = 0; for (let f = 0; f < p.length / w; f++) for (const i of ix) m = Math.max(m, Math.abs(p[f * w + i] - q[f * w + i])); return m; };
  if (lock === 'feet') return ank() / 1.5;                                        // cm, any ankle, any frame
  if (lock === 'timing') { if (!a.world) return part(a, b, ['rhythm']) / .15; let n = 0; for (let f = 0; f < a.world.length / 8; f++) for (const k of [3, 7]) if ((a.world[f * 8 + k] > 0) !== (b.world[f * 8 + k] > 0)) n++; return n / 6; }   // frames of 144 where a foot is down in one and up in the other
  const names = { arms: ['arms'], lean: ['lean'], chest: ['chest carry'], hips: ['hip sway'], shoulders: ['twist'], weight: ['drop'], head: ['head carry'], pace: ['travel speed', 'pause'] }[lock]; return names ? part(a, b, names) / .3 : 0;
}
/* how feel varies over the box: a small curved fit to the walks already planned (no planning). Only used to choose split words and to weigh the pick. */
const basis = (t, act) => [1, ...t.map(x => x * 2 - 1), ...t.map(x => (x * 2 - 1) ** 2), ...act];
function fit(ts, acts, fs) {
  const B = ts.map((t, i) => basis(t, acts[i])), p = B[0].length, d = fs[0].length;
  const M = span(p, i => span(p, j => B.reduce((s, b) => s + b[i] * b[j], i === j && i ? .3 : 0))), R = span(p, i => span(d, k => B.reduce((s, b, q) => s + b[i] * fs[q][k], 0)));
  for (let i = 0; i < p; i++) for (let r = i + 1; r < p; r++) { const q = M[r][i] / M[i][i]; for (let c = i; c < p; c++) M[r][c] -= q * M[i][c]; for (let c = 0; c < d; c++) R[r][c] -= q * R[i][c]; }
  for (let i = p - 1; i >= 0; i--) for (let c = 0; c < d; c++) { let s = R[i][c]; for (let k = i + 1; k < p; k++) s -= M[i][k] * R[k][c]; R[i][c] = s / M[i][i]; }
  return (t, act) => { const b = basis(t, act); return span(d, c => { let s = 0; for (let i = 0; i < p; i++) s += b[i] * R[i][c]; return s; }); };
}
/* which dials a wall turns, and how hard (1 = the full reach). What was asked about turns fully; the rest only a little, so the wall stays about the request. */
const ASIDE = .12, BESIDE = .35, KIN = { hips: ['shoulders', 'weight'], shoulders: ['hips'], chest: ['lean', 'head'], lean: ['chest'], head: ['chest'], weight: ['hips'], loose: ['shoulders'], squash: ['weight'], stretch: ['loose'] };   // KIN: what moves with it in a real body
function aim({ center, from, focus, locks }) {
  const c = stateOf(center), x = flat(c), stay = held(locks); let main;
  if (focus && focus.length) main = [].concat(focus).flatMap(n => GROUPED[n] || (DIALS.includes(n) ? [n] : []));
  else if (from) { const y = flat(stateOf(from)); main = DIALS.filter((_, i) => Math.abs(x[i] - y[i]) > .02); }
  else { const rest = [...Array(6).fill(null), PACE0, ...B0]; main = DIALS.filter((_, i) => i > 5 && !(i === 6 && c.act !== 'walk') && Math.abs(x[i] - rest[i]) > .02); }
  main = main.filter(n => !stay.has(n));
  const plain = !main.length || main.every(n => WORDS.includes(n)) && !focus && !from, used = i => i > 6 && Math.abs(x[i] - B0[i - 7]) > .02;
  let pull = DIALS.map((n, i) => stay.has(n) ? 0 : main.includes(n) ? 1 : !plain && main.some(m => (KIN[m] || []).includes(n)) ? BESIDE : i < 6 ? (plain ? 1 : ASIDE) : used(i) ? ASIDE : 0);
  if (!pull.some(Boolean)) pull = DIALS.map((n, i) => stay.has(n) || n === 'stretch' || n === 'squash' ? 0 : i > 6 ? .5 : 0);   // everything asked about is locked: the free parts of the body move instead
  return { c, x, pull, main, stay };
}
/* the fold itself, on things already planned: pts = [{ t: place in the box, f: features, act }], the center first -> which `count` to keep, in order, and the tolerance */
function choose(pts, dn, count, mix, kind, r) {
  const P = pts.length, guess = fit(pts.map(p => p.t), pts.map(p => kind(p.act)), pts.map(p => p.f)), D = pts.map(a => pts.map(b => gapOf(a.f, b.f)));
  // fold: `loose` is the largest feel distance between any two walks in the box
  const box = (a, b, ids) => { let loose = 0; for (const i of ids) for (const j of ids) if (D[i][j] > loose) loose = D[i][j]; return { a, b, ids, loose }; };
  const L = mix.map(act => ({ ...box(Array(dn).fill(0), Array(dn).fill(1), span(P, i => i).filter(i => pts[i].act === act)), act })).filter(b => b.ids.length);   // one box per action to begin with, so every action asked for is on the wall
  while (L.length < count) {
    L.sort((x, y) => y.loose - x.loose || y.ids.length - x.ids.length);
    // several actions on one wall: each gets at least half an even share and at most one and a half, whichever is loosest first inside that
    const has = a => L.filter(b => b.act === a).length, even = count / mix.length, can = L.filter(b => b.ids.length > 1), at = L.indexOf(can.find(b => has(b.act) < Math.floor(even / 2)) || can.find(b => has(b.act) < Math.ceil(even * 1.5)) || can[0] || L[0]), q = L.splice(at, 1)[0], mid = q.a.map((x, i) => (x + q.b[i]) / 2);
    const sway = span(dn, i => { const s = mid.slice(), e = mid.slice(); s[i] = q.a[i]; e[i] = q.b[i]; return gapOf(guess(s, kind(q.act)), guess(e, kind(q.act))); });
    const cut = i => [q.ids.filter(p => pts[p].t[i] < mid[i]), q.ids.filter(p => pts[p].t[i] >= mid[i])], half = (i, up) => { const a = q.a.slice(), b = q.b.slice(); (up ? a : b)[i] = mid[i]; return [a, b]; };
    const words = span(dn, i => i).sort((x, y) => sway[y] - sway[x]), i = words.find(w => cut(w).every(s => s.length));
    if (i !== undefined) { const [x, y] = cut(i); L.push({ ...box(...half(i, 0), x), act: q.act }, { ...box(...half(i, 1), y), act: q.act }); }
    else { const w = words[0]; L.push({ ...q, ...(([a, b]) => ({ a, b }))(half(w, cut(w)[1].length ? 1 : 0)) }); }   // one half is empty: keep looking in the other
  }
  const tolerance = Math.max(...L.map(b => b.loose));
  // one real walk per folded box; the center always stands for its own box
  const seen = [...pts.map(p => p.f), ...span(mix[0] === 'take' ? 120 : 300, i => guess(span(dn, r), kind(mix[i % mix.length])))], far = pts.map(p => Float64Array.from(seen, s => gapOf(p.f, s)));
  const keep = L.map(b => b.ids.includes(0) ? 0 : b.ids[0]);
  for (let pass = 0, moved = true; moved && pass < 6; pass++) { moved = false;
    for (let b = 0; b < L.length; b++) { if (keep[b] === 0 || L[b].ids.length < 2) continue;
      const rest = Float64Array.from(seen, (_, s) => { let m = Infinity; for (let o = 0; o < keep.length; o++) if (o !== b && far[keep[o]][s] < m) m = far[keep[o]][s]; return m; });
      let best = Infinity, who = keep[b]; for (const p of L[b].ids) { let c = 0; for (let s = 0; s < seen.length; s++) c += Math.min(rest[s], far[p][s]); if (c < best - 1e-9) { best = c; who = p; } }
      if (who !== keep[b]) { keep[b] = who; moved = true; } } }
  // center first, then a path where each walk sits beside its look-alikes: nearest next, then uncross
  const path = [0], left = keep.filter(p => p !== 0);
  while (left.length) { const c = path[path.length - 1]; left.sort((x, y) => D[c][x] - D[c][y]); path.push(left.shift()); }
  for (let go = true; go;) { go = false; for (let i = 1; i < path.length - 1; i++) for (let j = i + 1; j < path.length; j++) {
    const e = j + 1 < path.length, was = D[path[i - 1]][path[i]] + (e ? D[path[j]][path[j + 1]] : 0), now = D[path[i - 1]][path[j]] + (e ? D[path[i]][path[j + 1]] : 0);
    if (now < was - 1e-9) { path.splice(i, j - i + 1, ...path.slice(i, j + 1).reverse()); go = true; } } }
  return { path, tolerance };
}
function* folding({ center, from, focus, locks, acts, reach, count = 16, seed = 1, probes }) {
  const r = rng(Math.imul((seed | 0) + 1, 7919)), old = Array.isArray(center) || ArrayBuffer.isView(center), { c, x, pull, main, stay } = aim({ center, from, focus, locks });
  const k = .04 + .96 * Math.min(1, Math.max(0, reach)), live = span(16, i => i).filter(i => pull[i] > 0), dn = live.length, mix = stay.has('act') ? [c.act] : [...new Set([c.act, ...(acts || [])])];
  const lo = live.map(i => x[i] * (1 - k * pull[i])), wd = live.map(i => k * pull[i]);   // center keeps its place in the box, so the box never leaves 0..1
  const n = Math.max(count - 1, Math.min(89, probes || Math.max(31, count * 4 - 1))), kind = a => mix.slice(1).map(m => m === a ? 1 : 0), send = (y, act) => old && act === c.act ? y.slice(0, 6) : solid(c, y, act);
  const first = yield send(x, c.act); if (!first) throw new Error('fold: the center walk could not be planned');
  const about = { focus: main, varied: live.map(i => DIALS[i]), acts: mix, planned: 1, dropped: 0, broke: [] };
  if (!dn) { const walks = [first]; for (const a of mix.slice(1)) { const w = yield send(x, a); about.planned++; if (w) walks.push(w); } return { walks, tolerance: 0, ...about }; }   // every dial is locked: one walk per action, and saying so is better than 16 copies
  let pts = [{ w: first, act: c.act, t: live.map((i, j) => (x[i] - lo[j]) / wd[j]), f: features(first), off: 0 }]; const off = span(dn, r), STEP = stepOf(dn), kept = Object.keys(locks || {}).filter(q => locks[q] && HOLD[q]);
  for (let i = 0; i < n; i++) {
    const act = mix[i % mix.length], t = off.map((o, j) => (o + i * STEP[j]) % 1), y = x.slice(); live.forEach((q, j) => { y[q] = Math.min(1, Math.max(0, lo[j] + t[j] * wd[j])); });
    if (act !== c.act && !stay.has('pace')) y[6] = Math.max(.25, x[6]);                // a walk's slow pace is not a run's
    const w = yield send(y, act); about.planned++;
    if (w) { const by = kept.map(q => drift(first, w, q)), bad = Math.max(0, ...by); if (bad > 1) kept.forEach((q, j) => { if (by[j] > 1 && !about.broke.includes(q)) about.broke.push(q); }); pts.push({ w, act, t, f: features(w), off: bad }); }
  }
  // a lock is a promise about the motion: walks that broke one are dropped. Only if too few are left do the least broken come back, and `broke` says so.
  const clean = pts.filter(p => p.off <= 1); about.dropped = pts.length - clean.length;
  if (clean.length >= count) { pts = clean; about.broke = []; } else pts = [...clean, ...pts.filter(p => p.off > 1).sort((a, b) => a.off - b.off).slice(0, count - clean.length)];
  if (pts.length < count) throw new Error('fold: only ' + pts.length + ' walks could be planned');
  const { path, tolerance } = choose(pts, dn, count, mix, kind, r);
  return { walks: path.map(p => pts[p].w), tolerance, ...about };
}
/* ---- many ways to solve the same thing. K's world and hits are never touched; what turns is HOW: the ready, the freeze, the speed, the manner. ---- */
const GOES = { walk: 1, run: 1, hop: 1, skip: 1 }, QUIET = { stand: 1, look: 1 }, bend = (v, d) => Math.min(1, Math.max(0, v + d * (d > 0 ? 1 - v : v))), dials = (S, names, d) => { for (const n of names) { const i = DIALS.indexOf(n); if (i < 6) S.u[i] = bend(S.u[i], d); else if (i === 6) S.pace = bend(S.pace, d); else S.b[i - 7] = bend(S.b[i - 7], d); } }, turn = (B, names, d) => B.forEach(b => { dials(b.S, names, d); if (b.Sto) dials(b.Sto, names, d); });
/* every beat's whole state written out, the way the engine fills it in: carried on from the beat before, a new act at its own usual pace */
function filled(K) {
  const q = structuredClone(K); let last = stateOf({ u: [.45, .35, .42, .25, .35, .35] }); for (const b of q.beats = q.beats && q.beats.length ? q.beats : [{ act: 'walk' }]) { const act = GOES[b.act] ? b.act : 'walk'; b.S = b.S ? stateOf({ ...b.S, act }) : stateOf({ ...last, act: GOES[b.act] ? act : last.act, pace: GOES[b.act] && act !== last.act ? (act === 'walk' ? PACE0 : .45) : last.pace }); if (b.Sto) b.Sto = stateOf({ ...b.S, ...b.Sto, act: b.S.act }); last = b.Sto || b.S; } return q;
}
const LASTS = { stand: .8, look: 1.15, crouch: .9, turn: .95 };   // s, the engine's own when a beat gives none
const HOW = [                                                    // name, the locks that hold it, does it apply to this K, what it does (d = -1..1)
  ['anticipation', ['timing', 'weight'], B => B.some(b => b.act === 'crouch' || b.act === 'jump'), (B, d) => B.forEach(b => { if (b.act === 'jump') b.wind = bend(b.wind ?? .5, d); if (b.act === 'crouch') { b.t = Math.max(.12, (b.t || LASTS.crouch) * 2 ** (1.3 * d)); b.depth = bend(b.depth ?? .6, .6 * d); } })],
  ['landing', ['weight'], B => B.some(b => b.act === 'jump'), (B, d) => B.forEach(b => { if (b.act === 'jump') b.land = bend(b.land ?? .4, d); })],
  ['freeze', ['timing'], B => B.some(b => QUIET[b.act]), (B, d) => B.forEach(b => { if (QUIET[b.act]) b.t = Math.max(.25, (b.t || LASTS[b.act]) * 2 ** (1.2 * d)); })],
  ['when', ['timing'], (B, K) => !(K.world || []).length && !(K.hits || []).length && B.some((b, i) => i && !GOES[b.act] && GOES[B[i - 1].act] && (B[i - 1].t || B[i - 1].to)), (B, d) => B.forEach((b, i) => { const p = B[i - 1]; if (!p || GOES[b.act] || !GOES[p.act]) return; if (p.t) p.t = Math.max(.4, p.t * (1 + .45 * d)); if (p.to) p.to *= 1 + .35 * d; })],
  ['speed', ['pace', 'timing'], B => B.some(b => GOES[b.act]), (B, d) => turn(B.filter(b => GOES[b.act]), ['pace'], .6 * d)],
  ['contrast', ['pace', 'timing'], B => new Set(B.filter(b => GOES[b.act]).map(b => b.act + b.S.pace)).size > 1, (B, d) => { const g = B.filter(b => GOES[b.act]), m = g.reduce((s, b) => s + b.S.pace, 0) / g.length; g.forEach(b => { b.S.pace = Math.min(1, Math.max(0, m + (b.S.pace - m) * (1 + .9 * d))); }); }],
  ['size', ['feet', 'arms', 'timing'], () => true, (B, d) => turn(B, ['stride', 'lead', 'arms'], .7 * d)], ['spring', ['feet'], () => true, (B, d) => turn(B, ['lift', 'snap'], .8 * d)],
  ['lean', ['lean', 'chest', 'head'], () => true, (B, d) => { turn(B, ['lean'], .5 * d); turn(B, ['chest'], -.4 * d); }], ['heavy', ['weight'], () => true, (B, d) => turn(B, ['weight'], .7 * d)], ['loose', ['loose', 'arms'], () => true, (B, d) => turn(B, ['loose'], .7 * d)], ['swagger', ['hips', 'shoulders'], () => true, (B, d) => turn(B, ['hips', 'shoulders'], .6 * d)],
];
/* does he still solve it? Nothing hit, nothing missed, every beat there, and nothing the solver could not do, beyond what was already so in the take he started from */
const SOLVES = ['hitgap', 'clipbox', 'headbar', 'missedhit'];
const HAD = new WeakMap();
function solves(w, first) {
  const X = root.WanderFaults, bad = q => X ? X.check(q).filter(f => f.bad && SOLVES.includes(f.id)).map(f => f.id) : [], had = first === w ? [] : HAD.get(first) || (HAD.set(first, bad(first)), HAD.get(first)), count = (q, a) => q.beats.filter(b => b.act === a && b.to > b.from).length;
  return !w.fell === !first.fell && bad(w).every(id => had.includes(id)) && w.beats.every(b => b.to >= b.from) && (first === w || ((w.missed || []).length <= (first.missed || []).length && first.beats.every(b => count(w, b.act) >= count(first, b.act))));
}
function* takeFolding({ center, from, locks, focus, reach = .5, count = 16, seed = 1, probes }) {
  const r = rng(Math.imul((seed | 0) + 1, 7919)), K = filled(center);
  // a note on a take he already has: only the beats the note changed turn, the rest stay as they were
  let free = K.beats.map(() => true); if (from && from.beats && from.beats.length && JSON.stringify(from.world || []) === JSON.stringify(center.world || [])) {
    const F = filled(from).beats, B = K.beats, n = B.length, m = F.length, bare = q => JSON.stringify([q.act, q.to, q.t, q.n, q.look, q.dir, q.wind, q.land, q.depth, q.crouch, q.S, q.Sto]), eq = (i, j) => bare(B[i]) === bare(F[j]); let a = 0, z = 0; while (a < Math.min(n, m) && eq(a, a)) a++; while (z < Math.min(n, m) - a && eq(n - 1 - z, m - 1 - z)) z++;
    const diff = n === m ? B.map((b, i) => !eq(i, i)) : B.map((b, i) => i >= a && i < n - z); if (diff.some(Boolean)) free = diff; }   // beats added or taken out: what stands unchanged before and after them is kept
  const mine = q => q.beats.filter((_, i) => free[i]), whole = free.every(Boolean);
  const stay = new Set(Object.keys(locks || {}).filter(k => locks[k])), want = [].concat(focus || []), hit = h => want.includes(h[0]) || want.some(n => h[1].includes(n) || (GROUPED[n] || []).some(d => h[1].includes(d))), use = HOW.filter(h => (whole || h[0] !== 'when') && h[2](mine(K), K) && !h[1].some(n => stay.has(n))), any = use.some(hit), dn = use.length;
  const k = .15 + .85 * Math.min(1, Math.max(0, reach)), made = t => { const q = structuredClone(K); use.forEach((h, j) => { const d = (t[j] - .5) * 2 * k * (any && !hit(h) ? .3 : 1); if (Math.abs(d) > 1e-6) h[3](mine(q), d); }); return q; };
  const first = yield center; if (!first) throw new Error('fold: the take could not be planned'); const about = { planned: 1, dropped: 0, varied: use.map(h => h[0]), beats: free.map((f, i) => f ? i : -1).filter(i => i >= 0), solved: solves(first, first) }; if (!dn) return { walks: [first], tolerance: 0, ...about };
  const onTime = w => Math.abs(w.frames - first.frames) <= 2 && w.beats.every((b, i) => Math.abs(b.from - first.beats[i].from) <= 2 && Math.abs(b.to - first.beats[i].to) <= 2);   // a stated time is held on the frames, not only on the dials
  const pts = [{ w: first, act: 'take', t: Array(dn).fill(.5), f: features(first) }], off = span(dn, r), STEP = stepOf(dn), most = Math.min(60, probes || Math.max(count + 8, Math.ceil(count * 2.5)));
  for (let i = 0; about.planned < most; i++) { const near = i >= most * .6 && pts.length < count * 1.5 ? .45 : 1, t = off.map((o, j) => .5 + ((o + i * STEP[j]) % 1 - .5) * near), w = yield made(t); about.planned++;    // too few solved it: look closer to the one that did
    if (w && w.beats && w.beats.length === first.beats.length && (!stay.has('timing') || onTime(w)) && solves(w, first)) pts.push({ w, act: 'take', t, f: features(w) }); else about.dropped++; }
  const n = Math.min(count, pts.length), { path, tolerance } = choose(pts, dn, n, ['take'], () => [], r); return { walks: path.map(p => pts[p].w), tolerance, ...about, short: count - n };   // short: how many places are empty because nothing else solved it
}
/* Returns the result directly when plan() is plain, or a promise when plan() returns one. `await` works for both. A probe that throws is skipped. */
function fold(o) {
  const it = o.center && o.center.beats ? takeFolding(o) : folding(o), plan = o.plan, ok = w => w && w.J ? w : null; let s = it.next();
  while (!s.done) {
    let w = null; try { w = plan(s.value); } catch (e) { w = null; }
    if (w && typeof w.then === 'function') return (async () => {
      let q = w; for (;;) { let g = null; try { g = ok(await q); } catch (e) { g = null; } s = it.next(g); if (s.done) return s.value; try { q = plan(s.value); } catch (e) { q = null; } } })();
    s = it.next(ok(w));
  }
  return s.value;
}
root.WanderFeel = { features, distance, fold, solves, filled, HOW: HOW.map(h => h[0]), drift, aim, stateOf, DIALS, HOLD, measure, FEATURES, GROUPS };
if (typeof module === 'object' && module.exports) module.exports = root.WanderFeel;
})(typeof globalThis !== 'undefined' ? globalThis : this);
