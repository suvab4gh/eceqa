import { core } from '../core/index.js';
import { C } from './lib/colors.js';
import { blues, gridSurface, scene3d, THREE } from './lib/scene3d.js';

const NT = 240, NP = 48;
const rad = (d) => (d * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;

export default {
  controls: [
    { id: 'n', label: 'Number of antennas', value: 8, min: 1, max: 16, step: 1 },
    { id: 'd', label: 'Spacing', value: 0.5, min: 0.1, max: 1.5, step: 0.05, unit: 'λ' },
    { id: 'aim', label: 'Aim the beam', value: 90, min: 0, max: 180, step: 1, unit: '°' },
  ],

  create(stage) {
    const s = scene3d(stage, {
      start: { from: [5, 4.6, 10.6], label: 'Tilted view' },
      side: { from: [0, 0.4, 12], label: 'From the side' },
      end: { from: [12, 1.6, 0.4], label: 'Along the array' },
    });
    const g = gridSurface(NT, NP), sheet = s.mesh(g, '#ffffff', { side: THREE.DoubleSide, opacity: 0.62 });
    sheet.material.vertexColors = true;
    const dots = s.many(new THREE.SphereGeometry(0.07, 14, 10), C.red, 16);
    s.line(C.axis, 1.5).set([[-3.4, 0, 0], [3.4, 0, 0]]);
    const aimLine = s.line(C.amber, 4), aimName = s.label('aim', 0, 0, 0);
    s.label('θ = 0°', 3.75, 0, 0, 'axis');
    s.label('θ = 180°', -3.85, 0, 0, 'axis');

    const pattern = stage.plot({ title: 'Strength in each direction', x: [0, 180], y: [-40, 0], xTicks: [0, 45, 90, 135, 180], xLabel: 'angle from the array, θ (degrees)', yLabel: 'relative strength (dB)' });
    const phase = stage.plot({ title: 'The same curve against phase step ψ', x: [-720, 720], y: [0, 1.05], xTicks: [-720, -360, 0, 360, 720], xLabel: 'ψ between neighbours (degrees)', yLabel: '|AF|' });

    return {
      update({ n, d, aim }) {
        const N = Math.round(n), kd = 2 * Math.PI * d, beta = -kd * Math.cos(rad(aim)), af = (t) => core.array_factor(N, d, beta, t);
        g.shape((i, j) => {
          const t = (Math.PI * i) / NT, q = (2 * Math.PI * j) / NP, r = 3 * af(t);
          return [r * Math.cos(t), r * Math.sin(t) * Math.cos(q), r * Math.sin(t) * Math.sin(q)];
        }, (v) => blues(Math.hypot(...v) / 3));
        const gap = Math.min(0.84 * d, 6 / Math.max(N - 1, 1));
        for (let i = 0; i < 16; i++) dots.put(i, (i - (N - 1) / 2) * gap, 0, 0, i < N ? 1 : 1e-4);
        dots.done();
        const c = Math.cos(rad(aim)), z = Math.sin(rad(aim));
        aimLine.set([[0, 0, 0], [3.3 * c, 3.3 * z, 0]]);
        aimName.position.set(3.55 * c, 3.55 * z, 0);

        const curve = [], sweep = [];
        for (let i = 0; i <= 720; i++) curve.push([i / 4, Math.max(20 * Math.log10(Math.max(af((Math.PI * i) / 720), 1e-9)), -60)]);
        for (let u = -720; u <= 720; u += 2) {
          const h = rad(u) / 2, b = Math.sin(h);
          sweep.push([u, Math.abs(b) < 1e-9 ? 1 : Math.abs(Math.sin(N * h) / (N * b))]);
        }
        const lo = deg(beta - kd), hi = deg(beta + kd);
        pattern.draw([{ type: 'mark', y: -3, label: 'half power' }, { type: 'line', pts: curve, color: C.blue }]);
        phase.draw([
          { type: 'band', x: [Math.max(lo, -720), Math.min(hi, 720)], color: C.amber, alpha: 0.2, label: 'directions that exist' },
          { type: 'line', pts: sweep, color: C.blue },
        ]);

        // Half-power width of the main beam: walk down each side of the peak.
        // A beam along the array's own axis is a cone centred on 0° or 180°.
        const walk = (dir) => { let t = rad(aim); while (t > 0 && t < Math.PI && af(t) > Math.SQRT1_2) t += dir * 5e-4; return t; };
        const a = walk(-1), b = walk(1);
        const width = a <= 0 && b >= Math.PI ? null : a <= 0 ? 2 * b : b >= Math.PI ? 2 * (Math.PI - a) : b - a;
        // A full-strength peak sits at every whole turn of ψ inside the window.
        let peaks = 0;
        for (let k = -4; k <= 4; k++) if (k * 360 >= lo - 1e-6 && k * 360 <= hi + 1e-6) peaks++;
        const D = core.array_directivity(N, d, beta);
        stage.read([
          ['Phase step between antennas, β', `${stage.number(+deg(beta).toFixed(1) || 0)}°`],
          ['Beam width at half power', N > 1 && width ? `${deg(width).toFixed(1)}°` : 'no clear beam'],
          ['Directivity', `${D.toFixed(2)} (${(10 * Math.log10(D)).toFixed(1)} dBi)`],
          ['Unwanted full-strength beams', N > 1 && peaks > 1 ? `${peaks - 1} (grating lobes)` : 'none'],
        ]);
      },
    };
  },
};
