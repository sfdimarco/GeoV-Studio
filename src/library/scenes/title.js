//@ {"name":"title","title":"Title card","tags":["words"],"length":5,"best":["neon","paper","crayon"],"still":3.2}
const LOOK = 'neon';        // @look
const BACK = '#3b2f7e';     // @colour the background
const TITLE = 'MY MOVIE';   // @words the big words
const SMALL = 'a true story';   // @words the small words
const INK = '#ffd45e';      // @colour the big letters

let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(BACK);
  s = floor(t * 12 + 0.01) / 12 % 5;
  // slow sunbeams
  for (let i = 0; i < 12; i++) path([[640, 330], [1500, 330]], 90, '#4b3d98',
    { flat: true, turn: (i + s / 5) * PI / 6 });
  blob(640, 330, 460, 460, '#4b3d98', { flat: true });

  // some letters are fat and some are thin, so first find out how much room they need
  const room = [...TITLE].map(c => 'il.!1|I\''.includes(c) ? 0.42 : 'mwMW'.includes(c) ? 1.2 : c === ' ' ? 0.55 : 0.95);
  const all = room.reduce((a, b) => a + b, 0), size = min(210, 1120 / all), left = 640 - all * size / 2,
    right = 1280 - left;
  let x = left;
  room.forEach((w, i) => { letter(TITLE[i], x + w * size / 2, 285, size, i); x += w * size; });

  // a snail draws the line under the title
  const snail = -90 + t % 5 / 5 * 1500, from = lerp(left, right, slide(s, 4, 4.6)), to = min(snail - 50, right);
  if (to > from + 12) path([[from, 482], [(from + to) / 2, 476], [to, 482]], 18, '#f58ab0');
  slug(snail, 490);
  const pop = slide(s, 2.6, 2.9) - slide(s, 4.3, 4.6);
  if (pop > 0) words(SMALL, 640, 790 - 210 * pop - 24 * sin(pop * PI), min(72, 1500 / SMALL.length), '#f6eedc');
}
// each letter falls in, bounces, breathes a little, and jumps out at the end
function letter(c, x, y, size, i) {
  const u = s - 0.15 - i * 0.07, out = s - 4.25 - i * 0.03; if (u < 0 || c === ' ') return;
  let drop = u < 0.3 ? -520 * (1 - sq(u / 0.3)) : -90 * exp(-5 * (u - 0.3)) * abs(sin((u - 0.3) * 9)) + 5 * sin(s * PI + i);
  if (out > 0) drop += 200 * out - 2600 * sq(out);
  const turn = u < 0.3 ? 0.25 * (i % 2 ? 1 : -1) : 0.04 * sin(s * PI + i * 2);
  words(c, x + 8, y + drop + 12, size, '#17123c', { turn }); words(c, x, y + drop, size, INK, { turn });
}
function slug(x, y) {
  const step = 6 * sin(s * PI * 4), me = puppet(x, y, 0.9);
  me.shape([[-84 - step, 0], [-40, -22], [30, -26], [44, -74], [84, -76], [84 + step, -20], [60 + step, 0]],
    '#f6d8a8', { curvy: true });
  for (const a of [56, 78]) {
    me.path([[a, -70], [a + 8, -112 + step / 2]], 8, '#f6d8a8');
    me.blob(a + 9, -116 + step / 2, 24, 26, '#ffffff', { flat: true });
    me.blob(a + 13, -116 + step / 2, 11, 13, '#1d1a33', { flat: true });
  }
  me.path([[68, -42], [76, -36], [84, -40]], 6, '#7a3a2a');
  me.blob(-16, -58, 108, 100, '#5cc8c0'); me.blob(-14, -56, 66, 62, '#2f8a94');
  me.blob(-12, -54, 28, 26, '#ffd45e');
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
