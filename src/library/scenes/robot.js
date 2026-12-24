//@ {"name":"robot","title":"Robot hello","tags":["character","funny"],"length":4,"best":["neon","paper","pixel"],"still":2}
const LOOK = 'neon';        // @look
const WALL = '#34407e';     // @colour the wall
const ROBOT = '#5cc8c0';    // @colour the robot
const SAY = 'HELLO';        // @words what it says
const TOP = 'antenna';      // @pick on its head: antenna, flower, bow

const GREY = '#c9d3e6', GOLD = '#f2a63c', LIGHT = '#fff0a0', PINK = '#f58ab0';
let s = 0;                  // the time, in 12 steps a second, like a real cartoon

function setup() { createCanvas(1920, 1080); }
function draw() {
  look(LOOK); page(WALL);
  s = floor(t * 12 + 0.01) / 12 % 4;
  blob(500, 360, 780, 740, '#5a6bb8', { flat: true });
  cog(74, 120, 78, s * PI / 6); cog(204, 48, 58, s * PI / -6);
  shape([[-40, 590], [1320, 590], [1320, 760], [-40, 760]], '#e0a05a');      // the floor
  robot(460, 650, 0.92, s, ROBOT);
  // the little one copies, half a second late
  robot(1040, 664, 0.46, (s + 3.5) % 4, PINK);
  if (s < 0.9 || s > 3.4) return;
  shape([[850, 210], [770, 296], [930, 250]], '#fff6e0'); blob(980, 170, 460, 190, '#fff6e0');
  words(SAY, 980, 172, min(90, 520 / SAY.length), '#2a2a5c');
}
function cog(x, y, r, a) {
  for (let i = 0; i < 6; i++) path([[x, y], [x + r + 24, y]], 30, '#8d9ad6', { turn: a + i * PI / 3 });
  blob(x, y, r * 2, r * 2, '#8d9ad6'); blob(x, y, r * 0.8, r * 0.8, WALL, { flat: true });
}
function robot(x, y, k, now, colour) {
  const up = slide(now, 0.5, 0.9) - slide(now, 3.1, 3.5);                    // is the arm up? 0 or 1
  const dip = slide(now, 0.2, 0.45) - slide(now, 0.5, 0.6);                  // first it dips, to get ready
  const wag = up * sin(now * PI * 3), hang = 1.5 + 0.14 * sin(now * PI);
  blob(x, y + 6 * k, 330 * k, 44 * k, '#1b2150', { flat: true });
  for (const a of [-1, 1]) {
    path([[x + a * 57 * k, y - 140 * k], [x + a * 57 * k, y - 30 * k]], 42 * k, GREY);
    blob(x + a * 66 * k, y - 16 * k, 116 * k, 54 * k, GOLD);
  }

  const me = puppet(x, y + (7 * sin(now * PI) + 16 * dip) * k, k, 0.1 * up + 0.03 * wag);
  const hand = me.bone(...me.bone(-118, -290, 100, 2.1, 34, GREY), 84, hang, 34, GREY);
  me.blob(...hand, 62, 62, GOLD);
  const arm = 1.1 + 0.4 * dip - 1.6 * up, elbow = me.bone(118, -290, 100, arm, 34, GREY);
  const waver = me.bone(...elbow, 92, arm - 0.6 * up + 0.5 * wag, 34, GREY);
  for (const f of [-0.7, 0, 0.7]) me.bone(...waver, 52, arm - 0.6 * up + 0.8 * wag + f, 20, GOLD);
  me.blob(...waver, 62, 62, GOLD);
  me.blob(0, -324, 60, 60, GREY); box(me, -218, 126, 102, colour); box(me, -214, 78, 62, '#f4ecd8');
  const b = (now * 1.5) % 1 < 0.25 ? 1.3 : 1;                                // its heart beats
  me.shape([[0, 32], [-34, -2], [-28, -28], [-10, -28], [0, -14], [10, -28], [28, -28],
    [34, -2]].map(([i, j]) => [i * b, j * b - 214]), '#ec5a68', { curvy: true });

  // the thing on its head swings behind
  const tx = -30 * wag;
  if (TOP === 'antenna') {
    me.path([[0, -550], [tx / 4, -600], [tx, -640]], 12, GREY); me.blob(tx, -640, 46, 46, '#ffd45e');
  }
  if (TOP === 'flower') {
    me.path([[0, -550], [tx, -630]], 12, '#58bb6c');
    for (let i = 0; i < 5; i++) me.blob(tx + 28 * cos(i * 1.257), -630 + 28 * sin(i * 1.257), 40, 40, PINK);
    me.blob(tx, -630, 34, 34, '#ffd45e');
  }
  if (TOP === 'bow') {
    me.blob(-46, -566, 90, 62, PINK); me.blob(46, -566, 90, 62, PINK); me.blob(0, -564, 38, 38, '#ffd45e');
  }
  me.blob(-166, -450, 46, 84, GOLD); me.blob(166, -450, 46, 84, GOLD);
  box(me, -452, 160, 104, colour); box(me, -446, 124, 72, '#1c2350');
  const shut = (now + 0.9) % 2 < 0.17, bad = now > 1.3 && now < 2.3 && [3, 4, 6, 8,
    11].includes(floor(now * 12) % 12);
  me.blob(-58, -464, 50, shut ? 8 : 62, LIGHT, { flat: true });
  // this eye flickers
  me.blob(58, -464, 50, shut || bad ? 8 : 62, bad ? '#e88a4a' : LIGHT, { flat: true });
  if (up > 0.5) me.blob(0, -406, 56, 34, LIGHT, { flat: true });
  else me.path([[-30, -412], [0, -400], [30, -412]], 9, LIGHT);
}
// a box with its corners cut off
function box(me, y, w, h, colour) {
  me.shape([[-1, -.8], [-.87, -1], [.87, -1], [1, -.8], [1, .8], [.87, 1], [-.87, 1],
    [-1, .8]].map(([i, j]) => [i * w, y + j * h]), colour);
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
    // an arm or a leg bone: it starts at a, b and points along "turn". it tells you where it ends
    bone(a, b, long, turn, w, c) {
      const [p, q] = at(a, b), r = turn + tip(b);
      path([[p, q], [p + long * k, q]], w * k, c, { turn: flip > 0 ? r : PI - r });
      return [a + long * cos(turn), b + long * sin(turn)];
    },
  };
}
