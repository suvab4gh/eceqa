import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const W = {
  pulse: { name: 'Pulse', a: 'time (µs)', b: 'frequency (MHz)', one: ['Pulse length', 'µs'], two: ['Bandwidth to the first zero', 'MHz'] },
  antenna: { name: 'Antenna', a: 'position along it (wavelengths)', b: 'direction, sin θ', one: ['Antenna length', 'λ'], two: ['Half the beam, in sin θ', ''] },
  record: { name: 'FFT record', a: 'time (s)', b: 'offset from the tone (Hz)', one: ['Record length', 's'], two: ['Closest tones you can separate', 'Hz'] },
  symbol: { name: 'Data symbol', a: 'time (ns)', b: 'frequency (GHz)', one: ['Symbol time', 'ns'], two: ['Bandwidth to the first zero', 'GHz'] },
};

export default flat([
  { id: 'w', label: 'Where', value: 'pulse', options: Object.entries(W).map(([k, v]) => [k, v.name]) },
  { id: 'T', label: 'Width here', value: 1, min: 0.3, max: 6, step: 0.05 },
], [
  { title: 'On this side', x: [-4, 4], y: [0, 1.2], hover: false }, { title: 'On the other side', x: [-4, 4], y: [0, 1.1] },
], ({ w, T }, n) => {
  const o = W[w], S = (f) => Math.abs(f * T) < 1e-9 ? 1 : Math.abs(Math.sin(Math.PI * f * T) / (Math.PI * f * T)), t = (v) => n(tidy(v, 2));
  return {
    draw: [
      { series: [{ type: 'line', pts: curve((x) => (Math.abs(x) <= T / 2 ? 1 : 0), -4, 4, 1600), color: C.blue, width: 3, fill: 0.2 }], x: [-4, 4], y: [0, 1.2], xLabel: o.a },
      { series: [{ type: 'band', x: [-1 / T, 1 / T], color: C.amber, alpha: 0.18 }, { type: 'line', pts: curve(S, -4, 4, 900), color: C.red, width: 3 }], x: [-4, 4], y: [0, 1.1], xLabel: o.b },
    ],
    read: [[o.one[0], `${t(T)} ${o.one[1]}`], [o.two[0], `${t(1 / T)} ${o.two[1]}`], ['One times the other', '1, always']],
  };
});
