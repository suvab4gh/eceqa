import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const X = { pulse: (t) => (t >= 0 && t < 2 ? 1 : 0), ramp: (t) => (t >= 0 && t < 2 ? t / 2 : 0), two: (t) => ((t >= 0 && t < 0.5) || (t >= 2 && t < 2.5) ? 1 : 0) };
const H = { decay: (t) => (t >= 0 ? Math.exp(-t) : 0), box: (t) => (t >= 0 && t < 1 ? 1 : 0), early: (t) => (Math.abs(t) < 0.5 ? 1 : 0), grow: (t) => (t >= 0 ? Math.exp(0.3 * t) / 2 : 0) };

export default flat([
  { id: 'x', label: 'Input x', value: 'pulse', options: [['pulse', 'Pulse'], ['ramp', 'Ramp'], ['two', 'Two taps']] },
  { id: 'h', label: 'Impulse response h', value: 'decay', options: [['decay', 'Fades'], ['box', 'Averages'], ['early', 'Starts early'], ['grow', 'Grows']] },
  { id: 't', label: 'Time t of the output', value: 1.2, min: -1, max: 6, step: 0.02 },
], [
  { title: 'Slide the flipped h over x', x: [-3, 6], y: [0, 1.5], xLabel: 'τ' },
  { title: 'Output so far', x: [-1, 6], y: [0, 1.5], xLabel: 't' },
], ({ x, h, t }, n) => {
  const f = X[x], g = H[h], d = 0.01, y = (u) => { let s = 0; for (let a = d / 2; a < 2.6; a += d) s += f(a) * g(u - a); return s * d; };
  const all = curve(y, -1, 6, 280), top = Math.max(1.2, ...all.map((q) => q[1])) * 1.1;
  return {
    draw: [[
      { type: 'line', name: 'product', pts: curve((a) => f(a) * g(t - a), -3, 6, 900), color: C.amber, fill: 0.35, width: 1 }, { type: 'line', name: 'x(τ)', pts: curve(f, -3, 6, 900), color: C.blue },
      { type: 'line', name: 'h(t − τ), flipped', pts: curve((a) => g(t - a), -3, 6, 900), color: C.green }, { type: 'mark', x: t, label: 't' },
    ], { series: [{ type: 'line', quiet: true, pts: all, color: C.pale }, { type: 'line', pts: all.filter((q) => q[0] <= t), color: C.red, width: 3 }, { type: 'dots', pts: [[t, y(t)]], color: C.amber, r: 7 }], x: [-1, 6], y: [0, top] }],
    read: [['Shaded area = y(t)', n(tidy(y(t)))], ['Causal?', h === 'early' ? 'no: it answers before the input' : 'yes: h = 0 before t = 0'], ['Stable?', h === 'grow' ? 'no: the area of |h| is endless' : 'yes: the area of |h| is 1']],
  };
});
