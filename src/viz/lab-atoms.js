import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

export default flat([{ id: 'n', label: 'Atoms in a row', value: 6, min: 1, max: 24, step: 1, jump: true }, { id: 'd', label: 'Distance between them', value: 0.25, min: 0.15, max: 0.8, step: 0.005, unit: 'nm' }], [{ title: 'Energy levels as atoms come together', x: [0.15, 0.8], y: [-3, 5], xLabel: 'distance (nm)', yLabel: 'energy (eV)', hover: false }], ({ n, d }, num) => {
  const N = Math.round(n), t = (x, big) => (big ? 9 : 4.5) * Math.exp(-x / (big ? 0.14 : 0.12)), level = (k, x, up) => (up ? 3 : -0.8) - 2 * t(x, up) * Math.cos((k * Math.PI) / (N + 1)), xs = Array.from({ length: 66 }, (_, i) => 0.15 + i * 0.01), ks = Array.from({ length: N }, (_, i) => i + 1);
  const gap = Math.min(...ks.map((k) => level(k, d, true))) - Math.max(...ks.map((k) => level(k, d, false)));
  return {
    draw: [[...ks.flatMap((k) => [{ type: 'line', quiet: true, pts: xs.map((x) => [x, level(k, x, true)]), color: C.blue, width: 1.3 }, { type: 'line', quiet: true, pts: xs.map((x) => [x, level(k, x, false)]), color: C.red, width: 1.3 }]), { type: 'mark', x: d }, { type: 'dots', pts: ks.map((k) => [d, level(k, d, true)]), color: C.blue, r: 4 }, { type: 'dots', pts: ks.map((k) => [d, level(k, d, false)]), color: C.red, r: 4 }, { type: 'text', at: [0.78, 3], dy: -12, align: 'right', text: 'upper level of each atom' }, { type: 'text', at: [0.78, -0.8], dy: -12, align: 'right', text: 'lower level' }]],
    read: [['Levels in each band', `${N}, one per atom`], ['Gap', gap > 0 ? `${num(tidy(gap, 2))} eV` : 'none: the bands overlap'], ['So it is', gap <= 0 ? 'a metal' : gap < 2.5 ? 'a semiconductor' : 'an insulator'], ['Note', 'a simple model, not real silicon']],
  };
});
