//@ {"name":"dino","title":"Dinosaur walk","tags":["animal","funny"],"length":4,"best":["paper","crayon","pixel"],"still":1}
const LOOK = 'paper';       // @look
const SKY = '#f7c08a';      // @colour the sky
const DINO = '#4fa36c';     // @colour the dinosaur
const SPIKES = '#e8693f';   // @colour the spikes
const BABY = 'yes';         // @pick is there a baby: yes, no

let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(SKY);
  s = floor(t * 12 + 0.01) / 12 % 4;
  blob(980, 190, 190, 190, '#fff0b0');
  // things far away go past slowly, things close by go past fast. that makes it look deep
  for (const x of row(640, 1)) volcano(x);
  for (const x of row(480, 2)) palm(x + 100, 560);
  shape([[-40, 540], [1320, 540], [1320, 760], [-40, 760]], '#e0a85c');
  for (const x of row(320, 4)) { blob(x, 584, 90, 26, '#c98a48', { flat: true }); grass(x + 170, 700); }

  // the baby has to take twice as many steps
  if (BABY === 'yes') dino(225, 684, 0.5, 2, SPIKES, DINO);
  dino(745, 660, 1, 1, DINO, SPIKES);
}
// where to draw a row of things that slides left. in 4 seconds it moves this many gaps
function row(gap, moves) { return [0, 1, 2, 3, 4, 5, 6, 7,
  8].map(i => (i - t % 4 / 4 * moves) * gap).filter(x => x > -300 && x < 1600); }
function volcano(x) {
  shape([[x - 250, 560], [x - 60, 270], [x + 50, 270], [x + 260, 560]], '#b8708a');
  shape([[x - 92, 318], [x - 60, 266], [x + 50, 266], [x + 84, 318], [x + 30, 300], [x - 10, 336],
    [x - 50, 304]], '#e8693f');
}
function palm(x, y) {
  path([[x, y], [x + 16, y - 90], [x + 4, y - 180]], 22, '#9a6a44');
  for (const a of [-2.7, -2, -0.7, 0]) path([[x + 4, y - 180], [x + 50, y - 200], [x + 96, y - 176]], 24,
    '#5f8a3f', { turn: a + 0.05 * sin(s * PI) });
}
function grass(x, y) { for (const a of [-0.4, 0, 0.4]) path([[x, y], [x, y - 40]], 10, '#5f8a3f',
  { turn: a }); }
// one foot goes back along the ground, then swings forward through the air
function leg(me, x, u, colour, wide) {
  u = (u + 1) % 1;
  const f = u < 0.5 ? 80 - 320 * u : -80 + 160 * slide(u, 0.5, 1),
    lift = u < 0.5 ? 0 : 56 * sin((u - 0.5) * TWO_PI);
  me.path([[x, -190], [x + f / 2 + 26, -110 - lift * 0.6], [x + f - 6, -34 - lift]], wide, colour);
  me.blob(x + f + 14, -18 - lift, 92, 40, colour, { turn: u > 0.5 && u < 0.8 ? 0.5 : 0 });
}
function dino(x, y, k, pace, colour, spikes) {
  const u = s * pace % 1, bob = 10 * cos(u * PI * 4), sway = sin(u * TWO_PI),
    dark = lerpColor(color(colour), color('#1f2a4a'), 0.28);
  blob(x, y + 4, 330 * k, 36 * k, '#b07a40', { flat: true });
  // the feet move as smoothly as the ground
  const step = t * pace % 1;
  leg(puppet(x, y, k), 24, step + 0.5, dark, 62);                                                // the far leg
  const me = puppet(x, y + bob * k, k, 0.05);
  me.path([[60, -290], [100, -262 + 8 * sway], [122, -276 + 8 * sway]], 26, dark);
  for (const [a, b, z] of [[-222, -270, 34], [-162, -312, 42], [-96, -358, 50], [-34, -412, 52], [6, -478, 48],
    [20, -546, 40]]) me.shape([[a - z, b + 18], [a - z * 0.7, b - z], [a + z * 0.8, b + 8]], spikes);
  me.shape([[-60, -330], [30, -400], [90, -330], [96, -220], [40, -140], [-60, -130], [-150, -176],
    [-250, -210 + 10 * sway], [-350, -260 + 26 * sway], [-240, -276 + 10 * sway], [-140, -290]], colour,
      { curvy: true });
  me.shape([[40, -330], [84, -300], [84, -210], [30, -150], [-20, -160], [30, -240]], '#f6e2a8',
    { curvy: true });
  // the head nods a bit late
  const head = 8 * cos(u * PI * 4 - 1), chew = (s * 2 % 1 < 0.5) ? 0 : 8;
  me.path([[20, -360], [54, -440 + head / 2], [74, -500 + head]], 92, colour);
  me.path([[80, -466 + head + chew], [190, -462 + head + chew]], 40, dark);
  me.shape([[10, -500 + head], [40, -580 + head], [110, -590 + head], [220, -540 + head], [236, -500 + head],
    [200, -474 + head], [90, -466 + head]], colour, { curvy: true });
  const shut = (s + pace * 0.7) % 2 < 0.17;
  me.blob(92, -556 + head, 50, shut ? 8 : 54, shut ? dark : '#ffffff', { flat: true });
  if (!shut) me.blob(102, -554 + head, 24, 30, '#1d1a33', { flat: true });
  me.blob(208, -530 + head, 12, 10, '#1d1a33', { flat: true });
  me.blob(122, -504 + head, 44, 24, '#f2a07a', { flat: true });
  leg(puppet(x, y, k), -16, step, colour, 70);
  me.path([[36, -286], [80, -250 - 8 * sway], [108, -268 - 8 * sway]], 28, colour);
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
