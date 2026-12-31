import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';
import { gridSurface, scene3d, THREE } from './lib/scene3d.js';

export default {
  controls: [
    { id: 't', label: 'Angle from a to b', value: 60, min: 0, max: 360, step: 1, unit: '°' }, { id: 'b', label: 'Length of b', value: 1.5, min: 0.2, max: 2, step: 0.05 }, { id: 'c', label: 'Height of c', value: 1.2, min: -1.5, max: 1.5, step: 0.05 },
  ],
  create(stage) {
    const s = scene3d(stage, {
      start: { from: [3.6, 3.2, 4.6], at: [0.4, 0.3, 0], label: 'Tilted view' },
      top: { from: [0, 7, 0.01], at: [0, 0, 0], label: 'From above' },
    });
    const arrow = (color, name) => { const line = s.line(color, 5), tip = s.mesh(new THREE.ConeGeometry(0.08, 0.24, 16), color), tag = s.label(name, 0, 0, 0, 'strong'); return (x, y, z) => { const v = new THREE.Vector3(x, y, z), on = v.length() > 0.05; tip.visible = tag.visible = on; line.set(on ? [[0, 0, 0], [x, y, z]] : []); if (on) { tip.position.copy(v); tip.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize()); tag.position.set(x * 1.12, y * 1.12 + 0.12, z * 1.12); } }; };
    const a = arrow(C.blue, 'a'), b = arrow(C.green, 'b'), x = arrow(C.red, 'a × b'), c = arrow(C.ink, 'c'), tile = gridSurface(1, 1), shadow = s.line(C.amber, 9), drop = s.line(C.axis, 2), top = s.line(C.axis, 2);
    s.mesh(tile, C.red, { opacity: 0.25, side: THREE.DoubleSide });
    const A = 1.6;
    return {
      update({ t, b: B, c: h }) {
        const r = (t * Math.PI) / 180, bx = B * Math.cos(r), by = B * Math.sin(r), cross = A * by, C0 = [0.5, h, -0.4], n = stage.number, f = (v) => n(tidy(v, 2));
        a(A, 0, 0); b(bx, 0, -by); x(0, cross * 0.6, 0); c(...C0);
        tile.shape((i, j) => [A * i + bx * j, 0, -by * j]);
        shadow.set([[0, 0.01, 0], [bx, 0.01, 0]]); drop.set([[bx, 0, -by], [bx, 0, 0]]);
        const P = [[0, 0, 0], [A, 0, 0], [A + bx, 0, -by], [bx, 0, -by], [0, 0, 0]].map((p) => p.map((q, i) => q + C0[i]));
        top.set(P);
        stage.read([['a · b = |a||b| cos θ', f(A * bx)], ['|a × b| = |a||b| sin θ', f(Math.abs(cross))], ['a × b points', Math.abs(cross) < 0.02 ? 'nowhere: they are parallel' : cross > 0 ? 'up' : 'down'], ['Volume of the box with c', f(cross * h)]]);
      },
    };
  },
};
