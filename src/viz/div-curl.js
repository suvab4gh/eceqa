import { core, out } from '../core/index.js';
import { C } from './lib/colors.js';
import { scene3d, THREE } from './lib/scene3d.js';

const FIELDS = [['0', 'Source'], ['1', 'Whirl'], ['2', 'Shear'], ['3', 'Point charge'], ['4', 'Wire (1/r whirl)'], ['5', 'Saddle']];

export default {
  controls: [
    { id: 'kind', label: 'Field', value: '0', options: FIELDS },
    { id: 'x', label: 'Box position x', value: 1, min: -2, max: 2, step: 0.1 },
    { id: 'y', label: 'Box position y', value: 0.5, min: -2, max: 2, step: 0.1 },
    { id: 'h', label: 'Box size', value: 0.8, min: 0.1, max: 2, step: 0.05 },
  ],

  create(stage) {
    const s = scene3d(stage, {
      start: { from: [5, 6, 8.5], label: 'Tilted view' },
      top: { from: [0, 11, 0.01], label: 'From above' },
    });
    // The page's z axis points up, so field (x, y, z) is drawn at (x, z, -y).
    const at = (x, y, z) => [x, z, -y];

    const grid = [];
    for (let x = -2.5; x <= 2.5; x += 0.625)
      for (let y = -2.5; y <= 2.5; y += 0.625)
        for (const z of [-0.8, 0, 0.8]) grid.push([x, y, z]);
    const shaft = new THREE.CylinderGeometry(0.018, 0.018, 1, 6).translate(0, 0.5, 0);
    const tip = new THREE.ConeGeometry(0.06, 0.16, 10).translate(0, 0.08, 0);
    const shafts = s.many(shaft, C.blue, grid.length), tips = s.many(tip, C.blue, grid.length);

    const box = s.mesh(new THREE.BoxGeometry(1, 1, 1), C.amber, { opacity: 0.22 });
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), new THREE.LineBasicMaterial({ color: C.amber }));
    box.add(edges);
    const wheel = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.03).translate(0.15, 0, 0), new THREE.MeshLambertMaterial({ color: k ? C.ink : C.red }));
      blade.rotation.y = (k * Math.PI) / 2;
      wheel.add(blade);
    }
    s.scene.add(wheel);
    s.label('x', 3, 0, 0, 'axis'); s.label('y', 0, 0, -3, 'axis'); s.label('z', 0, 1.6, 0, 'axis');

    const shrink = stage.plot({ title: 'Shrink the box: both ratios settle', x: [0.1, 2], y: [-3, 4], xLabel: 'box size', yLabel: 'per unit volume or area' });
    const flux = stage.plot({ title: 'Net flux out of the box', x: [0.1, 2], y: [0, 14], xLabel: 'box size', yLabel: 'flux' });

    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), pos = new THREE.Vector3(), scale = new THREE.Vector3(), mat = new THREE.Matrix4();
    let spin = 0, lastT = 0, rate = 0;

    return {
      update({ kind, x, y, h }) {
        const k = +kind;
        grid.forEach(([gx, gy, gz], i) => {
          core.field(k, gx, gy, gz);
          const f = out(3), size = Math.hypot(...f);
          dir.set(...at(...f)).normalize();
          q.setFromUnitVectors(up, dir);
          const L = size > 1e-6 ? 0.12 + 0.36 * Math.tanh(size / 2) : 0;
          pos.set(...at(gx, gy, gz));
          shafts.setMatrixAt(i, mat.compose(pos, q, scale.set(1, L || 1e-4, 1)));
          tips.setMatrixAt(i, mat.compose(pos.addScaledVector(dir, L), q, scale.setScalar(L ? 1 : 1e-4)));
        });
        shafts.done(); tips.done();
        box.position.set(...at(x, y, 0));
        box.scale.setScalar(h);
        wheel.position.copy(box.position);

        const total = core.box_flux(k, x, y, 0, h, 40), div = total / h ** 3;
        const circ = core.loop_circulation(k, x, y, 0, h, 200), curl = circ / h ** 2;
        rate = Math.max(-6, Math.min(6, curl / 2));

        const D = [], K = [], F = [];
        for (let u = 0.1; u <= 2.001; u += 0.05) {
          const g = core.box_flux(k, x, y, 0, u, 24);
          D.push([u, g / u ** 3]); K.push([u, core.loop_circulation(k, x, y, 0, u, 120) / u ** 2]); F.push([u, g]);
        }
        const inside = (k === 3 || k === 4) && Math.abs(x) < h / 2 && Math.abs(y) < h / 2;
        shrink.draw([
          { type: 'line', name: 'flux ÷ volume', pts: D, color: C.amber },
          { type: 'line', name: 'circulation ÷ area', pts: K, color: C.red },
          { type: 'dots', pts: [[h, div]], color: C.amber, r: 5 }, { type: 'dots', pts: [[h, curl]], color: C.red, r: 5 },
        ]);
        flux.draw([
          k === 3 && { type: 'mark', y: 4 * Math.PI, label: '4π' },
          { type: 'line', pts: F, color: C.amber }, { type: 'dots', pts: [[h, total]], color: C.amber, r: 5 },
        ], { y: k === 0 ? [0, 24] : [-1, 14] });

        const f = (v) => stage.number(Math.abs(v) < 5e-4 ? 0 : +v.toFixed(3));
        stage.read([
          ['Net flux out', f(total)],
          ['Divergence (flux ÷ volume)', inside ? 'depends on box size' : f(div)],
          ['Circulation round the box', f(circ)],
          ['Curl, z part (circulation ÷ area)', inside && k === 4 ? 'depends on box size' : f(curl)],
        ]);
      },
      tick(t) {
        spin += rate * Math.min(0.05, t - lastT);
        lastT = t;
        wheel.rotation.y = spin;
      },
    };
  },
};
