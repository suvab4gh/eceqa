import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

let seed = 5;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646, noise = Array.from({ length: 81 }, () => rand() + rand() + rand() - 1.5), pulse = (t) => (t > 0 && t < 0.3 ? Math.sin((Math.PI * t) / 0.3) : 0);
// Each case: the thing, the test, what the slider means, what the total is called.
const W = {
  vec: { name: 'Two vectors', a: null, b: null, knob: (k) => `angle ${Math.round(180 * k)}°`, call: 'a · b' },
  fourier: { name: 'Fourier', a: (t) => (t < 0.5 ? 1 : -1), b: (t, k) => Math.sin(2 * Math.PI * 6 * k * t), knob: (k) => `test tone ${(6 * k).toFixed(1)} cycles`, call: 'half of bₙ' },
  matched: { name: 'Pulse in noise', a: (t) => pulse(t - 0.42) + 0.55 * noise[Math.min(80, Math.floor(t * 80))], b: (t, k) => pulse(t - 0.7 * k), knob: (k) => `template moved to ${(0.7 * k).toFixed(2)}`, call: 'matched filter output' },
  qam: { name: 'Two carriers', a: (t) => Math.cos(6 * Math.PI * t), b: (t, k) => Math.cos(6 * Math.PI * t - Math.PI * k), knob: (k) => `phase ${Math.round(180 * k)}°`, call: 'what leaks across' },
};

export default flat([
  { id: 'w', label: 'Where', value: 'fourier', options: Object.entries(W).map(([k, v]) => [k, v.name]) },
  { id: 'k', label: 'Change the test', value: 0.17, min: 0, max: 1, step: 0.005 },
], [
  { title: 'Multiply', x: [0, 1], y: [-1.5, 1.5], hover: false }, { title: 'The total, for every test', x: [0, 1], y: [-1, 1], xLabel: 'slider' },
], ({ w, k }, n) => {
  const o = W[w];
  if (w === 'vec') {
    const a = [0.8, 0.6], b = (q) => { const t = Math.atan2(0.6, 0.8) - Math.PI * q; return [Math.cos(t), Math.sin(t)]; }, B = b(k), dot = (q) => a[0] * b(q)[0] + a[1] * b(q)[1], d = dot(k);
    return {
      draw: [{ series: [{ type: 'line', pts: [B, [a[0] * d, a[1] * d]], color: C.axis, dash: [4, 4] }, { type: 'line', name: 'shadow of b on a', pts: [[0, 0], [a[0] * d, a[1] * d]], color: C.amber, width: 8 }, { type: 'arrow', from: [0, 0], to: a, color: C.blue, label: 'a' }, { type: 'arrow', from: [0, 0], to: B, color: C.green, label: 'b' }], x: [-2.2, 2.2], y: [-1.15, 1.15] }, [{ type: 'line', pts: curve(dot, 0, 1), color: C.red }, { type: 'dots', pts: [[k, d]], color: C.ink, r: 6 }]],
      read: [['The test', o.knob(k)], ['Entry by entry', `${n(tidy(a[0] * B[0], 2))} + ${n(tidy(a[1] * B[1], 2))}`], [`Total, called ${o.call}`, n(tidy(d))]],
    };
  }
  const N = 400, tot = (q) => { let s = 0; for (let i = 0; i < N; i++) { const t = (i + 0.5) / N; s += o.a(t) * o.b(t, q); } return s / N; }, all = curve(tot, 0, 1, 120), m = Math.max(...all.map((q) => Math.abs(q[1]))) * 1.2;
  return {
    draw: [
      { series: [{ type: 'line', name: 'product', pts: curve((t) => o.a(t) * o.b(t, k), 0, 1, 500), color: C.amber, fill: 0.35, width: 1 }, { type: 'line', name: 'the thing', pts: curve(o.a, 0, 0.9999, 500), color: C.blue }, { type: 'line', name: 'the test', pts: curve((t) => o.b(t, k), 0, 1, 500), color: C.green }], x: [0, 1], y: [-1.6, 1.6], xLabel: 'time' },
      { series: [{ type: 'line', pts: all, color: C.red }, { type: 'dots', pts: [[k, tot(k)]], color: C.ink, r: 6 }], x: [0, 1], y: [-m, m] },
    ],
    read: [['The test', o.knob(k)], [`Total amber area, called ${o.call}`, n(tidy(tot(k)))]],
  };
});
