import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const S = { harmonic: ['1/n', (n) => 1 / n, Infinity, 'diverges, though slower than anything'], square: ['1/n²', (n) => 1 / n ** 2, Math.PI ** 2 / 6, 'converges to π²/6'], geo: ['(½)ⁿ', (n) => 0.5 ** n, 1, 'converges to 1'], alt: ['±1/n', (n) => (n % 2 ? 1 : -1) / n, Math.LN2, 'converges to ln 2, but only thanks to the signs'], grow: ['1.05ⁿ/20', (n) => 1.05 ** n / 20, Infinity, 'diverges: the terms grow'] };

export default flat([{ id: 's', label: 'Terms', value: 'harmonic', options: Object.entries(S).map(([k, v]) => [k, v[0]]) }, { id: 'n', label: 'How many you add', value: 20, min: 1, max: 100, step: 1, jump: true }], [
  { title: 'Total so far', x: [0, 100], y: [0, 6], xLabel: 'terms added' }, { title: 'Ratio test: next term ÷ this term', x: [0, 100], y: [0, 1.2], xLabel: 'n' },
], ({ s, n }, num) => {
  const [, a, L, say] = S[s], N = Math.round(n), pts = [];
  let t = 0;
  for (let k = 1; k <= 100; k++) { t += a(k); pts.push([k, t]); }
  const top = Math.max(1, ...pts.slice(0, Math.max(N, 10)).map((p) => p[1])) * 1.25;
  return {
    draw: [{ series: [Number.isFinite(L) && { type: 'mark', y: L, label: 'limit' }, { type: 'line', quiet: true, pts, color: C.pale }, { type: 'line', pts: pts.slice(0, N), color: C.blue, width: 3 }, { type: 'dots', pts: [pts[N - 1]], color: C.ink, r: 6 }], x: [0, 100], y: [0, top] }, [{ type: 'mark', y: 1, label: '1: the test says nothing' }, { type: 'line', pts: pts.slice(0, 99).map(([k]) => [k, Math.abs(a(k + 1) / a(k))]), color: C.red, width: 3 }]],
    read: [['Total', num(tidy(pts[N - 1][1], 4))], ['Latest term', num(+a(N).toPrecision(3))], ['In the end it', say]],
  };
});
