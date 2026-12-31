import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

/** Constant along a field line of a tiny dipole: r in wavelengths, a from its axis, phase p (radians). */
export const stream = (r, a, p) => { const k = 2 * Math.PI * r, q = p - k; return Math.sin(a) ** 2 * (Math.cos(q) / k - Math.sin(q)); };
/** Sizes of the three parts of the field at r wavelengths, each ÷ the radiating part at the same place. */
export const parts = (r) => { const k = 2 * Math.PI * r; return { still: 1 / k ** 2, induction: 1 / k, wave: 1 }; };
const N = 110, R = 2, LEVELS = [0.15, 0.4, 0.65, 0.9];

/** Line pieces where g crosses a level, by marching squares on the right half plane. */
function contour(g, level) {
  const out = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < 2 * N; j++) {
    const v = [g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]], at = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], hit = [];
    for (let e = 0; e < 4; e++) { const a = v[e] - level, b = v[(e + 1) % 4] - level; if (a * b < 0) { const t = a / (a - b), p = at[e], q = at[(e + 1) % 4]; hit.push([((p[0] + t * (q[0] - p[0])) * R) / N, ((p[1] + t * (q[1] - p[1])) * R) / N - R]); } }
    for (let h = 0; h + 1 < hit.length; h += 2) out.push(hit[h], hit[h + 1], null);
  }
  return out;
}

export default {
  controls: [{ id: 'r', label: 'Measure at', value: 1, min: 0.03, max: 3, step: 0.01, unit: 'λ' }],
  create(stage) {
    const big = stage.big({ title: 'Electric field lines round a tiny antenna', x: [-R, R], y: [-1.35, 1.35], square: true, axes: false, hover: false }), sizes = stage.plot({ title: 'Three fields, falling at three rates', x: [0.03, 3], y: [0.01, 1000], xlog: true, ylog: true, xLabel: 'distance ÷ wavelength' });
    let now = { r: 1 };
    const live = (t) => {
      const g = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: 2 * N + 1 }, (_, j) => { const x = Math.max(1e-6, (i * R) / N), y = (j * R) / N - R, r = Math.max(0.035, Math.hypot(x, y)); return stream(r, Math.atan2(x, y), 2 * Math.PI * 0.4 * t); })), S = [];
      for (const l of LEVELS) for (const s of [1, -1]) { const c = contour(g, l * s); for (const m of [1, -1]) S.push({ type: 'line', quiet: true, pts: c.map((p) => p && [m * p[0], p[1]]), color: s > 0 ? C.blue : C.red, width: 2 }); }
      big.draw([...S, { type: 'line', quiet: true, pts: Array.from({ length: 73 }, (_, i) => [now.r * Math.cos((i * Math.PI) / 36), now.r * Math.sin((i * Math.PI) / 36)]), color: C.amber, width: 2, dash: [6, 5] }, { type: 'line', pts: [[0, -0.05], [0, 0.05]], color: C.ink, width: 7 }]);
    };
    return {
      update(p) {
        now = p; const xs = Array.from({ length: 101 }, (_, i) => 0.03 * 100 ** (i / 100)), f = parts(p.r), S = (v) => stage.number(tidy(v));
        sizes.draw([{ type: 'line', name: '1/r³: charges, still', pts: xs.map((r) => [r, parts(r).still / r]), color: C.green }, { type: 'line', name: '1/r²: current', pts: xs.map((r) => [r, parts(r).induction / r]), color: C.blue }, { type: 'line', name: '1/r: the wave', pts: xs.map((r) => [r, 1 / r]), color: C.red, width: 3 }, { type: 'mark', x: 1 / (2 * Math.PI), label: 'λ/2π: all equal' }, { type: 'dots', pts: [[p.r, 1 / p.r]], color: C.ink, r: 5 }]);
        stage.read([['Still part ÷ wave part', S(f.still)], ['You are in', p.r < 0.1 ? 'the near field: energy sloshes back and forth' : p.r < 0.6 ? 'between' : 'the far field: what leaves here never returns'], ['Colour', 'direction of the lines, up or down'], ['Watch', 'loops close, tear off, and carry the energy away']]);
        live(0.35);
      },
      tick(t) { live(t + 0.35); },
    };
  },
};
