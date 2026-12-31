import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

const RN = 10; // kΩ of one NMOS; a PMOS of the same width has twice that
/** Output, resistance (kΩ) of the path that is on, and the worst cases. w is how much wider the PMOS are. */
export function gate(g, A, B, w) {
  const rp = (2 * RN) / w, out = g === 'inv' ? !A : g === 'nand' ? !(A && B) : !(A || B);
  const up = g === 'nor' ? 2 * rp : g === 'nand' && !A && !B ? rp / 2 : rp, down = g === 'nand' ? 2 * RN : g === 'nor' && A && B ? RN / 2 : RN;
  return { out, r: out ? up : down, up: g === 'nor' ? 2 * rp : rp, down: g === 'nand' ? 2 * RN : RN };
}

const lab = (x, y, s, on) => ({ k: 'text', at: [x, y], text: `${s} = ${on ? 1 : 0}`, bold: true, color: on ? C.red : C.blue, align: 'end' });
function parts(g, A, B, out) {
  const y = g === 'nor' ? 4.6 : 3.4, w = (...pts) => ({ k: 'wire', pts }), n = (x, at, v) => ({ k: 'nmos', at: [x, at], on: v }), p = (x, at, v) => ({ k: 'pmos', at: [x, at], on: !v }), vdd = (x, at) => ({ k: 'supply', at: [x, at], label: 'VDD' });
  const tail = [w([4.6, y], [8, y]), { k: 'dot', at: [4.6, y] }, { k: 'open', at: [8, y] }, { k: 'text', at: [8.3, y], text: `out = ${out ? 1 : 0}`, align: 'start', bold: true, color: out ? C.red : C.blue }, { k: 'C', a: [7.2, y], b: [7.2, y + 2], label: 'CL', color: C.muted }, { k: 'gnd', at: [7.2, y + 2] }];
  if (g === 'inv') return [vdd(4.6, 1.2), p(4.6, 2.2, A), n(4.6, 4.6, A), w([4.6, 3.2], [4.6, 3.6]), w([3.6, 2.2], [3.6, 4.6]), { k: 'gnd', at: [4.6, 5.6] }, lab(3.3, 3.4, 'A', A), { k: 'flow', pts: out ? [[4.6, 1.2], [4.6, 3.4], [7.2, 3.4]] : [[7.2, 3.4], [4.6, 3.4], [4.6, 5.6]], i: 1 }, ...tail];
  if (g === 'nand') return [vdd(3.2, 1.4), vdd(5.9, 1.4), p(3.2, 2.4, A), p(5.9, 2.4, B), w([3.2, 3.4], [5.9, 3.4]), n(4.6, 4.4, A), n(4.6, 6.4, B), { k: 'gnd', at: [4.6, 7.4] }, lab(2.1, 2.4, 'A', A), lab(4.8, 2.4, 'B', B), lab(3.5, 4.4, 'A', A), lab(3.5, 6.4, 'B', B), ...tail];
  return [vdd(4.6, 0.6), p(4.6, 1.6, A), p(4.6, 3.6, B), w([3.2, 4.6], [5.9, 4.6]), n(3.2, 5.6, A), n(5.9, 5.6, B), w([3.2, 6.6], [5.9, 6.6]), { k: 'gnd', at: [4.6, 6.6] }, lab(3.5, 1.6, 'A', A), lab(3.5, 3.6, 'B', B), lab(2.1, 5.6, 'A', A), lab(4.8, 5.6, 'B', B), ...tail];
}

export default circuitPage([
  { id: 'g', label: 'Gate', value: 'nand', options: [['inv', 'Inverter'], ['nand', 'NAND'], ['nor', 'NOR']] }, { id: 'A', label: 'A', value: true }, { id: 'B', label: 'B', value: false, when: (p) => p.g !== 'inv' },
  { id: 'cl', label: 'Load', value: 20, min: 5, max: 100, step: 5, unit: 'fF' }, { id: 'w', label: 'PMOS wider by', value: 2, min: 1, max: 5, step: 0.5, unit: '×' },
], [10.4, 8], [{ title: 'Output after the inputs settle', x: [0, 1000], y: [0, 1.1], xLabel: 'time (ps)', yLabel: '× VDD' }, { title: 'Worst delay for each load (ps)', x: [0, 100], y: [0, 3000], xLabel: 'load (fF)' }], ({ g, A, B, cl, w }, n) => {
  const s = gate(g, A, B, w), tau = s.r * cl, T = 5 * Math.max(s.up, s.down) * cl, t = (v) => n(tidy(v, 0)), top = 0.69 * Math.max(s.up, s.down) * 110;
  return {
    parts: parts(g, A, B, s.out),
    draw: [{ x: [0, T], y: [0, 1.1], series: [{ type: 'line', pts: Array.from({ length: 121 }, (_, i) => { const x = (i * T) / 120, e = Math.exp(-x / tau); return [x, s.out ? 1 - e : e]; }), color: s.out ? C.red : C.blue, width: 3 }, { type: 'mark', y: 0.5, label: 'half way' }, { type: 'dots', pts: [[0.693 * tau, 0.5]], color: C.ink, r: 6 }] }, { x: [0, 100], y: [0, top], series: [{ type: 'line', name: 'rising', pts: [[0, 0], [100, 69.3 * s.up]], color: C.red, width: 3 }, { type: 'line', name: 'falling', pts: [[0, 0], [100, 69.3 * s.down]], color: C.blue, width: 3 }, { type: 'dots', pts: [[cl, 0.693 * s.up * cl], [cl, 0.693 * s.down * cl]], color: C.ink, r: 5 }] }],
    read: [['Path that is on', s.out ? 'PMOS, up to VDD' : 'NMOS, down to ground'], ['Its resistance', `${n(tidy(s.r, 1))} kΩ`], ['Delay now, 0.69 RC', `${t(0.693 * tau)} ps`], ['Worst rise and fall', `${t(0.693 * s.up * cl)} and ${t(0.693 * s.down * cl)} ps`]],
  };
});
