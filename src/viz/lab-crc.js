import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';

/** Shift register for x³ + x + 1, fed with bits from the left. Returns the register [r2, r1, r0] after each bit. */
export function divide(bits) { const seen = [[0, 0, 0]]; for (const b of bits) { const [r2, r1, r0] = seen.at(-1); seen.push([r1, r0 ^ r2, b ^ r2]); } return seen; }
const DATA = [1, 1, 0, 1];
/** The four data bits with their three check bits. */
export const protect = (data = DATA) => [...data, ...divide([...data, 0, 0, 0]).at(-1)];

export default circuitPage([{ id: 'k', label: 'Bits fed in', value: 0, min: 0, max: 7, step: 1, jump: true }, { id: 'e', label: 'Noise flips bit (0: none)', value: 0, min: 0, max: 7, step: 1, jump: true }, { id: 'rx', label: 'Side', value: 'tx', options: [['tx', 'Sender: make the check'], ['rx', 'Receiver: test it']] }], [11.4, 4.6], [], ({ k, e, rx }) => {
  const word = rx === 'tx' ? [...DATA, 0, 0, 0] : protect().map((b, i) => (i + 1 === e ? 1 - b : b)), s = divide(word)[k], col = (v) => (v ? C.red : C.blue), end = divide(word).at(-1), x = [9, 6.4, 3.8];
  return {
    parts: [
      { k: 'text', at: [0.3, 0.6], text: rx === 'tx' ? 'data and three zeros' : 'received', align: 'start', color: C.muted }, ...word.map((b, i) => ({ k: 'block', at: [4 + i * 0.75, 0.6], w: 0.68, h: 0.7, label: b, color: i < k ? C.pale : i === k ? C.amber : C.muted, ink: i < k ? C.muted : C.ink, fill: rx === 'rx' && i + 1 === e ? '#f8d0d5' : undefined })),
      { k: 'wire', pts: [[0.6, 2.6], [1.5, 2.6]] }, { k: 'block', at: [1.9, 2.6], w: 0.7, h: 0.7, label: '⊕' }, { k: 'wire', pts: [[2.25, 2.6], [3.2, 2.6]] }, ...[2, 1, 0].map((r) => ({ k: 'block', at: [x[r], 2.6], w: 1.1, h: 1, label: s[r], color: col(s[r]), ink: col(s[r]) })), ...['1', 'x', 'x²'].map((t, i) => ({ k: 'text', at: [x[2 - i], 1.85], text: t, color: C.muted })),
      { k: 'wire', pts: [[4.35, 2.6], [4.75, 2.6]] }, { k: 'block', at: [5.1, 2.6], w: 0.7, h: 0.7, label: '⊕' }, { k: 'wire', pts: [[5.45, 2.6], [5.85, 2.6]] }, { k: 'wire', pts: [[6.95, 2.6], [8.45, 2.6]] }, { k: 'wire', pts: [[9.55, 2.6], [10.4, 2.6], [10.4, 4], [1.9, 4], [1.9, 2.95]], color: C.amber }, { k: 'wire', pts: [[5.1, 4], [5.1, 2.95]], color: C.amber }, { k: 'dot', at: [5.1, 4], color: C.amber }, { k: 'flow', pts: [[9.55, 2.6], [10.4, 2.6], [10.4, 4], [1.9, 4]], i: s[0] ? 1.2 : 0 },
    ],
    draw: [], read: [['Register x² x 1', s.join(' ')], ['Generator', 'x³ + x + 1, or 1011'], [rx === 'tx' ? 'Check bits' : 'Remainder', k === 7 ? end.join(' ') : 'after 7 bits'], ...(rx === 'tx' ? [['Sent', k === 7 ? protect().join(' ') : '1 1 0 1 and the check']] : [['Verdict', k < 7 ? 'not finished' : end.some(Boolean) ? 'damaged: ask again' : 'clean']])],
  };
});
