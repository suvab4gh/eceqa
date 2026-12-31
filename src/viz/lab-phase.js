import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

export default flat([{ id: 'w', label: 'The filter', value: 'line', options: [['line', 'Phase in proportion to frequency'], ['same', 'Same phase for every frequency']] }, { id: 'p', label: 'Phase of the first harmonic', value: 60, min: 0, max: 180, step: 1, unit: '°' }], [
  { title: 'A square wave, all gains equal to 1', x: [0, 2], y: [-2, 2], xLabel: 'cycles', hover: false }, { title: 'Phase given to each harmonic', x: [0, 20], y: [-1900, 100], xLabel: 'harmonic', yLabel: 'degrees', hover: false },
], ({ w, p }, n) => {
  const ks = Array.from({ length: 10 }, (_, i) => 2 * i + 1), ph = (k) => (w === 'line' ? p * k : p), y = (s) => (t) => ks.reduce((a, k) => a + (4 / (Math.PI * k)) * Math.sin(2 * Math.PI * k * t - (s * ph(k) * Math.PI) / 180), 0);
  return {
    draw: [[{ type: 'line', name: 'in', pts: curve(y(0), 0, 2, 800), color: C.blue, alpha: 0.6 }, { type: 'line', name: 'out', pts: curve(y(1), 0, 2, 800), color: C.red, width: 3 }], { series: [{ type: 'stem', pts: ks.map((k) => [k, -ph(k)]), color: C.amber }], x: [0, 20], y: [-Math.max(60, ph(19)) * 1.15, Math.max(60, ph(19)) * 0.1] }],
    read: [['Shape', w === 'line' ? 'kept, only later' : p > 2 ? 'destroyed, though no gain changed' : 'kept'], ['Delay', w === 'line' ? `${n(tidy(p / 360))} of a cycle for all` : 'different for each harmonic']],
  };
});
