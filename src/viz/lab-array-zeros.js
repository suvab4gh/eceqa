import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export default flat([{ id: 'n', label: 'Elements N', value: 6, min: 2, max: 12, step: 1, jump: true }, { id: 'd', label: 'Spacing', value: 0.5, min: 0.1, max: 1.2, step: 0.01, unit: 'λ' }, { id: 'a', label: 'Look at, from the line of elements', value: 70, min: 0, max: 180, step: 1, unit: '°' }], [
  { title: 'The array as an FIR filter: zeros on the unit circle', x: [-2.4, 2.4], y: [-1.25, 1.25], square: true, hover: false }, { title: 'Pattern', x: [0, 180], y: [0, 1.1], xLabel: 'angle (degrees)' },
], ({ n, d, a }, num) => {
  const N = Math.round(n), psi = (t) => 2 * Math.PI * d * Math.cos((t * Math.PI) / 180), p = psi(a), on = (u) => [Math.cos(u), Math.sin(u)], zeros = Array.from({ length: N - 1 }, (_, i) => on((2 * Math.PI * (i + 1)) / N)), af = (u) => zeros.reduce((m, [x, y]) => m * Math.hypot(Math.cos(u) - x, Math.sin(u) - y), 1) / N, me = on(p), r = psi(0);
  return {
    draw: [[{ type: 'line', pts: Array.from({ length: 121 }, (_, i) => on((i * Math.PI) / 60)), color: C.pale }, { type: 'line', name: 'directions that exist', pts: Array.from({ length: 161 }, (_, i) => { const [x, y] = on(-r + (2 * r * i) / 160); return [1.07 * x, 1.07 * y]; }), color: C.green, width: 6, alpha: 0.6 }, ...zeros.map((z) => ({ type: 'line', quiet: true, pts: [me, z], color: C.amber, width: 1.5 })), { type: 'dots', name: 'zeros', pts: zeros, color: C.blue, r: 6 }, { type: 'dots', name: 'where you look', pts: [me], color: C.red, r: 8 }], [{ type: 'line', pts: curve((t) => af(psi(t)), 0, 180, 400), color: C.red, width: 3 }, { type: 'dots', pts: [[a, af(p)]], color: C.ink, r: 6 }]],
    read: [['Gain = distances to the zeros, multiplied', num(tidy(af(p)))], ['ψ here', `${num(tidy((p * 180) / Math.PI, 0))}°`], ['The green arc covers', `${num(tidy((2 * r * 180) / Math.PI, 0))}° of the circle`], ['Beams', 2 * r >= 4 * Math.PI - 0.01 ? 'the arc passes ψ = 0 again: grating lobes' : 'one']],
  };
});
