import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Delay of n equal steps of inverters driving a load F times the first gate, in units of the unit delay. */
export const chain = (F, n) => n * (F ** (1 / n) + 1);

export default flat([{ id: 'F', label: 'Load ÷ first gate', value: 1000, min: 2, max: 10000, step: 0.1, log: true }, { id: 'N', label: 'Inverters in a row', value: 1, min: 1, max: 12, step: 1, jump: true }], [{ title: 'Total delay', x: [0, 13], y: [0, 100], xLabel: 'inverters in a row' }, { title: 'Size of each inverter', x: [0, 13], y: [0.5, 20000], ylog: true, xLabel: 'position' }], ({ F, N }, n) => {
  const all = Array.from({ length: 12 }, (_, i) => [i + 1, chain(F, i + 1)]), best = all.reduce((a, b) => (b[1] < a[1] ? b : a)), f = F ** (1 / N), t = (v) => n(tidy(v, 1));
  return {
    draw: [{ x: [0, 13], y: [0, best[1] * 4], series: [{ type: 'stem', pts: all.map(([x, y]) => [x, Math.min(y, best[1] * 4)]), color: C.blue }, { type: 'dots', pts: [best], color: C.green, r: 7 }, { type: 'dots', pts: [[N, Math.min(chain(F, N), best[1] * 3.95)]], color: C.ink, r: 6 }] }, [{ type: 'stem', pts: Array.from({ length: N }, (_, i) => [i + 1, f ** i]), color: C.red }, { type: 'mark', y: F, label: 'the load' }]],
    read: [['Each is larger by', `${t(f)}×`], ['Delay', `${N} × (${t(f)} + 1) = ${t(chain(F, N))} units`], ['Best', `${best[0]} inverters, ${t(best[1])} units`], ['Rule', 'grow each by about 4']],
  };
});
