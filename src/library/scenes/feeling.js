//@ {"name":"feeling","title":"How do you feel?","tags":["character","funny"],"length":4,"best":["crayon","paper","chalk"],"still":1.2}
const LOOK = 'crayon';      // @look
const FEELING = 'happy';    // @pick the feeling: happy, sad, cross, scared, proud
const BODY = '#5ab4e0';     // @colour the body
const BACK = '#f7cf6a';     // @colour the background

// how each feeling holds its body. arm and hand are which way they point, brow is how the eyebrows tilt
const HOW = {
  happy: { arm: -0.9, hand: -1.3, wide: 1, tall: 1, lean: 0, brow: -4 },
  sad: { arm: 1.35, hand: 1.7, wide: 1.06, tall: 0.86, lean: 0.12, brow: -22 },
  cross: { arm: 0.6, hand: 2.6, wide: 1.08, tall: 0.94, lean: 0.03, brow: 24 },
  scared: { arm: 0.5, hand: -2.1, wide: 0.86, tall: 1.06, lean: -0.12, brow: -16 },
  proud: { arm: 0.45, hand: 2.5, wide: 1.1, tall: 1.06, lean: -0.05, brow: -6 },
};
let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(BACK);
  s = floor(t * 12 + 0.01) / 12 % 4;
  const is = f => FEELING === f, h = HOW[FEELING], breath = sin(s * PI), dark = '#1d1a33';
  blob(640, 380, 860, 760, lerpColor(color(BACK), color('#ffffff'), 0.4), { flat: true });
  shape([[-40, 610], [1320, 610], [1320, 760], [-40, 760]], lerpColor(color(BACK), color('#7a3a5a'), 0.45));

  const jump = is('happy') ? abs(sin(s * PI)) : is('cross') ? max(0, sin(s * PI * 4)) * 0.16 : 0,
    low = is('happy') && jump < 0.3 ? 0.07 : 0;
  const x = 640 + (is('scared') ? 5 * sin(s * 40) : 0), wide = h.wide + low,
    tall = h.tall - low + 0.015 * breath;
  const skin = is('cross') ? lerpColor(color(BODY), color('#e8402a'), 0.78) : BODY,
    deep = lerpColor(color(skin), color('#2a1a4a'), 0.3);
  blob(640, 662, 330 - 110 * jump, 44, lerpColor(color(BACK), color('#4a1a4a'), 0.6), { flat: true });
  for (const a of [-1, 1]) {
    const up = is('cross') && a > 0 ? 40 * max(0, sin(s * PI * 2)) : 0;
    path([[x + a * 62, 570 - 95 * jump], [x + a * 68, 640 - 110 * jump - up]], 44, deep);
    blob(x + a * 80, 650 - 110 * jump - up, 104, 46, deep);
  }

  const me = puppet(x, 620 - 110 * jump, 1, h.lean + (is('happy') ? 0.06 * sin(s * PI * 2) : 0)),
    top = -400 * tall;
  const hair = is('scared') ? 0 : is('sad') ? 0.9 : 0.25 * sin(s * PI * 2 - 1);
  for (const a of [-0.5, 0, 0.5]) me.path([[a * 40, top + 20], [a * 70, top - 34],
    [a * 90, top - (is('scared') ? 96 : 74)]], 18, deep, { turn: hair });
  const wave = is('happy') ? 0.3 * sin(s * PI * 4) : is('sad') ? 0.08 * breath : 0;
  const arms = () => {
    for (const a of [-1, 1]) {
      const f = r => a > 0 ? r : PI - r, e = me.bone(a * 132 * wide, -230 * tall, 92, f(h.arm + wave), 42,
      deep), p = me.bone(...e, 84, f(h.hand + wave), 40, deep);
      me.blob(...p, 58, 56, deep);
    }
  };
  if (!is('scared')) arms();
  me.shape([[0, top], [104 * wide, top + 50], [150 * wide, -220 * tall], [166 * wide, -90], [110 * wide, 8],
    [-110 * wide, 8], [-166 * wide, -90], [-150 * wide, -220 * tall], [-104 * wide, top + 50]], skin,
      { curvy: true });
  me.blob(0, -96, 210 * wide, 170, lerpColor(color(skin), color('#ffffff'), 0.55));

  const y = -285 * tall, shut = (s + 0.5) % 2 < 0.17 || is('proud') || (is('happy') && jump > 0.6),
    z = is('scared') ? 86 : 66, dy = is('sad') ? 12 : 0;
  for (const a of [-1, 1]) {
    if (shut) me.path([[a * 52 - 24, y + 4], [a * 52, y + (is('sad') || is('proud') ? 14 : -10)],
      [a * 52 + 24, y + 4]], 11, dark);
    else {
      me.blob(a * 52, y, z, z + 8, '#ffffff', { flat: true });
      me.blob(a * 52 + (is('scared') ? 16 : 0), y + dy, is('scared') ? 20 : 34, is('scared') ? 24 : 40, dark,
      { flat: true });
    }
    me.path([[a * 24, y - 58 + h.brow], [a * 86, y - 58 - h.brow * 0.6]], 13, dark);
    me.blob(a * 108, y + 50, 48, 30, '#f2808a', { flat: true });
  }
  if (is('happy')) {
    me.blob(0, y + 62, 84, 58, '#6a1a34', { flat: true });
    me.blob(0, y + 78, 48, 24, '#f2808a', { flat: true });
  }
  if (is('sad')) me.path([[-30, y + 76], [0, y + 58], [30, y + 76]], 12, dark);
  if (is('cross')) me.path([[-44, y + 70], [-22, y + 58], [0, y + 70], [22, y + 58], [44, y + 70]], 12, dark,
    { curvy: false });
  if (is('scared')) { me.blob(0, y + 78, 54, 40 + 8 * sin(s * 40), '#6a1a34', { flat: true }); arms(); }
  if (is('proud')) { me.path([[-34, y + 50], [0, y + 68], [34, y + 50]], 12, dark); medal(me, -110); }
  around(is, s);
}
// the little extra thing that goes with each feeling
function around(is) {
  if (is('happy')) for (let i = 0; i < 8; i++) {
    const u = (s / 2 + i / 8) % 1;
    blob(150 + i * 140, 90 + i % 3 * 90 + 460 * u, 26, 26, ['#e8587a', '#5a62b8', '#ffffff'][i % 3],
      { flat: true });
  }
  if (is('sad')) {
    for (let i = 0; i < 6; i++) { const u = (s + i * 0.37) % 1; path([[520 + i * 48, 170 + 130 * u],
      [516 + i * 48, 200 + 130 * u]], 9, '#3a62b0'); } for (const [a, b, w] of [[-100, 16, 170], [100, 16, 170],
      [0, -10, 230]]) blob(640 + a + 10 * sin(s * PI), 104 + b, w, w * 0.55, '#8d96b8');
  }
  if (is('cross')) for (const a of [-1, 1]) for (let i = 0; i < 3; i++) {
    const u = (s + i / 3) % 1;
    blob(640 + a * (150 + 150 * u), 300 - 80 * u, 80 - floor(u * 4) * 14, 64 - floor(u * 4) * 12, '#ffffff');
  }
  if (is('proud')) for (let i = 0; i < 5; i++) if ((s * 1.5 + i * 0.4) % 2 < 1) star(330 + i * 155,
    130 + i % 2 * 70, 26, '#ffffff');
  if (is('scared')) {
    const y = 330 + 60 * sin(s * PI / 2); path([[1010, -10], [1010, y]], 5, '#1d1a33');
    blob(1010, y, 60, 54, '#1d1a33');
    for (const a of [-1, 1]) {
      blob(1010 + a * 12, y - 4, 18, 20, '#ffffff', { flat: true });
      for (const b of [-0.4, 0.2, 0.7]) path([[1010 + a * 20, y], [1010 + a * 58, y + b * 50]], 6, '#1d1a33',
      { turn: 0.2 * sin(s * PI * 4 + b) });
    }
  }
}
function star(x, y, r, c) { shape([...Array(10)].map((_, i) => [x + (i % 2 ? r * 0.45 : r) * sin(i * PI / 5),
  y - (i % 2 ? r * 0.45 : r) * cos(i * PI / 5)]), c, { flat: true }); }
function medal(me, b) { me.shape([[-20, b - 70], [20, b - 70], [14, b - 10], [-14, b - 10]],
  '#e4564a'); me.blob(0, b + 10, 78, 78, '#ffd45e'); star(...me.at(0, b + 10), 26, '#ffffff'); }

// ---- helpers. every scene has the same ones, and you can skip them ----
// a paper puppet: you say where things go, measured from between its feet. k is its size.
// when it leans, the high parts lean more. flip -1 makes it face the other way
function puppet(x, y, k, lean = 0, flip = 1) {
  const tip = b => lean * b / -400;
  const at = (a, b) => [x + flip * k * (a * cos(tip(b)) - b * sin(tip(b))), y + k * (a * sin(tip(b)) + b * cos(tip(b)))];
  const stick = (dots, a, b) => dots.map(([i, j]) => [at(a, b)[0] + flip * k * (i - a), at(a, b)[1] + k * (j - b)]);
  const mid = (dots, i) => (min(dots.map(d => d[i])) + max(dots.map(d => d[i]))) / 2;
  return {
    at,
    blob(a, b, w, h, c, more) { blob(...at(a, b), w * k, h * k, c, { turn: flip * tip(b), ...more }); },
    shape(dots, c, more) { const a = mid(dots, 0), b = mid(dots, 1); shape(stick(dots, a, b), c, { turn: flip * tip(b), ...more }); },
    path(dots, w, c, more) { path(stick(dots, ...dots[0]), w * k, c, { turn: flip * tip(dots[0][1]), ...more }); },
    // an arm or a leg bone: it starts at a, b and points along "turn". it tells you where it ends
    bone(a, b, long, turn, w, c) {
      const [p, q] = at(a, b), r = turn + tip(b);
      path([[p, q], [p + long * k, q]], w * k, c, { turn: flip > 0 ? r : PI - r });
      return [a + long * cos(turn), b + long * sin(turn)];
    },
  };
}
