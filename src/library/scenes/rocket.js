//@ {"name":"rocket","title":"Rocket launch","tags":["space","funny","night"],"length":6,"best":["paper","crayon","neon"],"still":3.5}
const LOOK = 'paper';       // @look
const SKY = '#2b2f6e';      // @colour the sky
const ROCKET = '#f6eedc';   // @colour the rocket
const FINS = '#e4564a';     // @colour the nose and fins
const GO = 'GO!';           // @words the word after 3, 2, 1

let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(SKY);
  s = floor(t * 12 + 0.01) / 12 % 6;
  for (const [x, y] of [[60, 80], [210, 200], [330, 60], [560, 60], [980, 370], [1010, 50], [1230, 210],
    [1180, 60], [90, 360]]) blob(x, y, 11, 11, '#fff0b8', { flat: true });
  blob(1120, 190, 150, 150, '#ffdf6e'); blob(1090, 170, 34, 30, '#eab94c'); blob(1146, 224, 26, 22, '#eab94c');
  shape([[-40, 520], [200, 470], [480, 510], [820, 440], [1100, 500], [1330, 450], [1330, 760], [-40, 760]],
    '#4a57a8', { curvy: true });

  // how high is the rocket? it speeds up as it goes, and slows down as it lands
  const high = s < 3 ? 0 : s < 4.7 ? 700 * sq(s - 3) : 1100 * sq(max(0, 5.6 - s) / 0.9);
  const shake = s > 2 && s < 3.1 ? 4 * sin(s * 40) : 0,
    dip = 16 * (slide(s, 2.6, 2.9) - slide(s, 3, 3.1) + slide(s, 5.5, 5.6) - slide(s, 5.7, 6));
  path([[196, 620], [196, 250]], 26, '#8d9ad6');
  for (const y of [300, 390, 480]) path([[196, y], [290 - 26 * slide(s, 2, 2.4) + 26 * slide(s, 5.6, 6), y]],
    18, '#8d9ad6');
  rocket(puppet(420 + shake, 590 - high + dip, 1), high, dip);
  shape([[-40, 610], [240, 590], [640, 600], [1000, 580], [1330, 610], [1330, 760], [-40, 760]], '#6fae5a',
    { curvy: true });
  // the launch pad is springy
  path([[290, 606 + dip], [550, 606 + dip]], 34, '#c9d3e6');
  for (let i = 0; i < 12; i++) puff(i, s - 2.7 - i * 0.05, 1);
  for (let i = 0; i < 8; i++) puff(i, s - 5.25, 0.5);
  dog(high);

  if (s < 3) words(3 - floor(s), 700, 230, s % 1 < 0.1 ? 290 : 240, '#ffdf6e');
  else if (s < 4.2) words(GO, 760, 220, min(s < 3.1 ? 230 : 190, 760 / GO.length), '#ffdf6e');
}
// one puff of smoke. they roll out to both sides and shrink away
function puff(i, age, much) {
  const u = age / (1.7 * much), z = floor(7 - 6 * u) / 6; if (u <= 0 || z < 0.4) return;
  blob(420 + (i % 2 ? 1 : -1) * (30 + i * 9 + 300 * much * (1 - sq(1 - u))), 610 - i % 3 * 34 - 40 * u, 130 * z,
    110 * z, i % 3 ? '#e6e9f5' : '#b9c2e0');
}
function rocket(me, high, dip) {
  const f = floor(s * 12) % 2 * 26, hot = high > 0 || (s > 2.5 && s < 3);
  if (hot) {
    me.shape([[-46, -40], [46, -40], [30, 60], [0, 130 + f], [-30, 60]], '#f2873c', { curvy: true });
    me.shape([[-24, -40], [24, -40], [0, 70 + f]], '#ffe27a', { curvy: true });
  }
  me.path([[-34, -26], [34, -26]], 40, '#8d9ad6');
  for (const k of [-1, 1]) me.shape([[k * 50, -190], [k * 130, -70], [k * 134, 0], [k * 50, -50]], FINS);
  me.shape([[0, -470], [66, -370], [92, -220], [64, -44], [-64, -44], [-92, -220], [-66, -370]], ROCKET,
    { curvy: true });
  me.shape([[0, -474], [40, -420], [64, -366], [0, -350], [-64, -366], [-40, -420]], FINS, { curvy: true });
  me.path([[0, -150], [0, -30]], 24, FINS); me.blob(0, -258, 122, 122, '#8d9ad6');
  me.blob(0, -258, 90, 90, '#1c2350', { flat: true });
  const y = -248 - dip + (high ? 6 : 0), shut = s % 2 < 0.17 || dip > 8;                  // the pilot
  me.blob(-24, y - 26, 26, 30, '#f7b7c8'); me.blob(24, y - 26, 26, 30, '#f7b7c8');
  me.blob(0, y, 74, 62, '#f7b7c8');
  for (const a of [-15, 15]) me.blob(a, y - 4, 11, shut ? 5 : 16, '#1d1a33', { flat: true });
  me.blob(0, y + 14, high ? 18 : 12, high ? 16 : 7, '#b03a5c', { flat: true });
}
// the dog has to stay behind. see what its ears and tail do
function dog(high) {
  const gone = slide(s, 3.7, 4.2) - slide(s, 4.8, 5), up = high ? 18 : 0, glad = s > 4.9 ? 1 : 0;
  const hop = glad * 46 * abs(sin((s - 4.9) * PI * 2.73)),
    wag = (1 - gone) * 0.35 * sin(s * PI * (glad ? 6 : 2));
  const me = puppet(840, 672 - hop, 0.92, 0, -1);
  me.path([[-56, -26], [-106, -40], [-128, -100]], 26, '#8a5638', { turn: wag });
  me.shape([[0, -200], [54, -130], [78, -40], [60, 0], [-60, 0], [-78, -40], [-54, -130]], '#c98650',
    { curvy: true });
  me.blob(6, -66, 84, 112, '#f6e6c8'); me.blob(-34, -4, 60, 34, '#f6e6c8'); me.blob(40, -4, 60, 34, '#f6e6c8');
  me.blob(0, -226 - up, 160, 140, '#c98650');
  for (const k of [-1, 1]) me.path([[k * 62, -274 - up], [k * 96, -240 - up], [k * 98, -186 - up]], 42,
    '#8a5638', { turn: k * (0.2 - gone * 0.3 + hop / 60) * -1 });
  me.blob(10, -202 - up * 1.6, 84, 62, '#f6e6c8');
  me.blob(12, -222 - up * 1.8, 32, 22, '#2b1a33', { flat: true });
  for (const a of [-30, 44]) {
    me.blob(a, -246 - up * 1.6, 22, s % 3 < 0.17 ? 5 : 28, '#1d1a33', { flat: true });
    if (s % 3 > 0.17) me.blob(a + 4, -254 - up * 1.8, 9, 10, '#ffffff', { flat: true });
  }
  if (glad) me.blob(12, -192 - up, 30, 24, '#d8506a', { flat: true });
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
