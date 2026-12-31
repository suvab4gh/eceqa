import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';

const T = 1, B = 4, loop = (x0, x1, i) => ({ k: 'flow', pts: [[x0, B], [x0, T], [x1, T], [x1, B], [x0, B]], i });

export default circuitPage([
  { id: 'w', label: 'Pair', value: 'charge', options: [['charge', 'RC and RL'], ['share', 'Divide voltage, divide current'], ['ring', 'Series and parallel resonance']] },
  { id: 'side', label: 'Show', value: 'one', options: [['one', 'The circuit'], ['two', 'Its dual']] },
  { id: 'k', label: 'Change the resistor', value: 1, min: 0.3, max: 3, step: 0.05, unit: '×' },
], [10, 5], [{ title: 'The answer', x: [0, 5], y: [0, 1.1] }], ({ w, side, k }, n) => {
  const one = side === 'one', t = (v) => n(tidy(v, 2)), wire = (...pts) => ({ k: 'wire', pts });
  if (w === 'charge') {
    return {
      parts: one ? [{ k: 'V', a: [2, T], b: [2, B], label: '1 V', side: -1 }, { k: 'R', a: [2, T], b: [7, T], label: `R = ${t(k)} kΩ` }, { k: 'C', a: [7, T], b: [7, B], label: 'C = 1 µF', color: C.red }, wire([7, B], [2, B]), loop(2, 7, 1)]
        : [{ k: 'I', a: [2, B], b: [2, T], label: '1 A', side: -1 }, wire([2, T], [8, T]), wire([2, B], [8, B]), { k: 'R', a: [5, T], b: [5, B], label: `G = ${t(k)} S` }, { k: 'L', a: [8, T], b: [8, B], label: 'L = 1 mH', color: C.red }, loop(2, 5, 1), loop(5, 8, 0.6)],
      draw: [{ series: [{ type: 'line', name: one ? 'voltage on C (V)' : 'current in L (A)', pts: curve((x) => 1 - Math.exp(-x / k), 0, 5), color: C.red, width: 3 }, { type: 'mark', x: k, label: one ? 'RC' : 'GL' }], x: [0, 5], y: [0, 1.1], xLabel: 'time (ms)' }],
      read: [['Cannot jump', one ? 'voltage on C' : 'current in L'], ['Time constant', `${one ? 'RC' : 'GL = L/R'} = ${t(k)} ms`], ['Driven by', one ? 'a voltage source, in series' : 'a current source, in parallel']],
    };
  }
  if (w === 'share') {
    const s = k / (1 + k);
    return {
      parts: one ? [{ k: 'V', a: [2, T], b: [2, B], label: '10 V', side: -1 }, { k: 'R', a: [2, T], b: [7, T], label: '1 kΩ' }, { k: 'R', a: [7, T], b: [7, B], label: `${t(k)} kΩ`, color: C.red }, wire([7, B], [2, B]), loop(2, 7, 2 / (1 + k))]
        : [{ k: 'I', a: [2, B], b: [2, T], label: '10 mA', side: -1 }, wire([2, T], [8, T]), wire([2, B], [8, B]), { k: 'R', a: [5, T], b: [5, B], label: '1 mS' }, { k: 'R', a: [8, T], b: [8, B], label: `${t(k)} mS`, color: C.red }, loop(2, 5, 1), loop(5, 8, 2 * s)],
      draw: [{ series: [{ type: 'line', name: one ? 'voltage on the red part (V)' : 'current in the red part (mA)', pts: curve((x) => (10 * x) / (1 + x), 0, 3), color: C.red, width: 3 }, { type: 'dots', pts: [[k, 10 * s]], color: C.ink, r: 6 }], x: [0, 3], y: [0, 10], xLabel: one ? 'its resistance (kΩ)' : 'its conductance (mS)' }],
      read: [['Red part gets', `${t(10 * s)} ${one ? 'V' : 'mA'}`], ['Rule', one ? 'its R ÷ sum of R' : 'its G ÷ sum of G'], ['Shared by both', one ? 'the current' : 'the voltage']],
    };
  }
  const Q = 5 / k, g = (x) => 1 / Math.hypot(1, Q * (x - 1 / x));
  return {
    parts: one ? [{ k: 'AC', a: [1.6, T], b: [1.6, B], label: 'v', side: -1 }, { k: 'R', a: [1.6, T], b: [4, T], label: `R × ${t(k)}` }, { k: 'L', a: [4, T], b: [6.4, T], label: 'L' }, { k: 'C', a: [6.4, T], b: [8.4, T], label: 'C' }, wire([8.4, T], [8.4, B], [1.6, B]), loop(1.6, 8.4, 1)]
      : [{ k: 'I', a: [1.6, B], b: [1.6, T], label: 'i', side: -1 }, wire([1.6, T], [8.4, T]), wire([1.6, B], [8.4, B]), { k: 'R', a: [3.8, T], b: [3.8, B], label: `G × ${t(k)}` }, { k: 'C', a: [6, T], b: [6, B], label: 'C' }, { k: 'L', a: [8.4, T], b: [8.4, B], label: 'L' }, loop(1.6, 3.8, 1), loop(6, 8.4, 2)],
    draw: [{ series: [{ type: 'line', name: one ? 'current for 1 V' : 'voltage for 1 A', pts: curve(g, 0.2, 3), color: C.red, width: 3 }, { type: 'mark', x: 1, label: 'ω₀ = 1/√(LC)' }], x: [0.2, 3], y: [0, 1.1], xLabel: 'ω/ω₀' }],
    read: [['At resonance', one ? 'impedance is smallest, just R' : 'impedance is largest, just R'], ['Q', `${one ? 'ω₀L/R' : 'ω₀C/G'} = ${t(Q)}`], ['L and C carry', one ? `${t(Q)} times the source voltage` : `${t(Q)} times the source current`]],
  };
});
