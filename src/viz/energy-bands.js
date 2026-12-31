import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';
import { number } from './lib/plot.js';

const k = 8.617e-5; // eV/K
export const MATERIAL = { si: { name: 'Silicon', Eg: 1.12, ni: 1e10, direct: false }, ge: { name: 'Germanium', Eg: 0.66, ni: 2e13, direct: false }, gaas: { name: 'GaAs', Eg: 1.42, ni: 2.1e6, direct: true } };
/** Intrinsic density at temperature T (K), scaled from its value at 300 K. The gap is taken as constant. */
export const intrinsic = (m, T) => m.ni * (T / 300) ** 1.5 * Math.exp((-m.Eg / (2 * k)) * (1 / T - 1 / 300));

export default flat([
  { id: 'show', label: 'Show', value: 'fill', options: [['fill', 'How the bands fill'], ['ek', 'Energy against momentum']] },
  { id: 'mat', label: 'Material', value: 'si', options: Object.entries(MATERIAL).map(([id, m]) => [id, m.name]) },
  { id: 'type', label: 'Doping', value: 'n', options: [['n', 'Donors (n-type)'], ['i', 'None'], ['p', 'Acceptors (p-type)']] },
  { id: 'N', label: 'Dopant density', value: 1e16, min: 1e13, max: 1e19, log: true, unit: '/cm³', when: (p) => p.type !== 'i' },
  { id: 'T', label: 'Temperature', value: 300, min: 200, max: 700, step: 5, unit: 'K' },
], [
  { title: 'Bands', x: [0, 1], y: [-0.5, 1.9], hover: false },
  { title: 'Carriers against temperature', x: [200, 700], y: [1e2, 1e19], ylog: true, xLabel: 'temperature (K)', yLabel: 'per cm³' },
], ({ show, mat, type, N, T }) => {
  const m = MATERIAL[mat], Eg = m.Eg, kT = k * T, D = type === 'i' ? 0 : type === 'n' ? N : -N;
  const at = (t) => { const ni = intrinsic(m, t), big = Math.abs(D) / 2 + Math.hypot(D / 2, ni), n = D >= 0 ? big : (ni * ni) / big; return [n, (ni * ni) / n, ni]; };
  const [n, p, ni] = at(T), EF = Eg / 2 + kT * Math.log(n / ni);
  let big;
  if (show === 'ek') {
    const x0 = m.direct ? 0 : 0.62, Ec = (q) => Eg + (m.direct ? 7 * q * q : Math.min(0.9 + 5 * q * q, 5 * (q - x0) ** 2, 5 * (q + x0) ** 2)), Ev = (q) => -1.6 * q * q;
    big = { series: [
      { type: 'band', y: [0, Eg], color: C.axis }, { type: 'line', name: 'conduction band', pts: curve(Ec, -1, 1), color: C.blue, width: 3 }, { type: 'line', name: 'valence band', pts: curve(Ev, -1, 1), color: C.red, width: 3 },
      { type: 'arrow', from: [x0, Eg], to: [0, m.direct ? 0.02 : Eg * 0.55], color: C.amber }, !m.direct && { type: 'arrow', from: [0, Eg * 0.55], to: [0, 0.02], color: C.amber },
      { type: 'text', at: [-0.05, Eg * 0.25], align: 'right', text: 'photon: energy, almost no momentum' }, !m.direct && { type: 'text', at: [0.42, Eg * 0.62], align: 'left', text: 'phonon: takes the momentum' },
      { type: 'dots', pts: [[x0, Eg]], color: C.blue, r: 7 }, { type: 'dots', pts: [[0, 0]], color: C.red, r: 7 },
    ], x: [-1, 1], y: [-0.5, 1.9], xLabel: 'crystal momentum k', yLabel: 'energy (eV)' };
  } else {
    // left: places to sit, sqrt(E). Middle: Fermi function. Right: their product, drawn wider for more carriers.
    const f = (E) => 1 / (1 + Math.exp((E - EF) / kT)), g = (E) => Math.sqrt(Math.max(0, E > Eg ? E - Eg : -E)), hump = (d) => Math.sqrt(d / kT) * Math.exp(0.5 - d / kT) * Math.SQRT2;
    const w = (v) => 0.02 + 0.25 * Math.max(0, Math.min(1, (Math.log10(v) - 2) / 17)), es = (a, b, fn) => Array.from({ length: 121 }, (_, i) => { const E = a + ((b - a) * i) / 120; return [fn(E), E]; });
    big = { series: [
      { type: 'band', x: [0, 1], y: [Eg, 1.9], color: C.blue, alpha: 0.12 }, { type: 'band', x: [0, 1], y: [-0.5, 0], color: C.red, alpha: 0.12 },
      { type: 'line', pts: es(Eg, 1.9, (E) => 0.03 + 0.26 * g(E)), color: C.blue }, { type: 'line', pts: es(-0.5, 0, (E) => 0.03 + 0.26 * g(E)), color: C.red }, { type: 'text', at: [0.15, Eg / 2 + 0.2], text: 'places to sit' },
      { type: 'line', pts: es(-0.5, 1.9, (E) => 0.38 + 0.2 * f(E)), color: C.green, width: 3 }, { type: 'text', at: [0.3, Eg / 2 - 0.2], text: 'chance of being filled' },
      { type: 'line', pts: es(Eg, 1.9, (E) => 0.68 + w(n) * hump(E - Eg)), color: C.blue, width: 3 }, { type: 'line', pts: es(-0.5, 0, (E) => 0.68 + w(p) * hump(-E)), color: C.red, width: 3 }, { type: 'text', at: [0.83, Eg / 2 + 0.2], text: 'electrons above, holes below' },
      { type: 'mark', y: EF, label: 'Fermi level' },
    ], x: [0, 1], y: [-0.5, 1.9], xLabel: '', yLabel: 'energy (eV)' };
  }
  return {
    draw: [big, [
      { type: 'line', name: 'electrons', pts: curve((t) => at(t)[0], 200, 700), color: C.blue, width: 3 }, { type: 'line', name: 'holes', pts: curve((t) => at(t)[1], 200, 700), color: C.red, width: 3 }, { type: 'line', name: 'intrinsic', pts: curve((t) => at(t)[2], 200, 700), color: C.green },
      { type: 'dots', pts: [[T, n], [T, p]], color: C.ink, r: 5 },
    ]],
    read: [['Electrons n', `${number(n)} /cm³`], ['Holes p', `${number(p)} /cm³`], ['Intrinsic ni', `${number(ni)} /cm³`], ['Fermi level above mid-gap', `${number(tidy(EF - Eg / 2))} eV`], ['Gap', `${Eg} eV, ${m.direct ? 'direct' : 'indirect'}, ${Math.round(1239.8 / Eg)} nm`]],
  };
});
