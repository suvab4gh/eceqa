import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

/** Successive approximation: each trial [voltage, kept?] and the final code. v and the reference are 0 to 1 V. */
export function sar(v, N) {
  let code = 0;
  const tries = [];
  for (let i = N - 1; i >= 0; i--) { const t = code + 2 ** i, keep = v >= t / 2 ** N; tries.push([t / 2 ** N, keep]); if (keep) code = t; }
  return { tries, code };
}

const box = (x, y, label, w = 2, h = 1.1, color = C.ink) => ({ k: 'block', at: [x, y], w, h, label, color }), wire = (...pts) => ({ k: 'wire', pts }), text = (x, y, t, more) => ({ k: 'text', at: [x, y], text: t, ...more });
const PARTS = {
  sar: [text(0.5, 1.4, 'in', { bold: true }), wire([0.8, 1.4], [1.4, 1.4]), box(2.4, 1.4, 'sample\nand hold'), wire([3.4, 1.4], [4.2, 1.4]), box(5.2, 1.7, 'which is\nlarger?'), wire([6.2, 1.7], [7, 1.7]), box(8, 1.7, 'try the\nnext bit'), wire([9, 1.7], [10, 1.7]), text(10.2, 1.7, 'code', { align: 'start', bold: true }), wire([8, 2.25], [8, 3.6], [7, 3.6]), box(6, 3.6, 'DAC', 2, 1, C.red), { k: 'wire', pts: [[5, 3.6], [3.8, 3.6], [3.8, 2], [4.2, 2]], color: C.red }, { k: 'flow', pts: [[8, 2.25], [8, 3.6], [3.8, 3.6], [3.8, 2], [4.2, 2]], i: 1 }],
  flash: [text(0.5, 2.5, 'in', { bold: true }), wire([0.8, 2.5], [1.6, 2.5]), wire([1.6, 0.8], [1.6, 4.2]), ...[0.8, 1.93, 3.07, 4.2].flatMap((y, i) => [wire([1.6, y], [3.2, y]), box(4.2, y, `> ${4 - i}/5 ?`, 2, 0.8), wire([5.2, y], [6.6, y])]), box(7.6, 2.5, 'encoder', 2, 4.2), wire([8.6, 2.5], [10, 2.5]), text(10.2, 2.5, 'code', { align: 'start', bold: true }), text(4.2, 5, 'one comparator for every level, all at once', { color: C.muted })],
  ramp: [text(0.5, 1.4, 'in', { bold: true }), wire([0.8, 1.4], [3.2, 1.4]), box(4.2, 1.7, 'ramp still\nbelow?', 2.2), wire([5.3, 1.7], [6.8, 1.7]), box(7.9, 1.7, 'keep\ncounting', 2.2), wire([9, 1.7], [10, 1.7]), text(10.2, 1.7, 'code', { align: 'start', bold: true }), wire([7.9, 2.25], [7.9, 3.6], [7, 3.6]), box(6, 3.6, 'DAC', 2, 1, C.red), { k: 'wire', pts: [[5, 3.6], [2.6, 3.6], [2.6, 2], [3.1, 2]], color: C.red }, { k: 'flow', pts: [[7.9, 2.25], [7.9, 3.6], [2.6, 3.6], [2.6, 2], [3.1, 2]], i: 1 }],
};

export default circuitPage([
  { id: 'k', label: 'Converter', value: 'sar', options: [['flash', 'Flash'], ['sar', 'Successive approximation'], ['ramp', 'Counting ramp']] }, { id: 'v', label: 'Input', value: 0.63, min: 0, max: 0.995, step: 0.005, unit: 'V' }, { id: 'N', label: 'Bits', value: 4, min: 2, max: 8, step: 1, jump: true },
], [11, 5.3], [{ title: 'What it tries, clock by clock (V)', x: [0, 8], y: [0, 1.05], xLabel: 'clock' }, { title: 'Error it always leaves (steps)', x: [0, 1], y: [-0.2, 1.2], xLabel: 'input (V)' }], ({ k, v, N }, n) => {
  const s = sar(v, N), L = 2 ** N, t = (x) => n(tidy(x, 4)), clocks = k === 'flash' ? 1 : k === 'sar' ? N : s.code + 1, levels = Array.from({ length: L - 1 }, (_, i) => (i + 1) / L);
  const tries = k === 'sar' ? s.tries.flatMap(([y], i) => [[i, y], [i + 1, y]]) : k === 'ramp' ? Array.from({ length: s.code + 1 }, (_, i) => [[i, (i + 1) / L], [i + 1, (i + 1) / L]]).flat() : [];
  return {
    parts: PARTS[k],
    draw: [{ x: [0, Math.max(clocks, 1)], y: [0, 1.05], series: [...(k === 'flash' ? levels.map((y) => ({ type: 'line', pts: [[0, y], [1, y]], color: y <= v ? C.red : C.pale, width: L > 64 ? 1 : 2 })) : [{ type: 'line', pts: tries, color: C.red, width: 3 }]), { type: 'mark', y: v, label: 'input' }] }, { x: L > 32 ? [Math.max(0, v - 8 / L), Math.min(1, v + 8 / L)] : [0, 1], y: [-0.2, 1.2], series: [{ type: 'line', pts: Array.from({ length: L }, (_, i) => [[i / L, 0], [(i + 1) / L, 1]]).flat(), color: C.blue, width: 2 }, { type: 'dots', pts: [[v, v * L - s.code]], color: C.ink, r: 6 }] }],
    read: [['Code', `${s.code.toString(2).padStart(N, '0')} = ${s.code}`], ['It means', `${t(s.code / L)} V`], ['Smallest step', `1/${L} V = ${t(1 / L)} V`], ['Clocks needed', k === 'ramp' ? `${clocks} now, up to ${L}` : String(clocks)], ['Comparators', k === 'flash' ? String(L - 1) : '1']],
  };
});
