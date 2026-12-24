//@ {"name":"cake","title":"Birthday cake","tags":["party","funny"],"length":6,"best":["paper","crayon","stitch"],"still":0.6}
const LOOK = 'paper';       // @look
const WALL = '#5a4a9a';     // @colour the wall
const ICING = '#f58ab0';    // @colour the icing
const SAY = 'HOORAY';       // @words what the flags say
const CANDLES = 5;          // @number how many candles 1 to 9

let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(WALL);
  s = floor(t * 12 + 0.01) / 12 % 6;
  flags();
  shape([[-40, 600], [1320, 600], [1320, 760], [-40, 760]], '#8fd0c8');                          // the table
  blob(640, 664, 780, 90, '#5fa8a4', { flat: true }); blob(640, 650, 720, 76, '#f6f0ff');         // the plate

  // the cake breathes in, puffs, and blows. then it is very pleased with itself
  const breath = slide(s, 1, 1.7) - slide(s, 1.8, 2), blow = s > 1.8 && s < 2.5, wide = 14 * breath,
    tall = 16 * breath - (blow ? 10 : 0);
  const top = 380 - tall;
  layer(640, top + 90, 300 + wide, 170 + tall, '#ffe2b0');
  for (let i = 0; i < CANDLES; i++) candle(640 + (i - (CANDLES - 1) / 2) * min(110, 480 / CANDLES),
    top + 8 + 10 * (i % 2), i);
  drips(top, 306 + wide);
  face(640, top + 146, breath, blow);
  for (let i = 0; i < 7; i++) {
    blob(376 + i * 88, 636, 60, 48, '#fff6e6'); if (i % 2 === 0) blob(376 + i * 88, 608, 30, 30, '#e4564a');
  }
}
function layer(x, y, w, h, c) { shape([[x - w, y - h / 2 + 20], [x, y - h / 2 - 20], [x + w, y - h / 2 + 20],
  [x + w - 10, 610], [x, 650], [x - w + 10, 610]], c); }
function drips(y, w) {
  const dots = [];
  for (let i = 0; i <= 12; i++) dots.push([640 - w + i * w / 6, y + (i % 2 ? 96 + i * 37 % 40 : 44)]);
  shape([[640 + w, y + 10], [640 + w * 0.5, y - 24], [640 - w * 0.5, y - 24], [640 - w, y + 10], ...dots],
    ICING, { curvy: true });
  for (let i = 0; i < 9; i++) path([[430 + i * 52, y + 10 + i * 31 % 24], [444 + i * 52, y + 16 + i * 31 % 24]],
    10, ['#ffd45e', '#8fd0f0', '#ffffff'][i % 3], { turn: i * 2 });
}
// every candle goes out. one lights itself again, and passes the fire on to the others
const cheeky = floor(CANDLES / 2);
function candle(x, y, i) {
  const back = 3.4 + (i === cheeky ? 0 : 1 + abs(i - cheeky) * 0.22), lit = s < 2 + i * 0.04 || s > back,
    f = floor(s * 12 + i) % 3;
  path([[x, y], [x, y - 110]], 30, i % 2 ? '#8fd0f0' : '#fff0a0');
  for (const k of [28, 62, 96]) path([[x - 11, y - k + 8], [x + 11, y - k - 8]], 9, '#e4564a');
  path([[x, y - 112], [x, y - 130]], 7, '#3a2a4a');
  if (lit) {
    const pop = s > back && s < back + 0.2 ? 1.5 : 1,
      lean = s > 1.8 && s < 2.1 ? 0.6 : 0.12 * sin(s * PI * 4 + i);
    shape([[x, y - 196 * pop + 60 * (pop - 1) - f * 6], [x + 26 * pop, y - 146], [x, y - 122],
      [x - 26 * pop, y - 146]], '#f2873c', { curvy: true, turn: lean });
    blob(x, y - 144, 24, 32, '#fff0a0', { flat: true });
  } else for (let j = 0; j < 3; j++) { const u = (s - 2) / 1.3 - j * 0.15;
  if (u > 0 && u < 1) blob(x + 14 * sin(u * 9 + i), y - 140 - 130 * u, 26 - floor(u * 4) * 5,
    26 - floor(u * 4) * 5, '#cfc8ea');
  }
}
function face(x, y, breath, blow) {
  const wow = s > 3.45 && s < 4.6, glad = s > 2.6 && s <= 3.45, up = wow || breath > 0.1 || blow ? -12 : 0,
    dark = '#4a2438';
  const shut = glad || (s > 0.4 && s < 0.6) || (s > 5.2 && s < 5.4);
  for (const a of [-86, 86]) {
    if (shut) path([[x + a - 24, y + 6], [x + a, y - 12], [x + a + 24, y + 6]], 10, dark);
    else {
      blob(x + a, y, wow ? 66 : 56, wow ? 76 : 62, '#ffffff', { flat: true });
      blob(x + a * 0.96, y + up, 28, 34, '#1d1a33', { flat: true });
    }
    blob(x + a * 1.7, y + 46, 60 + 36 * breath, 36 + 30 * breath, '#f0908a', { flat: true });
  }
  if (blow) {
    blob(x, y + 38, 40, 44, dark, { flat: true });
    for (const a of [-60, 0, 60]) path([[x + a, y - 60 - s * 12 % 3 * 14],
      [x + a * 1.5, y - 120 - s * 12 % 3 * 14]], 10, '#ffffff', { flat: true });
  }
  else if (wow) blob(x, y + 52, 40, 50, dark, { flat: true });
  else if (breath > 0.1) path([[x - 14, y + 44], [x, y + 40], [x + 14, y + 44]], 10, dark);
  else path([[x - 44, y + 32], [x - 22, y + 54], [x + 22, y + 54], [x + 44, y + 32]], 10, dark);
}
function flags() {
  const n = SAY.length, gap = min(130, 1200 / n), sway = 4 * sin(s * PI / 1.5);
  path([[-20, 0], [320, 44 + sway], [640, 60 + sway], [960, 44 + sway], [1300, 0]], 8, '#f6eedc');
  for (let i = 0; i < n; i++) {
    const x = 640 + (i - (n - 1) / 2) * gap, y = 58 + sway - sq((x - 640) / 640) * 66, w = gap * 0.44;
    if (SAY[i] === ' ') continue;
    shape([[x - w, y], [x + w, y], [x, y + w * 2.5]], ['#ffd45e', '#8fd0f0', '#f58ab0', '#a8e0a0'][i % 4],
      { turn: 0.06 * sin(s * PI + i) });
    words(SAY[i], x, y + w * 0.75, w * 1.05, '#3a2a5a');
  }
}

// ---- helpers. every scene has the same ones, and you can skip them ----
// 0 before time a, 1 after time b, and smooth in between
function slide(now, a, b) { const u = constrain((now - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }
