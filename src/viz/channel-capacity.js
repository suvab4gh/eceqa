import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';
import { h2 } from './lab-binary-entropy.js';

/** Chances of each output for input 0 and for input 1. */
const rows = (k, e) => (k === 'bsc' ? [[1 - e, e], [e, 1 - e]] : k === 'bec' ? [[1 - e, 0, e], [0, 1 - e, e]] : [[1, 0], [e, 1 - e]]);
/** Mutual information in bits when a 1 is sent with chance q. */
export function mutual(k, e, q) {
  const r = rows(k, e), H = (v) => v.reduce((s, x) => (x > 0 ? s - x * Math.log2(x) : s), 0);
  return H(r[0].map((v, i) => (1 - q) * v + q * r[1][i])) - (1 - q) * H(r[0]) - q * H(r[1]);
}
export function capacity(k, e) { let best = [0, 0]; for (let i = 0; i <= 2000; i++) { const v = mutual(k, e, i / 2000); if (v > best[1]) best = [i / 2000, v]; } return best; }

export default circuitPage([{ id: 'k', label: 'Channel', value: 'bsc', options: [['bsc', 'Flips bits'], ['bec', 'Loses bits'], ['z', 'Only 1s fail']] }, { id: 'e', label: 'Chance of trouble', value: 0.1, min: 0, max: 1, step: 0.01 }, { id: 'q', label: 'How often you send a 1', value: 0.5, min: 0, max: 1, step: 0.01 }], [10, 4.6], [{ title: 'Bits that get through, for each way of using it', x: [0, 1], y: [0, 1.05], xLabel: 'how often a 1 is sent' }], ({ k, e, q }, n) => {
  const r = rows(k, e), t = (v, d = 3) => n(tidy(v, d)), [bq, cap] = capacity(k, e), I = mutual(k, e, q), y = [1, 3.6], out = k === 'bec' ? [1, 3.6, 2.3] : [1, 3.6], names = ['0', '1', 'lost'], parts = [];
  r.forEach((row, i) => row.forEach((p, j) => { if (p > 0) parts.push({ k: 'wire', pts: [[2.6, y[i]], [7, out[j]]], color: i === j ? C.green : C.red }, { k: 'text', at: i === j ? [4.8, y[i] + (i ? 0.35 : -0.35)] : [3.9, y[i] + (out[j] - y[i]) * 0.3 + (i ? -0.32 : 0.32)], text: t(p, 2), color: i === j ? C.green : C.red, bold: true }); }));
  return {
    parts: [...parts, ...y.flatMap((v, i) => [{ k: 'block', at: [2.2, v], w: 0.8, h: 0.8, label: i }, { k: 'text', at: [1.5, v], text: `${t(i ? q : 1 - q, 2)}`, align: 'end', color: C.muted }]), ...out.map((v, j) => ({ k: 'block', at: [j === 2 ? 7.6 : 7.4, v], w: j === 2 ? 1.2 : 0.8, h: 0.8, label: names[j] })), { k: 'text', at: [2.2, 0.25], text: 'sent', color: C.muted }, { k: 'text', at: [7.4, 0.25], text: 'received', color: C.muted }],
    draw: [[{ type: 'line', pts: Array.from({ length: 101 }, (_, i) => [i / 100, mutual(k, e, i / 100)]), color: C.red, width: 3 }, { type: 'mark', y: cap, label: 'capacity' }, { type: 'dots', pts: [[q, I]], color: C.ink, r: 6 }]],
    read: [['Mutual information now', `${t(I)} bits per use`], ['Capacity', `${t(cap)} bits, at ${t(bq, 2)}`], ['Formula', k === 'bsc' ? `1 − H(${t(e, 2)}) = ${t(1 - h2(e))}` : k === 'bec' ? `1 − ${t(e, 2)}` : 'no simple one: the best input is lopsided'], ['Doubt that remains', k === 'bsc' && e === 0.5 ? 'all of it: output tells nothing' : 'H(X) − I']],
  };
});
