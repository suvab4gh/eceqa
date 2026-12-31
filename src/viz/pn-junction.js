import { core } from '../core/index.js';
import { C } from './lib/colors.js';
import { scene3d, THREE } from './lib/scene3d.js';

const EG = 1.12, IS = 1e-14;
const COUNT = 90, IONS = 70;

// Repeatable scatter, so the picture is the same for everyone.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

export default {
  controls: [
    { id: 'va', label: 'Applied voltage', value: 0, min: -10, max: 0.7, step: 0.05, unit: 'V' },
    { id: 'na', label: 'Acceptors on the p side', value: 1e17, min: 1e14, max: 1e18, log: true, unit: 'cm⁻³' },
    { id: 'nd', label: 'Donors on the n side', value: 1e16, min: 1e14, max: 1e18, log: true, unit: 'cm⁻³' },
  ],

  create(stage) {
    const s = scene3d(stage, {
      start: { from: [2.6, 3.6, 8.6], label: 'Whole device' },
      close: { from: [0.8, 1.6, 4.6], label: 'Close to the junction' },
    });
    const H = 1.5, D = 1.5, L = 3.4; // block size; L is half its length
    const unit = new THREE.BoxGeometry(1, H, D);
    const pBody = s.mesh(unit, C.red, { opacity: 0.16 }), nBody = s.mesh(unit, C.blue, { opacity: 0.16 });
    const dep = s.mesh(unit, C.amber, { opacity: 0.2 });
    for (const m of [pBody, nBody, dep]) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(unit), new THREE.LineBasicMaterial({ color: m === dep ? C.amber : C.axis })));
    const ball = new THREE.SphereGeometry(0.055, 10, 8), cube = new THREE.BoxGeometry(0.09, 0.09, 0.09);
    const holes = s.many(ball, C.red, COUNT), electrons = s.many(ball, C.blue, COUNT);
    const minus = s.many(cube, C.blue, IONS, 0.55), plus = s.many(cube, C.red, IONS, 0.55);
    const spots = Array.from({ length: COUNT }, () => [rand(), rand() - 0.5, rand() - 0.5, rand() * 6.28]);
    s.label('p side: holes', -2.5, 1.15, 0); s.label('n side: electrons', 2.5, 1.15, 0);
    const width = s.label('', 0, -1.1, 0.75, 'strong'), ruler = s.line(C.amber, 3);

    const bands = stage.plot({ title: 'Energy bands', x: [-1, 1], y: [-1, 1], xLabel: 'position (µm)', yLabel: 'energy (eV)' });
    const field = stage.plot({ title: 'Electric field, size (kV/cm)', x: [-1, 1], y: [0, 1], xLabel: 'position (µm)', yLabel: 'field (kV/cm)' });
    const iv = stage.plot({ title: 'Current (saturation 10⁻¹⁴ A assumed)', x: [-1, 0.75], y: [-1, 6], xLabel: 'applied voltage (V)', yLabel: 'current (mA)' });

    let xp = 1, xn = 1;
    return {
      update({ va, na, nd }) {
        const vt = core.thermal_voltage(), vbi = core.pn_vbi(na, nd), w0 = core.pn_width(na, nd, 0);
        const w = core.pn_width(na, nd, va), wn = core.pn_xn(na, nd, va), wp = w - wn;
        const drawn = L / (4.1 * w0); // the block is 8.2 zero-bias widths long
        xp = Math.min(wp * drawn, L * 0.97); xn = Math.min(wn * drawn, L * 0.97);
        const place = (m, a, b) => { m.scale.x = Math.max(b - a, 1e-3); m.position.x = (a + b) / 2; };
        place(pBody, -L, -xp); place(nBody, xn, L); place(dep, -xp, xn);
        ruler.set([[-xp, -0.85, 0.75], [xn, -0.85, 0.75]]);
        width.position.x = (xn - xp) / 2;
        width.element.textContent = `depleted: ${stage.number(+(w * 1e4).toPrecision(3))} µm`;
        // Ion density follows the doping, so both sides hold equal charge.
        for (let i = 0; i < IONS; i++) {
          const [a, b, c] = spots[i];
          minus.put(i, -xp * a, b * 1.35, c * 1.35, Math.min(1, xp * 8));
          plus.put(i, xn * a, c * 1.35, b * 1.35, Math.min(1, xn * 8));
        }
        minus.done(); plus.done();

        const U = 1e4, span = 2.4 * Math.max(w, w0) * U, x0 = wp * U, x1 = wn * U, barrier = Math.max(vbi - va, 0);
        const psi = (x) => { // potential, zero on the p side
          if (x <= -x0) return 0;
          if (x >= x1) return barrier;
          const vp = (barrier * nd) / (na + nd);
          return x < 0 ? vp * ((x + x0) / x0) ** 2 : barrier - (barrier - vp) * ((x1 - x) / x1) ** 2;
        };
        const Ec = [], Ev = [], top = EG / 2 + vt * Math.log(na / 1e10); // conduction band above Ef on the p side
        for (let i = 0; i <= 200; i++) { const x = -span / 2 + (span * i) / 200, e = top - psi(x); Ec.push([x, e]); Ev.push([x, e - EG]); }
        bands.draw([
          { type: 'band', x: [-x0, x1], color: C.amber },
          { type: 'line', name: 'conduction band', pts: Ec, color: C.blue }, { type: 'line', name: 'valence band', pts: Ev, color: C.red },
          { type: 'line', pts: [[-span / 2, 0], [x1, 0]], color: C.muted, dash: [6, 4], width: 1.5 },
          { type: 'line', pts: [[-x0, va], [span / 2, va]], color: C.muted, dash: [6, 4], width: 1.5 },
        ], { x: [-span / 2, span / 2], y: [Math.min(-1.4, top - barrier - EG - 0.2), top + 0.3] });

        const peak = core.pn_emax(na, nd, va) / 1000;
        field.draw([
          { type: 'band', x: [-x0, x1], color: C.amber },
          { type: 'line', pts: [[-span / 2, 0], [-x0, 0], [0, peak], [x1, 0], [span / 2, 0]], color: C.green, fill: 0.12 },
        ], { x: [-span / 2, span / 2], y: [0, Math.max(peak * 1.15, 1)] });

        const pts = [], mA = (v) => 1000 * core.diode_current(IS, v, vt);
        for (let v = -1; v <= 0.75; v += 0.005) pts.push([v, mA(v)]);
        iv.draw([{ type: 'line', pts, color: C.blue }, { type: 'dots', pts: [[Math.max(va, -1), mA(va)]], color: C.ink, r: 5 }]);

        stage.read([
          ['Built-in voltage', `${vbi.toFixed(3)} V`],
          ['Barrier now', `${barrier.toFixed(3)} V`],
          ['Depletion width', `${stage.number(+(w * U).toPrecision(3))} µm`],
          ['Peak field', `${stage.number(+peak.toPrecision(3))} kV/cm`],
          ['Capacitance', `${stage.number(+(core.pn_cj(na, nd, va) * 1e9).toPrecision(3))} nF/cm²`],
        ]);
      },
      tick(t, { va }) {
        const flow = Math.max(0, Math.min(1, (va - 0.35) / 0.35)); // share of carriers drawn crossing
        spots.forEach(([a, b, c, q], i) => {
          const wob = 0.05 * Math.sin(3 * t + q), y = b * 1.35 + 0.04 * Math.cos(2.3 * t + q), z = c * 1.35;
          const crossing = i < flow * 40, u = (t * 0.22 + a) % 1;
          if (crossing) { // injected over the lowered barrier, then recombines
            holes.put(i, -L + u * (L + 1.8), y, z, u > 0.93 ? (1 - u) * 14 : 1);
            electrons.put(i, L - u * (L + 1.8), z, y, u > 0.93 ? (1 - u) * 14 : 1);
          } else {
            holes.put(i, -L + 0.06 + a * (L - xp - 0.12) + wob, y, z);
            electrons.put(i, L - 0.06 - a * (L - xn - 0.12) + wob, z, y);
          }
        });
        holes.done(); electrons.done();
      },
    };
  },
};
