//@ {"name":"balloons","title":"Balloons at sunrise","tags":["sky","calm","place"],"length":8,"best":["water","paper","crayon"],"still":2}
const LOOK = 'water';       // @look
const SKY = '#f7a889';      // @colour the sky
const ONE = '#e4564a';      // @colour the big balloon
const STRIPE = '#fff0d0';   // @colour the stripes
const MANY = 4;             // @number how many balloons 1 to 6

let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(SKY);
  s = floor(t * 12 + 0.01) / 12 % 8;
  const glow = s % 2 < 1 ? 0 : 14;
  // the sun
  blob(700, 470, 470 + glow, 470 + glow, '#fbc79a', { flat: true }); blob(700, 470, 290, 290, '#fff0b0');
  for (const [x, y, w] of [[180, 150, 1], [900, 96, 0.8], [560, 230, 0.6]]) cloud(x + 24 * sin(t * PI / 4 + x),
    y, w);
  shape([[-40, 540], [140, 430], [330, 520], [560, 440], [800, 540], [1060, 420], [1330, 520], [1330, 760],
    [-40, 760]], '#b8708a', { curvy: true });
  birds((t % 8) * 190 - 120, 330);

  const fleet = [[1110, 400, 0.42, '#4f9ab8'], [170, 420, 0.36, '#f2a63c'], [930, 230, 0.5, '#5aa86a'],
    [560, 180, 0.3, '#8a5ab0'], [1200, 170, 0.34, '#f27da2']];
  for (let i = MANY - 2; i >= 0; i--) {
    const [x, y, k, c] = fleet[i];
    balloon(x + 14 * sin(t * PI / 4 + i), y + 18 * sin(t * PI / 4 + i * 2), k, c, i + 1);
  }
  shape([[-40, 600], [260, 560], [560, 610], [900, 566], [1330, 600], [1330, 760], [-40, 760]], '#7a4f86',
    { curvy: true });
  for (let i = 0; i < 9; i++) pine(30 + i * 160, 620 + i % 3 * 14, 0.7 + i * 37 % 10 / 25);

  // whoosh goes the fire, and a moment later the big one floats up
  const lift = slide(s, 1.2, 3.2) - slide(s, 4, 8);
  balloon(400 + 16 * sin(t * PI / 4), 396 - 80 * lift, 0.88, ONE, 0);
}
function cloud(x, y, k) { for (const [a, b, w] of [[-80, 14, 120], [80, 16, 130], [0, 0, 170]]) blob(x + a * k,
  y + b * k, w * k, w * 0.5 * k, '#fff0e0'); }
function pine(x, y, k) { path([[x, y + 40], [x, y]], 14,
  '#3a2440'); shape([[x - 40 * k, y + 10], [x, y - 110 * k], [x + 40 * k, y + 10]], '#4a3266'); }
function birds(x, y) {
  for (const [a, b, i] of [[0, 0, 0], [-60, 34, 1], [-66, -30, 2]]) {
    const up = 16 * sin(s * PI * 3 - i);
    path([[x + a - 26, y + b - up], [x + a - 10, y + b - 6], [x + a, y + b], [x + a + 10, y + b - 6],
      [x + a + 26, y + b - up]], 7, '#4a3266');
  }
}
// x, y is the middle of the balloon
function balloon(x, y, k, colour, i) {
  const me = puppet(x, y + 330 * k, k, 0.05 * sin(s * PI / 4 + i)),
    hot = (s + 8 - i * 1.7) % 4 > 0.6 && (s + 8 - i * 1.7) % 4 < 1.5;
  for (const a of [-1, 1]) me.path([[a * 62, -160], [a * 44, -70]], 6, '#6b4430');
  if (hot) me.shape([[0, -170 - s * 12 % 2 * 14], [16, -120], [0, -100], [-16, -120]], '#ffe27a',
    { curvy: true, flat: true });
  me.shape([[0, -520], [150, -470], [206, -340], [150, -220], [66, -146], [-66, -146], [-150, -220],
    [-206, -340], [-150, -470]], colour, { curvy: true });
  me.shape([[0, -520], [70, -470], [94, -340], [66, -220], [28, -146], [-28, -146], [-66, -220], [-94, -340],
    [-70, -470]], STRIPE, { curvy: true });
  me.shape([[0, -520], [22, -470], [30, -340], [22, -220], [10, -146], [-10, -146], [-22, -220], [-30, -340],
    [-22, -470]], colour, { curvy: true });
  me.path([[-60, -146], [60, -146]], 18, '#6b4430');
  rider(me, i);
  me.shape([[-54, -74], [54, -74], [44, 0], [-44, 0]], '#c98650');
  me.path([[-56, -72], [56, -72]], 16, '#8a5638');
  me.path([[-46, -36], [46, -36]], 8, '#8a5638');
}
function rider(me, i) {
  const fur = ['#f6eedc', '#c98650', '#8d96b8', '#f2a63c', '#f6eedc'][i % 5], shut = (s + i) % 4 < 0.17;
  // hello down there
  me.path([[24, -80], [58, -112], [66, -150]], 14, fur, { turn: 0.35 * sin(s * PI * 2 + i) });
  // scarf
  me.path([[-8, -84], [-60, -90], [-104, -80]], 13, '#4f9ab8', { turn: 0.22 * sin(s * PI * 3 + i) });
  for (const a of [-18, 18]) me.path([[a, -120], [a * 1.3, -156]], 15, fur);
  me.blob(0, -108, 66, 58, fur); me.path([[-22, -82], [22, -82]], 14, '#4f9ab8');
  for (const a of [-12, 14]) me.blob(a, -112, 9, shut ? 4 : 13, '#1d1a33', { flat: true });
  me.blob(1, -100, 11, 8, '#d8506a', { flat: true });
}

// ---- helpers. every scene has the same ones, and you can skip them ----
// 0 before time a, 1 after time b, and smooth in between
function slide(now, a, b) { const u = constrain((now - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }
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
  };
}
