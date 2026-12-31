import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const W = {
  array: ['Antenna array', (a, N, t) => [['The angle means', 'direction, for antennas λ/2 apart'], ['Direction', Math.abs(a) <= 180 ? `${t((180 * Math.asin(a / 180)) / Math.PI, 1)}° from straight ahead` : 'beyond the horizon']]],
  dft: ['DFT bin', (a, N, t) => [['The angle means', 'how far the tone is from the bin'], ['Offset', `${t((a * N) / 360)} bins`]]],
  fir: ['Averaging filter', (a, N, t) => [['The angle means', 'frequency'], ['Frequency', `${t(a / 360, 3)} cycles per sample`]]],
  slits: ['Light through slits', (a, N, t) => [['The angle means', 'path difference'], ['Path difference', `${t(a / 360)} wavelengths`]]],
};

export default flat([
  { id: 'w', label: 'Where', value: 'array', options: Object.entries(W).map(([k, v]) => [k, v[0]]) },
  { id: 'n', label: 'Number of arrows N', value: 8, min: 2, max: 24, step: 1, jump: true },
  { id: 'a', label: 'Each turned by ψ', value: 20, min: -360, max: 360, step: 1, unit: '°' },
], [
  { title: 'Tip to tail', x: [-6, 6], y: [-6, 6], square: true, hover: false }, { title: 'Length of the sum', x: [-360, 360], y: [0, 8], xLabel: 'ψ (degrees)' },
], ({ w, n, a }, num) => {
  const N = Math.round(n), r = (a * Math.PI) / 180, size = (d) => { const h = (d * Math.PI) / 360, s = Math.sin(h); return Math.abs(s) < 1e-9 ? N : Math.abs(Math.sin(N * h) / s); }, t = (v, k = 2) => num(tidy(v, k)), pts = [[0, 0]];
  for (let i = 0; i < N; i++) { const [x, y] = pts.at(-1); pts.push([x + Math.cos(i * r), y + Math.sin(i * r)]); }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, h = Math.max(1.4, (Math.max(...ys) - Math.min(...ys)) / 2 + 0.4, (Math.max(...xs) - Math.min(...xs)) / 4 + 0.4);
  return {
    draw: [
      { series: [...pts.slice(1).map((p, i) => ({ type: 'arrow', from: pts[i], to: p, color: C.blue, width: 2 })), { type: 'arrow', from: [0, 0], to: pts.at(-1), color: C.red, label: 'sum' }], x: [mx - h, mx + h], y: [my - h, my + h] },
      { series: [{ type: 'line', pts: curve(size, -360, 360, 900), color: C.red }, { type: 'mark', x: 360 / N, label: '360°/N' }, { type: 'dots', pts: [[a, size(a)]], color: C.ink, r: 6 }], x: [-360, 360], y: [0, N * 1.1] },
    ],
    read: [...W[w][1](a, N, t), ['Length of the sum', `${t(size(a))} of ${N}`]],
  };
});
