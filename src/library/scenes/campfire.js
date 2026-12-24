//@ {"name":"campfire","title":"Campfire friends","tags":["night","animal","cosy"],"length":6,"best":["crayon","paper","chalk"],"still":3.4}
const LOOK = 'crayon';      // @look
const SKY = '#1f2a5c';      // @colour the sky
const BIG = '#a86a42';      // @colour the big friend
const SMALL = '#f08c4a';    // @colour the small friend
const FIRE = '#f2703c';     // @colour the fire

let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(SKY);
  s = floor(t * 12 + 0.01) / 12 % 6;
  for (const [x, y] of [[90, 70], [250, 160], [420, 60], [560, 130], [690, 50], [860, 120], [1040, 60],
    [1210, 110]]) blob(x, y, 11, 11, '#fff0b8', { flat: true });
  for (const [x, y, k] of [[-10, 540, 1.1], [150, 530, 0.85], [540, 520, 0.8], [700, 530, 1], [1120, 530, 0.95],
    [1270, 540, 1.2]]) tree(x, y, k);
  shape([[-40, 520], [300, 500], [700, 512], [1000, 496], [1330, 520], [1330, 760], [-40, 760]], '#3a5a4a',
    { curvy: true });
  // light on the ground
  blob(400, 640, 760 + 30 * (s * 4 % 2 < 1), 170, '#8a7a44', { flat: true });
  // a log to sit on
  path([[700, 612], [1190, 612]], 70, '#6b4430'); blob(1190, 612, 56, 74, '#d8a878');

  // the small one gets sleepy, leans over, and wakes up again
  const nap = slide(s, 1, 2.4) - slide(s, 4.9, 5.3), breath = sin(s * PI);
  friend(puppet(870, 640, 1, -0.05 * nap + 0.012 * breath), BIG, false, nap, 0);
  friend(puppet(1060, 636, 0.66, -0.42 * nap + 0.02 * breath), SMALL, true, nap, s > 1.6 && s < 4.95);
  fire(390, 610);
  // a marshmallow on a long stick
  const arm = 0.03 * breath; path([[770, 500], [470, 420]], 9, '#d8a878', { turn: arm });
  blob(470 - 80 * arm, 420 - 300 * arm, 48, 40, '#fff6e6'); blob(800, 508, 62, 56, BIG);
}
function tree(x, y, k) {
  path([[x, y + 20], [x, y - 60 * k]], 30 * k, '#33253a');
  for (const [w, h] of [[110, 40], [90, 120], [64, 200]]) shape([[x - w * k, y - h * k], [x, y - (h + 170) * k],
    [x + w * k, y - h * k]], '#24524e');
}
function fire(x, y) {
  const f = floor(s * 12), a = [0, 14, -10, 8][f % 4], b = [10, -12, 4, -6][f % 4];
  path([[x - 100, y + 24], [x + 90, y - 14]], 34, '#6b4430');
  path([[x + 100, y + 24], [x - 90, y - 14]], 34, '#8a5638');
  shape([[x - 86, y - 10], [x - 96, y - 100], [x - 50 + a, y - 170 - b], [x - 30, y - 130],
    [x + a, y - 270 + b * 2], [x + 40, y - 140], [x + 70 - a, y - 190 + b], [x + 92, y - 90], [x + 80, y - 10]],
      FIRE, { curvy: true });
  shape([[x - 52, y - 8], [x - 56, y - 70], [x - 10 - b, y - 170 + a], [x + 20, y - 110], [x + 52, y - 80],
    [x + 50, y - 8]], '#ffb03c', { curvy: true });
  shape([[x - 26, y - 6], [x - 24, y - 50], [x + b, y - 100 - a], [x + 28, y - 44], [x + 26, y - 6]], '#fff0a0',
    { curvy: true, flat: true });
  for (let i = 0; i < 10; i++) {                                                                     // sparks
    const u = (s / 3 + i * 0.37) % 1, z = 16 - 10 * u;
    blob(x + 60 * sin(i * 2.4) + 40 * sin(u * 6 + i), y - 170 - 420 * u, z, z, '#ffd45e', { flat: true });
  }
}
// a bear or a fox, sitting down and looking at the fire
function friend(me, colour, fox, nap, asleep) {
  const cream = '#f6e6c8', dark = '#1d1a33';
  if (fox) me.shape([[40, -20], [120, -30], [170, -90], [150, -150], [110, -110], [60, -70]], colour,
    { curvy: true });
  if (fox) me.blob(150, -124, 50, 60, cream);
  me.shape([[0, -300], [80, -240], [112, -110], [90, -10], [-90, -10], [-112, -110], [-80, -240]], colour,
    { curvy: true });
  me.blob(-22, -110, 130, 170, cream);
  if (!fox) me.path([[-84, -200], [-122, -150], [-76, -128]], 52, colour);
  for (const k of [-70, 50]) me.blob(k, -8, 100, 60, colour);
  if (fox) for (const k of [-1, 1]) me.shape([[k * 96 - 10, -330], [k * 84 - 10, -480], [k * 10 - 10, -400]],
    colour);
  else for (const k of [-90, 70]) { me.blob(k, -408, 74, 74, colour); me.blob(k, -404, 40, 40, cream); }
  me.blob(-10, -334, 230, 190, colour); me.blob(-40, -298, 116, 82, cream);
  me.blob(-52, -322, 42, 28, dark, { flat: true });
  me.path([[-74, -290], [-52, -278], [-30, -290]], 7, dark);
  // the bear looks down at the fox
  const shut = asleep || (s + (fox ? 0 : 1.2)) % 3 < 0.17, look = fox ? 0 : 12 * nap;
  for (const a of [-84, 14]) if (shut) me.path([[a - 16, -354], [a, -346], [a + 16, -354]], 8, dark);
  else {
    me.blob(a + look, -356 + look, 28, 38, dark, { flat: true });
    me.blob(a - 5 + look, -364 + look, 11, 12, '#ffffff', { flat: true });
  }
  me.blob(-112, -312, 40, 26, '#f0907a', { flat: true }); me.blob(52, -312, 40, 26, '#f0907a', { flat: true });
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
