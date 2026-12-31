import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const GM = 4, CGS = 2, CGD = 0.5, CL = 1; // mS and pF
/** Upper corner in MHz by adding the RC of each node. rs in kΩ, a is the size of the gain. */
export const corner = (a, rs, cascode) => 1000 / (2 * Math.PI * (rs * (CGS + CGD * (cascode ? 2 : 1 + a)) + (a / GM) * (CGD + CL)));

export default flat([{ id: 'a', label: 'Size of the gain', value: 50, min: 1, max: 200, step: 1, log: false }, { id: 'rs', label: 'Source resistance', value: 5, min: 0.1, max: 20, step: 0.1, unit: 'kΩ' }], [{ title: 'Highest useful frequency (MHz)', x: [1, 200], y: [0.1, 1000], xlog: true, ylog: true, xLabel: 'gain' }], ({ a, rs }, n) => {
  const f = (c) => curve((u) => u, 0, 1, 80).map(([u]) => { const g = 200 ** u; return [g, corner(g, rs, c)]; }), t = (v) => n(tidy(v, 2)), p = corner(a, rs, false), q = corner(a, rs, true);
  return {
    draw: [[{ type: 'line', name: 'one transistor', pts: f(false), color: C.red, width: 3 }, { type: 'line', name: 'cascode', pts: f(true), color: C.green, width: 3 }, { type: 'dots', pts: [[a, p], [a, q]], color: C.ink, r: 6 }]],
    read: [['One transistor', `${t(p)} MHz`], ['Cascode', `${t(q)} MHz`], ['Faster by', `${t(q / p)}×`], ['Input capacitance', `${t(CGS + CGD * (1 + a))} pF against ${t(CGS + 2 * CGD)} pF`]],
  };
});
