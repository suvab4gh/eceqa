import { core } from '../core/index.js';
import { C } from './lib/colors.js';
import { gridSurface, scene3d, THREE } from './lib/scene3d.js';

const KN = 200e-6; // un Cox W/L, A/V^2
const COUNT = 60, N = 48;

export default {
  controls: [
    { id: 'vgs', label: 'Gate voltage', value: 2, min: 0, max: 3, step: 0.05, unit: 'V' },
    { id: 'vds', label: 'Drain voltage', value: 0.6, min: 0, max: 3, step: 0.05, unit: 'V' },
    { id: 'vth', label: 'Threshold voltage', value: 0.7, min: 0.3, max: 1.5, step: 0.05, unit: 'V' },
    { id: 'lambda', label: 'Channel-length modulation λ', value: 0, min: 0, max: 0.2, step: 0.01, unit: 'V⁻¹' },
  ],

  create(stage) {
    const s = scene3d(stage, {
      start: { from: [2.4, 3.4, 8.2], at: [0, 0.1, 0], label: 'Whole transistor' },
      channel: { from: [0.9, 0.5, 5.2], at: [0, 0.1, 0.6], label: 'Channel' },
    });
    const DZ = 2, G = 1.3; // depth; half the channel length
    const box = (w, h, d, x, y, z, color, opacity) => {
      const g = new THREE.BoxGeometry(w, h, d), m = s.mesh(g, color, { opacity });
      m.position.set(x, y, z);
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: C.axis })));
      return m;
    };
    box(6.4, 1.6, DZ, 0, -0.8, 0, C.red, 0.13);                 // p-type body
    box(1.7, 0.6, DZ + 0.01, -G - 0.85, -0.3, 0, C.blue, 0.5);  // source
    box(1.7, 0.6, DZ + 0.01, G + 0.85, -0.3, 0, C.blue, 0.5);   // drain
    box(2 * G + 0.1, 0.12, DZ, 0, 0.06, 0, C.pale, 0.75);       // oxide
    const gate = box(2 * G + 0.1, 0.4, DZ, 0, 0.33, 0, C.amber, 0.85);
    for (const x of [-G - 0.95, G + 0.95]) box(0.8, 0.22, DZ, x, 0.11, 0, C.axis, 1);
    s.label('source, 0 V', -G - 0.95, 0.75, 0);
    const drain = s.label('', G + 0.95, 0.75, 0), gateName = s.label('', 0, 1.1, 0);
    s.label('p-type body', 0, -1.35, 1.05, 'axis');

    // The inversion layer: its thickness follows the charge at each point.
    const thick = new Float32Array(N + 1);
    const layer = gridSurface(N, 3);
    const channel = s.mesh(layer, C.blue, { side: THREE.DoubleSide });
    const electrons = s.many(new THREE.SphereGeometry(0.045, 8, 6), '#12379e', COUNT);

    const family = stage.plot({ title: 'Current against drain voltage', x: [0, 3], y: [0, 600], xLabel: 'drain voltage (V)', yLabel: 'current (µA)' });
    const transfer = stage.plot({ title: 'Current against gate voltage', x: [0, 3], y: [0, 600], xLabel: 'gate voltage (V)', yLabel: 'current (µA)' });
    const charge = stage.plot({ title: 'Overdrive left along the channel', x: [0, 1], y: [0, 2.7], xLabel: 'source to drain', yLabel: 'overdrive left (V)' });
    let current = 0;

    return {
      update({ vgs, vds, vth, lambda }) {
        const vov = vgs - vth, on = vov > 0, id = (g, d) => 1e6 * core.mos_id(g, d, vth, KN, lambda);
        const profile = [];
        for (let i = 0; i <= N; i++) {
          const q = on ? vov - core.mos_channel_v(vov, vds, i / N) : 0;
          thick[i] = q * 0.13;
          profile.push([i / N, q]);
        }
        channel.visible = on;
        layer.shape((i, j) => [-G + (2 * G * i) / N, j === 0 || j === 3 ? -0.004 : -thick[i], j < 2 ? DZ / 2 + 0.012 : -DZ / 2]);
        gate.material.opacity = 0.55 + 0.15 * vgs;
        gateName.element.textContent = `gate, ${vgs.toFixed(2)} V`;
        drain.element.textContent = `drain, ${vds.toFixed(2)} V`;

        const I = current = id(vgs, vds);
        const curves = [], edge = [], now = [], sweep = [];
        for (const g of [1, 1.5, 2, 2.5, 3]) {
          const pts = [];
          for (let v = 0; v <= 3.001; v += 0.05) pts.push([v, id(g, v)]);
          curves.push({ type: 'line', quiet: true, pts, color: C.pale });
          if (id(g, 2.9) > 30) curves.push({ type: 'text', at: [2.8, id(g, 2.8)], dy: -9, text: `${g} V` });
        }
        for (let v = 0; v <= 3.001; v += 0.025) { edge.push([v, id(v + vth, v)]); now.push([v, id(vgs, v)]); sweep.push([v, id(v, vds)]); }
        family.draw([
          ...curves, { type: 'line', pts: edge, color: C.muted, dash: [6, 4], width: 1.5 },
          { type: 'line', pts: now, color: C.blue, width: 3 }, { type: 'dots', pts: [[vds, I]], color: C.ink, r: 6 },
        ]);
        transfer.draw([{ type: 'mark', x: vth, label: 'threshold' }, { type: 'line', pts: sweep, color: C.blue }, { type: 'dots', pts: [[vgs, I]], color: C.ink, r: 6 }]);
        charge.draw([{ type: 'line', pts: profile, color: C.blue, fill: 0.15 }]);

        stage.read([
          ['Region', !on ? 'off (cut-off)' : vds < vov - 1e-9 ? 'linear (triode)' : 'saturation'],
          ['Overdrive, VGS − Vth', `${stage.number(+vov.toFixed(2))} V`],
          ['Drain current', `${stage.number(+I.toFixed(1))} µA`],
          ['Transconductance', `${stage.number(+(1e6 * core.mos_gm(vgs, vds, vth, KN, lambda)).toFixed(1))} µA/V`],
        ]);
      },

      // The same current crosses every point, so where the channel is thin the
      // electrons are further apart and faster: spread them by channel charge.
      tick(t, { vgs, vds, vth }) {
        const vov = vgs - vth, vd = Math.min(vds, vov), K = 2 * vov * vd - vd * vd;
        const total = vov ** 3 - Math.max(vov * vov - K, 0) ** 1.5;
        const mean = K > 1e-6 ? (2 * total) / (3 * K) : vov; // average charge
        const rate = vov > 0 ? (0.0016 * current) / mean : 0;
        for (let i = 0; i < COUNT; i++) {
          const f = (i / COUNT + t * rate) % 1;
          const u = K > 1e-4 ? (vov * vov - (vov ** 3 - f * total) ** (2 / 3)) / K : f;
          const z = (((i * 37) % 60) / 60 - 0.49) * DZ, y = -0.02 - 0.8 * thick[Math.round(Math.min(u, 1) * N)] * (((i * 17) % 10) / 10);
          electrons.put(i, -G + 2 * G * u, y, z, vov > 0 ? 1 : 1e-4);
        }
        electrons.done();
      },
    };
  },
};
