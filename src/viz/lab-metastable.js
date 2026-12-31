import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const TAU = 20; // ps
/** Mean time between failures in seconds: wait in ps, clock 1 GHz, data 100 MHz, window 20 ps. */
export const mtbf = (wait) => Math.exp(wait / TAU) / (20e-12 * 1e9 * 1e8);
const human = (s, n) => (s < 1e-3 ? `${n(tidy(s * 1e6, 1))} µs` : s < 1 ? `${n(tidy(s * 1e3, 1))} ms` : s < 3600 ? `${n(tidy(s, 0))} s` : s < 3.15e7 ? `${n(tidy(s / 86400, 1))} days` : `${n(+(s / 3.156e7).toPrecision(2))} years`);

export default flat([{ id: 'd', label: 'Tilt at the start, 10 to the power', value: -4, min: -12, max: -1, step: 0.1, unit: 'V' }, { id: 'w', label: 'Time you wait before using it', value: 300, min: 50, max: 1000, step: 10, unit: 'ps' }], [{ title: 'Two inverters making up their mind', x: [0, 1000], y: [0, 1.05], xLabel: 'time (ps)', yLabel: 'V' }], ({ d, w }, n) => {
  const x0 = 10 ** d, go = (s) => Array.from({ length: 401 }, (_, i) => { const t = i * 2.5; return [t, 0.5 + s * 0.5 * Math.tanh(2 * x0 * Math.exp(Math.min(t / TAU, 60)))]; }), done = TAU * Math.log(0.45 / x0);
  return {
    draw: [[{ type: 'line', name: 'falls to 1', pts: go(1), color: C.red, width: 3 }, { type: 'line', name: 'falls to 0', pts: go(-1), color: C.blue, width: 3 }, { type: 'mark', y: 0.5, label: 'balanced' }, { type: 'mark', x: w, label: 'you look here' }]],
    read: [['Decided after about', `${n(tidy(done, 0))} ps`], ['Each 20 ps more', 'divides the risk by e'], ['One failure every', human(mtbf(w), n)], ['At', '1 GHz clock, 100 MHz of stray data']],
  };
});
