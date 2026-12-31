import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

// A 5778 K black body scaled to 1000 W/m², an ideal cell at 300 K that loses carriers only by glowing.
const kS = 8.617e-5 * 5778, kT = 0.02585, N = 600, dE = 6 / N, flux = Array.from({ length: N }, (_, i) => { const E = (i + 0.5) * dE; return [E, E ** 2 / (Math.exp(E / kS) - 1)]; }), scale = 1000 / flux.reduce((s, [E, f]) => s + E * f * dE, 0);
export function cell(g) {
  const J = flux.reduce((s, [E, f]) => (E > g ? s + f * dE * scale : s), 0), use = J * g, J0 = 4.08e6 * g * g * Math.exp(-g / kT), V = kT * Math.log(J / J0), v = V / kT, FF = (v - Math.log(v + 0.72)) / (v + 1);
  return { J, V, eff: (J * V * FF) / 10, use: use / 10 };
}

export default flat([{ id: 'g', label: 'Band gap', value: 1.12, min: 0.5, max: 2.6, step: 0.01, unit: 'eV' }], [{ title: 'Where the sunlight goes', x: [0, 4], y: [0, 1.05], xLabel: 'photon energy (eV)', hover: false }, { title: 'Best possible efficiency', x: [0.5, 2.6], y: [0, 40], xLabel: 'band gap (eV)', yLabel: '%' }], ({ g }, n) => {
  const top = Math.max(...flux.map(([E, f]) => E * f)), P = flux.filter(([E]) => E < 4).map(([E, f]) => [E, (E * f) / top]), c = cell(g), t = (v) => n(tidy(v, 1));
  return {
    draw: [[{ type: 'line', name: 'too weak: passes through', pts: P.filter((p) => p[0] <= g), color: C.axis, fill: 0.4 }, { type: 'line', name: 'spare energy: becomes heat', pts: P.filter((p) => p[0] >= g), color: C.red, fill: 0.3 }, { type: 'line', name: 'can become electricity', pts: P.filter((p) => p[0] >= g).map(([E, p]) => [E, (p * g) / E]), color: C.green, fill: 0.5 }, { type: 'mark', x: g, label: 'gap' }], [{ type: 'line', pts: curve((x) => cell(x).eff, 0.5, 2.6, 80), color: C.green, width: 3 }, { type: 'dots', pts: [[g, c.eff]], color: C.ink, r: 6 }]],
    read: [['Current', `${t(c.J / 10)} mA/cm²`], ['Open-circuit voltage', `${n(tidy(c.V, 2))} V`], ['Best efficiency', `${t(c.eff)}%`], ['Small gap', 'much current, few volts'], ['Large gap', 'many volts, little current']],
  };
});
