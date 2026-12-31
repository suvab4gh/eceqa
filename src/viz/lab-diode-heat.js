import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const k = 8.617e-5, Is = (T) => 1e-14 * (T / 300) ** 3 * Math.exp((-1.12 / k) * (1 / T - 1 / 300)), V = (i, T) => k * T * Math.log(i / Is(T) + 1);

export default flat([{ id: 'T', label: 'Temperature', value: 340, min: 250, max: 420, step: 5, unit: 'K' }], [{ title: 'Current against voltage (log scale)', x: [0, 0.9], y: [1e-9, 1e-1], ylog: true, xLabel: 'voltage (V)', yLabel: 'amps' }], ({ T }, n) => {
  const line = (t) => Array.from({ length: 81 }, (_, i) => { const a = 10 ** (-9 + i / 10); return [V(a, t), a]; });
  return {
    draw: [[{ type: 'mark', y: 1e-3, label: '1 mA' }, { type: 'line', name: '300 K', pts: line(300), color: C.pale, width: 3 }, { type: 'line', name: `${T} K`, pts: line(T), color: C.red, width: 3 }, { type: 'dots', pts: [[V(1e-3, 300), 1e-3], [V(1e-3, T), 1e-3]], color: C.ink, r: 6 }]],
    read: [['Voltage at 1 mA', `${n(tidy(V(1e-3, T)))} V`], ['Change since 300 K', T === 300 ? '0' : `${n(tidy((1000 * (V(1e-3, T) - V(1e-3, 300))) / (T - 300), 2))} mV per kelvin`], ['Volts for 10× current', `${n(tidy(1000 * k * T * Math.LN10, 1))} mV`], ['Leakage Is is', `${n(+(Is(T) / Is(300)).toPrecision(2))}× that at 300 K`]],
  };
});
