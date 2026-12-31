import { core } from '../core/index.js';
import { C } from './lib/colors.js';
import { scene3d } from './lib/scene3d.js';

const SHAPES = [['0', 'Square'], ['1', 'Sawtooth'], ['2', 'Triangle']];
const POWER = [1, 1 / 3, 1 / 3]; // mean square of each unit-amplitude wave
const BACK = 12;                 // how many harmonics the 3D view shows

const wave = [
  (t) => (t % 1 < 0.5 ? 1 : -1),
  (t) => { const u = t % 1; return u < 0.5 ? 2 * u : 2 * u - 2; },
  (t) => { const u = t % 1; return u < 0.25 ? 4 * u : u < 0.75 ? 2 - 4 * u : 4 * u - 4; },
];

export default {
  controls: [
    { id: 'shape', label: 'Wave to build', value: '0', options: SHAPES },
    { id: 'n', label: 'Highest harmonic used', value: 5, min: 1, max: 49, step: 1 },
  ],

  create(stage) {
    const s = scene3d(stage, {
      start: { from: [-5, 3.9, 7.6], at: [0.4, 0, -1], label: 'Both at once' },
      time: { from: [0, 0.6, 11], at: [0, 0, 0], label: 'Time side' },
      freq: { from: [11, 1.2, -1.6], at: [0, 0, -1.6], label: 'Frequency side' },
    });
    const X = (t) => (t - 1) * 3, Z = (n) => -0.3 - n * 0.27; // two periods; one lane per harmonic
    const sum = s.line(C.red, 5);
    const lanes = Array.from({ length: BACK }, () => s.line(C.blue, 2));
    const floors = Array.from({ length: BACK }, () => s.line(C.pale, 1));
    const bars = Array.from({ length: BACK }, () => s.line(C.amber, 7));
    const names = Array.from({ length: BACK }, (_, i) => s.label(`${i + 1}f`, 3.85, -0.2, Z(i + 1), 'axis'));
    s.label('sum', -3.3, 0, 0.3);
    s.label('time', 0, -1.6, 0.3, 'axis');

    const shape2d = stage.plot({ title: 'The wave and its copy', x: [0, 1], y: [-1.4, 1.4], xLabel: 'time (periods)' });
    const spec = stage.plot({ title: 'Size of each harmonic', x: [0, 20], y: [0, 1.4], xLabel: 'harmonic number' });

    return {
      update({ shape, n }) {
        const k = +shape, N = Math.round(n), pts = [];
        for (let i = 0; i <= 400; i++) { const t = i / 200; pts.push([X(t), core.fourier_sum(k, N, t), 0]); }
        sum.set(pts);
        for (let h = 1; h <= BACK; h++) {
          const b = h <= N ? core.fourier_coef(k, h) : 0, z = Z(h), lane = [];
          if (b) for (let i = 0; i <= 160; i++) { const t = i / 80; lane.push([X(t), b * Math.sin(2 * Math.PI * h * t), z]); }
          lanes[h - 1].set(lane);
          floors[h - 1].set([[X(0), 0, z], [3.5, 0, z]]);
          bars[h - 1].set(b ? [[3.5, 0, z], [3.5, Math.abs(b), z]] : []);
          names[h - 1].visible = h % 2 === 1;
        }

        const copy = [], real = [];
        let peak = 0;
        for (let i = 0; i <= 1000; i++) {
          const t = i / 1000, y = core.fourier_sum(k, N, t);
          copy.push([t, y]);
          const w = wave[k](t), before = real.at(-1);
          if (before && Math.abs(before[1] - w) > 0.5) real.push([t, before[1]]);
          real.push([t, w]);
          peak = Math.max(peak, y);
        }
        shape2d.draw([
          { type: 'line', name: 'target', pts: real, color: C.muted, width: 1.5 },
          { type: 'line', name: `harmonics 1 to ${N}`, pts: copy, color: C.red },
        ]);

        const stems = [];
        let power = 0;
        for (let h = 1; h <= N; h++) {
          const b = core.fourier_coef(k, h);
          power += (b * b) / 2;
          if (b && h <= 20) stems.push([h, Math.abs(b)]);
        }
        spec.draw([{ type: 'stem', pts: stems, color: C.amber }]);
        stage.read([
          ['Sine waves in the sum', String(Array.from({ length: N }, (_, i) => core.fourier_coef(k, i + 1)).filter(Boolean).length)],
          ['Power captured', `${((100 * power) / POWER[k]).toFixed(1)}%`],
          ['Peak of the copy', peak.toFixed(3)],
          ['Overshoot', k === 2 ? 'none: no jump' : `${((100 * Math.max(0, peak - 1)) / 2).toFixed(1)}% of the jump`],
        ]);
      },
    };
  },
};
