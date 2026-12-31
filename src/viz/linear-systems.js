import { C } from './lib/colors.js';
import { curve } from './lib/flat.js';
import { scene3d, THREE } from './lib/scene3d.js';

// x + y + z = 3,  x + 2y + 3z = 6,  x + 2y + lz = m
export default {
  controls: [
    { id: 'l', label: 'λ, in the third equation', value: 1, min: -1, max: 5, step: 0.05 },
    { id: 'm', label: 'µ, on its right-hand side', value: 4, min: 0, max: 10, step: 0.1 },
  ],
  create(stage) {
    const s = scene3d(stage, {
      start: { from: [7, 5.5, 8], at: [0, 0, 0], label: 'Tilted view' },
      along: { from: [9.5, -0.4, 5.5], at: [0, 0, 0], label: 'Along the crossing line' },
    });
    const at = (x, y, z) => [x - 1, z - 1, -(y - 1)]; // centred on (1, 1, 1); z is up
    const sheets = [C.blue, C.green, C.red].map((c) => s.mesh(new THREE.PlaneGeometry(6, 6), c, { opacity: 0.38, side: THREE.DoubleSide }));
    const place = (m, a, b, c, d) => {
      const n = new THREE.Vector3(a, c, -b), L = n.length(), off = (d - a - b - c) / (L * L);
      m.position.copy(n).multiplyScalar(off);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n.clone().divideScalar(L));
    };
    place(sheets[0], 1, 1, 1, 3); place(sheets[1], 1, 2, 3, 6);
    const shared = s.line(C.ink, 4), dot = s.mesh(new THREE.SphereGeometry(0.16, 20, 14), C.amber), name = s.label('', 0, 0, 0, 'strong');
    shared.set([-0.9, 2.9].map((t) => at(t, 3 - 2 * t, t))); // where the first two planes cross
    const plot = stage.plot({ title: 'z of the solution, as λ changes', x: [-1, 5], y: [-6, 6], xLabel: 'λ', yLabel: 'z' });
    return {
      update({ l, m }) {
        place(sheets[2], 1, 2, l, m);
        const flat = Math.abs(l - 3) < 1e-9, same = flat && Math.abs(m - 6) < 1e-9, z = (m - 6) / (l - 3), seen = !flat && Math.abs(z - 1) < 3;
        dot.visible = name.visible = seen;
        if (seen) { dot.position.set(...at(z, 3 - 2 * z, z)); name.position.set(...at(z, 3 - 2 * z, z)); name.position.y += 0.4; name.element.textContent = 'the solution'; }
        const f = (u) => (m - 6) / (u - 3), n = stage.number, t = (v) => n(+v.toFixed(2) || 0);
        plot.draw([{ type: 'mark', x: 3, label: 'λ = 3' }, { type: 'line', pts: [...curve(f, -1, 2.99, 200), null, ...curve(f, 3.01, 5, 200)], color: C.red }, !flat && { type: 'dots', pts: [[l, z]], color: C.amber, r: 6 }]);
        stage.read([['Rank of A', flat ? '2' : '3'], ['Rank with the right-hand side', flat && same ? '2' : '3'], ['Solutions', same ? 'a whole line of them' : flat ? 'none' : 'exactly one'], ['(x, y, z)', flat ? '' : `(${t(z)}, ${t(3 - 2 * z)}, ${t(z)})`]]);
      },
    };
  },
};
