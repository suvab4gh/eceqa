import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';

export default circuitPage([
  { id: 'n', label: 'Sections in the chain', value: 2, min: 1, max: 12, step: 1, jump: true }, { id: 'e', label: 'Far end', value: 'open', options: [['open', 'Open'], ['short', 'Shorted'], ['z0', 'Ended in Z₀']] }, { id: 'p', label: 'Bridge resistor', value: 10, min: 1, max: 40, step: 1, unit: 'Ω' },
], [10, 3.6], [{ title: 'Resistance at the near end', x: [0, 12], y: [0, 60], xLabel: 'sections', yLabel: 'ohms' }], ({ n, e, p }, num) => {
  const S = 10, N = Math.round(n), Z0 = (S + Math.sqrt(S * S + 4 * S * p)) / 2, go = (end) => { const pts = [[0, end]]; let z = end; for (let k = 1; k <= 12; k++) { const y = Number.isFinite(z) ? (p * z) / (p + z) : p; z = S + y; pts.push([k, z]); } return pts; };
  const ends = { open: go(Infinity), short: go(0), z0: go(Z0) }, show = Math.min(N, 4), dx = 2, parts = [{ k: 'open', at: [0.5, 0.9] }, { k: 'open', at: [0.5, 2.9] }, { k: 'wire', pts: [[0.6, 2.9], [0.8 + show * dx, 2.9]] }];
  for (let k = 0; k < show; k++) parts.push({ k: 'R', a: [k ? 0.8 + k * dx : 0.6, 0.9], b: [0.8 + (k + 1) * dx, 0.9], label: k ? '' : '10 Ω' }, { k: 'R', a: [0.8 + (k + 1) * dx, 0.9], b: [0.8 + (k + 1) * dx, 2.9], label: k ? '' : `${num(p)} Ω`, color: C.amber });
  parts.push({ k: 'text', at: [9.5, 1.9], text: N > 4 ? `… ${N - 4} more` : '' });
  return {
    parts,
    draw: [{ series: [{ type: 'mark', y: Z0, label: 'endless chain, Z₀' }, ...Object.entries(ends).map(([k, v]) => ({ type: 'line', name: k === 'z0' ? 'ended in Z₀' : k === 'open' ? 'open' : 'shorted', pts: v.slice(1), color: k === 'open' ? C.blue : k === 'short' ? C.red : C.green, width: k === e ? 4 : 1.5 })), { type: 'dots', pts: [ends[e][N]], color: C.ink, r: 6 }], x: [0.5, 12], y: [0, Z0 * 2] }],
    read: [['Near end sees', `${num(tidy(ends[e][N][1], 2))} Ω`], ['Endless chain, Z₀', `${num(tidy(Z0, 2))} Ω`], ['A long chain', 'hides whatever is at its far end']],
  };
});
