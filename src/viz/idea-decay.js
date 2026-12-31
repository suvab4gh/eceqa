import { C } from './lib/colors.js';
import { curve, flat, tidy } from './lib/flat.js';

const W = {
  rc: { name: 'RC circuit', x: 'time (ms)', y: 'voltage left (%)', unit: 'ms', tau: (s) => 2 * s, knob: (s, t) => `R = ${t(2 * s)} kΩ, C = 1 µF`, call: 'time constant RC' },
  holes: { name: 'Extra holes', x: 'time (µs)', y: 'holes still alive (%)', unit: 'µs', tau: (s) => 10 / s, knob: (s, t) => `${t(s)}× the traps`, call: 'lifetime' },
  skin: { name: 'Wave in copper', x: 'depth (µm)', y: 'field left (%)', unit: 'µm', tau: (s) => 2.09 / Math.sqrt(s), knob: (s, t) => `frequency ${t(s)} GHz`, call: 'skin depth' },
  cable: { name: 'Wave on a cable', x: 'distance (m)', y: 'voltage left (%)', unit: 'm', tau: (s) => 50 / s, knob: (s, t) => `loss ${t(0.174 * s)} dB/m`, call: '1/α' },
  wait: { name: 'Waiting for a call', x: 'minutes waited', y: 'chance of still waiting (%)', unit: 'min', tau: (s) => 5 / s, knob: (s, t) => `${t(0.2 * s)} calls a minute`, call: 'mean waiting time' },
};

export default flat([
  { id: 'w', label: 'Where', value: 'rc', options: Object.entries(W).map(([k, v]) => [k, v.name]) },
  { id: 's', label: 'Change the cause by', value: 1, min: 0.3, max: 3, step: 0.05, unit: '×' },
], [{ title: 'What is left', x: [0, 10], y: [0, 105] }], ({ w, s }, n) => {
  const o = W[w], T = o.tau(s), end = 5 * o.tau(1), t = (v) => n(tidy(v, 2));
  return {
    draw: [{ series: [
      { type: 'line', name: 'first tangent', pts: [[0, 100], [T, 0]], color: C.amber, width: 2 }, { type: 'line', pts: curve((x) => 100 * Math.exp(-x / T), 0, end), color: C.blue, width: 3 },
      { type: 'mark', x: T, label: o.call }, { type: 'dots', pts: [1, 2, 3].map((k) => [k * T, 100 * Math.exp(-k)]).filter((q) => q[0] < end), color: C.red, r: 6 }, { type: 'text', at: [T, 36.8], dx: 34, text: '37%', align: 'left' },
    ], x: [0, end], y: [0, 105], xLabel: o.x, yLabel: o.y }],
    read: [['The cause', o.knob(s, t)], [`Here τ is called the ${o.call}`, `${t(T)} ${o.unit}`], ['Half is gone after 0.69τ', `${t(T * Math.LN2)} ${o.unit}`], ['99% is gone after 4.6τ', `${t(T * Math.log(100))} ${o.unit}`]],
  };
});
