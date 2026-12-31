import { C } from './lib/colors.js';
import { curve, tidy } from './lib/flat.js';

const VT = 0.02585;
/** Mobility in silicon at 300 K, cm²/Vs, against total doping (Van Zeghbroeck's fit). */
export const mobility = (N, holes) => (holes ? 44.9 + 425.6 / (1 + (N / 2.23e17) ** 0.719) : 68.5 + 1345.5 / (1 + (N / 9.2e16) ** 0.711));

export default {
  controls: [
    { id: 'E', label: 'Electric field', value: 10, min: -30, max: 30, step: 1, unit: 'V/cm' },
    { id: 'N', label: 'Doping (n-type)', value: 1e15, min: 1e14, max: 1e19, log: true, unit: '/cm³' },
    { id: 'tau', label: 'Hole lifetime', value: 20, min: 2, max: 100, step: 1, unit: 'µs' },
    { id: 't', label: 'Time since the flash', value: 4, min: 0.5, max: 30, step: 0.5, unit: 'µs' },
  ],
  create(stage) {
    const bar = stage.big({ title: 'Extra holes after a flash of light at x = 0', x: [-3, 3], y: [0, 1.1], xLabel: 'position (mm)', yLabel: 'extra holes', hover: false });
    const count = stage.plot({ title: 'Extra holes still alive', x: [0, 30], y: [0, 1.05], xLabel: 'time (µs)' });
    const mob = stage.plot({ title: 'Mobility in silicon', x: [1e14, 1e19], y: [0, 1500], xlog: true, xLabel: 'doping (/cm³)', yLabel: 'cm²/Vs' });
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const crowd = Array.from({ length: 260 }, () => [Math.sqrt(-2 * Math.log(rand() || 0.5)) * Math.cos(2 * Math.PI * rand()), rand(), rand()]);
    return {
      update({ E, N, tau, t }) {
        const mu = mobility(N, true), D = mu * VT, s = t * 1e-6, x0 = 10 * mu * E * s, wide = (q) => 10 * Math.sqrt(2 * D * q * 1e-6), alive = (q) => Math.exp(-q / tau);
        const shape = (q) => (x) => (alive(q) * wide(0.5) / wide(q)) * Math.exp(-((x - 10 * mu * E * q * 1e-6) ** 2) / (2 * wide(q) ** 2));
        bar.draw([
          { type: 'line', name: 'soon after the flash', pts: curve(shape(0.5), -3, 3, 800), color: C.pale }, { type: 'line', name: 'now', pts: curve(shape(t), -3, 3, 800), color: C.red, width: 3, fill: 0.15 },
          { type: 'dots', pts: crowd.filter((c) => c[2] < alive(t)).map(([g, h]) => [x0 + g * wide(t), 0.62 + 0.4 * h]), color: C.red, r: 2.6 },
          Math.abs(x0) > 0.05 && { type: 'arrow', from: [0, 0.55], to: [x0, 0.55], color: C.amber, label: 'drift' },
        ]);
        count.draw([{ type: 'line', pts: curve(alive, 0, 30), color: C.red }, { type: 'mark', x: tau, label: 'lifetime' }, { type: 'dots', pts: [[t, alive(t)]], color: C.ink, r: 6 }]);
        const pts = (holes) => Array.from({ length: 101 }, (_, i) => { const d = 10 ** (14 + i / 20); return [d, mobility(d, holes)]; });
        mob.draw([{ type: 'line', name: 'electrons', pts: pts(false), color: C.blue }, { type: 'line', name: 'holes', pts: pts(true), color: C.red }, { type: 'dots', pts: [[N, mobility(N, false)], [N, mu]], color: C.ink, r: 5 }]);
        const n = stage.number, rho = 1 / (1.602e-19 * N * mobility(N, false));
        stage.read([['Hole mobility', `${n(tidy(mu, 0))} cm²/Vs`], ['Drift speed', `${n(tidy(mu * E, 0))} cm/s`], ['Diffusion constant', `${n(tidy(D, 1))} cm²/s`], ['Diffusion length', `${n(tidy(1e4 * Math.sqrt(D * tau * 1e-6), 0))} µm`], ['Resistivity', `${n(+rho.toPrecision(3))} Ω cm`]]);
      },
    };
  },
};
