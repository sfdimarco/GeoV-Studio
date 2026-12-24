//@ {"name":"face","title":"This is me","tags":["people","character"],"length":6,"best":["paper","crayon","ink"],"still":0.8}
const LOOK = 'paper';       // @look
const SKIN = '#b5764a';     // @colour skin
const HAIR = '#33202e';     // @colour hair, or a scarf
const CUT = 'curls';        // @pick hair: curls, short, long, afro, bun, braids, scarf, none
const GLASSES = 'round';    // @pick glasses: none, round, square
const EXTRA = 'freckles';   // @pick something else: none, freckles, beard, earrings, hearing aid
const TOP = '#2fa39a';      // @colour clothes

const DARK = '#1d1a33', TALK = '0121302103120013021012030210';    // 0 is lips shut, 2 is wide open, 3 is "oh"
let s = 0, shade, sway;     // s is the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); shade = lerpColor(color(SKIN), color('#4a1038'), 0.24); }
function draw() {
  look(LOOK); page('#f2b84b');
  s = floor(t * 12 + 0.01) / 12 % 6; sway = sin(s * PI / 1.5);
  blob(640, 400, 1000, 860, '#f9d583', { flat: true });
  const me = puppet(640, 730, 1, 0.05 * sway);

  // a butterfly goes past, and the eyes cannot help following it
  const b = (t % 6 - 2.4) / 2.9, bx = -120 + 1520 * b, by = 150 - 90 * sin(b * PI * 2),
    see = slide(s, 2.4, 2.7) - slide(s, 5.2, 5.5);
  const dx = see * constrain((bx - 640) / 500, -1, 1), dy = -0.7 * see;
  hairBehind(me);
  me.path([[0, -230], [0, -90]], 130, shade);
  me.shape([[-60, -130], [60, -130], [210, -90], [290, 40], [-290, 40], [-210, -90]], TOP, { curvy: true });
  me.path([[-92, -128], [0, -84], [92, -128]], 34, TOP);
  if (CUT !== 'scarf') for (const a of [-1, 1]) {
    me.blob(a * 200, -390, 76, 104, SKIN); me.blob(a * 202, -386, 34, 54, shade, { flat: true });
  }
  me.blob(0, -400, 392, 430, SKIN);
  extras(me, dx * 10);
  features(me, dx, dy);
  hairInFront(me, dx * 6);
  if (b > 0 && b < 1) butterfly(bx, by);
}
function features(me, dx, dy) {
  const n = floor(s * 12), shut = [4, 5, 25, 26, 66, 67].includes(n), talk = s < 2.3 ? +TALK[n] : 0,
    x = dx * 14, up = talk === 2 ? 8 : 10 * abs(dx);
  for (const a of [-84, 84]) {
    me.blob(a * 1.42 + x, -318, 70, 44, lerpColor(color(SKIN), color('#f0505a'), 0.42), { flat: true });
    if (shut) me.path([[a - 38 + x, -408], [a + x, -394], [a + 38 + x, -408]], 12, DARK);
    else {
      me.blob(a + x, -412, 78, 88, '#ffffff', { flat: true });
      me.blob(a + x + dx * 18, -410 + dy * 22, 50, 60, DARK, { flat: true });
      me.blob(a + x + dx * 18 - 10, -422 + dy * 22, 18, 20, '#ffffff', { flat: true });
    }
    me.path([[a - 42 + x, -488 - up - a / 12], [a + x, -502 - up], [a + 42 + x, -488 - up + a / 12]], 16,
      CUT === 'scarf' || CUT === 'none' ? DARK : HAIR);
    if (GLASSES !== 'none') me.path([...Array(17)].map((_, i) => ring(a + x, -412, i)), 11, '#d8506a',
      { curvy: GLASSES === 'round' });
  }
  if (GLASSES !== 'none') me.path([[-22 + x, -416], [x, -424], [22 + x, -416]], 11, '#d8506a');
  me.blob(x * 1.4, -346, 54, 42, shade);
  if (talk) {
    me.blob(x, -266, [0, 60, 92, 48][talk], [0, 30, 64, 60][talk], '#6a1a34', { flat: true });
    if (talk < 3) me.path([[x - 14 * talk, -266 - 11 * talk], [x + 14 * talk, -266 - 11 * talk]], 13, '#ffffff',
      { flat: true });
  }
  else me.path([[x - 56, -278], [x - 24, -256], [x + 24, -256], [x + 56, -278]], 13, '#6a1a34');
}
// the dots around one lens, round or square
function ring(x, y, i) { const a = i / 16 * TWO_PI,
  k = GLASSES === 'round' ? 64 : 58 / max(abs(cos(a)), abs(sin(a))); return [x + k * cos(a), y + k * sin(a)]; }
function extras(me, x) {
  if (EXTRA === 'freckles') for (const [a, b] of [[-140, -350], [-112, -338], [-92, -354], [140, -350],
    [112, -338], [92, -354]]) me.blob(a + x, b, 13, 12, shade, { flat: true });
  if (EXTRA === 'beard') me.shape([[-198, -400], [-190, -280], [-120, -180], [0, -150], [120, -180],
    [190, -280], [198, -400], [140, -310], [60, -306], [0, -318], [-60, -306], [-140, -310]], HAIR,
      { curvy: true });
  if (EXTRA === 'earrings') for (const a of [-206, 206]) me.blob(a, -314 + 3 * sway, 36, 44, '#ffd45e');
  if (EXTRA === 'hearing aid') {
    me.path([[196, -450], [232, -430], [230, -370]], 22, '#5a62b8'); me.blob(204, -372, 34, 34, '#8fd0f0');
  }
}
function hairBehind(me) {
  if (CUT === 'afro') me.blob(0, -450, 620, 570, HAIR);
  if (CUT === 'long') me.shape([[0, -660], [190, -610], [250, -430], [262 + 8 * sway, -150], [120, -100],
    [-120, -100], [-262 + 8 * sway, -150], [-250, -430], [-190, -610]], HAIR, { curvy: true });
  if (CUT === 'curls') for (let i = 0; i < 13; i++) me.blob(222 * cos(2.7 + i * 0.32),
    -420 + 216 * sin(2.7 + i * 0.32), 138, 138, HAIR);
  if (CUT === 'bun') me.blob(6 * sway, -668, 190, 160, HAIR);
  if (CUT === 'braids') for (const a of [-1,
    1]) for (let i = 0; i < 6; i++) me.blob(a * 226 + 9 * sin(s * PI / 1.5 - i * 0.5) * i / 3, -350 + i * 52,
      80, 74, i === 5 ? '#ffd45e' : HAIR);
  if (CUT === 'scarf') {
    me.blob(0, -412, 500, 540, HAIR);
    me.shape([[-220, -330], [220, -330], [280, -40], [120, 60], [-120, 60], [-280, -40]], HAIR,
      { curvy: true });
  }
}
function hairInFront(me, x) {
  if (CUT === 'none') return;
  if (CUT === 'scarf') {
    me.path([[-172, -520], [-90, -588], [0, -606], [90, -588], [172, -520]], 44,
      lerpColor(color(HAIR), color('#ffffff'), 0.25));
    return;
  }
  if (CUT === 'curls' || CUT === 'afro') {
    for (let i = 0; i < 6; i++) me.blob(-155 + i * 62 + x, -566 - 34 * sin((i + 0.5) * PI / 6), 118, 104, HAIR);
    return;
  }
  me.shape([[-206, -400], [-206, -530], [-120, -624], [0, -648], [120, -624], [206, -530], [206, -400],
    [172, -494], [70 + x, -548], [-50 + x, -520], [-150, -474]], HAIR, { curvy: true });
}
function butterfly(x, y) {
  const w = s * 12 % 2 < 1 ? 1 : 0.45;
  for (const a of [-1, 1]) {
    blob(x + a * 30 * w, y - 16, 58 * w, 62, '#5a62b8'); blob(x + a * 24 * w, y + 24, 44 * w, 42, '#8fd0f0');
  }
  path([[x, y - 26], [x, y + 30]], 13, DARK);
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
