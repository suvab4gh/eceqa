import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

/** ω(k) with c = 1 (water: g = 1), its phase velocity and its group velocity. */
export const LAW = { none: { name: 'Cable or air', w: (k) => k, g: () => 1 }, guide: { name: 'Waveguide or plasma', w: (k) => Math.sqrt(1 + k * k), g: (k) => k / Math.sqrt(1 + k * k) }, water: { name: 'Deep water', w: (k) => Math.sqrt(k), g: (k) => 0.5 / Math.sqrt(k) } };
const D = Array.from({ length: 61 }, (_, i) => (i - 30) * 0.03), A = D.map((d) => Math.exp(-((d / 0.28) ** 2))), SUM = A.reduce((a, b) => a + b);
const packet = (law, k0, x, t) => D.reduce((s, d, i) => (k0 + d > 0 ? s + A[i] * Math.cos((k0 + d) * (x - 8) - LAW[law].w(k0 + d) * t) : s), 0) / SUM;

export default flat([{ id: 'law', label: 'Medium', value: 'guide', options: Object.entries(LAW).map(([k, v]) => [k, v.name]) }, { id: 'k', label: 'Wave number k', value: 1.5, min: 0.95, max: 3.5, step: 0.05 }, { id: 't', label: 'Time', value: 8, min: 0, max: 30, step: 0.1 }], [{ title: 'One packet: red rides on a crest, green on the packet', x: [0, 40], y: [-1.15, 1.25], xLabel: 'place', hover: false }, { title: 'ω against k', x: [0, 4], y: [0, 4.2], xLabel: 'k' }], ({ law, k, t }, n) => {
  const L = LAW[law], w = L.w(k), vp = w / k, vg = L.g(k), at = (q) => [k + q, w + vg * q], f = (v) => n(tidy(v));
  // The crest drawn is the one nearest to the packet: crests are 2π/k apart.
  const lam = (2 * Math.PI) / k, c = 8 + vg * t + ((((vp - vg) * t + lam * 1.5) % (lam * 3)) + lam * 3) % (lam * 3) - lam * 1.5;
  return {
    draw: [[{ type: 'line', pts: curve((x) => packet(law, k, x, t), 0, 40, 900), color: C.blue, width: 2 }, { type: 'dots', pts: [[c, packet(law, k, c, t)]], color: C.red, r: 7 }, { type: 'dots', pts: [[8 + vg * t, 1.08]], color: C.green, r: 7 }], [{ type: 'line', pts: curve(L.w, 0, 4), color: C.blue, width: 3 }, { type: 'line', quiet: true, pts: [[0, 0], [k * 1.15, w * 1.15]], color: C.red, width: 2 }, { type: 'line', quiet: true, pts: [at(-0.8), at(0.8)], color: C.green, width: 3 }, { type: 'dots', pts: [[k, w]], color: C.ink, r: 6 }]],
    read: [['Phase velocity ω/k (red slope)', `${f(vp)}${law === 'water' ? '' : ' c'}`], ['Group velocity dω/dk (green slope)', `${f(vg)}${law === 'water' ? '' : ' c'}`], ['Together', law === 'guide' ? 'vp × vg = c²' : law === 'water' ? 'vg = vp ÷ 2' : 'the same: nothing changes shape'], ['The packet', law === 'none' ? 'keeps its shape' : 'spreads: its parts have different speeds']],
  };
});
