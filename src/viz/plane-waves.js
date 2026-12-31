import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';
import { scene3d, THREE } from './lib/scene3d.js';

const LAM = 3.2, LEN = 8, rad = (d) => (d * Math.PI) / 180;
/** Attenuation and phase constant (vacuum k = 1) and the lag of H, for loss tangent q. */
export function loss(q) { const r = Math.sqrt(1 + q * q); return { a: Math.sqrt((q * q) / (2 * (r + 1))), b: Math.sqrt((r + 1) / 2), lag: Math.atan(q) / 2 }; }
/** Kind of polarisation of Ey = cos g · cos ωt, Ez = sin g · cos(ωt + d), travelling along +x. IEEE sense. */
export function kind(g, d) {
  const s = Math.sin(rad(2 * g)) * Math.sin(rad(d)), chi = 0.5 * Math.asin(Math.max(-1, Math.min(1, s))), ar = Math.abs(chi) < 1e-9 ? Infinity : 1 / Math.tan(Math.abs(chi));
  return { ar, name: ar > 60 ? 'linear' : `${ar < 1.03 ? 'circular' : 'elliptical'}, ${s < 0 ? 'right' : 'left'}-handed` };
}

export default {
  controls: [
    { id: 'g', label: 'Sideways share, as an angle', value: 0, min: 0, max: 90, step: 1, unit: '°' },
    { id: 'd', label: 'Sideways part leads by', value: 0, min: -180, max: 180, step: 5, unit: '°' },
    { id: 'q', label: 'Loss tangent', value: 0, min: 0, max: 3, step: 0.05 },
  ],
  create(stage) {
    const s = scene3d(stage, {
      start: { from: [6.2, 4, 9.4], label: 'Tilted view' },
      end: { from: [13, 0.6, 0.9], label: 'Facing the wave' },
      side: { from: [0, 0.5, 12.4], label: 'From the side' },
    });
    const E = s.arrows(C.blue, 33), H = s.arrows(C.red, 33), el = s.line(C.blue, 4), hl = s.line(C.red, 3), trace = s.line(C.amber, 5), dot = s.mesh(new THREE.SphereGeometry(0.09, 20, 14), C.amber);
    s.line(C.axis, 2).set([[-LEN / 2 - 0.3, 0, 0], [LEN / 2 + 1.3, 0, 0]]);
    s.label('direction of travel', LEN / 2 + 1.2, -0.35, 0, 'axis'); const en = s.label('E', 0, 0, 0, 'strong'), hn = s.label('H', 0, 0, 0, 'strong');
    const tip = stage.plot({ title: 'What the tip of E draws, seen from in front', x: [-1.2, 1.2], y: [-1.2, 1.2], square: true, hover: false }), fall = stage.plot({ title: 'Strength along the way', x: [0, LEN / LAM], y: [0, 1.05], xLabel: 'distance ÷ vacuum wavelength' });
    let now = { g: 0, d: 0, q: 0 };
    const live = (t) => {
      const { g, d, q } = now, m = loss(q), k = (2 * Math.PI) / LAM, w = (2 * Math.PI) / 4, Y = Math.cos(rad(g)), Z = Math.sin(rad(g));
      const at = (x, back = 0) => { const u = x + LEN / 2, a = 1.5 * Math.exp(-m.a * k * u), p = w * t - m.b * k * u - back; return [a * Y * Math.cos(p), a * Z * Math.cos(p + rad(d))]; }; // y up, z towards the reader: y × z = x
      const e = [], h = [];
      for (let i = 0; i <= 160; i++) { const x = -LEN / 2 + (i * LEN) / 160, [a, b] = at(x), [ha, hb] = at(x, m.lag); e.push([x, a, b]); h.push([x, -hb * 0.75, ha * 0.75]); } // H = x × E
      el.set(e); hl.set(h);
      for (let i = 0; i <= 32; i++) { const x = e[i * 5]; E.put(i, [x[0], 0, 0], [0, x[1], x[2]]); H.put(i, [h[i * 5][0], 0, 0], [0, h[i * 5][1], h[i * 5][2]]); }
      E.done(); H.done();
      const last = e[160]; trace.set(Array.from({ length: 65 }, (_, i) => { const p = (i * Math.PI) / 32, a = 1.5 * Math.exp(-m.a * k * LEN); return [LEN / 2, a * Y * Math.cos(p), a * Z * Math.cos(p + rad(d))]; })); dot.position.set(...last);
      const top = e.reduce((b, v) => (Math.hypot(v[1], v[2]) > Math.hypot(b[1], b[2]) ? v : b)), ht = h.reduce((b, v) => (Math.hypot(v[1], v[2]) > Math.hypot(b[1], b[2]) ? v : b));
      en.position.set(top[0], top[1] * 1.16, top[2] * 1.16); hn.position.set(ht[0], ht[1] * 1.25, ht[2] * 1.25);
      const p = w * t; tip.draw([{ type: 'line', quiet: true, pts: Array.from({ length: 97 }, (_, i) => { const u = (i * Math.PI) / 48; return [-Z * Math.cos(u + rad(d)), Y * Math.cos(u)]; }), color: C.amber, width: 3 }, { type: 'arrow', from: [0, 0], to: [-Z * Math.cos(p + rad(d)), Y * Math.cos(p)], color: C.blue, label: 'E' }]);
    };
    return {
      update(p) {
        now = p; const m = loss(p.q), pol = kind(p.g, p.d), f = (v, d = 2) => stage.number(tidy(v, d));
        fall.draw([{ type: 'line', pts: curve((x) => Math.exp(-m.a * 2 * Math.PI * x), 0, LEN / LAM), color: C.blue, width: 3 }, { type: 'mark', y: Math.exp(-1), label: '1/e: one skin depth' }]);
        stage.read([['Polarisation', pol.name], ['Long axis ÷ short axis', Number.isFinite(pol.ar) && pol.ar < 60 ? f(pol.ar) : 'a line'], ['H lags E by', `${f((m.lag * 180) / Math.PI, 1)}°`], ['Wavelength', `${f(1 / m.b)} × the vacuum one`], ['Left after one of its wavelengths', `${f(100 * Math.exp((-2 * Math.PI * m.a) / m.b), 1)}%`]]);
        live(0.3);
      },
      tick(t) { live(t + 0.3); },
    };
  },
};
