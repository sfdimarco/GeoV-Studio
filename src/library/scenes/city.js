//@ {"name":"city","title":"City at night","tags":["night","place"],"length":6,"best":["pixel","neon","paper"],"still":2.1}
const LOOK = 'pixel';       // @look
const SKY = '#232a63';      // @colour the sky
const LIGHT = '#ffd45e';    // @colour the lights in the windows
const CAR = '#e4564a';      // @colour the car
const AWAKE = 5;            // @number how many people are awake 0 to 10

let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(SKY);
  s = floor(t * 12 + 0.01) / 12 % 6;
  for (const [x, y] of [[60, 60], [240, 130], [420, 50], [560, 170], [700, 70], [1180, 90], [1240, 220],
    [860, 130]]) blob(x, y, 11, 11, '#fff0b8', { flat: true });
  blob(1010, 140, 150, 150, '#fff0c0'); blob(980, 120, 34, 30, '#dcc890'); blob(1036, 172, 26, 22, '#dcc890');
  for (const [x, w, h] of [[-20, 150, 330], [190, 130, 420], [520, 150, 360], [700, 120, 470], [930, 150, 330],
    [1190, 140, 430]]) shape(box(x, 610 - h, w, h), '#3b4690');
  tower(20, 190, 330, 3, '#6a5aa8', 1); tower(236, 230, 460, 4, '#4f7ab0', 2);
  tower(500, 170, 270, 3, '#8a5a98', 3);
  tower(706, 220, 390, 4, '#5a62b8', 4); tower(960, 280, 280, 5, '#4a8a98', 5);
  // two friends far apart say good night with their lamps
  friend(293, 236, s > 0.6 && s < 3.4 && !(s > 1 && s < 1.2) && !(s > 1.4 && s < 1.6), '#ff9ac0');
  friend(1128, 416, s > 1.8 && s < 5 && !(s > 2.3 && s < 2.5) && !(s > 2.7 && s < 2.9), '#9af0d0');

  shape(box(-40, 606, 1360, 40), '#8d96b8'); shape(box(-40, 636, 1360, 130), '#2c2f52');
  for (let x = 20; x < 1300; x += 180) path([[x, 694], [x + 80, 694]], 10, '#c9cfe6');
  for (const x of [170, 640, 1210]) {
    path([[x, 630], [x, 470], [x + 40, 450]], 14, '#1b1d3c'); blob(x + 48, 458, 46, 34, '#fff0c0');
  }
  car(t % 6 * 300 - 240, 676);
}
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// a tower full of windows. every window has its own bedtime
function tower(x, w, h, many, colour, seed) {
  shape(box(x, 610 - h, w, h), colour); shape(box(x - 8, 600 - h, w + 16, 24), colour);
  const gap = w / many;
  for (let i = 0; i < many; i++) for (let j = 0; j * 58 < h - 90; j++) {
    const bed = (seed * 0.37 + i * 0.618 + j * 0.271 + i * j * 0.173) % 1;
    const on = (s / 6 + bed) % 1 < AWAKE / 10;
    shape(box(x + gap * i + gap / 2 - 14, 650 - h + j * 58, 28, 34), on ? LIGHT : '#262b58', { flat: true });
  }
}
function friend(x, y, on, colour) {
  shape(box(x - 56, y - 56, 112, 112), '#f6eedc');
  shape(box(x - 46, y - 46, 92, 92), on ? colour : '#262b58', { flat: true });
  if (!on) return;
  // they wave
  path([[x + 18, y + 34], [x + 28, y - 14]], 13, '#1d1a33', { turn: 0.4 * sin(s * PI * 4) });
  blob(x - 6, y - 4, 42, 44, '#1d1a33', { flat: true });
  shape(box(x - 32, y + 22, 54, 24), '#1d1a33', { flat: true });
}
function car(x, y) {
  const me = puppet(x, y + 2 * sin(s * PI * 6), 1);
  // its light
  shape([[x + 108, y - 44], [x + 330, y - 66], [x + 330, y + 16], [x + 108, y - 22]], '#fff0a8',
    { flat: true });
  me.shape([[-70, -56], [-48, -112], [40, -112], [72, -56]], CAR);
  me.shape([[-46, -60], [-32, -98], [-2, -98], [-2, -60]], '#bfe6ff', { flat: true });
  // a dog enjoys the wind
  me.path([[36, -92], [2, -100], [-24, -92]], 18, '#7a4a34', { turn: 0.25 * sin(s * PI * 5) });
  me.blob(44, -92, 48, 42, '#c98650'); me.blob(66, -84, 32, 22, '#f6e6c8');
  me.blob(80, -90, 12, 10, '#1d1a33', { flat: true });
  me.blob(50, -98, 9, 11, '#1d1a33', { flat: true });
  me.shape([[-118, -56], [96, -60], [120, -40], [120, -8], [-118, -8]], CAR);
  me.path([[-112, -30], [112, -30]], 8, '#fff0d8');
  me.blob(110, -36, 20, 22, '#fff0a8', { flat: true });
  for (const a of [-66, 68]) {
    me.blob(a, -6, 54, 54, '#15172e'); me.path([[a, -6], [a + 15, -6]], 9, '#c9d3e6', { turn: t * PI * 3 });
  }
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
  };
}
