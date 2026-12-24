/* roam.js: lock the big shape of a walk, let the finer layers wander. Global `WanderRoam`; load feel.js, atlas.data.js, atlas.js first.
   The dials of one action are ranked by how much each moves the feel there (atlas.sens) and cut into 4 layers, coarse to fine.
   roam() holds the coarse layers at the center and lets the finest `depth` of them use their full range, then keeps a spread wall. Nothing is planned. */
(function (root) {
'use strict';
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const WORD = { swing: 'leg swing', stride: 'step length', lead: 'knee lead', lift: 'foot height', snap: 'snap', arms: 'arms', pace: 'speed', lean: 'lean', chest: 'chest', hips: 'hips', shoulders: 'shoulders', weight: 'weight', head: 'head', loose: 'looseness', squash: 'squash', stretch: 'stretch', stop: 'pauses' };
const ROLE = ['the big shape', 'the kind of step', 'the manner', 'the small touches'];
/* what a lock promises about the motion, checked on the guess (as atlas.js does) */
const SEEN = { arms: ['arms'], lean: ['lean'], chest: ['chest carry'], hips: ['hip sway'], shoulders: ['twist'], weight: ['drop'], head: ['head carry'], pace: ['travel speed', 'pause'] };
const BIG = ['rhythm', 'foot', 'travel'];

function create({ atlas, feel, data }) {
  const F = feel || root.WanderFeel, D = [...F.DIALS, 'stop'], ND = D.length, cols = names => F.FEATURES.flatMap((f, i) => names.includes(f[0]) || names.includes(f[1]) ? [i] : []), big = cols(BIG);
  const ankles = (data || root.WanderAtlasData || {}).feet;            // feet held: how far each dial moves an ankle
  const full = c => [...c.u, c.pace, ...c.b, c.stop], solid = (x, act) => ({ act, pace: x[6], stop: x[16], u: x.slice(0, 6), b: x.slice(7, 16) });
  const gap = (a, b, only) => { let s = 0; if (only) for (const i of only) s += (a[i] - b[i]) ** 2; else for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s); };

  function layers(S) {
    const sens = atlas.sens(F.stateOf(S).act), order = D.map((_, i) => i).sort((a, b) => sens[b] - sens[a]), at = [0, 4, 8, 12, ND];
    return ROLE.map((role, l) => { const own = order.slice(at[l], at[l + 1]); return { name: role + ': ' + own.slice(0, 2).map(i => WORD[D[i]]).join(' and '), dials: own.map(i => D[i]) }; });
  }
  /* depth: how many of the finest layers roam (1..4). reach: how much of their range they use (1 = all).
     fit 0 = any detail; 1 = low risk of a fault; 2 = detail that leaves the guessed timing, feet and travel alone. `free` names the roaming dials outright (for tests). */
  function roam({ center, depth = 2, reach = 1, count = 16, seed = 1, locks, looks = 320, fit = 2, free }) {
    const c = F.stateOf(center), x = full(c), L = layers(c), r = rng(Math.imul((seed | 0) + 1, 7919)), on = Object.keys(locks || {}).filter(k => locks[k] && F.HOLD[k]), stay = new Set(on.flatMap(k => F.HOLD[k]));
    const k = Math.min(1, Math.max(0, reach)), open = (free || L.slice(4 - Math.min(4, Math.max(1, Math.round(depth)))).flatMap(l => l.dials)).filter(n => !stay.has(n)), live = open.map(n => D.indexOf(n));
    const g0 = atlas.guess(c), broke = [], pool = [{ x, f: g0.features, risk: g0.risk, off: 0 }], held = on.filter(q => SEEN[q]).map(q => [cols(SEEN[q]), q === 'weight' ? .15 : .25]);
    if (!live.length) return { states: [solid(x, c.act)], layers: L, moved: [] };
    for (let i = 0; i < looks; i++) {
      const y = x.slice(); for (const d of live) y[d] = x[d] * (1 - k) + k * r();
      if (stay.has('swing') && locks.feet && ankles) { let s = 0; for (const d of live) if (ankles[d]) s += ankles[d] * Math.abs(y[d] - x[d]); if (s > .55) for (const d of live) if (ankles[d]) y[d] = x[d] + (y[d] - x[d]) * .55 / s; }
      const g = atlas.guess(solid(y, c.act)); const over = held.reduce((m, [q, most]) => Math.max(m, gap(g.features, g0.features, q) / most), 0);
      (over > 1 ? broke : pool).push({ x: y, f: g.features, risk: g.risk, off: gap(g.features, g0.features, big), over });
    }
    if (pool.length < count) pool.push(...broke.sort((a, b) => a.over - b.over).slice(0, count - pool.length));   // a lock that leaves too few: the least broken fill the wall
    /* detail that suits this center: fit 1 drops the riskier half; fit 2 drops risky ones and the half that would bend the big shape */
    let left = pool.slice(1); const half = key => { left.sort((a, b) => a[key] - b[key]); left = left.slice(0, Math.max(count * 3, left.length * .5 | 0)); };
    if (fit === 1) half('risk'); if (fit === 2) { const safe = left.filter(p => p.risk < .35); if (safe.length > count * 4) left = safe; half('off'); }
    /* a spread wall: always take the walk that is farthest from everything already up */
    const wall = [pool[0]]; for (const p of left) p.near = gap(p.f, g0.features);
    while (wall.length < count && left.length) { let b = 0; for (let i = 1; i < left.length; i++) if (left[i].near > left[b].near) b = i; const p = left.splice(b, 1)[0]; wall.push(p); for (const q of left) q.near = Math.min(q.near, gap(q.f, p.f)); }
    /* center first, then each walk beside its look-alikes */
    const path = [wall.shift()]; while (wall.length) { const e = path[path.length - 1].f; let b = 0, m = 1e9; wall.forEach((p, i) => { const d = gap(p.f, e); if (d < m) { m = d; b = i; } }); path.push(wall.splice(b, 1)[0]); }
    return { states: path.map(p => solid(p.x, c.act)), layers: L, moved: open };
  }
  return { layers, roam };
}
root.WanderRoam = { create };
if (typeof module === 'object' && module.exports) module.exports = root.WanderRoam;
})(typeof globalThis !== 'undefined' ? globalThis : this);
