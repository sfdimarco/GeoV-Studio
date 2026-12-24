
  // ---------- letters, drawn with a pen: M move, L line, E bit of a circle, Q bend, N new line ----------
  const PEN = {
    A: '7.2 M0 10 L3.6 0 L7.2 10 M1.3 6.7 L5.9 6.7', B: '6.1 M0 0 L3.2 0 E3.2 2.35 2.3 2.35 -90 90 L0 4.7 M3 4.7 L3.4 4.7 E3.4 7.35 2.7 2.65 -90 90 L0 10 L0 0', C: '7 N E3.9 5 3.9 5 -44 -316',
    D: '7 M0 0 L2.8 0 E2.8 5 4.2 5 -90 90 L0 10 L0 0', E: '5.6 M5.6 0 L0 0 L0 10 L5.6 10 M0 4.8 L4.6 4.8', F: '5.3 M5.3 0 L0 0 L0 10 M0 4.9 L4.4 4.9', G: '7.8 N E3.9 5 3.9 5 -44 -357 L4.8 5.2',
    H: '6.8 M0 0 L0 10 M6.8 0 L6.8 10 M0 4.8 L6.8 4.8', I: '0 M0 0 L0 10', J: '4.6 M4.6 0 L4.6 7.3 E2.3 7.3 2.3 2.7 0 165', K: '6.3 M0 0 L0 10 M6 0 L0 6 M2.3 3.9 L6.3 10', L: '5.2 M0 0 L0 10 L5.2 10',
    M: '8.4 M0 10 L0.7 0 L4.2 7 L7.7 0 L8.4 10', N: '6.8 M0 10 L0 0 L6.8 10 L6.8 0', O: '8 N E4 5 4 5 -90 270', P: '6.1 M0 10 L0 0 L3.2 0 E3.2 2.85 2.9 2.85 -90 90 L0 5.7', Q: '8 N E4 5 4 5 -90 270 M5 7.3 L7.8 10.6',
    R: '6.3 M0 10 L0 0 L3.2 0 E3.2 2.7 2.8 2.7 -90 90 L0 5.4 M3 5.4 L6.3 10', S: '6 N E3 2.5 2.7 2.5 -28 -270 E3 7.5 3 2.5 -90 152', T: '6.8 M0 0 L6.8 0 M3.4 0 L3.4 10', U: '6.8 M0 0 L0 6.6 E3.4 6.6 3.4 3.4 180 0 L6.8 0',
    V: '7 M0 0 L3.5 10 L7 0', W: '9.6 M0 0 L2.4 10 L4.8 2.6 L7.2 10 L9.6 0', X: '6.6 M0 0 L6.6 10 M6.6 0 L0 10', Y: '6.8 M0 0 L3.4 5 L6.8 0 M3.4 5 L3.4 10', Z: '6.4 M0 0 L6.4 0 L0 10 L6.4 10',
    a: '5.8 N E2.9 6.8 2.9 3.2 0 360 M5.8 3.6 L5.8 10', b: '5.8 M0 0 L0 10 N E2.9 6.8 2.9 3.2 180 540', c: '5.2 N E2.9 6.8 2.9 3.2 -45 -315', d: '5.8 N E2.9 6.8 2.9 3.2 0 360 M5.8 0 L5.8 10', e: '5.8 M0.1 6.7 L5.8 6.7 E2.9 6.8 2.9 3.2 0 -308',
    f: '3.7 N E3.6 2.3 1.9 2.2 -78 -180 L1.7 10 M0 3.8 L3.6 3.8', g: '5.8 N E2.9 6.8 2.9 3.2 0 360 M5.8 3.6 L5.8 10.4 E2.9 10.4 2.9 2.7 0 160', h: '5.4 M0 0 L0 10 M0 6.4 E2.7 6.4 2.7 2.8 180 360 L5.4 10', i: '0 M0 3.6 L0 10 M0 0.8 L0 1.1',
    j: '1.6 M1.6 3.6 L1.6 10.8 E0 10.8 1.6 2 0 100 M1.6 0.8 L1.6 1.1', k: '4.8 M0 0 L0 10 M4.5 3.6 L0 7.6 M1.8 6.1 L4.8 10', l: '0 M0 0 L0 10', m: '8.6 M0 3.6 L0 10 M0 6 E2.15 6 2.15 2.4 180 360 L4.3 10 M4.3 6 E6.45 6 2.15 2.4 180 360 L8.6 10',
    n: '5.4 M0 3.6 L0 10 M0 6.4 E2.7 6.4 2.7 2.8 180 360 L5.4 10', o: '6 N E3 6.8 3 3.2 -90 270', p: '5.8 M0 3.6 L0 13 N E2.9 6.8 2.9 3.2 180 540', q: '5.8 N E2.9 6.8 2.9 3.2 0 360 M5.8 3.6 L5.8 13', r: '3.4 M0 3.6 L0 10 M0 6.6 E2.9 6.6 2.9 3 180 282',
    s: '4.6 N E2.3 5.2 2.1 1.6 -25 -270 E2.3 8.4 2.3 1.6 -90 155', t: '3.6 M1.6 1 L1.6 8.2 E3.4 8.2 1.8 1.8 180 95 M0 3.8 L3.5 3.8', u: '5.4 M0 3.6 L0 7.2 E2.7 7.2 2.7 2.8 180 0 M5.4 3.6 L5.4 10', v: '5.2 M0 3.6 L2.6 10 L5.2 3.6',
    w: '7.6 M0 3.6 L1.9 10 L3.8 4.6 L5.7 10 L7.6 3.6', x: '5 M0 3.6 L5 10 M5 3.6 L0 10', y: '5.4 M0 3.6 L2.8 9.8 M5.4 3.6 L1.5 13', z: '4.8 M0 3.6 L4.8 3.6 L0 10 L4.8 10',
    0: '6.4 N E3.2 5 3.2 5 -90 270', 1: '2.4 M0 2 L2.4 0 L2.4 10', 2: '6 N E3 2.9 2.9 2.9 -170 28 L0 10 L6 10', 3: '5.8 N E2.8 2.5 2.5 2.5 -150 90 E2.8 7.4 3 2.6 -90 150', 4: '6.6 M4.8 10 L4.8 0 L0 7 L6.6 7', 5: '5.8 M5.3 0 L0.8 0 L0.4 4.6 E2.8 6.7 3 3.3 -140 140',
    6: '6 M4.7 0 Q0.8 3 0 7 N E3 7 3 3 180 540', 7: '5.8 M0 0 L5.8 0 L2 10', 8: '6 N E3 2.4 2.5 2.4 90 450 N E3 7.4 3 2.6 -90 270', 9: '6 N E3 3 3 3 0 360 M6 3 Q5.6 7.4 1.6 10',
    '.': '0 M0 9.7 L0 10', ',': '0.6 M0.6 9.5 L0 11.4', '!': '0 M0 0 L0 6.8 M0 9.7 L0 10', '?': '5 N E2.5 2.6 2.5 2.6 -170 62 Q2.5 5.4 2.5 6.9 M2.5 9.7 L2.5 10', "'": '0 M0 0 L0 2.2', '"': '1.8 M0 0 L0 2.2 M1.8 0 L1.8 2.2', '-': '3.6 M0 6 L3.6 6', '+': '5.4 M0 5.6 L5.4 5.6 M2.7 2.9 L2.7 8.3',
    ':': '0 M0 4.4 L0 4.7 M0 9.4 L0 9.7', '/': '4 M4 0 L0 10', '=': '4.8 M0 4.4 L4.8 4.4 M0 7 L4.8 7', '(': '2 N E3.4 5.4 3.4 6.4 -130 -230', ')': '2 N E-1.4 5.4 3.4 6.4 -50 50', '*': '4.4 M2.2 1 L2.2 5.4 M0.3 2.1 L4.1 4.3 M4.1 2.1 L0.3 4.3', '&': '7 M7 10 L1.6 3.6 E3 2 1.9 2 140 380 Q4.4 4.2 2 5.4 Q-0.6 7 0.6 8.8 Q2.6 11 5 8.8 L6.6 6'
  };
  function strokesOf(ch) {                           // one letter as lists of dots
    return always('pen' + ch, () => {
      const s = PEN[ch]; if (!s) return { w: ch === ' ' ? 3.2 : 0, S: [] };
      const T = s.split(' '), w = parseFloat(T[0]), S = []; let P = null, i = 1; const num = () => parseFloat(T[i++]);
      while (i < T.length) {
        const k = T[i][0]; T[i] = T[i].slice(1); if (k === 'N') { i++; P = null; continue; }
        if (k === 'M') { P = [[num(), num()]]; S.push(P); } else if (k === 'L') P.push([num(), num()]);
        else if (k === 'Q') { const a = P[P.length - 1], x = num(), y = num(), X = num(), Y = num(); for (let q = 1; q < 9; q++) { const u = q / 8, v = 1 - u; P.push([v * v * a[0] + 2 * u * v * x + u * u * X, v * v * a[1] + 2 * u * v * y + u * u * Y]); } }
        else { const x = num(), y = num(), a = num(), b = num(), f = num() * PI / 180, t = num() * PI / 180, n = max(4, ceil(abs(t - f) * 4)); if (!P) { P = []; S.push(P); } for (let q = 0; q <= n; q++) { const z = go(f, t, q / n), d = [x + a * cos(z), y + b * sin(z)], e = P[P.length - 1]; if (!e || hypot(e[0] - d[0], e[1] - d[1]) > 0.05) P.push(d); } }
      }
      return { w, S };
    });
  }
  // every letter of some writing, in the right place. size is how tall a capital is
  function writing(say, size, gap) {
    const k = size / 10, out = []; let x = 0; for (const ch of say) { const L = strokesOf(ch); out.push(L.S.map(s => s.map(p => [x + p[0] * k, p[1] * k]))); x += (L.w + gap) * k; }
    return { letters: out, w: max(1, x - gap * k) };
  }
  // letters for the pixel look: each sign is one row of five dots
  const BITS = {
    A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhf', H: 'hhhvhhh', I: 'e44444e', J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh', N: 'hhpljhh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u',
    T: 'v444444', U: 'hhhhhhe', V: 'hhhhha4', W: 'hhhllla', X: 'hha4ahh', Y: 'hha4444', Z: 'v1248gv', a: '00e1fhf', b: 'ggmphhu', c: '00egghe', d: '11djhhf', e: '00ehvge', f: '698s888', g: '00fhhhf1e', h: 'ggmphhh', i: '40c444e', j: '2062222ic', k: 'ggikoki', l: 'c44444e', m: '00qllll',
    n: '00mphhh', o: '00ehhhe', p: '00uhhhugg', q: '00fhhhf11', r: '00mpggg', s: '00fge1u', t: '88s8896', u: '00hhhjd', v: '00hhha4', w: '00hhlla', x: '00ha4ah', y: '00hhhhf1e', z: '00v248v', 0: 'ehjlphe', 1: '4c4444e', 2: 'eh1248v', 3: 'v2421he', 4: '26aiv22', 5: 'vgu11he', 6: '68guhhe', 7: 'v124888',
    8: 'ehhehhe', 9: 'ehhf12c', '.': '00000cc', ',': '0000cc48', '!': '4444404', '?': 'eh12404', "'": '448', '"': 'aa', '-': '000e', '+': '044v44', ':': '0cc0cc', '/': '01248g', '=': '00e0e', '(': '2444442', ')': '8444448', '*': '0aelea', '&': 'cic8lid'
  };
