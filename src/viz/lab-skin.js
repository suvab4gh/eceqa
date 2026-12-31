import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const MU = 4e-7 * Math.PI, EPS = 8.854e-12, M = { cu: ['Copper', 5.8e7, 1, 1], al: ['Aluminium', 3.77e7, 1, 1], fe: ['Iron, μr = 1000', 1e7, 1000, 1], sea: ['Sea water', 4, 1, 81] };
/** Depth in metres at which the field has fallen to 1/e, exact for any loss. */
export function depth(m, f) { const [, s, mu, er] = M[m], w = 2 * Math.PI * f, p = s / (w * er * EPS); return 1 / (w * Math.sqrt((mu * MU * er * EPS) / 2) * Math.sqrt(p * p / (Math.sqrt(1 + p * p) + 1))); }
const metres = (n, v) => (v >= 1 ? `${n(+v.toPrecision(3))} m` : v >= 1e-3 ? `${n(+(v * 1e3).toPrecision(3))} mm` : `${n(+(v * 1e6).toPrecision(3))} μm`);

export default flat([{ id: 'm', label: 'Material', value: 'cu', options: Object.entries(M).map(([k, v]) => [k, v[0]]) }, { id: 'f', label: 'Frequency', value: 1e6, min: 10, max: 3e10, log: true, unit: 'Hz' }], [{ title: 'Current, from the surface inwards', x: [0, 6], y: [-0.4, 1.05], xLabel: 'depth ÷ skin depth' }, { title: 'Skin depth (m)', x: [10, 1e10], y: [1e-7, 1e3], xlog: true, ylog: true, xLabel: 'frequency (Hz)' }], ({ m, f }, n) => {
  const d = depth(m, f), [, s] = M[m];
  return {
    draw: [[{ type: 'band', x: [0, 1], color: C.amber, alpha: 0.2 }, { type: 'text', at: [1.08, 0.97], text: 'as if all of it flowed in the amber part', align: 'left', size: 13 }, { type: 'line', name: 'at one moment', pts: curve((x) => Math.exp(-x) * Math.cos(x), 0, 6), color: C.red, width: 3 }, { type: 'line', name: 'largest value', pts: curve((x) => Math.exp(-x), 0, 6), color: C.blue, width: 2 }, { type: 'dots', pts: [[1, Math.exp(-1)]], color: C.ink, r: 5 }], [...Object.keys(M).map((k) => ({ type: 'line', quiet: k !== m, pts: Array.from({ length: 91 }, (_, i) => 10 ** (1 + i / 10)).map((x) => [x, depth(k, x)]), color: k === m ? C.red : C.pale, width: k === m ? 3 : 2 })), { type: 'dots', pts: [[f, d]], color: C.ink, r: 6 }]],
    read: [['Skin depth', metres(n, d)], ['After five of them', `${n(tidy(100 * Math.exp(-5), 2))}% of the current is left`], ['Resistance of a square of surface', `1/(σδ) = ${n(+(1 / (s * d)).toPrecision(3))} Ω`], ['A hundred times the frequency', m === 'sea' && f > 1e7 ? 'little change: sea water is no longer a good conductor' : 'a tenth of the depth']],
  };
});
