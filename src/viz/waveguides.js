import { C } from './lib/colors.js';
import { tidy } from './lib/flat.js';
import { scene3d, THREE } from './lib/scene3d.js';

const A = 22.86, B = 10.16, MODE = { te10: ['TE₁₀', 'te', 1, 0], te20: ['TE₂₀', 'te', 2, 0], te01: ['TE₀₁', 'te', 0, 1], te11: ['TE₁₁', 'te', 1, 1], tm11: ['TM₁₁', 'tm', 1, 1] };
/** Cut-off in GHz of a mode of WR-90 (22.86 × 10.16 mm). */
export const start = (id) => 149.896 * Math.hypot(MODE[id][2] / A, MODE[id][3] / B);
/** Electric field across the pipe at (x, y), both 0 to 1, largest about 1. */
export function across(id, x, y) {
  const [, k, m, n] = MODE[id], a = m / A, b = n / B, h = Math.hypot(a, b), X = m * Math.PI * x, Y = n * Math.PI * y;
  return k === 'te' ? [(b / h) * Math.cos(X) * Math.sin(Y), (-a / h) * Math.sin(X) * Math.cos(Y)] : [(a / h) * Math.cos(X) * Math.sin(Y), (b / h) * Math.sin(X) * Math.cos(Y)];
}
const NX = 7, NY = 3, NZ = 19, W = 2.9, H = (W * B) / A, L = 9.5, MM = A / W; // drawn width W stands for 22.86 mm

export default {
  controls: [
    { id: 'm', label: 'Mode', value: 'te10', options: Object.entries(MODE).map(([k, v]) => [k, v[0]]) },
    { id: 'f', label: 'Frequency', value: 10, min: 4, max: 24, step: 0.1, unit: 'GHz' },
  ],
  create(stage) {
    const s = scene3d(stage, {
      start: { from: [7.8, 5, 9.6], label: 'Tilted view' },
      end: { from: [0, 0.2, 13], label: 'Into the pipe' },
      top: { from: [0, 13, 0.01], label: 'From above' },
    });
    const E = s.arrows(C.blue, NX * NY * NZ, 1.15), box = new THREE.BoxGeometry(W, H, L);
    s.mesh(box, C.pale, { opacity: 0.18, side: THREE.BackSide }).add(new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: C.ink })));
    s.label('a = 22.86 mm', 0.2, -H / 2 - 0.5, L / 2, 'axis'); s.label('b = 10.16 mm', -W / 2 - 1.1, 0, L / 2, 'axis');
    const face = stage.plot({ title: 'E across the pipe', x: [-0.06, 1.06], y: [-0.05, B / A + 0.05], square: true, axes: false, hover: false }), disp = stage.plot({ title: 'β (rad/mm): zero until the mode starts', x: [4, 24], y: [0, 0.52], xLabel: 'frequency (GHz)' });
    let now = null;
    const live = (t) => {
      const { m, f } = now, fc = start(m), k = (2 * Math.PI * Math.sqrt(Math.abs(f * f - fc * fc))) / 299.792, ph = Math.PI * t;
      for (let i = 0, q = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const x = (i + 0.5) / NX, y = (j + 0.5) / NY, [ex, ey] = across(m, x, y); for (let l = 0; l < NZ; l++, q++) { const d = (l * L) / (NZ - 1), g = f > fc ? Math.cos(ph - k * d * MM) : Math.exp(-k * d * MM) * Math.cos(ph), v = [0.62 * ex * g, 0.62 * ey * g, 0]; E.put(q, [(x - 0.5) * W - v[0] / 2, (y - 0.5) * H - v[1] / 2, d - L / 2], v); } }
      E.done();
    };
    return {
      update(p) {
        now = p; const { m, f } = p, fc = start(m), run = f > fc, F = (v, d = 2) => stage.number(tidy(v, d)), g = Math.sqrt(Math.abs(1 - (fc / f) ** 2)), lam = 299.792 / f, r = B / A;
        const arr = []; for (let i = 0; i < 13; i++) for (let j = 0; j < 6; j++) { const x = (i + 0.5) / 13, y = (j + 0.5) / 6, [ex, ey] = across(m, x, y); if (Math.hypot(ex, ey) > 0.08) arr.push({ type: 'arrow', from: [x - 0.034 * ex, y * r - 0.034 * ey], to: [x + 0.034 * ex, y * r + 0.034 * ey], color: C.blue, width: 2 }); }
        face.draw([{ type: 'line', pts: [[0, 0], [1, 0], [1, r], [0, r], [0, 0]], color: C.ink, width: 4 }, ...arr]);
        disp.draw([{ type: 'line', quiet: true, dash: [6, 4], pts: [[4, (8 * Math.PI) / 299.792], [24, (48 * Math.PI) / 299.792]], color: C.muted, width: 1.5 }, ...Object.keys(MODE).map((id) => ({ type: 'line', name: MODE[id][0], quiet: id !== m, pts: Array.from({ length: 401 }, (_, i) => start(id) + (i * (24 - start(id))) / 400).map((x) => [x, (2 * Math.PI * Math.sqrt(Math.max(0, x * x - start(id) ** 2))) / 299.792]), color: id === m ? C.red : C.pale, width: id === m ? 3 : 2 })), { type: 'mark', x: f }]);
        stage.read([['This mode starts at', `${F(fc)} GHz`], run ? ['Guide wavelength', `${F(lam / g, 1)} mm, in air ${F(lam, 1)} mm`] : ['Below cut-off', `the field drops ${F((8.686 * 2 * Math.PI * Math.sqrt(fc * fc - f * f)) / 299.792, 2)} dB each mm`], ...(run ? [['Pattern moves at', `${F(1 / g)} c`], ['Energy moves at', `${F(g)} c`]] : [['Energy moves at', 'zero: it turns back']]), ['Modes that can run', Object.keys(MODE).filter((id) => start(id) < f).map((id) => MODE[id][0]).join(', ') || 'none']]);
        live(0);
      },
      tick(t) { live(t); },
    };
  },
};
