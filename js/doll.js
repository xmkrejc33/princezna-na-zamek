'use strict';
/* Papírová panenka složená z naskenovaných kreseb.
   at = x, y levého horního rohu na panence, šířka, výška (jednotky = px náhledu skenu). */
const DOLL_W = 893;
const OBLECKY = {
  bacurky: { n: 'Bačkůrky', typ: 'boty', at: [347, 838, 78, 60] },
  boty: { n: 'Síťované boty', typ: 'boty', at: [346, 802, 80, 94] },
  kalhoty: { n: 'Zelené kalhoty', typ: 'dole', na: 'kalhoty_na', at: [300, 478, 172, 345] },
  kratasy: { n: 'Růžové kraťasy', typ: 'dole', na: 'kratasy_na', at: [326, 492, 128, 118] },
  tricko: { n: 'Tričko se zajíčkem', typ: 'nahore', at: [279, 349, 202, 182] },
  mikina: { n: 'Fialová mikina', typ: 'nahore', at: [316, 348, 170, 232] },
  saty_cervene: { n: 'Červené šaty', typ: 'saty', at: [200, 383, 520, 592] },
  saty_ruzove: { n: 'Růžové šaty', typ: 'saty', at: [112, 391, 425, 575] },
  lahev: { n: 'Lahev s vodou', typ: 'leva', at: [300, 545, 74, 155] },
  zezlo: { n: 'Žezlo s korunkou', typ: 'prava', at: [425, 345, 118, 295] },
};
const VRSTVY = ['boty', 'dole', 'nahore', 'saty', 'leva', 'prava'];
const IMG = {};
function loadImages() {
  const names = ['princezna', 'hvezda', ...Object.keys(OBLECKY), 'kalhoty_na', 'kratasy_na'];
  return Promise.all(names.map(n => new Promise((ok, ko) => { const i = new Image(); i.onload = ok; i.onerror = () => ko(new Error(n)); i.src = `assets/${n}.webp`; IMG[n] = i; })));
}
/* vykreslí princeznu v oblečení s bílým okrajem, jako vystřiženou z papíru */
function drawDoll(outfit, scale = 1) {
  const B = 12, H = outfit.saty ? 985 : 905, W = DOLL_W + 2 * B;
  const body = makeCanvas(W * scale, (H + 2 * B) * scale), b = body.getContext('2d');
  b.scale(scale, scale); b.translate(B, B); b.drawImage(IMG.princezna, 0, 0, 893, 910);
  for (const t of VRSTVY) {
    if (outfit.saty && (t === 'nahore' || t === 'dole')) continue;
    const id = outfit[t]; if (!id) continue;
    const o = OBLECKY[id]; b.drawImage(IMG[o.na || id], ...o.at);
  }
  const sil = makeCanvas(body.width, body.height), s = sil.getContext('2d');
  s.drawImage(body, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fff'; s.fillRect(0, 0, sil.width, sil.height);
  const out = makeCanvas(body.width, body.height), o = out.getContext('2d');
  for (let i = 0; i < 20; i++) o.drawImage(sil, Math.cos(i * .314) * 8 * scale, Math.sin(i * .314) * 8 * scale);
  o.drawImage(body, 0, 0); out.className = 'doll'; out.setAttribute('role', 'img'); out.setAttribute('aria-label', 'Princezna'); return out;
}
