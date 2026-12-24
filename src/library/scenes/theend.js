//@ {"name":"theend","title":"The end","tags":["words","cosy"],"length":7,"best":["crayon","paper","water"],"still":3.8}
const LOOK = 'crayon';      // @look
const SKY = '#f08a6a';      // @colour the sky
const CURTAIN = '#b8324a';  // @colour the curtains
const SAY = 'THE END';      // @words the last words

let s = 0;                  // the time, in 12 steps a second, like a real cartoon
function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(SKY);
  s = floor(t * 12 + 0.01) / 12 % 7;
  // the sun goes down while you watch
  const down = 190 * slide(s, 0.8, 6);
  blob(640, 380 + down, 420, 420, '#f7b070', { flat: true }); blob(640, 380 + down, 270, 270, '#ffe9a0');
  shape([[-40, 500], [240, 440], [520, 480], [820, 430], [1100, 480], [1330, 440], [1330, 760], [-40, 760]],
    '#9a5a8a', { curvy: true });
  shape([[-40, 610], [340, 540], [700, 510], [1000, 550], [1330, 610], [1330, 760], [-40, 760]], '#4a3a70',
    { curvy: true });

  const lean = slide(s, 2.4, 3.2), pop = slide(s, 1.9, 2.2);
  const tail = 0.3 * sin(s * PI * 2);
  pal(puppet(590, 560, 0.8, 0.04 * lean), '#2f2450', false, tail);
  pal(puppet(710, 560, 0.52, -0.42 * lean), '#5a3a6a', true, tail);
  // an arm around a friend
  if (lean > 0.1) path([[640, 460], [700, 472], [738, 500]], 30, '#2f2450', { turn: 0.5 - 0.5 * lean });
  if (pop > 0) words(SAY, 640, 170 - 30 * sin(pop * PI), min(130, 900 / SAY.length), '#fff6e0');

  // the mouse works the curtains with a rope
  const pull = slide(s, 0.4, 1.4) - slide(s, 5.2, 6.1);
  drape(1, pull); drape(-1, pull);
  for (let i = 0; i < 9; i++) blob(i * 160, 6, 190, 130,
    lerpColor(color(CURTAIN), color('#3a0a2a'), i % 2 * 0.2));
  path([[-20, 14], [1300, 14]], 26, '#ffd45e');
  shape([[-40, 650], [1320, 650], [1320, 760], [-40, 760]], '#8a5638');
  path([[-20, 652], [1300, 652]], 14, '#c98650');
  mouse(1130, 700, pull);
}
// one curtain. the folds near the middle move first, and the others follow
function drape(side, pull) {
  const dark = lerpColor(color(CURTAIN), color('#3a0a2a'), 0.35), edge = x => side > 0 ? x : 1280 - x;
  const swing = 14 * sin(s * 5) * exp(-3 * abs(s - (s < 3 ? 1.4 : 6.1))), e = 656 - 500 * pull + swing;
  shape([[edge(e - 720), -20], [edge(e), -20], [edge(e), 666], [edge(e - 720), 666]], CURTAIN);
  for (let i = 0; i < 6; i++) {
    const x = e * (1 - (i + 0.4) / 6.2) + swing * i / 4;
    path([[edge(x), -10], [edge(x), 640]], 16, dark, { flat: true });
  }
  path([[edge(e - 12), 640], [edge(e - 700), 640]], 20, '#ffd45e');
}
// two friends, seen from behind
function pal(me, colour, small, tail) {
  me.path([[small ? 60 : -70, -20], [small ? 120 : -130, -30], [small ? 140 : -150, -80]], 26, colour,
    { turn: tail });
  me.shape([[0, -210], [70, -170], [100, -70], [84, 20], [-84, 20], [-100, -70], [-70, -170]], colour,
    { curvy: true });
  if (small) for (const a of [-1, 1]) me.path([[a * 34, -300], [a * 50, -410 - 10 * a]], 42, colour);
  else for (const a of [-74, 74]) me.blob(a, -340, 70, 70, colour);
  me.blob(0, -270, 196, 170, colour);
}
function mouse(x, y, pull) {
  const me = puppet(x, y, 0.8, 0.12 * pull), sniff = s > 3.4 && s < 5 ? 1 : 0, fur = '#c9c3dc',
    hand = -150 + 60 * pull;
  path([[x + 60, -20], [x + 60, y - 40]], 9, '#ffd45e'); blob(x + 60, y - 180 + 90 * pull, 26, 34, '#ffd45e');
  me.path([[-40, -14], [-96, -10], [-120, -56]], 12, '#f0a0b0');
  me.blob(0, -56, 104, 116, fur); me.blob(4, -46, 62, 78, '#f6f0ff');
  for (const a of [-1, 1]) { me.blob(a * 46, -178, 74, 74, fur); me.blob(a * 46, -176, 44, 44, '#f0a0b0'); }
  me.blob(0, -132, 116, 96, fur); me.blob(6, -114, 20, 15, '#e8587a', { flat: true });
  for (const a of [-22, 32]) me.blob(a, -138, 15, sniff || s % 3 < 0.17 ? 5 : 21, '#1d1a33', { flat: true });
  me.path([[36, -80], [70, hand + 60], [76, hand]], 20, fur);
  // a hanky
  if (sniff) {
    me.shape([[-60, -120], [-10, -136], [4, -92], [-50, -70]], '#fff6e0', { turn: 0.15 * sin(s * PI * 4) });
    me.path([[-36, -70], [-50, -90], [-28, -104]], 20, fur);
  }
  else me.path([[-36, -76], [-62, -50]], 20, fur);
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
