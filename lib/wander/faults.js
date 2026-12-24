/* faults.js: what an animator would circle on a walk. Labels, never blocks. Global `WanderFaults`; in node: import './faults.js'.
   check(walk) -> all eight, worst first: [{ id, words, at: frame, size, unit, bad }]. Reads the motion (world, toe, T, J, root), and of the dials only which act he is doing.
   mend(walk, { plan, locks, ids?, budget? }) -> { S, walk, moved, left, planned, far } (a promise if plan returns one). Load feel.js first for mend(). */
(function (root) {
'use strict';
const FPS = 24;
/* limits, in real units on a 120 cm figure (lengths grow with the figure). Chosen by hand from what the unit means, not fitted to any set of walks; not yet checked against Mook's eye. */
const LIMIT = {
  slide: 2,         // cm a foot travels along the floor during one plant
  float: 2.5,       // cm between a planted foot and where that foot stands flat
  moonwalk: 25,     // % of the travel that sliding feet cover instead of steps, or that a planted foot spends going the wrong way
  overreach: 38,    // degrees from straight under the hips to the landing foot
  pop: 1,           // times over the jump allowed in one frame (JUMP below)
  frozen: .25,      // seconds with nothing in the pose moving
  ankle: 38,        // degrees the shin folds forward over a flat planted foot
  early_late: .08,  // seconds a landing misses the beat its neighbours set (2 frames)
  hitgap: 1, clipbox: 1, headbar: 1,   // cm into the gap, the box or step, the bar
  missedhit: .1,    // seconds off the time he was given
};
/* one-frame jumps, cm. `once` = more than the frames either side; `back` = out and straight back between calmer frames. Feet are read against the floor, the rest against his body.
   A walk keeps the round 2 limits. In the other acts a part may jump by half the speed it usually peaks at in that act (cm a frame, the middle walk of 100 random ones, plain body), never less than in a walk.
   The range comes from how fast the part travels, not from how often it pops. `back` is the same everywhere: no act needs a part to leave and return within two frames. */
const JUMP = { trunk: { once: 3, back: 1.5 }, limb: { once: 12, back: 4 } }, PEAK = { run: { hips: 4.7, chest: 7.4, head: 14.4, foot: 29.5, knee: 23.1, elbow: 10, hand: 8.9 }, hop: { hips: 8, chest: 8.2, head: 8.2, foot: 12.7, knee: 11.8, elbow: 10.5, hand: 19 }, skip: { hips: 6.4, chest: 6.4, head: 6.4, foot: 12.8, knee: 14.9, elbow: 7.1, hand: 8.5 } };
const once = (act, w, kind) => Math.max(kind.once, PEAK[act] ? (PEAK[act][w.split(' ').pop()] || 0) / 2 : 0);
const n1 = x => x.toFixed(x < 10 ? 1 : 0), FOOT = ['left', 'right'], PART = ['left knee', 'left foot', 'right knee', 'right foot', 'left elbow', 'left hand', 'right elbow', 'right hand'], DEG = 57.2958, FLAT_FOOT = Math.atan2(9.6, 7.8), HEAD_R = 13.5;
/* The wall checks 16 walks at once while it is moving, so everything below is one flat pass over typed arrays: no lists per frame, words only for what is wrong. */
const room = n => ({ n, x: new Float64Array(n), v: new Float64Array(n), low: [new Uint8Array(n), new Uint8Array(n)], down: [new Uint8Array(n), new Uint8Array(n)], floor: [new Float64Array(n), new Float64Array(n)], s: new Float64Array(n * 2), l: new Float64Array(n), d: new Float64Array(n * 3), act: new Array(n), off: new Uint8Array(n) });
let R = room(256);
const MOVES = { walk: 1, run: 1, hop: 1, skip: 1 }, FLIES = { run: 1, hop: 1, skip: 1, jump: 1 };
/* m.off: frames of a gag (take.gags: a tumble, a slip, a climb …). His body is thrown about on purpose there and no foot is planted, so feet, jumps and what he touches are not judged; a dead hold still is */
/* what stands in his way, in cm along the same line as `world`. A take's metres are the same ones his root is in */
/* a knock that was asked for is not a fault: the frames of that beat, and half a second either side */
function bonks(walk) { const K = walk.K, B = walk.beats; if (!K || !B) return null; const is = b => !!b.bonk || b.kind === 'bonk' || [].concat(b.react || []).some(r => r === 'bonk' || r && r.kind === 'bonk'); if (!(K.beats || []).some(is)) return null; if (K.beats.length !== B.length) return () => true; const L = B.filter((b, i) => is(K.beats[i])); return f => L.some(b => f >= b.from - 12 && f <= b.to + 12); }
function things(walk) { const K = walk.K || {}, w = walk.objects || K.world || [], out = []; for (const q of w) { const end = q.end !== undefined ? q.end : q.w ? q.x + q.w : null, step = q.kind === 'step'; out.push({ kind: q.kind, hurdle: q.hurdle, a: q.x * 100, b: step ? (end === null ? 1e9 : end * 100) : (q.x + (q.w || 0)) * 100, h: (step || q.kind === 'box' ? q.y1 ?? q.h ?? 0 : (q.y0 || 0) + (q.h || 0)) * 100, y0: (q.y0 || 0) * 100 }); } return out; }
function read(walk) {
  const { world: W, T, J, root: r, toe: P6 } = walk; if (!W || !T) return null; const n = W.length / 8; if (n > R.n) R = room(n + 64);
  const m = R, take = !!walk.beats, act = walk.S && walk.S.act || 'walk'; let i = 0; for (let f = 0; f < n; f++) { m.s[f] = T[f * 12 + 1]; m.x[f] = r[f * 3] * 100; m.act[f] = act; }
  const hips = m.s.subarray(0, n).sort(); let size = hips[Math.round(.9 * (n - 1))] / 57.8; if (take) size = Math.min(1.02, size);   // (a jump or a step lifts the hips: that is not a bigger man)
  if (take) for (const b of walk.beats) for (let f = Math.max(0, b.from); f <= Math.min(n - 1, b.to); f++) m.act[f] = b.act;
  m.off.fill(0, 0, n); if (take) for (const q of walk.gags || []) m.off.fill(1, Math.max(0, q.from - 3), Math.min(n, q.to + 5)); m.gags = take && walk.gags && walk.gags.length ? walk.gags : null;
  let base = 0; if (!P6) { for (let k = 0; k < 2; k++) for (let f = 0; f < n; f++) m.s[i++] = W[f * 8 + k * 4 + 1]; const y = m.s.subarray(0, 2 * n).sort(); base = Math.min(9.6 * size + .5, y[Math.round(.05 * (2 * n - 1))]); }   // ankle height when the foot stands flat
  // Where the foot meets the floor: the ball of the toe when the engine gives it. The heel may peel up over a toe that stays put, so the ankle says nothing about a slide.
  // Without `toe`, the ankle stands in for it. t = that point's array, step and first column.
  const t = P6 || W, w = P6 ? 6 : 8, g = P6 ? 3 : 4, obj = take || walk.objects ? things(walk) : null, steps = obj && obj.filter(o => o.kind === 'step');
  for (let k = 0; k < 2; k++) for (let f = 0; f < n; f++) { let fl = base; if (steps) for (const o of steps) if (t[f * w + k * g] >= o.a && t[f * w + k * g] < o.b) fl = base + o.h;
    const h = t[f * w + k * g + 1] - fl; m.floor[k][f] = fl; m.low[k][f] = h <= .3 * size && (!P6 || h > -.5 * size) ? 1 : 0; m.down[k][f] = m.low[k][f] || W[f * 8 + k * 4 + 3] > 0 ? 1 : 0; if (m.off[f]) m.low[k][f] = m.down[k][f] = 0; }   // on the floor: said to be planted, or simply there
  m.N = n; m.size = size; m.base = base; m.t = t; m.w = w; m.g = g; m.toed = !!P6; m.W = W; m.T = T; m.J = J; m.take = take; m.obj = obj; m.walk = walk; return m;
}
const len = (a, b, c) => Math.sqrt(a * a + b * b + c * c);
/* each test: [size, frame, limit, words when it is bad] */
const TEST = {
  slide(m) { const { t, w, g, N } = m; let S = 0, at = 0, K = 0;
    for (let k = 0; k < 2; k++) for (let a = 0; a < N; a++) { if (!m.low[k][a]) continue; let e = a, lo = 1e9, hi = -1e9, l2 = 1e9, h2 = -1e9; for (; e < N && m.low[k][e]; e++) { const p = t[e * w + k * g], q = t[e * w + k * g + 2]; if (p < lo) lo = p; if (p > hi) hi = p; if (q < l2) l2 = q; if (q > h2) h2 = q; }
      if (len(hi - lo, h2 - l2, 0) > S) for (let i = a + 1; i < e; i++) for (let j = a; j < i; j++) { const d = len(t[i * w + k * g] - t[j * w + k * g], t[i * w + k * g + 2] - t[j * w + k * g + 2], 0); if (d > S) { S = d; at = i; K = k; } }   // the farthest the foot gets from any earlier spot of the same plant
      a = e; }
    return [S, at, LIMIT.slide * m.size, s => `${FOOT[K]} foot slides ${n1(s)} cm while it is on the floor`]; },
  float(m) { const { N, T, W } = m, hangs = m.take && m.walk.hangs || [], hung = (a, e) => hangs.some(h => h.from <= e && h.to >= a) || !!m.gags && m.gags.some(h => h.from - 4 <= e && h.to + 6 >= a), slow = m.take && m.walk.rate || 1;   // slow motion: he falls in his own seconds, not in the screen's
    let S = 0, at = 0, K = 0, air = 0; for (let k = 0; k < 2; k++) for (let f = 0; f < N; f++) if (W[f * 8 + k * 4 + 3] > 0 && !hung(f, f)) { const h = m.t[f * m.w + k * m.g + 1] - m.floor[k][f]; if (h > S) { S = h; at = f; K = k; } }
    // hanging: both feet off the floor longer than the rise of the hips pays for (a body in the air for t seconds must rise g t^2 / 8).
    // A run, hop, skip or jump is meant to fly, and he tucks his legs as he does: there the hips must make at least half of that arc. A walk gets no such allowance.
    for (let a = 1; a < N - 1; a++) { if (m.down[0][a] || m.down[1][a]) continue; let e = a, top = T[a * 12 - 11], fly = 0; for (; e < N && !m.down[0][e] && !m.down[1][e]; e++) { top = Math.max(top, T[e * 12 + 1]); if (FLIES[m.act[e]]) fly = 1; } if (e >= N || m.down[0][a - 1] + m.down[1][a - 1] === 0) { a = e; continue; }
      if (hung(a, e)) { a = e; continue; }   // he hangs there on purpose: the engine says so
      top = Math.max(top, T[e * 12 + 1]); const s = (e - a) / FPS, real = s * slow, owed = (fly ? .5 : 1) * 981 * real * real / 8 - (top - Math.min(T[a * 12 - 11], T[e * 12 + 1])); if (owed > S) { S = owed; at = a; air = s; } a = e; }
    return [S, at, LIMIT.float * m.size, s => air ? `hangs in the air for ${air.toFixed(2)} s, ${n1(s)} cm less rise than that needs` : `${FOOT[K]} foot is called planted but ${m.toed ? 'its toe is ' + n1(s) + ' cm off the floor' : 'its ankle is ' + n1(s) + ' cm above standing height'}`]; },
  moonwalk(m) { const { t, w, g, N, x } = m; let go = 0, slid = 0, wrong = 0, held = 0, at = -1;
    for (let f = 1; f < N; f++) { const v = x[f] - x[f - 1], s = v < 0 ? -1 : 1, A = Math.abs(v); if (m.off[f]) continue; go += A; if (A < .2) continue; let lo = 1e9, hi = -1e9; for (let k = 0; k < 2; k++) if (m.down[k][f] && m.down[k][f - 1]) { const d = (t[f * w + k * g] - t[f * w - w + k * g]) * s; if (d < lo) lo = d; if (d > hi) hi = d; } if (hi < -1e8) continue; held += A;
      slid += Math.min(A, Math.max(0, lo));                                      // the best planted foot still moved this far with him: ground no step covered
      if (lo > 1.2 * A || hi < -.2 * A) { wrong += A; if (at < 0) at = f; } }    // outruns the body, or drags backward along the floor
    const a = go ? slid / go * 100 : 0, b = held ? wrong / held * 100 : 0; return [Math.max(a, b), Math.max(0, at), LIMIT.moonwalk, s => b >= a ? `planted feet move the wrong way for ${n1(s)}% of the ground` : `steps do not cover the ground: ${n1(s)}% of it is slid`]; },
  overreach(m) { const { W, T, N, x } = m; let S = 0, at = 0, K = 0, D = 0; for (let k = 0; k < 2; k++) for (let f = 1; f < N; f++) if (m.down[k][f] && !m.down[k][f - 1] && m.act[f] !== 'hide' && m.act[f] !== 'peek') { const s = x[f] < x[f - 1] ? -1 : 1, d = (W[f * 8 + k * 4] - x[f] - T[f * 12 + 2]) * s, h = T[f * 12 + 1] - W[f * 8 + k * 4 + 1], a = Math.atan2(d, h) * DEG; if (a > S) { S = a; at = f; K = k; D = d; } }
    return [S, at, LIMIT.overreach, s => `${FOOT[K]} foot lands ${n1(D)} cm ahead of the hips, ${n1(s)} degrees out: too far to take weight`]; },
  pop(m) { const { J, T, W, N, l, d } = m; let S = 0, at = 0, P = 0, cm = 0, jerk = false;
    for (let p = 0; p < 11; p++) { const trunk = p < 3, j = p - 3, foot = j === 1 || j === 3, A = trunk ? T : foot ? W : J, w = trunk ? 12 : foot ? 8 : 24, o = trunk ? p * 3 : foot ? (j >> 1) * 4 : j * 3, kind = trunk ? JUMP.trunk : JUMP.limb, name = trunk ? ['hips', 'chest', 'head'][p] : PART[j]; let one = once(m.act[0], name, kind), was = m.act[0];
      for (let f = 0; f < N - 1; f++) { const i = f * w + o, a = A[i + w] - A[i], b = A[i + w + 1] - A[i + 1], c = A[i + w + 2] - A[i + 2]; d[f * 3] = a; d[f * 3 + 1] = b; d[f * 3 + 2] = c; l[f] = Math.sqrt(a * a + b * b + c * c); }
      for (let f = 0; f < N - 2; f++) { if (m.off[f]) continue; if (f) { if (m.take && m.act[f + 1] !== was) { was = m.act[f + 1]; one = once(was, name, kind); } let lim = one; if (m.take && m.act[Math.max(0, f - 1)] !== was) lim = Math.max(one, once(m.act[Math.max(0, f - 1)], name, kind));   // where two acts meet, the looser of the two ranges
          const over = (l[f] - Math.max(l[f - 1], l[f + 1])) / (lim * m.size); if (over > S) { S = over; at = f + 1; P = name; cm = l[f]; jerk = false; } }
        const q = Math.min(l[f], l[f + 1]); if (q > S * kind.back * m.size && q > 1.5 * Math.max(f ? l[f - 1] : 0, f + 2 < N - 1 ? l[f + 2] : 0) && d[f * 3] * d[f * 3 + 3] + d[f * 3 + 1] * d[f * 3 + 4] + d[f * 3 + 2] * d[f * 3 + 5] < -.5 * l[f] * l[f + 1]) { S = q / (kind.back * m.size); at = f + 1; P = name; cm = q; jerk = true; } } }
    return [S, at, LIMIT.pop, () => jerk ? `${P} jerks ${n1(cm)} cm out and straight back` : `${P} jumps ${n1(cm)} cm in one frame`]; },
  frozen(m) { const { J, T, N } = m, lim = .15 * m.size; let S = 0, at = 0, run = 0; for (let f = 1; f < N; f++) { let still = !(m.gags && m.act[f] === 'curl'); for (let i = f * 24, e = i + 24; i < e; i++) { const v = J[i] - J[i - 24]; if (v >= lim || v <= -lim) { still = false; break; } } if (still) for (let i = f * 12, e = i + 9; i < e; i++) { const v = T[i] - T[i - 12]; if (v >= lim || v <= -lim) { still = false; break; } }
      run = still ? run + 1 : 0; if (run > S) { S = run; at = f - run + 1; } } return [S / FPS, at, LIMIT.frozen, s => `nothing moves for ${s.toFixed(2)} s: a dead hold`]; },
  ankle(m) { const { J, W, t, w, g, N } = m; let S = 0, at = 0, K = 0;            // only a foot that carries him. A raised heel opens the ankle again, so its angle comes off the shin's
    for (let k = 0; k < 2; k++) for (let f = 0; f < N; f++) if (m.low[k][f] && m.act[f] !== 'crawl' && m.act[f] !== 'hide' && m.act[f] !== 'peek' && (!m.toed || W[f * 8 + k * 4 + 3] > 0)) { const o = f * 24 + k * 6, a = f * 8 + k * 4, b = f * w + k * g; let q = Math.atan2(J[o + 2] - J[o + 5], J[o + 4] - J[o + 1]) * DEG; if (q <= S) continue; if (m.toed) q -= Math.max(0, (Math.atan2(W[a + 1] - t[b + 1], Math.abs(t[b] - W[a])) - FLAT_FOOT) * DEG); if (q > S) { S = q; at = f; K = k; } }
    return [S, at, LIMIT.ankle, s => `${FOOT[K]} ankle folds ${n1(s)} degrees over the foot he stands on`]; },
  early_late(m) { const { x, v, N } = m, land = []; for (let f = 0; f < N; f++) v[f] = m.s[f] = Math.abs(x[Math.min(N - 1, f + 1)] - x[Math.max(0, f - 1)]); const full = m.s.subarray(0, N).sort()[Math.round(.8 * (N - 1))];
    for (let f = 1; f < N; f++) for (let k = 0; k < 2; k++) if (m.down[k][f] && !m.down[k][f - 1] && !((m.act[f] === 'hop' || m.take && m.act[Math.max(0, f - 2)] === 'hop') && land.length && f - land[land.length - 1] <= 1)) land.push(f);   // a hop's two feet land as one
    let S = 0, at = 0, early = false, bs = [{ from: 0, to: N, act: m.act[0] }]; if (m.take) bs = m.walk.beats; const limp = m.walk.K && m.walk.K.limp;
    for (const b of bs) { if (!MOVES[b.act]) continue; const q = b.act === 'skip' || limp ? 2 : 1, own = m.take ? land.filter(f => f > b.from + 1 && f <= b.to) : land; let top = full; if (m.take) { const a = Array.from(v.subarray(Math.max(0, b.from), Math.min(N, b.to + 1))).sort((p, r) => p - r); top = a[Math.round(.8 * (a.length - 1))] || 0; }   // a skip is long-short, long-short, and so is a limp: each landing is held against the ones two before and two after
      for (let i = q; i < own.length - q; i++) { const a = own[i - q], e = own[i + q]; if (a < b.from + 8) continue; let steady = true; for (let f = a; f <= e; f++) if (v[f] < .6 * top) { steady = false; break; } if (!steady) continue; const off = own[i] - (a + e) / 2, s = Math.abs(off) / FPS; if (s > S) { S = s; at = own[i]; early = off < 0; } } }   // the first step and any planned stop keep their own time
    return [S, at, LIMIT.early_late, s => `a step lands ${s.toFixed(2)} s ${early ? 'early' : 'late'} against its neighbours`]; },
};
/* ---- takes only: the world he moves through and the times he has to make ---- */
const TAKE = {
  hitgap(m) { let S = 0, at = 0, K = 0; let till = m.N; if (m.walk.fell) { till = Math.min(m.N - 1, m.walk.fell.at - 1); while (till > 0 && !(m.W[till * 8 + 3] > 0) && !(m.W[till * 8 + 7] > 0)) till--; till++; }   // a fall the take declares (take.fell) is what happens, not a mistake, from the moment he leaves the edge. Before that, a foot in the gap still is
    for (const o of m.obj) if (o.kind === 'gap') for (let k = 0; k < 2; k++) for (let f = 0; f < till; f++) { if (m.off[f]) continue; const x = m.t[f * m.w + k * m.g], y = m.t[f * m.w + k * m.g + 1]; if (y > o.y0 + .5 && !m.W[f * 8 + k * 4 + 3]) continue; const d = Math.min(x - o.a, o.b - x); if (d > S) { S = d; at = f; K = k; } }
    return [S, at, LIMIT.hitgap, s => `${FOOT[K]} foot comes down in the gap, ${n1(s)} cm from the nearer edge`]; },
  /* A box or step he is meant to be on is not in his way: his toes stand on it, and a shin or knee may lean over its edge by up to EDGE cm as he steps up or off. */
  clipbox(m) { const K = m.walk.K || {}, meant = !!(K.start && K.start.on !== undefined && K.start.on !== false) || (K.beats || []).some(b => b.on !== undefined && b.on !== false || b.act === 'step' || b.act === 'sit'), EDGE = 8, hit = bonks(m.walk);
    const uses = o => { if (o.kind === 'step') return true; if (!meant) return false; let n = 0; for (let f = 0; f < m.N; f++) for (let k = 0; k < 2; k++) { const b = f * m.w + k * m.g; if (m.W[f * 8 + k * 4 + 3] > 0 && m.t[b + 1] > o.h - 1 && m.t[b] > o.a && m.t[b] < o.b) n++; } return n > 3; };
    let S = 0, at = 0, P = '', on = false; const { W, J, T, N, x } = m;
    for (const o of m.obj) { if (o.kind !== 'box' && o.kind !== 'step') continue; const far = o.b, used = uses(o); for (let f = 0; f < N; f++) for (let k = 0; k < 2; k++) { if (m.off[f] || hit && hit(f)) continue; const a = f * 8 + k * 4, b = f * m.w + k * m.g, q = f * 24 + k * 6, ax = W[a], ay = W[a + 1], kx = ax + (J[q + 2] - J[q + 5]), ky = ay + (J[q + 4] - J[q + 1]);
        for (let i = 0; i < 4; i++) { const px = i === 0 ? m.t[b] : i === 1 ? ax - 1 : ax + (kx - ax) * (i - 1) / 2, py = i === 0 ? m.t[b + 1] : i === 1 ? ay - (m.toed ? 9.6 : m.base) : ay + (ky - ay) * (i - 1) / 2, d = Math.min(px - o.a, far - px, o.h - py); if (d > S && !(used && d < EDGE)) { S = d; at = f; P = FOOT[k] + (i < 2 ? ' foot' : i === 2 ? ' shin' : ' knee'); on = false; } }
        if (o.kind === 'box' && !used && W[a + 3] > 0 && m.t[b + 1] > o.h - 1) { const d = Math.min(m.t[b] - o.a, o.b - m.t[b]); if (d > S) { S = d; at = f; P = FOOT[k] + ' foot'; on = o; } } } }
    return [S, at, LIMIT.clipbox, s => on ? `${P} stands on the box he should clear` : `${P} goes ${n1(s)} cm into what is in his way`]; },
  headbar(m) { let S = 0, at = 0; const { T, x, N } = m, meant = bonks(m.walk); for (const o of m.obj) if (o.kind === 'bar' && !o.hurdle) for (let f = 0; f < N; f++) { if (m.off[f] || meant && meant(f)) continue; const hx = x[f] + T[f * 12 + 8], r = HEAD_R * m.size; if (hx < o.a - r || hx > o.b + r) continue; const out = hx < o.a ? o.a - hx : hx > o.b ? hx - o.b : 0, d = T[f * 12 + 7] + Math.sqrt(r * r - out * out) - o.h; if (d > S) { S = d; at = f; } }
    return [S, at, LIMIT.headbar, s => `head goes ${n1(s)} cm into the bar`]; },
  missedhit(m) { let S = 0, at = 0, why = ''; const { x, N, walk } = m, slow = walk.K && +(walk.K.slow ?? walk.K.rate) ? walk.rate || 1 : 1;   // with a speed set on K, its times are his own seconds; otherwise they are the screen's
    for (const h of (walk.K && walk.K.hits) || []) { const f0 = (h.t ?? h.every) * FPS / slow; let best = 1e9, bf = Math.min(N - 1, Math.round(f0));
      if (h.x !== undefined && h.x !== null) { const X = h.x * 100; for (let f = 0; f < N; f++) if (Math.abs(x[f] - X) <= 3 || f && (x[f] - X) * (x[f - 1] - X) <= 0) { const e = Math.abs(f - f0); if (e < best) { best = e; bf = f; } } } else if (/step|land|beat|foot/.test(h.act || '')) { for (let f = 1; f < N; f++) if (m.down[0][f] > m.down[0][f - 1] || m.down[1][f] > m.down[1][f - 1]) { const e = Math.abs(f - f0); if (e < best) { best = e; bf = f; } } }   // a footfall asked for at a time
      else for (const b of walk.beats) if (b.act === h.act) { const e = Math.abs(b.from - f0); if (e < best) { best = e; bf = b.from; } }
      const s = Math.min(9, best / FPS); if (s > S) { S = s; at = bf; why = s >= 9 ? 'never reaches ' + (h.act || 'the mark') : `${/step|land|beat|foot/.test(h.act || '') ? 'a footfall comes' : h.act ? h.act + ' starts' : 'reaches the mark'} ${s.toFixed(2)} s off its time`; } }
    return [S, at, LIMIT.missedhit, () => why]; },
};
const FINE = { slide: 'planted feet hold', float: 'planted feet meet the floor', moonwalk: 'feet push the way he travels', overreach: 'feet land where they can take weight', pop: 'nothing jumps', frozen: 'no dead frames', ankle: 'ankles stay in range', early_late: 'steps keep the beat', hitgap: 'no foot in the gap', clipbox: 'clears what is in his way', headbar: 'head clears the bar', missedhit: 'on time' };
const UNITS = { slide: 'cm', float: 'cm', moonwalk: '%', overreach: 'degrees', pop: 'x the limit', frozen: 's', ankle: 'degrees', early_late: 's', hitgap: 'cm', clipbox: 'cm', headbar: 'cm', missedhit: 's' };
const IDS = Object.keys(TEST), TAKE_IDS = Object.keys(TAKE), r3 = v => Math.round(v * 1000) / 1000;
/* A walk without `world` or `T` cannot be judged: the list comes back empty with .unread = true, not as a clean bill. */
function check(walk) {
  const m = read(walk), out = []; if (!m) return Object.assign(out, { unread: true });
  const one = (id, q) => { const size = Math.max(0, q[0]), bad = size > q[2]; out.push({ id, words: bad ? q[3](size) : FINE[id], at: q[1], size: r3(size), unit: UNITS[id], bad, over: r3(size / q[2]) }); };
  for (const id of IDS) one(id, TEST[id](m)); if (m.take) for (const id of TAKE_IDS) one(id, TAKE[id](m)); return out.sort((a, b) => b.over - a.over);
}

/* ---- mend: walk outward from this walk in small steps, take what clears the most fault for the least change in feel, then pull back toward where it began ---- */
function* mending(walk, { locks, ids, budget = 110 } = {}) {
  const F = root.WanderFeel, take = walk.beats && walk.K, stay = new Set(Object.keys(locks || {}).filter(k => locks[k] && F.HOLD[k]).flatMap(k => F.HOLD[k])), kept = take ? [] : Object.keys(locks || {}).filter(k => locks[k] && F.HOLD[k]);
  const mine = f => !ids || !ids.length || ids.includes(f.id), start = check(walk), was = Object.fromEntries(start.map(f => [f.id, f.over]));
  let names, x0, dials, S; const ends = [];
  if (take) {                                                      // a take: how long each beat lasts, and the pace, swing, stride and lead inside it. Never its world, its hits, its order or its metres
    const K = F.filled(walk.K); names = []; x0 = []; const put = [];
    K.beats.forEach((b, i) => { const goes = MOVES[b.act]; const add = (n, v, f, lock) => { if (stay.has(lock)) return; names.push(`${n} of ${b.act} ${i + 1}`); x0.push(v); put.push(f); };
      if (b.t) add('time', Math.min(1, b.t / 4), (q, v) => { q.beats[i].t = Math.max(.08, v * 4); }, 'pace'); if (goes) { add('pace', b.S.pace, (q, v) => { q.beats[i].S.pace = v; }, 'pace'); ['swing', 'stride', 'lead'].forEach((n, c) => add(n, b.S.u[c], (q, v) => { q.beats[i].S.u[c] = v; }, n)); } });
    dials = names.map((_, i) => i); S = x => { const q = structuredClone(K); x.forEach((v, i) => put[i](q, v)); return q; }; budget = Math.min(budget, 90);
  } else {
    const S0 = F.stateOf(walk.S || walk.u); names = [...F.DIALS, 'stop']; x0 = [...S0.u, S0.pace, ...S0.b, S0.stop]; dials = F.DIALS.map((n, i) => i).filter(i => !stay.has(names[i]) && (i < 7 || Math.abs(x0[i] - F.stateOf({}).b[i - 7]) > .02)); if (!stay.has('stop') && S0.stop > 0) dials.push(16);
    S = x => ({ act: S0.act, pace: x[6], stop: x[16], u: x.slice(0, 6), b: x.slice(7, 16) });
  }
  const missed = w => take ? .4 * (w.missed || []).length : 0;
  // debt: how far each fault is over its limit. A fault that was not there before costs far more than any that was, so one is never traded for another
  const debt = w => { const c = check(w); return { c, bad: c.filter(f => f.bad && (mine(f) || was[f.id] <= 1)), sum: c.reduce((s, f) => s + (f.bad && (mine(f) || was[f.id] <= 1) ? (was[f.id] <= 1 ? 10 : .5) + Math.min(4, f.over - 1) : 0), missed(w)) }; };
  let now = { x: x0, w: walk, ...debt(walk), far: 0 }, planned = 0; const seen = new Set([x0.join()]);
  const look = function* (x) { const key = x.map(v => v.toFixed(3)).join(); if (seen.has(key) || planned >= budget) return null; seen.add(key); planned++; const w = yield S(x); if (!w || take && !(w.beats && w.beats.length === walk.beats.length)) return null; if (kept.some(k => F.drift(walk, w, k) > 1)) return null; return { x, w, ...debt(w), far: F.distance(walk, w) }; };
  const cost = q => q.sum + .15 * q.far;
  const climb = function* (steps) { for (const step of steps) for (let go = true; go && now.bad.length && planned < budget;) { go = false; let best = now;
    for (const i of dials) for (const s of [-step, step]) { const x = now.x.slice(); x[i] = Math.min(1, Math.max(0, x[i] + s)); if (Math.abs(x[i] - now.x[i]) < .02) continue; const q = yield* look(x); if (q && cost(q) < cost(best) - .02) best = q; }
    if (best !== now) { now = best; go = true; } } };
  if (now.bad.length) yield* climb(take ? [.15, .06, .35] : [.15, .35]);
  if (now.bad.length && dials.length > 1) {                       // one dial at a time got stuck: try 24 places around it that turn several at once, then climb from the best
    const home = now; let q0 = 2; for (let i = 0; i < 40; i++) q0 = Math.pow(1 + q0, 1 / (dials.length + 1));
    for (let i = 0; i < 24 && now.bad.length; i++) { const x = home.x.slice(), wide = .35 + .5 * (i / 24); dials.forEach((d, j) => { const t = (.5 + (i + 1) * Math.pow(1 / q0, j + 1)) % 1; x[d] = Math.min(1, Math.max(0, x[d] + (t - .5) * 2 * wide)); }); const q = yield* look(x); if (q && cost(q) < cost(now) - .02) now = q; }
    if (now.bad.length) yield* climb([.15, .3]); }
  if (now.w !== walk) { let a = 0, b = 1; const goal = now, line = t => goal.x.map((v, i) => x0[i] + (v - x0[i]) * t); budget += 5;   // back toward the start for as long as it stays as clean
    for (let i = 0; i < 5; i++) { const t = (a + b) / 2, q = yield* look(line(t)); if (q && q.sum <= goal.sum + 1e-6 && q.far <= goal.far) { b = t; now = q; } else a = t; } }
  if (now.w !== walk) { budget += 8; for (const i of dials.filter(i => Math.abs(now.x[i] - x0[i]) > .005).sort((a, b) => Math.abs(now.x[a] - x0[a]) - Math.abs(now.x[b] - x0[b]))) { const x = now.x.slice(); x[i] = x0[i]; const q = yield* look(x); if (q && q.sum <= now.sum + 1e-6 && q.far <= now.far + .1) now = q; } }   // put back every dial that did not help
  const moved = names.map((n, i) => [n, now.x[i] - x0[i]]).filter(m => Math.abs(m[1]) > .005).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1])).map(([n, d]) => `${n} ${d > 0 ? 'up' : 'down'} ${Math.abs(d * 100).toFixed(0)}%`).join(', ');
  const left = now.c.filter(f => f.bad); return { ...(take ? { K: S(now.x), S: walk.S } : { S: S(now.x) }), walk: now.w, moved: moved || (left.some(mine) ? 'nothing: no nearby walk was better' : 'nothing needed mending'), left, planned, far: +now.far.toFixed(3) };
}
function mend(walk, o) {
  const it = mending(walk, o), ok = w => w && w.J ? w : null; let s = it.next();
  while (!s.done) { let w = null; try { w = o.plan(s.value); } catch (e) { w = null; }
    if (w && typeof w.then === 'function') return (async () => { let q = w; for (;;) { let g = null; try { g = ok(await q); } catch (e) { g = null; } s = it.next(g); if (s.done) return s.value; try { q = o.plan(s.value); } catch (e) { q = null; } } })();
    s = it.next(ok(w)); }
  return s.value;
}
root.WanderFaults = { check, mend, IDS, TAKE_IDS, LIMIT };
if (typeof module === 'object' && module.exports) module.exports = root.WanderFaults;
})(typeof globalThis !== 'undefined' ? globalThis : this);
