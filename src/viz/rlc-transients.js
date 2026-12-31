import { circuit } from './lib/circuit.js';
import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';

const V = 10, L = 10e-3, Cap = 10e-6, T = 6e-3; // a 10 V step at t = 0

export default {
  controls: [
    { id: 'kind', label: 'Circuit', value: 'rlc', options: [['rc', 'RC'], ['rl', 'RL'], ['rlc', 'RLC']] },
    { id: 'r', label: 'Resistance R', value: 20, min: 2, max: 200, step: 1, unit: 'Ω' },
  ],
  create(stage) {
    const c = circuit(stage, 10, 5.4);
    const plot = stage.plot({ title: 'After the switch closes', x: [0, 6], y: [-5, 20], xLabel: 'time (ms)' });
    const plane = stage.plot({ title: 'Poles', x: [-20, 2], y: [-6, 6], xLabel: 'real part (thousand /s)', hover: false });
    let now = 0;
    const solve = (kind, r) => {
      if (kind === 'rc') { const a = 1 / (r * Cap); return { vc: (t) => V * (1 - Math.exp(-a * t)), i: (t) => (V / r) * Math.exp(-a * t), poles: [[-a, 0]] }; }
      if (kind === 'rl') { const a = r / L; return { vl: (t) => V * Math.exp(-a * t), i: (t) => (V / r) * (1 - Math.exp(-a * t)), poles: [[-a, 0]] }; }
      const a = r / (2 * L), w0 = 1 / Math.sqrt(L * Cap), d = a * a - w0 * w0, q = Math.sqrt(Math.abs(d)) || 1e-9;
      const co = d < 0 ? Math.cos : Math.cosh, si = d < 0 ? Math.sin : Math.sinh;
      return {
        vc: (t) => V * (1 - Math.exp(-a * t) * (co(q * t) + (a / q) * si(q * t))), i: (t) => (V / (L * q)) * Math.exp(-a * t) * si(q * t),
        poles: d < 0 ? [[-a, q], [-a, -q]] : [[-a + q, 0], [-a - q, 0]], a, w0, d,
      };
    };
    const show = ({ kind, r }) => {
      const s = solve(kind, r), n = stage.number, i = s.i(now), y0 = 1.3, y1 = 4.3, mid = kind === 'rlc';
      c.draw([
        { k: 'V', a: [1.4, y0], b: [1.4, y1], label: '10 V', side: -1 }, { k: 'switch', a: [1.4, y0], b: [3.2, y0] }, { k: 'R', a: [3.2, y0], b: [5.4, y0], label: `R ${n(r)} Ω` },
        kind === 'rc' ? { k: 'wire', pts: [[5.4, y0], [8, y0]] } : { k: 'L', a: [5.4, y0], b: [8, y0], label: 'L 10 mH' },
        kind === 'rl' ? { k: 'wire', pts: [[8, y0], [8, y1]] } : { k: 'C', a: [8, y0], b: [8, y1], label: 'C 10 µF', color: C.red },
        { k: 'wire', pts: [[8, y1], [1.4, y1]] }, { k: 'gnd', at: [1.4, y1] }, { k: 'flow', pts: [[1.4, y1], [1.4, y0], [8, y0], [8, y1], [1.4, y1]], i: Math.max(-4, Math.min(4, i * 12)) },
        { k: 'text', at: [4.8, 2.9], text: `i = ${n(tidy(i * 1000, 0))} mA`, bold: true, color: C.text },
      ]);
      const main = s.vc ?? s.vl, ms = (f) => curve((t) => f(t * 1e-3), 0, T * 1e3, 400), k = 100;
      plot.draw([
        { type: 'mark', y: V, label: mid || kind === 'rc' ? 'final value' : '' }, { type: 'line', name: s.vc ? 'capacitor voltage (V)' : 'inductor voltage (V)', pts: ms(main), color: C.red, width: 3 },
        { type: 'line', name: 'current (÷100 mA)', pts: ms((t) => (s.i(t) * 1000) / k), color: C.blue }, { type: 'dots', pts: [[now * 1e3, main(now)]], color: C.ink, r: 6 },
      ]);
      plane.draw([{ type: 'cross', pts: s.poles.map(([a, b]) => [a / 1000, b / 1000]), color: C.red }]);
      stage.read(kind === 'rlc' ? [
        ['Natural frequency ω₀', '3162 rad/s'], ['Damping α = R/2L', `${n(s.a)} /s`], ['Damping ratio', n(tidy(s.a / s.w0, 3))], ['Response', Math.abs(s.a / s.w0 - 1) < 0.01 ? 'critically damped' : s.d < 0 ? 'underdamped: it rings' : 'overdamped: it crawls'],
      ] : [['Time constant', `${n(tidy(kind === 'rc' ? r * Cap * 1e3 : (L / r) * 1e3, 3))} ms`], ['After one time constant', '63.2% of the way'], ['After five', '99.3%']]);
    };
    return { update: show, tick(t, p) { now = ((t % 7) / 7) * T; show(p); c.flow(t); } };
  },
};
