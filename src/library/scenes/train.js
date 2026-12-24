//@ {"name":"train","title":"Train on a bridge","tags":["place","funny"],"length":6,"best":["paper","ink","water"],"still":1}
const LOOK = 'paper';       // @look
const SKY = '#a8d8e8';      // @colour the sky
const TRAIN = '#d8484a';    // @colour the train
const SAY = 'TOOT!';        // @words what the whistle says
const WAGONS = 3;           // @number how many wagons 1 to 4

let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(SKY);
  s = floor(t * 12 + 0.01) / 12 % 6;
  shape([[-40, 470], [120, 330], [330, 450], [560, 300], [820, 460], [1060, 320], [1330, 440], [1330, 660],
    [-40, 660]], '#7fb0b8', { curvy: true });
  shape([[-40, 560], [200, 480], [480, 560], [800, 500], [1100, 560], [1330, 500], [1330, 700], [-40, 700]],
    '#6fae5a', { curvy: true });
  shape([[-40, 610], [1320, 610], [1320, 760], [-40, 760]], '#3a86b0');
  for (let i = 0; i < 6; i++) {
    const x = 60 + i * 230 + 24 * sin(s * PI / 1.5 + i);
    path([[x, 640 + i % 3 * 28], [x + 90, 640 + i % 3 * 28]], 9, '#a8d8e8', { flat: true });
  }
  duck(960 - 30 * sin(t * PI / 3), 690);

  // the train goes right across while nobody is looking, and comes back round
  const go = (t + 1.9) % 6, front = where(go);
  for (let i = 0; i < 16; i++) smoke(go - i * 0.36, where(i * 0.36) + 74);
  for (let i = WAGONS; i > 0; i--) wagon(front - 40 - i * 236, i);
  engine(front);
  if (s > 0.4 && s < 1.5) {
    blob(1050, 92, s < 0.5 ? 440 : 390, 140, '#fff6e0');
    words(SAY, 1050, 94, min(80, 460 / SAY.length), '#2a2a5c');
  }
  bridge();
}
const where = time => -260 + time * 440;
function bridge() {
  for (let x = 0; x < 1300; x += 256) {
    shape([[x - 34, 440], [x + 34, 440], [x + 46, 690], [x - 46, 690]], '#c98a5a');
    path([[x + 30, 540], [x + 66, 482], [x + 128, 458], [x + 190, 482], [x + 226, 540]], 34, '#c98a5a');
  }
  shape([[-40, 402], [1320, 402], [1320, 452], [-40, 452]], '#a8643c');
  path([[-20, 402], [1300, 402]], 16, '#f0d8a8');
}
function smoke(age, x) {
  const u = age / 1.9, z = floor(9 - 7 * u) / 8; if (u <= 0 || u >= 1) return;
  blob(x - 60 * u, 176 - 120 * u, 104 * z, 92 * z, '#ffffff');
  blob(x - 44 - 70 * u, 192 - 110 * u, 70 * z, 60 * z, '#e0e6f0');
}
function wheel(me, a, r) { me.blob(a, -r, r * 2, r * 2, '#2a2440'); me.path([[a, -r], [a + r * 0.72, -r]], 10,
  '#f0d8a8', { turn: t * PI * 4 }); }
function engine(x) {
  const me = puppet(x, 394 + 2 * sin(s * PI * 6), 1);
  me.path([[-150, -30], [150, -30]], 30, '#2a2440'); me.shape([[136, -46], [196, -6], [130, -6]], '#f0b43c');
  me.path([[74, -120], [74, -196]], 36, '#2a2440');
  me.shape([[44, -226], [104, -226], [92, -186], [56, -186]], '#f0b43c');
  me.path([[-60, -92], [118, -92]], 96, TRAIN); me.blob(134, -92, 60, 90, '#f0b43c');
  me.path([[10, -136], [10, -50]], 14, '#f0b43c');
  me.shape([[-164, -214], [-36, -214], [-36, -40], [-164, -40]], TRAIN);
  me.shape([[-138, -190], [-62, -190], [-62, -118], [-138, -118]], '#fff0c0', { flat: true });
  creature(me, -100, -136, '#c98650'); me.path([[-124, -172], [-76, -172]], 20, '#3a62b0');
  me.shape([[-184, -206], [-170, -238], [-28, -238], [-14, -206]], '#2a2440');
  wheel(me, -108, 40); wheel(me, -12, 32); wheel(me, 70, 32);
  const a = t * PI * 4;
  me.path([[-108 + 20 * cos(a), -36 + 20 * sin(a)], [70 + 20 * cos(a), -36 + 20 * sin(a)]], 12, '#c9d3e6');
}
function wagon(x, i) {
  const me = puppet(x, 394 + 2 * sin(s * PI * 6 + i), 1),
    colour = ['#f0b43c', '#4f8ab8', '#6fae5a', '#f0b43c'][i % 4], tall = i === min(3, WAGONS);
  me.path([[90, -36], [140, -36]], 12, '#2a2440');
  if (tall) giraffe(me);
  else for (const a of [-46, 40]) creature(me, a, -134, a > 0 ? '#f6eedc' : '#8d7ab8', a > 0);
  me.shape([[-100, -116], [100, -116], [92, -26], [-92, -26]], colour);
  me.path([[-100, -112], [100, -112]], 16, '#fff0d8');
  wheel(me, -56, 30); wheel(me, 56, 30);
}
function creature(me, a, b, fur, waving) {
  if (waving) me.path([[a + 20, b + 10], [a + 46, b - 20]], 14, fur, { turn: 0.4 * sin(s * PI * 4) });
  for (const k of [-17, 17]) me.blob(a + k, b - 24, 22, 26, fur); me.blob(a, b, 62, 58, fur);
  for (const k of [-6, 18]) me.blob(a + k, b - 4, 9, (s + a / 50 + 9) % 3 < 0.17 ? 4 : 13, '#1d1a33',
    { flat: true });
  me.path([[a, b + 12], [a + 7, b + 16], [a + 14, b + 12]], 5, '#1d1a33');
}
// too tall for the wagon, but very happy
function giraffe(me) {
  const w = 8 * sin(s * PI * 2), spot = '#b0703a', hide = '#f6cf6a';
  me.path([[-20, -90], [-10 + w / 3, -180], [10 + w, -262]], 46, hide);
  for (const [a, b] of [[-22, -140], [0, -180], [0, -224]]) me.blob(a + w / 3, b, 22, 24, spot, { flat: true });
  me.path([[-14, -128], [-70, -120], [-120, -132]], 20, '#d8484a', { turn: 0.25 * sin(s * PI * 4) });
  me.path([[-34, -130], [12, -130]], 24, '#d8484a');
  for (const k of [-12, 14]) { me.path([[w + k, -290], [w + k - 4, -326]], 8, spot); me.blob(w + k - 4, -328,
    17, 17, spot); } me.blob(w - 34, -288, 46, 22, hide, { turn: 0.4 });
  me.blob(10 + w, -274, 74, 60, hide); me.blob(46 + w, -260, 56, 42, '#fff0d0');
  me.blob(56 + w, -268, 8, 8, spot, { flat: true });
  me.blob(16 + w, -284, 13, (s + 1) % 3 < 0.17 ? 4 : 19, '#1d1a33', { flat: true });
}
function duck(x, y) {
  const me = puppet(x, y + 4 * sin(s * PI), 0.8, 0.08 * sin(s * PI), -1);
  me.shape([[-70, -40], [-30, -30], [30, -34], [54, -10], [30, 16], [-40, 16]], '#fff6e0', { curvy: true });
  me.blob(40, -62, 54, 52, '#fff6e0'); me.path([[62, -58], [84, -56]], 16, '#f2873c');
  me.blob(46, -68, 9, 12, '#1d1a33', { flat: true });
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
