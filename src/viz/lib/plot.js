// A small canvas plot: axes, lines, dots, stems, bands, hover read-out, drag.
import { C } from './colors.js';

const FONT = '"Atkinson Hyperlegible Next Variable", system-ui, sans-serif';

function ticks(lo, hi, n) {
  const raw = (hi - lo) / n, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p;
  const step = p * (m > 5 ? 10 : m > 2 ? 5 : m > 1 ? 2 : 1), res = [];
  for (let k = Math.ceil(lo / step - 1e-9); k * step <= hi + step * 1e-9; k++) res.push(+(k * step).toPrecision(12));
  return res;
}

export const sup = (e) => [...String(e)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? '⁻').join('');

export function number(v) {
  const a = Math.abs(v);
  if (a !== 0 && (a < 1e-3 || a >= 1e5)) {
    const e = Math.floor(Math.log10(a) + 1e-9), m = v / 10 ** e;
    return `${+m.toFixed(2)}×10${sup(e)}`.replace('-', '−');
  }
  return String(+v.toPrecision(4)).replace('-', '−');
}

/**
 * opts: title, x: [min, max], y: [min, max], xLabel, yLabel, xlog, ylog,
 *       square (same scale on both axes), axes: false to hide ticks,
 *       drag(x, y) called while the reader drags on the plot.
 */
export function makePlot(host, opts) {
  const fig = document.createElement('figure');
  fig.className = 'plot';
  const cap = fig.appendChild(document.createElement('figcaption'));
  cap.append(document.createTextNode(opts.title ?? '')); // a text node even when empty: draw() renames it
  const legend = cap.appendChild(document.createElement('span'));
  legend.className = 'legend';
  const box = fig.appendChild(document.createElement('div'));
  box.className = 'plot-box';
  const canvas = box.appendChild(document.createElement('canvas'));
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', opts.title ?? 'Plot');
  const tip = box.appendChild(document.createElement('div'));
  tip.className = 'tip';
  tip.hidden = true;
  host.append(fig);

  const g = canvas.getContext('2d');
  let series = [], hover = null, W = 0, H = 0, map = null, queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; render(); });
  };

  function layout() {
    const bare = opts.axes === false;
    const m = bare ? { l: 8, r: 8, t: 8, b: 8 } : { l: 46, r: 14, t: 10, b: opts.xLabel ? 36 : 22 };
    let [x0, x1] = opts.x, [y0, y1] = opts.y;
    const w = W - m.l - m.r, h = H - m.t - m.b;
    if (opts.square) { // widen the looser axis so circles stay circles
      const s = Math.min(w / (x1 - x0), h / (y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      x0 = cx - w / s / 2; x1 = cx + w / s / 2; y0 = cy - h / s / 2; y1 = cy + h / s / 2;
    }
    const lx = opts.xlog ? Math.log10 : (v) => v, ly = opts.ylog ? (v) => Math.log10(Math.max(v, 1e-300)) : (v) => v;
    const [a0, a1, b0, b1] = [lx(x0), lx(x1), ly(y0), ly(y1)];
    map = {
      m, w, h, x0, x1, y0, y1,
      X: (v) => m.l + ((lx(v) - a0) / (a1 - a0)) * w,
      Y: (v) => m.t + (1 - (ly(v) - b0) / (b1 - b0)) * h,
      ix: (px) => { const v = a0 + ((px - m.l) / w) * (a1 - a0); return opts.xlog ? 10 ** v : v; },
      iy: (py) => { const v = b0 + (1 - (py - m.t) / h) * (b1 - b0); return opts.ylog ? 10 ** v : v; },
    };
  }

  const decades = (lo, hi) => {
    const a = Math.ceil(Math.log10(lo) - 1e-9), b = Math.floor(Math.log10(hi) + 1e-9), step = Math.max(1, Math.ceil((b - a) / 6));
    const r = [];
    for (let e = a; e <= b; e += step) r.push(10 ** e);
    return r;
  };

  function halo(s, x, y, align = 'left', color = C.ink) {
    g.textAlign = align;
    g.lineWidth = 4; g.strokeStyle = C.bg; g.lineJoin = 'round';
    g.strokeText(s, x, y);
    g.fillStyle = color;
    g.fillText(s, x, y);
  }

  function axes() {
    const { m, w, h, X, Y, x0, x1, y0, y1 } = map;
    g.font = `12px ${FONT}`;
    g.lineWidth = 1;
    const tx = opts.xTicks ?? (opts.xlog ? decades(x0, x1) : ticks(x0, x1, Math.max(2, Math.floor(w / 62))));
    const ty = opts.yTicks ?? (opts.ylog ? decades(y0, y1) : ticks(y0, y1, Math.max(2, Math.floor(h / 34))));
    const f = (v, log) => (log && (v < 1e-2 || v > 1e3) ? `10${sup(Math.round(Math.log10(v)))}` : number(v));
    g.strokeStyle = C.grid;
    g.beginPath();
    for (const v of tx) { const p = Math.round(X(v)) + 0.5; g.moveTo(p, m.t); g.lineTo(p, m.t + h); }
    for (const v of ty) { const p = Math.round(Y(v)) + 0.5; g.moveTo(m.l, p); g.lineTo(m.l + w, p); }
    g.stroke();
    g.strokeStyle = C.axis;
    g.beginPath();
    if (!opts.ylog && y0 < 0 && y1 > 0) { const p = Math.round(Y(0)) + 0.5; g.moveTo(m.l, p); g.lineTo(m.l + w, p); }
    else { g.moveTo(m.l, m.t + h + 0.5); g.lineTo(m.l + w, m.t + h + 0.5); }
    if (!opts.xlog && x0 < 0 && x1 > 0) { const p = Math.round(X(0)) + 0.5; g.moveTo(p, m.t); g.lineTo(p, m.t + h); }
    g.stroke();
    g.fillStyle = C.muted;
    g.textBaseline = 'top'; g.textAlign = 'center';
    for (const v of tx) g.fillText(f(v, opts.xlog), X(v), m.t + h + 5);
    if (opts.xLabel) g.fillText(opts.xLabel, m.l + w / 2, m.t + h + 20);
    g.textBaseline = 'middle'; g.textAlign = 'right';
    for (const v of ty) g.fillText(f(v, opts.ylog), m.l - 6, Y(v));
  }

  function path(pts) {
    let pen = false;
    g.beginPath();
    for (const p of pts) {
      if (!p || !Number.isFinite(p[1])) { pen = false; continue; }
      const x = map.X(p[0]), y = Math.max(-1e4, Math.min(1e4, map.Y(p[1])));
      if (pen) g.lineTo(x, y); else g.moveTo(x, y);
      pen = true;
    }
  }

  const draw = {
    band(s) {
      const { m, w, h, X, Y } = map;
      const [a, b] = s.x ? s.x.map(X) : [m.l, m.l + w], [c, d] = s.y ? s.y.map(Y) : [m.t + h, m.t];
      g.globalAlpha = s.alpha ?? 0.12; g.fillStyle = s.color; g.fillRect(a, d, b - a, c - d); g.globalAlpha = 1;
      if (s.label) { g.textBaseline = 'top'; halo(s.label, (a + b) / 2, d + 4, 'center', C.muted); }
    },
    line(s) {
      if (s.fill) {
        const pts = s.pts.filter(Boolean);
        path([[pts[0][0], 0], ...pts, [pts.at(-1)[0], 0]]);
        g.globalAlpha = s.fill; g.fillStyle = s.color; g.fill(); g.globalAlpha = 1;
      }
      path(s.pts);
      g.setLineDash(s.dash ?? []);
      g.globalAlpha = s.alpha ?? 1;
      g.strokeStyle = s.color; g.lineWidth = s.width ?? 2; g.lineJoin = g.lineCap = 'round'; g.stroke();
      g.setLineDash([]); g.globalAlpha = 1;
    },
    arrow(s) {
      const x0 = map.X(s.from[0]), y0 = map.Y(s.from[1]), x1 = map.X(s.to[0]), y1 = map.Y(s.to[1]);
      const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), k = Math.min(12, L / 2);
      g.strokeStyle = g.fillStyle = s.color; g.lineWidth = s.width ?? 3; g.lineCap = 'butt';
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - k * 0.8 * Math.cos(a), y1 - k * 0.8 * Math.sin(a)); g.stroke();
      g.beginPath(); g.moveTo(x1, y1);
      g.lineTo(x1 - k * Math.cos(a - 0.42), y1 - k * Math.sin(a - 0.42));
      g.lineTo(x1 - k * Math.cos(a + 0.42), y1 - k * Math.sin(a + 0.42)); g.fill();
      if (s.label) {
        const far = s.label.length > 2 ? 28 : 14;
        g.textBaseline = 'middle'; g.font = `600 15px ${FONT}`;
        halo(s.label, x1 + far * Math.cos(a), y1 + far * Math.sin(a), 'center');
        g.font = `12px ${FONT}`;
      }
    },
    stem(s) {
      g.strokeStyle = s.color; g.lineWidth = 2;
      const base = map.Y(opts.ylog ? map.y0 : 0);
      g.beginPath();
      for (const [x, y] of s.pts) { g.moveTo(map.X(x), base); g.lineTo(map.X(x), map.Y(y)); }
      g.stroke();
      draw.dots({ ...s, r: s.r ?? 3.5 });
    },
    dots(s) {
      const r = s.r ?? 4;
      g.fillStyle = s.color; g.strokeStyle = C.bg; g.lineWidth = 2;
      for (const [x, y] of s.pts) {
        g.beginPath(); g.arc(map.X(x), map.Y(y), r, 0, 7);
        if (r > 3) g.stroke();
        g.fill();
      }
    },
    cross(s) {
      g.strokeStyle = s.color; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath();
      for (const [x, y] of s.pts) {
        const a = map.X(x), b = map.Y(y), k = 6;
        g.moveTo(a - k, b - k); g.lineTo(a + k, b + k); g.moveTo(a - k, b + k); g.lineTo(a + k, b - k);
      }
      g.stroke();
    },
    mark(s) { // a dashed reference line at x or y, ending in its name
      const { m, w, h, X, Y } = map, v = s.x !== undefined, p = v ? X(s.x) : Y(s.y);
      g.strokeStyle = C.muted; g.lineWidth = 1.5; g.setLineDash([6, 4]);
      g.beginPath();
      if (v) { g.moveTo(p, m.t); g.lineTo(p, m.t + h); } else { g.moveTo(m.l, p); g.lineTo(m.l + w, p); }
      g.stroke(); g.setLineDash([]);
      if (!s.label) return;
      if (v) {
        const right = p > m.l + w * 0.6;
        g.textBaseline = 'top'; halo(s.label, p + (right ? -5 : 5), m.t + 2, right ? 'right' : 'left', C.text);
      } else { g.textBaseline = 'bottom'; halo(s.label, m.l + w - 4, p - 3, 'right', C.text); }
    },
    text(s) {
      g.textBaseline = 'middle';
      const x = map.X(s.at[0]) + (s.dx ?? 0), y = map.Y(s.at[1]) + (s.dy ?? 0), f = g.font;
      if (s.size) g.font = `600 ${s.size}px ${FONT}`;
      if (s.on) { g.textAlign = s.align ?? 'center'; g.fillStyle = s.on; g.fillText(s.text, x, y); } // sits on a coloured mark: no halo
      else halo(s.text, x, y, s.align ?? 'center', s.color ?? C.text);
      g.font = f;
    },
  };

  function yAt(pts, x) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (a && b && a[0] <= x && x <= b[0] && b[0] > a[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
    }
    return null;
  }

  function readHover() {
    if (hover === null || opts.hover === false) { tip.hidden = true; return; }
    const { m, w, h, X } = map, x = map.ix(hover);
    if (hover < m.l || hover > m.l + w) { tip.hidden = true; return; }
    const rows = series.filter((s) => s.type === 'line' && !s.dash && !s.quiet)
      .map((s) => [s, yAt(s.pts, x)]).filter((r) => r[1] !== null);
    if (!rows.length) { tip.hidden = true; return; }
    g.strokeStyle = C.muted; g.lineWidth = 1;
    g.beginPath(); g.moveTo(X(x), m.t); g.lineTo(X(x), m.t + h); g.stroke();
    for (const [s, y] of rows) draw.dots({ pts: [[x, y]], color: s.color });
    const lines = [`${opts.xLabel ?? 'x'}: ${number(x)}`, ...rows.map(([s, y]) => `${s.name ?? opts.yLabel ?? 'value'}: ${number(y)}`)];
    tip.replaceChildren(...lines.map((t) => Object.assign(document.createElement('div'), { textContent: t })));
    tip.hidden = false;
    const left = X(x) + 12 + tip.offsetWidth > W ? X(x) - 12 - tip.offsetWidth : X(x) + 12;
    tip.style.transform = `translate(${Math.max(0, left)}px, ${m.t}px)`;
  }

  function render() {
    if (!W || !H) return;
    const d = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(W * d) || canvas.height !== Math.round(H * d)) {
      canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
    }
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, W, H);
    layout();
    if (opts.axes !== false) axes(); else g.font = `12px ${FONT}`;
    g.save();
    g.beginPath(); g.rect(map.m.l - 6, map.m.t - 6, map.w + 12, map.h + 12); g.clip();
    for (const s of series) draw[s.type](s);
    g.restore();
    readHover();
  }

  new ResizeObserver(([e]) => { W = e.contentRect.width; H = e.contentRect.height; render(); }).observe(box);
  canvas.addEventListener('pointerleave', () => { hover = null; queue(); });
  canvas.addEventListener('pointermove', (e) => {
    hover = e.offsetX;
    if (opts.drag && e.buttons) opts.drag(map.ix(e.offsetX), map.iy(e.offsetY));
    queue();
  });
  if (opts.drag) {
    canvas.classList.add('draggable');
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      opts.drag(map.ix(e.offsetX), map.iy(e.offsetY));
    });
  }

  return {
    /** Replace what is drawn. `change` may update x, y, title or other options. */
    draw(next, change) {
      if (change) Object.assign(opts, change);
      if (change?.title) { cap.firstChild.data = change.title; canvas.setAttribute('aria-label', change.title); }
      series = next.filter(Boolean);
      const named = series.filter((s) => s.name);
      const key = named.map((s) => s.name + s.color).join('|');
      if (legend.dataset.key !== key) {
        legend.dataset.key = key;
        legend.replaceChildren(...(named.length > 1 ? named : []).map((s) => {
          const e = document.createElement('span'), i = e.appendChild(document.createElement('i'));
          i.style.background = s.color;
          i.className = s.type;
          e.append(s.name);
          return e;
        }));
      }
      queue();
    },
  };
}
