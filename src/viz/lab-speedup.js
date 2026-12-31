import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Speed against no pipeline. o: register delay as a share of the whole logic, h: share of instructions that empty half the pipe. */
export const speedup = (k, o, h) => 1 / ((1 / k + (k > 1 ? o : 0)) * (1 + (h * (k - 1)) / 2));

export default flat([{ id: 'k', label: 'Stages', value: 5, min: 1, max: 40, step: 1, jump: true }, { id: 'o', label: 'Register delay, share of the logic', value: 0.03, min: 0, max: 0.2, step: 0.005 }, { id: 'h', label: 'Share of instructions that cause a stall', value: 0.15, min: 0, max: 0.5, step: 0.01 }], [{ title: 'How many times faster', x: [1, 40], y: [0, 20], xLabel: 'stages' }], ({ k, o, h }, n) => {
  const all = Array.from({ length: 40 }, (_, i) => [i + 1, speedup(i + 1, o, h)]), best = all.reduce((a, b) => (b[1] > a[1] ? b : a)), t = (v) => n(tidy(v, 2));
  return {
    draw: [{ x: [1, 40], y: [0, Math.min(40, best[1] * 1.6)], series: [{ type: 'line', name: 'ideal', pts: [[1, 1], [40, 40]], color: C.pale, width: 2 }, { type: 'line', name: 'real', pts: all, color: C.red, width: 3 }, { type: 'dots', pts: [best], color: C.green, r: 7 }, { type: 'dots', pts: [[k, speedup(k, o, h)]], color: C.ink, r: 6 }] }],
    read: [['Speed', `${t(speedup(k, o, h))}×`], ['Ideal', `${k}×`], ['Best', `${best[0]} stages, ${t(best[1])}×`], ['What stops it', 'registers cost time, stalls cost more in a longer pipe']],
  };
});
