'use strict';
/* Všechny dokreslené obrázky. [šířka, výška, kresli(pero)], sprite(jméno) vrací <canvas>. */
const ART = {
  kvetina: [100, 100, p => {
    for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; p.shape(ell(50 + Math.cos(a) * 24, 50 + Math.sin(a) * 24, 19, 19, 9), '#e85bd0', { smooth: true }); }
    p.shape(ell(50, 50, 14, 14, 9), '#f6b21b', { smooth: true });
  }],
  srdce: [100, 100, p => p.shape([[50, 88], [22, 60], [8, 36], [18, 14], [38, 12], [50, 32], [62, 11], [84, 14], [92, 36], [76, 62]], '#f0334d', { w: 4 })],
  hvezda: [100, 100, p => {
    const a = [];
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 19 : 45, t = i * .6283 - 1.57; a.push([50 + Math.cos(t) * r, 53 + Math.sin(t) * r]); }
    p.shape(a, '#f7b500', { w: 4 });
  }],
  mesic: [100, 100, p => p.shape([[60, 6], [34, 14], [18, 36], [18, 64], [36, 86], [62, 94], [84, 84], [62, 78], [48, 62], [44, 42], [48, 22]], '#4a7fe0', { w: 4 })],
  houba: [100, 100, p => {
    p.shape([[39, 50], [61, 50], [64, 90], [36, 91]], '#e9cfa6', { w: 4 });
    p.shape([[8, 54], [14, 30], [34, 13], [60, 11], [84, 28], [93, 54], [50, 60]], '#d8362a', { w: 4 });
    for (const [x, y, r] of [[34, 34, 7], [60, 28, 6], [72, 45, 6]]) p.shape(ell(x, y, r, r, 8), null, { smooth: true, w: 2 });
  }],
  list: [100, 100, p => p.shape([[20, 84], [14, 50], [32, 22], [84, 10], [82, 48], [60, 76]], '#36a845', { w: 4 })
    .line([[10, 94], [40, 60], [68, 28]]).line([[40, 60], [38, 40]], { w: 2 }).line([[44, 56], [64, 54]], { w: 2 })],

  zajicek: [130, 150, p => {
    p.shape([[38, 60], [30, 30], [36, 6], [48, 10], [54, 34], [58, 56]], '#2e2b2b', { gap: 3, alpha: .9 });
    p.shape([[70, 56], [74, 28], [88, 8], [98, 16], [94, 40], [86, 62]], '#b9b3b8');
    p.shape(ell(64, 118, 34, 29, 12), '#d9d3da', { smooth: true });
    p.shape(ell(64, 74, 40, 32, 14), '#e8e4ea', { smooth: true, alpha: .4 });
    p.dot(50, 70, 4).dot(78, 69, 4).line([[58, 80], [64, 84], [70, 79]]).line([[64, 84], [64, 90]], { w: 2.5 }).line([[52, 90], [58, 95], [64, 90], [71, 95], [77, 89]], { w: 2.5, smooth: true });
    p.shape(ell(46, 141, 14, 8, 8), '#e8e4ea', { smooth: true }).shape(ell(82, 141, 14, 8, 8), '#e8e4ea', { smooth: true });
  }],
  liska: [150, 150, p => {
    p.shape([[96, 136], [126, 130], [142, 100], [134, 68], [120, 84], [114, 106], [92, 116]], '#f07a1e');
    p.shape([[38, 92], [92, 92], [104, 142], [28, 143]], '#f07a1e');
    p.shape([[24, 46], [18, 8], [48, 26], [80, 26], [110, 8], [106, 48], [92, 76], [64, 100], [38, 76]], '#f07a1e');
    p.shape([[28, 56], [50, 66], [64, 98], [40, 78]], null, { w: 2 }).shape([[101, 56], [80, 66], [66, 98], [90, 78]], null, { w: 2 });
    p.dot(48, 52, 4).dot(82, 51, 4).dot(65, 95, 6);
  }],
  mrkev: [110, 150, p => {
    for (const a of [[[50, 46], [26, 34], [18, 8], [40, 20]], [[58, 46], [74, 34], [94, 12], [72, 14]], [[46, 46], [46, 20], [58, 3], [64, 24], [62, 46]]]) p.shape(a, '#3cae48');
    p.shape([[26, 48], [54, 40], [84, 49], [80, 82], [64, 118], [52, 145], [42, 116], [28, 80]], '#f27c12', { w: 4 });
    p.line([[30, 66], [48, 69]], { w: 2.5 }).line([[78, 80], [62, 83]], { w: 2.5 }).line([[38, 98], [52, 100]], { w: 2.5 });
  }],
  lodka: [260, 90, p => {
    p.shape([[6, 14], [60, 24], [130, 27], [200, 23], [254, 12], [226, 62], [200, 82], [60, 83], [32, 62]], '#a8662b', { w: 4, angle: .05 });
    p.line([[20, 40], [130, 48], [238, 38]], { w: 2.5 }).line([[34, 62], [130, 67], [224, 60]], { w: 2.5 });
  }],
  strom: [150, 220, p => {
    p.shape([[62, 130], [88, 130], [90, 200], [102, 214], [50, 215], [60, 200]], '#8a5a2c');
    p.shape([[30, 140], [6, 108], [16, 76], [24, 38], [58, 8], [98, 10], [126, 40], [138, 76], [146, 112], [118, 144], [76, 152]], '#39a74a', { smooth: true, w: 4 });
  }],
  smrk: [120, 220, p => {
    p.shape(rect(50, 180, 20, 34), '#8a5a2c');
    p.shape([[60, 6], [84, 58], [74, 58], [98, 116], [84, 116], [112, 184], [8, 185], [36, 116], [22, 117], [46, 58], [36, 58]], '#1f8a4c', { w: 4 });
  }],
  slunce: [160, 160, p => {
    for (let i = 0; i < 12; i++) { const a = i * .5236; p.line([[80 + Math.cos(a) * 48, 80 + Math.sin(a) * 48], [80 + Math.cos(a) * 72, 80 + Math.sin(a) * 72]], { w: 5, ink: '#f5a800' }); }
    p.shape(ell(80, 80, 39, 39, 12), '#ffc400', { smooth: true });
    p.dot(68, 74, 4).dot(93, 74, 4).line([[64, 90], [80, 103], [96, 89]], { smooth: true });
  }],
  mrak: [190, 100, p => p.shape([[24, 84], [8, 62], [26, 42], [44, 44], [56, 10], [94, 6], [112, 34], [142, 20], [170, 38], [184, 70], [160, 90], [90, 94]], '#8fc7ee', { smooth: true, alpha: .4, angle: .1 })],
  dum: [160, 150, p => {
    p.shape(rect(28, 64, 104, 78), '#f6d88c', { w: 4 }).shape([[14, 68], [80, 10], [146, 66]], '#d8432f', { w: 4 });
    p.shape(rect(66, 98, 28, 44), '#9a5f2d').shape(rect(38, 78, 22, 20), '#9fd3f2').shape(rect(101, 78, 22, 20), '#9fd3f2');
  }],
  zamek: [420, 420, p => {
    const PK = '#f39ad8', V = '#8a6ad6';
    const vez = (x, y, w, h) => {
      const m = x + w / 2;
      p.shape(rect(x, y, w, h), PK, { w: 4 });
      p.line([[m, y - 80], [m + 1, y - 106]]).shape([[m, y - 106], [m + 28, y - 98], [m, y - 89]], '#f0334d', { w: 2.5 });
      p.shape([[x - 12, y + 3], [m, y - 80], [x + w + 12, y + 2]], V, { w: 4 });
      p.shape([[m - 10, y + 56], [m - 10, y + 34], [m, y + 22], [m + 10, y + 34], [m + 10, y + 56]], '#ffd84a');
    };
    vez(170, 115, 80, 150);
    /* cimbuří: 8 zubů */
    const u = 228 / 15, zuby = [];
    for (let i = 0; i < 8; i++) { const x = 96 + u * 2 * i; zuby.push([x, 222], [x, 204], [x + u, 204], [x + u, 222]); }
    p.shape([...zuby, [324, 410], [96, 410]], '#f7c6e8', { w: 4 });
    vez(36, 165, 72, 245); vez(312, 165, 72, 245);
    p.shape([[170, 410], [170, 334], [184, 304], [210, 291], [236, 304], [250, 334], [250, 410]], '#9a5f2d', { w: 4, angle: 1.57 });
    p.line([[210, 292], [210, 410]]).dot(200, 362, 4).dot(220, 362, 4);
    for (const x of [140, 280]) p.shape(ell(x, 262, 16, 20, 10), '#9fd3f2', { smooth: true }).line([[x, 245], [x, 280]], { w: 2 }).line([[x - 14, 262], [x + 14, 262]], { w: 2 });
  }],
  trava: [60, 40, p => { for (const [a, b, c] of [[10, 4, 14], [20, 16, 4], [30, 32, 8], [40, 48, 6], [48, 57, 16]]) p.line([[a, 38], [(a + b) / 2, 24], [b, c]], { ink: '#2c8f3c', smooth: true }); }],
};
const spriteCache = {};
function spriteZdroj(name, scale, seed = 0) {
  const key = `${name}/${scale}/${seed}`;
  if (!spriteCache[key]) {
    const [w, h, f] = ART[name], c = makeCanvas(w * scale, h * scale);
    f(new Pen(c.getContext('2d'), scale, seed || name.length * 97 + name.charCodeAt(1))); spriteCache[key] = c;
  }
  return spriteCache[key];
}
function sprite(name, scale = 2) {
  const s = spriteZdroj(name, scale), c = makeCanvas(s.width, s.height);
  c.getContext('2d').drawImage(s, 0, 0); c.className = 'sprite'; return c;
}
/* nakreslí obrázek do pozadí; x, y = střed dole */
function stamp(ctx, name, x, y, h, seed) {
  const [w0, h0] = ART[name], w = h * w0 / h0;
  ctx.drawImage(spriteZdroj(name, 2, seed), x - w / 2, y - h, w, h);
}

/* ---------- pozadí scén: c = razítka, p = pero, w × h = velikost, r = náhoda ---------- */
const BG = {
  obloha(c, w, h, dva = true) {
    const m = Math.min(w, h);
    stamp(c, 'slunce', w * .88, m * .27, m * .24);
    stamp(c, 'mrak', w * .22, m * .2, m * .13);
    if (dva && w > h) stamp(c, 'mrak', w * .56, m * .24, m * .16, 5);
  },
  louka(c, p, w, h, y, r) {
    p.shape([[-10, y + 8], [w * .25, y - 10], [w * .5, y + 6], [w * .78, y - 8], [w + 10, y + 6], [w + 10, h + 10], [-10, h + 10]], '#63bf55', { angle: -.25, gap: 7, alpha: .5 });
    for (let i = 0; i < w / 70; i++) stamp(c, 'trava', r() * w, y + 25 + r() * (h - y - 20), 18 + r() * 8);
  },
  uvod(c, p, w, h, r) {
    const m = Math.min(w, h), y = h * .74, sirka = w > h;
    BG.obloha(c, w, h, false); BG.louka(c, p, w, h, y, r);
    stamp(c, 'zamek', w * (sirka ? .78 : .72), y + 12, sirka ? h * .5 : m * .56);
    for (const [x, n] of [[.04, 'strom'], [.13, 'smrk'], [.97, 'smrk']]) stamp(c, n, w * x, y + m * .04, m * .3);
  },
  mapa(c, p, w, h, r) {
    p.shape([[12, 12], [w - 12, 14], [w - 14, h - 12], [13, h - 14]], '#9ad67c', { angle: -.4, gap: 8, alpha: .34 });
    const sirka = w > h * 1.2, P = mapaBody(w, h).map(([a, b]) => [a * w, b * h]), m = Math.min(w, h), s = Math.max(16, m * .05);
    const path = p.trace((sirka ? cestaSiroka : cesta)(P), { close: false, smooth: true });
    p.ink(path, s + 7); p.ink(path, s, '#f5dcae');
    for (const [a, b, n] of sirka ? [[.06, .42, 'strom'], [.16, .3, 'smrk'], [.36, .34, 'strom'], [.56, .4, 'smrk'], [.44, .97, 'smrk'], [.95, .97, 'strom'], [.68, .3, 'strom'], [.96, .5, 'smrk'], [.22, .97, 'smrk']] : [[.1, .36, 'strom'], [.46, .3, 'smrk'], [.93, .66, 'strom'], [.6, .96, 'smrk'], [.92, .93, 'smrk'], [.07, .64, 'smrk'], [.3, .2, 'strom'], [.46, .66, 'strom']]) stamp(c, n, a * w, b * h, m * .16);
    for (let i = 0; i < 14; i++) stamp(c, 'trava', 30 + r() * (w - 60), 50 + r() * (h - 70), 15);
    stamp(c, 'dum', P[0][0], P[0][1] - 4, m * .2); stamp(c, 'zamek', P[4][0], P[4][1] + m * .05, m * .34);
  },
  most(c, p, w, h) {
    const y = h * .62, e = h - y; BG.obloha(c, w, h);
    p.shape([[-40, y - 30], [w * .2, y - 84], [w * .42, y - 34], [w * .66, y - 92], [w + 40, y - 30], [w + 10, y + 30], [-10, y + 30]], '#a9dc8d', { alpha: .35, angle: -.5, gap: 7, smooth: true, w: 2 });
    p.shape([[w * .1, y], [w * .9, y], [w * .9, h + 10], [w * .1, h + 10]], '#8db8dd', { angle: .3, gap: 8, alpha: .28, w: 0 });
    for (let k = 0; k < 3; k++) { const a = []; for (let i = 0; i <= 12; i++) a.push([w * (.18 + i * .052), h - 16 - k * 24 + (i % 2 ? 5 : -5)]); p.line(a, { smooth: true, ink: '#2f6fb5' }); }
    p.shape([[-10, y], [w * .16, y], [w * .13, y + e * .3], [w * .153, y + e * .6], [w * .12, h + 10], [-10, h + 10]], '#b98350', { angle: 1.2, gap: 6 });
    p.shape([[w + 10, y], [w * .84, y], [w * .87, y + e * .35], [w * .845, y + e * .65], [w * .89, h + 10], [w + 10, h + 10]], '#b98350', { angle: 1.9, gap: 6 });
    p.shape([[-10, y - 4], [w * .165, y - 3], [w * .16, y + 14], [-10, y + 15]], '#4db34f', { angle: .1 });
    p.shape([[w + 10, y - 4], [w * .835, y - 3], [w * .84, y + 14], [w + 10, y + 15]], '#4db34f', { angle: .1 });
    stamp(c, 'strom', w * .95, y, Math.min(h * .3, w * .34)); stamp(c, 'smrk', w * .01, y, Math.min(h * .3, w * .3));
  },
  jezero(c, p, w, h, r) {
    p.shape(rect(-10, -10, w + 20, h + 20), '#58aee8', { angle: .12, gap: 8, alpha: .45, w: 0 });
    for (let i = 0; i < 16; i++) { const x = w * (.32 + r() * .28), y = h * (.05 + i * .06); p.line([[x, y], [x + 12, y - 6], [x + 24, y], [x + 36, y - 6], [x + 48, y]], { smooth: true, ink: '#2867b2', w: 2.5 }); }
    const L = [[-10, -10]], R = [[w + 10, -10]];
    for (let i = 0; i <= 8; i++) { const y = i * h / 8 * 1.02 - 4; L.push([w * (i % 2 ? .295 : .27), y]); R.push([w * (i % 2 ? .73 : .705), y]); }
    L.push([-10, h + 10]); R.push([w + 10, h + 10]);
    for (const b of [L, R]) p.shape(b, '#6cc25c', { angle: -.5, gap: 7, w: 4 });
    const m = Math.min(w, h);
    for (const [x, y, n] of [[.05, .2, 'strom'], [.21, .17, 'smrk'], [.95, .2, 'strom'], [.8, .17, 'smrk']]) stamp(c, n, w * x, h * y, m * .18);
    for (let i = 0; i < 12; i++) stamp(c, 'trava', w * (i % 2 ? .03 + r() * .2 : .77 + r() * .2), h * (.25 + r() * .73), 16);
  },
  brana(c, p, w, h, r) {
    const y = h * .9, n = Math.max(5, Math.round(w / 90)), u = w / (2 * n - 1);
    p.shape(rect(-10, h * .07, w + 20, h * .85), '#eeb3df', { angle: -1, gap: 8, alpha: .42, w: 4 });
    for (let i = 0; i < n; i++) p.shape(rect(i * 2 * u, h * .015, u, h * .06), '#eeb3df', { alpha: .42 });
    for (let i = 0; i < w * h / 16000; i++) { const x = r() * w, v = h * .1 + r() * h * .76; p.line([[x, v + 14], [x, v], [x + 34, v]], { ink: '#a8649a', w: 2 }); }
    BG.louka(c, p, w, h, y, r);
  },
  ples(c, p, w, h, r) {
    const m = Math.min(w, h), y = h * .72, n = 12; BG.obloha(c, w, h, false); BG.louka(c, p, w, h, y, r);
    stamp(c, 'zamek', w / 2, y + 14, Math.min(h * .6, w * 1.05));
    const oblouk = t => [w * t, 14 + Math.sin(t * Math.PI) * 34];
    p.line(Array.from({ length: n + 1 }, (_, i) => oblouk(i / n)), { smooth: true });
    for (let i = 0; i < n; i++) { const [x, v] = oblouk((i + .5) / n), s = Math.min(18, w / n * .36); p.shape([[x - s, v], [x + s, v], [x, v + s * 2]], ['#f0334d', '#f7b500', '#36a845', '#4a7fe0', '#e85bd0'][i % 5], { w: 2.5 }); }
    for (const x of [.06, .94]) stamp(c, 'strom', w * x, y + m * .05, m * .32);
  },
};
/* zastávky na mapě: domek, most, jezero, brána, zámek (podíl šířky a výšky) */
const MAPA = [[.16, .87], [.74, .76], [.24, .5], [.74, .46], [.74, .26]];
const cesta = P => [P[0], [(P[0][0] + P[1][0]) / 2, P[0][1]], P[1], [P[1][0] * 1.02, P[1][1] * .84], [(P[1][0] + P[2][0]) / 2, P[2][1] * 1.24], P[2], [P[2][0] * .95, P[2][1] * .76], [(P[2][0] + P[3][0]) / 2, P[3][1] * .86], P[3], P[4]];
const MAPA_SIROKA = [[.1, .84], [.31, .56], [.57, .72], [.83, .56], [.83, .34]];
const mapaBody = (w, h) => w > h * 1.2 ? MAPA_SIROKA : MAPA;
const cestaSiroka = P => [P[0], [P[0][0] * 2, P[0][1]], [P[1][0] * .8, P[1][1]], P[1], P[1], [P[1][0] * 1.25, P[1][1]], [P[2][0] * .86, P[2][1]], P[2], P[2], [P[2][0] * 1.15, P[2][1]], [P[3][0] * .97, P[3][1] * 1.12], P[3], P[4]];
