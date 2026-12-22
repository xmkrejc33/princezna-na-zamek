'use strict';
const app = document.querySelector('#app');
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null)); return e; };
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const NAZEV = { kvetina: 'květina', srdce: 'srdce', hvezda: 'hvězda', mesic: 'měsíc', houba: 'houba', list: 'list', zajicek: 'zajíček', liska: 'liška', mrkev: 'mrkev' };

/* ---------- uložený stav ---------- */
const KEY = 'princezna-na-zamek';
const VYCHOZI = { nahore: 'tricko', dole: 'kratasy' };
const stav = { hotovo: 0, oblek: { ...VYCHOZI }, zvuk: true };
try {
  const s = JSON.parse(localStorage.getItem(KEY)) || {};
  stav.hotovo = Math.min(3, Math.max(0, s.hotovo | 0)); stav.zvuk = s.zvuk !== false;
  for (const t of VRSTVY) { const id = (s.oblek || {})[t]; if (id && OBLECKY[id] && OBLECKY[id].typ === t) stav.oblek[t] = id; }
} catch (e) { /* poškozený nebo nedostupný stav: začne se od začátku */ }
Zvuk.on = stav.zvuk;
const uloz = () => { try { localStorage.setItem(KEY, JSON.stringify(stav)); } catch (e) { /* soukromý režim */ } };

/* ---------- společné části scén ---------- */
let gen = 0, naZmenu = null;
/* po odchodu ze scény se její čekající animace zastaví */
const ziva = () => { const g = gen; return () => g === gen; };
function tlacitko(text, barva, fn, cls = '') {
  const b = el('button', 'btn ' + cls, text); b.type = 'button'; b.style.setProperty('--c', barva);
  b.onclick = () => { Zvuk.klik(); fn(); }; return b;
}
function scena(cls, { nadpis, text, zpet, pomoc } = {}) {
  gen++; naZmenu = null; document.querySelectorAll('.dialog,.letici').forEach(e => e.remove());
  const s = el('main', 'scena ' + cls), bg = el('canvas', 'bg'), stage = el('div', 'stage', bg);
  let info = null;
  if (nadpis) {
    info = el('p', 'info', text || ''); info.setAttribute('aria-live', 'polite');
    const zv = tlacitko('', '#bfe3f7', () => { Zvuk.on = stav.zvuk = !Zvuk.on; uloz(); popis(); }, 'maly');
    const popis = () => { zv.textContent = Zvuk.on ? 'Zvuk: ano' : 'Zvuk: ne'; }; popis();
    s.append(el('header', 'lista', tlacitko('Zpět', '#f6d88c', zpet, 'maly'), el('div', 'texty', el('h1', '', nadpis), info),
      el('div', 'vpravo', pomoc ? tlacitko('Poradit', '#ffe06b', pomoc, 'maly') : null, zv)));
  }
  s.append(stage); app.replaceChildren(s); return { s, stage, bg, info };
}
/* pozadí se kreslí přesně na velikost plochy a po otočení telefonu znovu */
function pozadi(stage, bg, jmeno, potom) {
  let pw = 0, ph = 0;
  const kresli = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h || (w === pw && h === ph)) return;
    pw = w; ph = h;
    const d = Math.min(2, window.devicePixelRatio || 1); bg.width = w * d; bg.height = h * d;
    const c = bg.getContext('2d');
    /* pero i razítka dostávají souřadnice v CSS pixelech */
    BG[jmeno]({ drawImage: (i, x, y, a, b) => c.drawImage(i, x * d, y * d, a * d, b * d) }, new Pen(c, d, 11), w, h, rng(21));
    if (potom) potom();
  };
  naZmenu = kresli; kresli();
}
let casovac;
addEventListener('resize', () => { clearTimeout(casovac); casovac = setTimeout(() => naZmenu && naZmenu(), 150); });

const princezna = (cls = '') => el('div', 'figurka ' + cls, drawDoll(stav.oblek, .75));
const klid = matchMedia('(prefers-reduced-motion: reduce)');
async function jdi(fig, kf, ms) {
  fig.classList.add('jde');
  try { await fig.animate(kf, { duration: klid.matches ? Math.min(ms, 500) : ms, easing: 'linear', fill: 'forwards' }).finished; } catch (e) { /* scéna skončila */ }
  fig.classList.remove('jde');
}
function tres(e) { e.classList.remove('tres'); void e.offsetWidth; e.classList.add('tres'); }
function konfety(kolik) {
  const c = el('div', 'letici'); c.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < kolik; i++) {
    const k = i % 4 ? sprite(pick(['kvetina', 'srdce', 'hvezda', 'mesic']), 1) : IMG.hvezda.cloneNode();
    k.className = 'konfeta';
    k.style.cssText = `left:${Math.random() * 100}%;width:${18 + Math.random() * 24}px;animation-delay:${Math.random() * 1.6}s;animation-duration:${2.4 + Math.random() * 2}s`;
    c.append(k);
  }
  document.body.append(c); setTimeout(() => c.remove(), 6500);
}
function levelHotov(n, text) {
  const prvni = stav.hotovo < n; stav.hotovo = Math.max(stav.hotovo, n); uloz(); Zvuk.vyhra(); konfety(18);
  const b = n === 3 ? tlacitko('Do zámku!', '#ff9bd8', konec) : tlacitko('Jít dál', '#8fdc7c', () => mapa(prvni));
  const d = el('div', 'dialog', el('div', 'papir', el('h2', '', 'Výborně!'), el('p', '', text), b));
  d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); document.body.append(d); b.focus({ preventScroll: true });
}

/* ---------- úvod ---------- */
function uvod() {
  const { stage, bg } = scena('uvod');
  const rada = el('div', 'rada', tlacitko(stav.hotovo ? 'Pokračovat' : 'Hrát', '#8fdc7c', () => stav.hotovo ? mapa() : satnik(), 'velky'));
  if (stav.hotovo) rada.append(tlacitko('Začít znovu', '#f6d88c', () => { stav.hotovo = 0; stav.oblek = { ...VYCHOZI }; uloz(); satnik(); }));
  stage.append(el('h1', 'titul', 'Princezna', el('small', '', 'a cesta na zámek')), princezna('houpe'), rada);
  pozadi(stage, bg, 'uvod');
}

/* ---------- oblékání ---------- */
function satnik() {
  const { stage } = scena('satnik', { nadpis: 'Obleč princeznu', text: 'Klepni na obleček, nebo ho na princeznu přetáhni.', zpet: uvod });
  const fig = el('div', 'panenka'), skrin = el('div', 'skrin'), karty = {}, k = stav.oblek;
  const podSaty = t => t === 'nahore' || t === 'dole';
  const obleceno = id => { const t = OBLECKY[id].typ; return k[t] === id && !(k.saty && podSaty(t)); };
  const obnov = () => {
    fig.replaceChildren(drawDoll(k));
    for (const id in karty) { karty[id].classList.toggle('ma', obleceno(id)); karty[id].setAttribute('aria-pressed', obleceno(id)); }
  };
  const prepni = (id, jenOblect) => {
    const t = OBLECKY[id].typ;
    if (obleceno(id)) {
      if (jenOblect) return;
      if (podSaty(t)) return tres(karty[id]); /* tričko a spodní díl se jen mění za jiné */
      delete k[t];
    } else { if (podSaty(t)) delete k.saty; k[t] = id; }
    uloz(); Zvuk.dobre(); obnov();
  };
  for (const id of ['saty_cervene', 'saty_ruzove', 'tricko', 'mikina', 'kalhoty', 'kratasy', 'bacurky', 'boty', 'zezlo', 'lahev']) {
    const i = IMG[id].cloneNode(); i.alt = ''; i.draggable = false;
    const b = karty[id] = el('button', 'karta', i, el('span', '', OBLECKY[id].n)); b.type = 'button';
    /* klepnutí i přetažení */
    let od = null, duch = null, tazeno = false;
    const uklid = () => { if (duch) duch.remove(); duch = od = null; };
    b.onpointerdown = e => { if (e.button) return; od = [e.clientX, e.clientY]; tazeno = false; try { b.setPointerCapture(e.pointerId); } catch (x) { /* ukazatel už neexistuje */ } };
    b.onpointermove = e => {
      if (!od) return;
      if (!duch && Math.hypot(e.clientX - od[0], e.clientY - od[1]) > 10) {
        duch = i.cloneNode(); duch.className = 'duch'; document.body.append(duch); tazeno = true;
      }
      if (duch) { duch.style.left = e.clientX + 'px'; duch.style.top = e.clientY + 'px'; }
    };
    b.onpointerup = e => {
      if (duch) { const r = fig.getBoundingClientRect(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) prepni(id, true); }
      uklid();
    };
    b.onpointercancel = uklid;
    b.onclick = e => { if (tazeno && e.detail) { tazeno = false; return; } prepni(id); };
    skrin.append(b);
  }
  stage.append(fig, el('div', 'policka', skrin, tlacitko('Hotovo, jdeme na zámek!', '#8fdc7c', () => mapa(), 'velky'))); obnov();
}

/* ---------- mapa ---------- */
const LEVELY = [['Rozbitý most', () => most()], ['Převozník', () => jezero()], ['Zámecká brána', () => brana()]];
async function mapa(prisla = false) {
  const z = stav.hotovo;
  const { stage, bg } = scena('mapa', { nadpis: 'Cesta na zámek', text: z < 3 ? `Další zastávka: ${LEVELY[z][0]}` : 'Cesta je volná, vyber si zastávku!', zpet: satnik });
  const zije = ziva(), fig = princezna(), kde = i => { const [x, y] = mapaBody(stage.clientWidth, stage.clientHeight)[i]; return { left: x * 100 + '%', top: y * 100 + '%' }; };
  const zastavky = LEVELY.map(([n, go], i) => {
    const b = el('button', 'zastavka ' + (i < z ? 'hotova' : i > z ? 'zamcena' : 'dalsi'), el('b', '', String(i + 1)), el('span', '', n));
    b.type = 'button'; Object.assign(b.style, kde(i + 1)); b.disabled = i > z; b.onclick = () => { Zvuk.klik(); go(); }; stage.append(b); return b;
  });
  if (z === 3) stage.append(tlacitko('Do zámku!', '#ff9bd8', konec, 'dozamku'));
  Object.assign(fig.style, kde(prisla ? z - 1 : z)); stage.append(fig);
  /* naležato a nastojato má mapa jiné rozložení */
  pozadi(stage, bg, 'mapa', () => { zastavky.forEach((b, i) => Object.assign(b.style, kde(i + 1))); fig.getAnimations().forEach(a => a.cancel()); Object.assign(fig.style, kde(z)); });
  if (prisla) Object.assign(fig.style, kde(z - 1));
  if (prisla) { await wait(350); if (!zije()) return; await jdi(fig, [kde(z - 1), kde(z)], 1500); Object.assign(fig.style, kde(z)); }
}

/* ---------- 1. level: doplň řadu na mostě ---------- */
const VZORY = [['AB', [3, 5]], ['ABC', [3, 5, 6]], ['AAB', [3, 4, 5, 6]], ['ABB', [3, 4, 5, 6]], ['ABAC', [4, 5, 6, 7]]];
function most() {
  const START = '17%'; let kolo = 0, reseni = [], mezery = [], hraje = false;
  const { s, stage, bg, info } = scena('most', {
    nadpis: '1. Rozbitý most', zpet: () => mapa(), pomoc: () => {
      if (!hraje) return;
      const x = reseni[mezery[0]], b = tray.querySelector(`[data-s="${x}"]`); tres(b); b.classList.add('napoveda');
      info.textContent = `Řekni si řadu nahlas od začátku. Teď patří ${NAZEV[x]}.`;
    }
  });
  const zije = ziva(), fig = princezna('chodec'), prkna = el('div', 'prkna'), tray = el('div', 'zasobnik');
  stage.append(prkna, fig); s.append(tray); pozadi(stage, bg, 'most');
  const oznac = () => [...prkna.children].forEach((p, i) => p.classList.toggle('ted', i === mezery[0]));
  const start = async () => {
    const [v, m] = VZORY[kolo < 2 ? kolo : 2 + (Math.random() * 3 | 0)], sada = shuffle(['kvetina', 'houba', 'srdce', 'hvezda', 'list']);
    reseni = Array.from({ length: 8 }, (_, i) => sada['ABC'.indexOf(v[i % v.length])]); mezery = [...m];
    prkna.replaceChildren(...reseni.map((x, i) => mezery.includes(i) ? el('div', 'prkno dira') : el('div', 'prkno', sprite(x))));
    tray.replaceChildren(...shuffle(sada.slice(0, kolo ? 4 : 3)).map(x => {
      const b = el('button', 'volba', sprite(x)); b.type = 'button'; b.dataset.s = x; b.setAttribute('aria-label', NAZEV[x]); b.onclick = () => dej(x, b); return b;
    }));
    info.textContent = `Most ${kolo + 1} ze 3: Který obrázek chybí?`; oznac();
    await jdi(fig, [{ left: '-30%' }, { left: START }], 900); if (zije()) hraje = true;
  };
  const dej = async (x, b) => {
    if (!hraje) return;
    tray.querySelectorAll('.napoveda').forEach(e => e.classList.remove('napoveda'));
    if (x !== reseni[mezery[0]]) { Zvuk.spatne(); tres(b); info.textContent = 'Tenhle sem nepatří. Podívej se, jak se obrázky opakují.'; return; }
    const p = prkna.children[mezery.shift()]; Zvuk.dobre(); p.classList.remove('dira'); p.append(sprite(x)); p.classList.add('nove'); oznac();
    if (mezery.length) { info.textContent = 'Správně! A co patří sem?'; return; }
    hraje = false; info.textContent = 'Most je celý, princezna může přejít!'; await wait(500); if (!zije()) return;
    await jdi(fig, [{ left: START }, { left: '125%' }], 2600); if (!zije()) return;
    if (++kolo < 3) start(); else levelHotov(1, 'Všechny mosty drží a princezna je na druhé straně.');
  };
  start();
}

/* ---------- 2. level: liška, zajíček a mrkev ---------- */
const ZVERE = ['liska', 'zajicek', 'mrkev'];
/* p = břeh každého z nich, b = břeh, kde je princezna; vrací dvojici, která nesmí zůstat sama */
const potiz = (p, b) => p[1] === b ? null : p[0] === p[1] ? [0, 1] : p[1] === p[2] ? [1, 2] : null;
/* koho vzít teď, aby to vyšlo nejkratší cestou (-1 = nikoho) */
function dalsiTah(poz, b) {
  const klic = (p, b) => p.join('') + b, byl = new Set([klic(poz, b)]); let fronta = [[poz, b, null]];
  while (fronta.length) {
    const dalsi = [];
    for (const [p, b, prvni] of fronta) {
      if (p.every(x => x === 1)) return prvni;
      for (const i of [-1, 0, 1, 2]) {
        if (i >= 0 && p[i] !== b) continue;
        const np = p.map((x, j) => j === i ? 1 - b : x), nb = 1 - b;
        if (potiz(np, nb) || byl.has(klic(np, nb))) continue;
        byl.add(klic(np, nb)); dalsi.push([np, nb, prvni === null ? i : prvni]);
      }
    }
    fronta = dalsi;
  }
  return null;
}
function jezero() {
  const UVOD = 'Převez všechny na druhý břeh. Do loďky si princezna vezme jen jednoho.';
  let poz = [0, 0, 0], b = 0, vez = -1, jede = false;
  const { s, stage, bg, info } = scena('jezero', {
    nadpis: '2. Převozník', text: UVOD, zpet: () => mapa(), pomoc: () => {
      if (jede) return;
      const t = dalsiTah(poz, b);
      if (t < 0) { info.textContent = 'Teď pluj zpátky sama, s prázdnou loďkou.'; tres(pluj); }
      else if (t === vez) { info.textContent = 'Loďka je připravená, můžeš odplout.'; tres(pluj); }
      else { info.textContent = `Na řadě je ${NAZEV[ZVERE[t]]}.`; tres(zv[t]); }
    }
  });
  const zije = ziva(), lod = el('div', 'lod', princezna(), sprite('lodka'));
  const zv = ZVERE.map((z, i) => { const e = el('button', 'zvire', sprite(z)); e.type = 'button'; e.setAttribute('aria-label', NAZEV[z]); e.onclick = () => nastup(i); return e; });
  const pluj = tlacitko('Odplout', '#8fdc7c', () => plav(), 'velky');
  stage.append(lod, ...zv); s.append(el('div', 'zasobnik', el('p', 'pravidla', 'Bez princezny nesmí zůstat spolu liška a zajíček. A taky ne zajíček a mrkev.'), pluj)); pozadi(stage, bg, 'jezero');
  const ukaz = () => {
    const x = b ? 59 : 41; lod.style.left = x + '%';
    zv.forEach((e, i) => { const v = vez === i; e.style.left = v ? `calc(${x}% + var(--lod) * .27)` : poz[i] ? '87%' : '13%'; e.style.top = v ? 'calc(58% + var(--lod) * .06)' : [32, 58, 84][i] + '%'; e.classList.toggle('vlodi', v); });
  };
  const nastup = i => {
    if (jede) return;
    if (poz[i] !== b) { Zvuk.spatne(); tres(zv[i]); info.textContent = 'Loďka je na druhém břehu.'; return; }
    Zvuk.klik(); vez = vez === i ? -1 : i; info.textContent = vez < 0 ? UVOD : `V loďce je ${NAZEV[ZVERE[i]]}. Můžete vyplout.`; ukaz();
  };
  const plav = async () => {
    if (jede) return;
    const np = poz.map((x, i) => i === vez ? 1 - b : x), h = potiz(np, 1 - b);
    if (h) { Zvuk.spatne(); info.textContent = `Počkej! ${h[0] ? 'Zajíček by snědl mrkev' : 'Liška by honila zajíčka'}. Zkus to jinak.`; h.forEach(i => tres(zv[i])); return; }
    jede = true; poz = np; b = 1 - b; ukaz(); await wait(1500); if (!zije()) return;
    vez = -1; ukaz();
    if (poz.every(x => x === 1)) { await wait(800); if (zije()) levelHotov(2, 'Liška, zajíček i mrkev jsou v pořádku na druhém břehu.'); return; }
    info.textContent = b ? 'Připluli jste. Co teď?' : 'Loďka je zpátky. Koho vezmeš teď?'; jede = false;
  };
  ukaz();
}

/* ---------- 3. level: obrázkové sudoku 4×4 ---------- */
const konflikt = (g, i, v) => g.some((x, j) => j !== i && x === v && ((j >> 2) === (i >> 2) || (j & 3) === (i & 3) || ((j >> 3) === (i >> 3) && ((j & 3) >> 1) === ((i & 3) >> 1))));
function pocetReseni(g, max = 2) {
  const i = g.indexOf(-1); if (i < 0) return 1;
  let n = 0;
  for (let v = 0; v < 4 && n < max; v++) if (!konflikt(g, i, v)) { const h = [...g]; h[i] = v; n += pocetReseni(h, max - n); }
  return n;
}
/* náhodné zadání, které má vždy právě jedno řešení */
function noveSudoku(prazdnych = 8) {
  const a = shuffle([0, 1, 2, 3]), zaklad = [0, 1, 2, 3, 2, 3, 0, 1, 1, 0, 3, 2, 3, 2, 1, 0], poradi = () => [...shuffle([0, 1]), ...shuffle([2, 3])], r = poradi(), s = poradi();
  const cele = zaklad.map((_, i) => a[zaklad[r[i >> 2] * 4 + s[i & 3]]]), g = [...cele]; let n = 0;
  for (const i of shuffle([...g.keys()])) { if (n === prazdnych) break; g[i] = -1; if (pocetReseni(g) === 1) n++; else g[i] = cele[i]; }
  return { cele, g };
}
function brana() {
  const UVOD = 'V každém řádku, sloupci i čtverci smí být každý obrázek jen jednou.';
  const ZN = ['srdce', 'hvezda', 'mesic', 'kvetina'], { cele, g } = noveSudoku(), dane = g.map(v => v >= 0); let vyb = g.indexOf(-1), konecne = false;
  const { s, stage, bg, info } = scena('brana', {
    nadpis: '3. Zámecká brána', text: UVOD, zpet: () => mapa(), pomoc: () => {
      if (konecne) return;
      const spatne = g.findIndex((v, j) => v >= 0 && v !== cele[j]); if (spatne >= 0) vyb = spatne; else if (g[vyb] >= 0) vyb = g.indexOf(-1);
      kresli(); info.textContent = `Sem patří ${NAZEV[ZN[cele[vyb]]]}.`; const b = tray.children[cele[vyb]]; b.classList.add('napoveda'); tres(b);
    }
  });
  const zije = ziva(), mriz = el('div', 'mriz'), vrata = el('div', 'vrata', el('div', 'dvere', mriz)), tray = el('div', 'zasobnik'), fig = princezna('umriz');
  g.forEach((_, i) => { const b = el('button', 'policko'); b.type = 'button'; b.onclick = () => { if (dane[i] || konecne) return; Zvuk.klik(); vyb = i; kresli(); }; mriz.append(b); });
  ZN.forEach((z, v) => { const b = el('button', 'volba', sprite(z)); b.type = 'button'; b.setAttribute('aria-label', NAZEV[z]); b.onclick = () => dej(v); tray.append(b); });
  const kresli = () => {
    tray.querySelectorAll('.napoveda').forEach(e => e.classList.remove('napoveda'));
    g.forEach((v, i) => {
      const b = mriz.children[i];
      b.className = 'policko' + (dane[i] ? ' dane' : '') + (i === vyb && !konecne ? ' vybrane' : '') + (v >= 0 && konflikt(g, i, v) ? ' chyba' : '');
      b.replaceChildren(...(v >= 0 ? [sprite(ZN[v])] : [])); b.setAttribute('aria-label', `Řádek ${(i >> 2) + 1}, sloupec ${(i & 3) + 1}: ${v >= 0 ? NAZEV[ZN[v]] : 'prázdné'}`);
    });
  };
  const dej = async v => {
    if (konecne) return;
    g[vyb] = v;
    if (konflikt(g, vyb, v)) { Zvuk.spatne(); info.textContent = 'Tenhle obrázek už v řadě nebo ve čtverci je. Zkus jiný.'; kresli(); tres(mriz.children[vyb]); return; }
    Zvuk.dobre(); info.textContent = UVOD;
    /* další prázdné políčko, jinak to, kde je ještě chyba */
    let dalsi = g.indexOf(-1); if (dalsi < 0) dalsi = g.findIndex((x, i) => !dane[i] && konflikt(g, i, x));
    if (dalsi >= 0) { vyb = dalsi; kresli(); return; }
    konecne = true; kresli(); info.textContent = 'Zámek cvakl a brána se otevírá!'; Zvuk.vyhra();
    await wait(800); if (!zije()) return; vrata.classList.add('otevrene');
    await wait(1100); if (!zije()) return; fig.classList.add('vchazi');
    await wait(1900); if (zije()) levelHotov(3, 'Brána je otevřená a princezna může vejít.');
  };
  stage.append(vrata, fig); s.append(tray); kresli(); pozadi(stage, bg, 'brana');
}

/* ---------- konec ---------- */
function konec() {
  const { stage, bg } = scena('konec');
  stage.append(el('h1', 'titul', 'Hurá!', el('small', '', 'Princezna je na zámku')), princezna('houpe'),
    el('div', 'rada', tlacitko('Hrát znovu', '#8fdc7c', () => { stav.hotovo = 0; uloz(); satnik(); }, 'velky'), tlacitko('Mapa', '#f6d88c', () => mapa())));
  pozadi(stage, bg, 'ples'); konfety(46); Zvuk.vyhra();
}

Promise.all([loadImages(), document.fonts.load('24px "Patrick Hand"', 'ěšč').catch(() => 0)])
  .then(uvod, () => { app.textContent = 'Obrázky se nepodařilo načíst. Zkus stránku obnovit.'; });
