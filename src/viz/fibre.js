import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
/** Numbers of a step-index fibre: core index n1, step d in percent. */
export function guide(n1, d) { const n2 = n1 * (1 - d / 100), na = Math.sqrt(n1 * n1 - n2 * n2); return { n2, na, cone: deg(Math.asin(Math.min(1, na))), crit: deg(Math.asin(n2 / n1)), spread: (n1 * 1e3 * (n1 / n2 - 1)) / 0.299792458 }; } // spread in ns per km

export default flat([{ id: 'a', label: 'Angle in air', value: 8, min: 0, max: 40, step: 0.5, unit: '°' }, { id: 'n1', label: 'Index of the core', value: 1.48, min: 1.4, max: 1.7, step: 0.01 }, { id: 'd', label: 'Index step Δ', value: 1, min: 0.1, max: 5, step: 0.1, unit: '%' }], [{ title: 'A ray in the core (height drawn larger than length)', x: [-10, 60], y: [-2.6, 2.6], axes: false, hover: false }, { title: 'A short flash after 1 km, all angles together', x: [0, 60], y: [0, 1.3], xLabel: 'arrival after the fastest ray (ns)' }], ({ a, n1, d }, n) => {
  const g = guide(n1, d), b = Math.asin(Math.sin(rad(a)) / n1), hit = 90 - deg(b), keeps = hit >= g.crit, f = (v, q = 2) => n(tidy(v, q)), t = Math.tan(b), back = Math.min(8, 2.4 / Math.max(1e-6, Math.tan(rad(a)))), pts = [[-back, -back * Math.tan(rad(a))], [0, 0]], late = n1 * 1e3 * (1 / Math.cos(b) - 1) / 0.299792458;
  let x = 0, y = 0, up = 1; const out = [];
  while (x < 60 && t > 1e-6) { const nx = x + (1 - y * up) / t; if (nx > 60) { pts.push([60, y + up * t * (60 - x)]); break; } x = nx; y = up; pts.push([x, y]); if (!keeps) { const o = Math.acos(Math.min(1, (n1 * Math.cos(b)) / g.n2)); { const run = Math.min(58 - x, 1.3 / Math.tan(Math.max(o, 0.001))); out.push([x, y], [x + run, y + run * Math.tan(o) * up]); }; break; } up = -up; }
  if (t <= 1e-6) pts.push([60, 0]);
  const c = Math.tan(rad(g.cone));
  return {
    draw: [[{ type: 'band', x: [0, 60], y: [-1, 1], color: C.blue, alpha: 0.2 }, { type: 'band', x: [0, 60], y: [1, 2.4], color: C.blue, alpha: 0.07 }, { type: 'band', x: [0, 60], y: [-2.4, -1], color: C.blue, alpha: 0.07 }, { type: 'line', pts: [[-8, -8 * c], [0, 0], [-8, 8 * c]], color: C.amber, width: 2, dash: [6, 5] }, { type: 'text', at: [-5.4, 2.25], text: 'cone that gets in', size: 13 }, { type: 'text', at: [30, 1.75], text: `cladding, ${f(g.n2, 3)}`, size: 13 }, { type: 'text', at: [30, -1.75], text: 'cladding', size: 13 }, { type: 'text', at: [54, 0], text: `core, ${f(n1)}`, size: 13 }, { type: 'line', pts, color: C.red, width: 3 }, ...(out.length ? [{ type: 'arrow', from: out[0], to: out[1], color: C.green }] : [])], { series: [{ type: 'line', pts: [[0, 0], [0, 1], [g.spread, 1], [g.spread, 0]], color: C.green, width: 3, fill: 0.2 }, ...(keeps ? [{ type: 'mark', x: late, label: 'this ray' }] : [])], x: [-g.spread * 0.05, g.spread * 1.25], y: [0, 1.3] }],
    read: [['Numerical aperture', `√(${f(n1)}² − ${f(g.n2, 3)}²) = ${f(g.na, 3)}`], ['Accepts light within', `${f(g.cone, 1)}° of the axis`], ['It meets the wall at', `${f(hit, 1)}°, critical is ${f(g.crit, 1)}°`], ['So this ray', keeps ? 'stays in the core' : 'leaks into the cladding'], ['Flash grows by', `${f(g.spread, 1)} ns per km`]],
  };
});
