import { C } from './lib/colors.js';
import { flat } from './lib/flat.js';

const X = [1, 2, 3, 4], H = [1, 1, 1], LIN = [1, 3, 6, 9, 7, 4];

export default flat([{ id: 'n', label: 'DFT length N', value: 4, min: 4, max: 8, step: 1, jump: true }], [
  { title: 'Ordinary convolution, wrapped into N places', x: [-0.6, 7.6], y: [0, 17], xLabel: 'n', hover: false },
], ({ n }) => {
  const N = Math.round(n), out = Array(N).fill(0), bars = [], C1 = [];
  LIN.forEach((v, i) => { const k = i % N, wrapped = i >= N; bars.push({ type: 'line', quiet: true, pts: [[k, out[k]], [k, out[k] + v]], color: wrapped ? C.red : C.blue, width: 26 }); if (wrapped) C1.push({ type: 'text', at: [k, out[k] + v / 2], text: `${v} wrapped`, color: '#fff' }); out[k] += v; });
  return {
    draw: [[...bars, ...C1, { type: 'mark', x: N - 0.5, label: 'the circle closes here' }, ...out.map((v, k) => ({ type: 'text', at: [k, v], dy: -12, text: String(v) }))]],
    read: [['x', X.join(', ')], ['h', H.join(', ')], ['What the DFT gives', out.join(', ')], ['Right answer?', N >= 6 ? 'yes: N ≥ 4 + 3 − 1' : 'no: the tail fell on the start']],
  };
});
