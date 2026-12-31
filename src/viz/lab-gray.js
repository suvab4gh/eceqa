import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';

export const gray = (k) => k ^ (k >> 1);
const ones = (v) => v.toString(2).replaceAll('0', '').length, bits = (v) => v.toString(2).padStart(4, '0');

export default circuitPage([{ id: 'k', label: 'Count', value: 8, min: 1, max: 15, step: 1, jump: true }], [10, 3.8], [{ title: 'Bits that change on the way to each number', x: [0.4, 15.6], y: [0, 4.8], xLabel: 'number', hover: false }], ({ k }) => {
  const row = (y, name, f) => [{ k: 'text', at: [2.2, y], text: name, align: 'end', bold: true }, ...[f(k - 1), f(k)].flatMap((v, j) => bits(v).split('').map((c, i) => { const hot = ((f(k) ^ f(k - 1)) >> (3 - i)) & 1; return { k: 'block', at: [3 + i * 0.75 + j * 3.8, y], w: 0.7, h: 0.8, label: c, color: hot ? C.red : C.muted, fill: hot && j ? C.red : undefined, ink: hot && j ? '#fff' : undefined }; })), { k: 'text', at: [6.1, y], text: '→', bold: true }];
  return {
    parts: [{ k: 'text', at: [4.1, 0.5], text: String(k - 1), bold: true }, { k: 'text', at: [7.9, 0.5], text: String(k), bold: true }, ...row(1.4, 'Binary', (v) => v), ...row(2.8, 'Gray', gray)],
    draw: [[{ type: 'stem', name: 'binary', pts: Array.from({ length: 15 }, (_, i) => [i + 0.9, ones((i + 1) ^ i)]), color: C.blue }, { type: 'stem', name: 'Gray', pts: Array.from({ length: 15 }, (_, i) => [i + 1.15, 1]), color: C.green }, { type: 'mark', x: k }]],
    read: [['Binary changes', `${ones(k ^ (k - 1))} bits at once`], ['Gray changes', 'always 1'], ['If read half way', ones(k ^ (k - 1)) > 1 ? 'binary may show a wild number' : 'both are safe here'], ['To convert', 'XOR each bit with the one on its left']],
  };
});
