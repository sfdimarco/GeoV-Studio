//@ {"name":"sea","title":"Wrong way fish","tags":["animal","funny","water"],"length":8,"best":["water","paper","crayon"],"still":3.4}
const LOOK = 'water';       // @look
const SEA = '#1f6fa8';      // @colour the sea
const FISH = '#ffd84a';     // @colour the fish
const LOST = '#f0609a';     // @colour the fish going the wrong way
const MANY = 9;             // @number how many fish 1 to 14

let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(SEA);
  s = floor(t * 12 + 0.01) / 12;
  shape([[-40, 470], [160, 400], [330, 500], [560, 520], [820, 440], [1010, 360], [1330, 470], [1330, 760],
    [-40, 760]], '#17527f', { curvy: true });
  for (const [x, tall, c] of [[96, 330, '#2f9a78'], [160, 230, '#7fc65a'], [1090, 250, '#7fc65a'],
    [1160, 370, '#2f9a78'], [1236, 270, '#7fc65a']]) weed(x, tall, c);
  shape([[-40, 640], [260, 606], [620, 640], [960, 612], [1330, 640], [1330, 760], [-40, 760]], '#f0d49a',
    { curvy: true });
  blob(300, 640, 150, 100, '#7a86b8'); blob(390, 656, 100, 70, '#98a3d0');
  crab(800 + 90 * sin(t * PI / 4), 668);

  // the lost fish swims left. everyone else swims right, and gets out of its way
  const lx = 1440 - t % 8 * 200, ly = 330 + 24 * sin(t * PI);
  for (let i = 0; i < MANY; i++) {
    const x = (i * 470 + t * 210) % 1680 - 200, y0 = 100 + i * 271 % 420 + 10 * sin(t * PI / 2 + i * 2);
    const near = exp(-sq((x - lx) / 210)), far = max(185, abs(y0 - ly));
    const y = lerp(y0, ly + (y0 < ly ? -far : far), near);
    fish(x, y, 0.72 + i % 3 * 0.16, 1, FISH, i, near > 0.4);
  }
  fish(lx, ly, 1.4, -1, LOST, 0.5, true);
  for (let i = 0; i < 9; i++) blob(130 + i * 391 % 1100 + 12 * sin(t * PI + i),
    760 - (i * 210 + t * 100 * (1 + i % 2)) % 800, 18 + i % 3 * 12, 18 + i % 3 * 12, '#cfeeff');
}
function fish(x, y, k, way, colour, i, wow) {
  const me = puppet(x, y, k, 0, way), flap = sin(s * PI * 3 + i * 2);
  me.shape([[-60, 0], [-116, -58], [-138, -40], [-116, 0], [-138, 40], [-116, 58]], '#ee7d4c',
    { curvy: true, turn: way * 0.3 * flap });
  me.shape([[40, -56], [0, -92], [-50, -84], [-46, -40]], '#ee7d4c', { curvy: true });
  me.shape([[98, 6], [66, -48], [4, -70], [-54, -42], [-84, 0], [-54, 42], [4, 70], [66, 54]], colour,
    { curvy: true });
  me.blob(24, 40, 96, 40, '#fff6e0', { flat: true }); me.path([[20, -34], [8, -6], [18, 20]], 8, '#ee7d4c');
  me.blob(-14, 12 + 4 * flap, 54, 30, '#ee7d4c', { turn: way * (0.4 * flap - 0.3) });
  const shut = (s + i * 0.7) % 4 < 0.17, z = wow ? 44 : 34;
  me.blob(50, -14, z, shut ? 6 : z, '#ffffff', { flat: true });
  if (!shut) me.blob(56, -13, 17, 20, '#1d1a33', { flat: true });
  if (wow) me.blob(80, 20, 15, 17, '#7a2a44', { flat: true });
  else me.path([[62, 20], [74, 24], [84, 18]], 6, '#7a2a44');
}
function weed(x, tall, colour) {
  const b = 34 * sin(s * PI / 2 + x);                       // the top bends more than the bottom
  path([[x, 660], [x + b * 0.1 - 14, 660 - tall * 0.35], [x + b * 0.5 + 12, 660 - tall * 0.7],
    [x + b * 1.4, 660 - tall]], 34, colour);
}
function crab(x, y) {
  const me = puppet(x, y + 3 * sin(s * PI * 4), 0.8), up = sin(s * PI * 2);
  for (const k of [-1, 1]) {
    for (const a of [40, 58, 76]) me.path([[k * 30, -14], [k * a, 10]], 9, '#b83c3c');
    const claw = me.bone(k * 46, -34, 44, -PI / 2 + k * (0.7 + 0.35 * up), 13, '#e4564a');
    me.blob(...claw, 40, 34, '#e4564a');
    me.path([[k * 16, -50], [k * 18, -76]], 8, '#e4564a');
  }
  me.blob(0, -28, 114, 66, '#e4564a');
  for (const k of [-18, 18]) {
    me.blob(k, -80, 24, 26, '#ffffff', { flat: true });
    me.blob(k + 5 * cos(t * PI / 4), -80, 11, 13, '#1d1a33', { flat: true });
  }
  me.path([[-14, -24], [0, -17], [14, -24]], 6, '#5a1a2a');
}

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
