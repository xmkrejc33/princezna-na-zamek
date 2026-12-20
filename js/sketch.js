'use strict';
/* Kreslení "fixou a pastelkou" na papír. */
const INK = '#2a2727';
function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

/* zrno papíru: místa, kam pastelka nedosáhla */
const GRAIN = (() => {
  const n = 256, c = makeCanvas(n, n), x = c.getContext('2d'), d = x.createImageData(n, n), r = rng(7);
  const base = new Float32Array(n * n).map(() => r());
  for (let i = 0; i < n * n; i++) {
    const X = i % n, Y = (i / n) | 0;
    const v = (base[i] * 2 + base[Y * n + (X + 1) % n] + base[((Y + 1) % n) * n + X]) / 4;
    d.data[i * 4 + 3] = v > .6 ? 190 : v > .5 ? 80 : 0;
  }
  x.putImageData(d, 0, 0); return c;
})();

const ell = (cx, cy, rx, ry = rx, n = 14) => {
  const p = [];
  for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return p;
};
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

class Pen {
  /* s = měřítko (kolik pixelů plátna je 1 jednotka) */
  constructor(ctx, s = 1, seed = 1) { this.c = ctx; this.s = s; this.r = rng(seed); this.w = 3; ctx.lineCap = ctx.lineJoin = 'round'; }
  j(a) { return (this.r() - .5) * 2 * a; }
  trace(pts, { close = true, smooth = false, jit = 1 } = {}) {
    const s = this.s, P = new Path2D(), q = [];
    const n = pts.length, m = close ? n : n - 1;
    if (smooth) for (const p of pts) q.push([p[0] + this.j(jit), p[1] + this.j(jit)]);
    else for (let i = 0; i < m; i++) {
      const a = pts[i], b = pts[(i + 1) % n], k = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 28));
      for (let t = 0; t < k; t++) q.push([a[0] + (b[0] - a[0]) * t / k + this.j(jit), a[1] + (b[1] - a[1]) * t / k + this.j(jit)]);
    }
    if (!smooth && !close) q.push(pts[n - 1]);
    if (smooth) {
      const N = q.length, mid = (a, b) => [(a[0] + b[0]) / 2 * s, (a[1] + b[1]) / 2 * s];
      if (close) {
        P.moveTo(...mid(q[N - 1], q[0]));
        for (let i = 0; i < N; i++) P.quadraticCurveTo(q[i][0] * s, q[i][1] * s, ...mid(q[i], q[(i + 1) % N]));
        P.closePath();
      } else {
        P.moveTo(q[0][0] * s, q[0][1] * s);
        for (let i = 1; i < N - 1; i++) P.quadraticCurveTo(q[i][0] * s, q[i][1] * s, ...mid(q[i], q[i + 1]));
        P.lineTo(q[N - 1][0] * s, q[N - 1][1] * s);
      }
    } else { q.forEach((p, i) => P[i ? 'lineTo' : 'moveTo'](p[0] * s, p[1] * s)); if (close) P.closePath(); }
    return P;
  }
  ink(path, w = this.w, color = INK) { const c = this.c; c.strokeStyle = color; c.lineWidth = w * this.s; c.stroke(path); }
  crayon(path, pts, color, { angle = -1.1, gap = 4.5, alpha = .55 } = {}) {
    const s = this.s, xs = pts.map(p => p[0] * s), ys = pts.map(p => p[1] * s), W = this.c.canvas.width, H = this.c.canvas.height;
    const x0 = Math.max(0, Math.floor(Math.min(...xs)) - 6), y0 = Math.max(0, Math.floor(Math.min(...ys)) - 6);
    const x1 = Math.min(W, Math.max(...xs) + 6), y1 = Math.min(H, Math.max(...ys) + 6);
    if (x1 <= x0 || y1 <= y0) return;
    const L = makeCanvas(x1 - x0, y1 - y0), c = L.getContext('2d');
    /* drobné přetažení přes obrys, jako při opravdovém vybarvování */
    c.translate(-x0 + this.j(1.6 * s), -y0 + this.j(1.6 * s)); c.clip(path);
    c.fillStyle = color; c.globalAlpha = alpha * .55; c.fillRect(x0 - 9, y0 - 9, x1 - x0 + 18, y1 - y0 + 18);
    c.strokeStyle = color; c.lineCap = 'round';
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 8, ca = Math.cos(angle), sa = Math.sin(angle), g = gap * s;
    for (let d = -R; d < R; d += g * (.6 + this.r() * .6)) {
      let t = -R;
      while (t < R) {
        const l = Math.min(2 * R, (60 + this.r() * 120) * s), e = this.j(g);
        c.globalAlpha = alpha * (.45 + this.r() * .75); c.lineWidth = g * (.7 + this.r() * .7);
        c.beginPath(); c.moveTo(cx + ca * t - sa * d, cy + sa * t + ca * d); c.lineTo(cx + ca * (t + l) - sa * (d + e), cy + sa * (t + l) + ca * (d + e)); c.stroke();
        t += l * .92;
      }
    }
    c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out';
    c.fillStyle = c.createPattern(GRAIN, 'repeat'); c.fillRect(0, 0, L.width, L.height);
    this.c.drawImage(L, x0, y0);
  }
  /* obrys + výplň; pod kresbou je vždy bílý papír */
  shape(pts, color, o = {}) {
    const p = this.trace(pts, o), c = this.c;
    c.fillStyle = '#fff'; c.fill(p);
    if (color) this.crayon(p, pts, color, o);
    if (o.w !== 0) this.ink(p, o.w, o.ink);
    return this;
  }
  line(pts, o = {}) { this.ink(this.trace(pts, { close: false, ...o }), o.w, o.ink); return this; }
  dot(x, y, r, color = INK) { const c = this.c; c.fillStyle = color; c.beginPath(); c.ellipse(x * this.s, y * this.s, r * this.s, r * this.s * 1.15, .2, 0, 7); c.fill(); return this; }
}
