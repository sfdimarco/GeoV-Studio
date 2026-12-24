//@ {"name":"rain","title":"Rainy window","tags":["people","cosy","weather"],"length":6,"best":["water","crayon","ink"],"still":2.6}
const LOOK = 'water';       // @look
const WALL = '#4a5f8a';     // @colour the house
const SKIN = '#a8683f';     // @colour skin
const HAIR = '#2a1d33';     // @colour hair
const JUMPER = '#e8a13c';   // @colour the jumper

let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(WALL);
  s = floor(t * 12 + 0.01) / 12 % 6;
  // the window
  shape([[250, 60], [1030, 60], [1030, 610], [250, 610]], '#f6eedc');
  shape([[290, 100], [990, 100], [990, 590], [290, 590]], '#ffd98a', { flat: true });
  // lamp
  path([[860, 100], [860, 170]], 8, '#8a5638');
  shape([[800, 220], [836, 164], [884, 164], [920, 220]], '#e4564a');
  shape([[700, 590], [700, 330], [960, 330], [960, 590]], '#c98a5a');
  for (const y of [420, 510]) path([[704, y], [956, y]], 10, '#8a5638');
  for (let i = 0; i < 9; i++) {
    const y = i < 4 ? 416 : 506, h = 50 + i * 37 % 26;
    path([[728 + i % 5 * 34, y], [728 + i % 5 * 34, y - h + 16]], 26, ['#4f9a8a', '#d8506a', '#5a62b8'][i % 3]);
  }

  // one fat drop slides down the glass, stops, and slides again. watch the eyes
  const drop = 150 + 150 * slide(s, 0.6, 1.4) + 190 * slide(s, 2.6, 3.6), gone = s < 0.4 || s > 4.2;
  person(560, 590, gone ? 0 : (drop - 330) / 14, slide(s, 3.7, 3.9) - slide(s, 5.2, 5.5));
  cup(366, 590);
  if (!gone) {
    path([[720, 110], [724, drop / 2 + 60], [720, drop]], 9, '#fff6e0', { flat: true });
    blob(720, drop, 28, 38, '#8fd0f0');
  }

  // shutters
  for (const x of [226, 1054]) shape([[x - 70, 60], [x + 70, 60], [x + 70, 610], [x - 70, 610]], '#2f8a80');
  for (const x of [226, 1054]) for (let y = 110; y < 600; y += 62) path([[x - 48, y], [x + 48, y]], 14,
    '#1f6a68');
  shape([[190, 600], [1090, 600], [1090, 646], [190, 646]], '#f6eedc');
  for (let i = 0; i < 9; i++) leaf(250 + i * 98, i);
  shape([[220, 660], [1060, 660], [1030, 760], [250, 760]], '#b0603c');
  for (let i = 0; i < 26; i++) {                                                                     // the rain
    const x = i * 293 % 1360, y = (i * 217 + t * 960) % 960 - 120;
    path([[x - y * 0.12, y], [x - y * 0.12 - 9, y + 66]], 6, '#bfe0f5');
  }
}
function leaf(x, i) {                                         // a drop lands on each leaf in turn, and it nods
  const u = (s + i * 0.73) % 2, nod = u < 1 ? 0.5 * exp(-u * 4) * cos(u * 16) : 0, k = i % 2 ? 1 : -1;
  for (const j of [-1, 1]) blob(x + j * 24, 646, 74, 34, j === k ? '#3f9b5c' : '#7fc65a',
    { turn: j * (nod - 0.6) });
  if (i % 2) return;
  path([[x, 670], [x, 590]], 9, '#3f9b5c', { turn: nod / 2 });
  for (let j = 0; j < 5; j++) blob(x + 40 * nod + 17 * cos(j * 1.257), 584 + 17 * sin(j * 1.257), 28, 28,
    i % 4 ? '#ffffff' : '#f27da2');
  blob(x + 40 * nod, 584, 22, 22, '#ffd45e');
}
function cup(x, y) {
  path([[x + 30, y - 66], [x + 66, y - 54], [x + 34, y - 26]], 14, '#e4564a');
  shape([[x - 46, y - 90], [x + 46, y - 90], [x + 36, y], [x - 36, y]], '#e4564a');
  blob(x, y - 90, 92, 22, '#6b3a2a');
  for (let i = 0; i < 3; i++) {                               // steam curls up and fades
    const u = (s / 3 + i / 3) % 1, w = 14 * sin(u * PI); if (w < 3) continue;
    const a = x - 22 + i * 20, b = y - 100 - 120 * u, c = 12 * sin(u * 5 + i);
    path([[a, b], [a + 10, b - 30], [a - 8 + c, b - 66], [a + 6 + c, b - 100]], floor(w / 4) * 4 + 2,
      '#fffaf0');
  }
}
function person(x, y, see, smile) {
  const me = puppet(x, y, 1, 0.05 * sin(s * PI / 3)), shade = lerpColor(color(SKIN), color('#6a1f3a'), 0.25),
    b = 3 * sin(s * PI * 2 / 3);
  me.blob(0, -286, 250, 270, HAIR); me.blob(-92, -210, 90, 150, HAIR); me.blob(92, -210, 90, 150, HAIR);
  me.path([[0, -190], [0, -100]], 70, shade);
  me.shape([[0, -150 + b], [90, -130 + b], [136, -40], [140, 4], [-140, 4], [-136, -40], [-90, -130 + b]],
    JUMPER, { curvy: true });
  me.path([[-46, -142 + b], [0, -124 + b], [46, -142 + b]], 28, JUMPER);
  me.blob(0, -260, 196, 200, SKIN);
  me.shape([[-104, -270], [-90, -350], [0, -392], [90, -350], [104, -270], [60, -318], [-10, -330],
    [-60, -310]], HAIR, { curvy: true });
  const shut = (s + 1) % 3 < 0.17, look = constrain(see, -9, 9);
  for (const a of [-42, 42]) {
    me.blob(a, -256, 46, shut ? 7 : 50, shut ? shade : '#ffffff', { flat: true });
    if (!shut) me.blob(a + 8, -256 + look, 22, 26, '#1d1a33', { flat: true });
    me.path([[a - 20, -298], [a, -304], [a + 20, -298]], 8, HAIR);
    me.blob(a * 1.6, -216, 36, 22, '#ee7f78', { flat: true });
  }
  me.blob(0, -228, 24, 18, shade);
  me.path([[-20 - 6 * smile, -200], [0, -194 + 8 * smile], [20 + 6 * smile, -200]], 8, '#5a1a2a');
  // arms on the sill
  me.path([[120, 0], [40, -34], [-40, -20]], 46, JUMPER); me.blob(-54, -16, 48, 42, SKIN);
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
