import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Zero-forcing filter of n taps for a channel 1 + a z^-1, and the pulse after both. */
export function equalise(a, n) {
  const w = Array.from({ length: n }, (_, k) => (-a) ** k), out = Array.from({ length: n + 1 }, (_, k) => (w[k] ?? 0) + a * (w[k - 1] ?? 0));
  return { w, out, noise: w.reduce((s, v) => s + v * v, 0) };
}

export default flat([{ id: 'a', label: 'Echo, one symbol late', value: 0.5, min: -0.95, max: 0.95, step: 0.05 }, { id: 'n', label: 'Taps', value: 3, min: 1, max: 12, step: 1, jump: true }], [{ title: 'Pulse before and after', x: [-0.7, 12.7], y: [-1.1, 1.3], xLabel: 'symbol', hover: false }, { title: 'The taps', x: [-0.7, 12.7], y: [-1.1, 1.3], xLabel: 'tap', hover: false }], ({ a, n: taps }, n) => {
  const s = equalise(a, taps), t = (v, d = 3) => n(tidy(v, d)).replace('-', '−');
  return {
    draw: [[{ type: 'stem', name: 'from the channel', pts: [[-0.12, 1], [0.88, a]], color: C.blue }, { type: 'stem', name: 'after the equaliser', pts: s.out.map((v, k) => [k + 0.12, v]), color: C.red }], [{ type: 'stem', pts: s.w.map((v, k) => [k, v]), color: C.green }]],
    read: [['Echo left', `${t(s.out.at(-1), 4)}, at symbol ${taps}`], ['Noise grows by', `${t(10 * Math.log10(s.noise), 2)} dB`], ['Taps', '1, −a, a², −a³, …'], ['It is', '1/(1 + a z⁻¹), cut short: a filter that undoes a filter']],
  };
});
