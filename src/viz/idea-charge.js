import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

export default flat([
  { id: 'w', label: 'Where', value: 'pn', options: [['pn', 'p-n junction'], ['mos', 'Under a gate'], ['plates', 'Parallel plates']] },
  { id: 'k', label: 'How much charge', value: 1, min: 0.3, max: 2, step: 0.05, unit: '×' },
  { id: 'r', label: 'n side doped more than p side by', value: 2, min: 0.33, max: 4, step: 0.01, unit: '×', when: (p) => p.w === 'pn' },
], [
  { title: '1. Charge', x: [-1, 1], y: [-3, 3], hover: false }, { title: '2. Field: the area under the charge so far', x: [-1, 1], y: [-1, 1], hover: false }, { title: '3. Voltage: minus the area under the field', x: [-1, 1], y: [-1, 1], hover: false },
], ({ w, k, r }, n) => {
  const N = 800, dx = 2 / N, x = Array.from({ length: N }, (_, i) => -1 + (i + 0.5) * dx), W = Math.sqrt(k) * 0.55;
  const rho = w === 'pn' ? (u) => { const xp = W * r * 0.5, xn = W * 0.5; return u > -xp && u < 0 ? -1 : u >= 0 && u < xn ? r : 0; } : w === 'mos' ? (u) => (u > -0.34 && u < -0.3 ? (W * 1.4) / 0.04 : u >= 0 && u < W * 1.4 ? -1 : 0) : (u) => (u > -0.52 && u < -0.48 ? (0.5 * k) / 0.04 : u > 0.48 && u < 0.52 ? (-0.5 * k) / 0.04 : 0);
  let e = 0, v = 0;
  const E = [], V = [], R = x.map((u) => [u, rho(u)]);
  for (const u of x) { e += rho(u) * dx; v -= e * dx; E.push([u, e]); V.push([u, v]); }
  const m = (p) => Math.max(0.05, ...p.map((q) => Math.abs(q[1]))), tall = w === 'pn' ? Math.max(1, r) : Math.min(4, m(R)), drop = Math.abs(V.at(-1)[1]), peak = m(E), v0 = V.map((q) => q[1]), lo = Math.min(...v0), hi = Math.max(...v0), pad = (hi - lo) * 0.15 + 0.01;
  const names = { pn: ['the barrier', 'at the junction', 'fixed dopant atoms'], mos: ['shared by oxide and silicon', 'in the oxide', 'gate, and bare acceptors below it'], plates: ['the applied voltage', 'the same everywhere between', 'only on the two surfaces'] }[w];
  return {
    draw: [
      { series: [{ type: 'line', name: 'positive', pts: R.map(([a, b]) => [a, Math.max(0, Math.min(tall, b))]), color: C.red, fill: 0.3 }, { type: 'line', name: 'negative', pts: R.map(([a, b]) => [a, Math.min(0, Math.max(-tall, b))]), color: C.blue, fill: 0.3 }], x: [-1, 1], y: [-tall * 1.2, tall * 1.2] },
      { series: [{ type: 'line', pts: E, color: C.green, width: 3, fill: 0.2 }], x: [-1, 1], y: [-peak * 1.2, peak * 1.2] }, { series: [{ type: 'line', pts: V, color: C.amber, width: 3 }], x: [-1, 1], y: [lo - pad, hi + pad] },
    ],
    read: [['The charge is', names[2]], ['The field is largest', names[1]], ['The total voltage is', names[0]], ['Its size here', `${n(tidy(drop))} (no units)`]],
  };
});
