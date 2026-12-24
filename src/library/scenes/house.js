//@ {"name":"house","title":"Spooky house","tags":["night","funny","place"],"length":6,"best":["neon","ink","paper"],"still":3.1}
const LOOK = 'neon';        // @look
const SKY = '#3a2a6a';      // @colour the sky
const EYES = '#ffe05a';     // @colour the eyes
const SAY = 'boo';          // @words what the ghost says
const LIVE = 5;             // @number how many things live inside 1 to 6

let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(SKY);
  s = floor(t * 12 + 0.01) / 12 % 6;
  blob(820, 230, 370, 370, '#fff0c0'); blob(900, 150, 60, 50, '#e6d29a'); blob(760, 110, 40, 34, '#e6d29a');
  for (let i = 0; i < 4; i++) bat(1080 + 90 * i % 260 + 60 * sin(t * PI / 3 + i * 2),
    120 + i * 74 + 30 * cos(t * PI / 1.5 + i), 0.6 + i % 2 * 0.3, i);
  shape([[-40, 640], [200, 600], [430, 520], [840, 520], [1080, 610], [1330, 640], [1330, 760], [-40, 760]],
    '#35305e', { curvy: true });
  tree(150, 640); tree(1190, 660, -1);
  home();
  // garden path
  path([[560, 540], [590, 620], [540, 760]], 90, '#8a78a8', { flat: true });
  for (const x of [250, 340, 860, 950, 1040]) path([[x, 690], [x + 6, 600]], 22, '#1c1836');
  path([[230, 640], [350, 630]], 14, '#1c1836');
  path([[850, 634], [1060, 646]], 14, '#1c1836');

  // the ghost creeps out, says its word, and frightens itself the most
  const out = slide(s, 1, 2) - slide(s, 4, 4.3), jump = s > 2.9 && s < 3.2 ? 30 : 0, eek = s > 3.6 && s < 4.4;
  if (out > 0) ghost(600 + 350 * out, 610 - 24 * out - jump + 8 * sin(s * PI * 2) + (eek ? 5 * sin(s * 40) : 0),
    eek);
  if (s > 2.9 && s < 3.7) words(SAY, 1040, 396, s < 3 ? 96 : 78, '#ffffff');
  path([[532, 640], [532, 470]], 12, '#1c1836'); path([[668, 640], [668, 470]], 12, '#1c1836');
}
function home() {
  const wall = '#6a5aa8', roof = '#2a2450';
  // the low part
  shape([[690, 560], [700, 330], [880, 330], [870, 560]], '#5a4c94');
  shape([[664, 340], [790, 220], [914, 336]], roof);
  shape([[404, 560], [386, 250], [700, 238], [684, 560]], wall);
  shape([[350, 262], [470, 130], [530, 24], [604, 126], [740, 244], [540, 236]], roof);
  path([[648, 200], [654, 80]], 44, roof);
  path([[530, 28], [530, -14]], 10, roof);
  shape([[532, -14], [580, 4], [532, 18]], '#e4564a', { turn: 0.2 * sin(s * PI * 2) });
  // the open door
  shape([[536, 566], [536, 430], [600, 396], [664, 430], [664, 566]], '#15122c', { curvy: false });
  const rooms = [[455, 330, 80, 92], [640, 320, 80, 92], [455, 476, 76, 84], [754, 398, 66, 74],
    [826, 500, 54, 64], [530, 176, 66, 66]];
  rooms.forEach(([x, y, w, h], i) => {
    shape([[x - w / 2 - 9, y - h / 2 - 9], [x + w / 2 + 12, y - h / 2 - 4], [x + w / 2 + 7, y + h / 2 + 9],
      [x - w / 2 - 12, y + h / 2 + 5]], '#c8bce6');
    shape([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]],
      '#15122c', { flat: true });
    if (i < LIVE) eyes(x, y, i);
  });
}
// they wake one by one, look about, and all stare when the ghost speaks
function eyes(x, y, i) {
  const awake = s > 0.2 + i * 0.3 && s < 5.9 - i * 0.12, blink = (s * 1 + i * 0.77) % 2 < 0.17,
    stare = s > 2.9 && s < 4.4;
  if (!awake) return;
  const z = stare ? 32 : 25, dx = stare ? (x > 740 ? -5 : 7) : 7 * sin(s * PI * 2 / 3 + i * 2),
    dy = stare ? 6 : 0;
  for (const a of [-17, 17]) {
    blob(x + a, y + i % 2 * 6, z, blink && !stare ? 5 : z + i % 3 * 5, EYES, { flat: true });
    if (!blink || stare) blob(x + a + dx, y + i % 2 * 6 + dy, 11, 14, '#15122c', { flat: true });
  }
}
function ghost(x, y, eek) {
  const me = puppet(x, y, 0.62, eek ? -0.2 : 0.08 * sin(s * PI)), w = 10 * sin(s * PI * 4), white = '#f6f4ff';
  me.shape([[0, -170], [58, -140], [72, -60], [80, 6 + w], [44, -10], [14, 8 - w], [-14, -10], [-46, 8 + w],
    [-80, 0 - w], [-72, -60], [-58, -140]], white, { curvy: true });
  for (const a of [-1, 1]) me.path([[a * 58, -84], [a * 92, eek ? -130 : -92 + w]], 28, white);
  for (const a of [-22, 22]) me.blob(a, -108, eek ? 30 : 20, eek ? 36 : 28, '#1d1a33', { flat: true });
  me.blob(0, -66, eek ? 34 : 18, s > 2.9 ? 32 : 12, '#1d1a33', { flat: true });
  for (const a of [-44, 44]) me.blob(a, -80, 24, 15, '#f5a0b8', { flat: true });
}
function bat(x, y, k, i) {
  const f = sin(s * PI * 4 + i) > 0 ? -30 : 16, me = puppet(x, y, k);
  for (const a of [-1, 1]) me.shape([[0, -10], [a * 40, -20 + f], [a * 92, f], [a * 66, 16 + f / 2],
    [a * 40, 8 + f / 3], [a * 18, 20]], '#1c1836');
  me.blob(0, 0, 40, 46, '#1c1836'); for (const a of [-8, 8]) me.blob(a, -6, 8, 9, EYES, { flat: true });
}
function tree(x, y, way = 1) {
  const c = '#1c1836';
  path([[x, y + 20], [x + 14 * way, y - 130], [x - 6 * way, y - 260], [x + 40 * way, y - 360]], 34, c);
  for (const [a, b, turn] of [[8, -150, -0.7], [0, -230, -2.5], [10, -290, -0.2]]) path([[x + a * way, y + b],
    [x + a * way + 60, y + b - 16], [x + a * way + 110, y + b + 6]], 16, c,
      { turn: (way > 0 ? turn : PI - turn) + 0.03 * sin(s * PI) });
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
