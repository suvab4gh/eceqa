import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const GM1 = 0.5, GM2 = 2, CC = 2, CL = 5; // mS and pF, so everything is in Grad/s
/** Phase margin (degrees) of a two-stage amplifier with a resistor rz (kΩ) in series with CC. */
export function nulled(rz) {
  const wt = GM1 / CC, p2 = GM2 / CL, z = 1 / (CC * (1 / GM2 - rz));
  return { wt, p2, z, pm: 90 - (Math.atan(wt / p2) * 180) / Math.PI - (Math.atan(wt / z) * 180) / Math.PI };
}

export default flat([{ id: 'rz', label: 'Resistor in series with CC', value: 0, min: 0, max: 2, step: 0.02, unit: 'kΩ' }], [{ title: 's-plane (Grad/s)', x: [-2, 2], y: [-0.6, 0.6], hover: false }, { title: 'Phase margin (degrees)', x: [0, 2], y: [0, 120], xLabel: 'resistor (kΩ)' }], ({ rz }, n) => {
  const s = nulled(rz), t = (v, d = 2) => n(tidy(v, d)), far = Math.abs(s.z) > 2, pts = Array.from({ length: 201 }, (_, i) => [i / 100, nulled(i / 100 + 1e-9).pm]);
  return {
    draw: [[{ type: 'band', x: [0, 2], y: [-0.6, 0.6], color: C.red, alpha: 0.08 }, { type: 'cross', pts: [[-0.01, 0], [-s.p2, 0]], color: C.red }, ...(far ? [] : [{ type: 'dots', pts: [[s.z, 0]], color: C.blue, r: 7 }]), { type: 'text', at: [-s.p2, 0.16], text: 'p2' }, ...(far ? [{ type: 'text', at: [-1.9, 0.4], text: 'zero is off the page' }] : [{ type: 'text', at: [s.z, -0.2], text: 'zero' }])], [{ type: 'line', pts, color: C.red, width: 3 }, { type: 'mark', y: 60, label: '60°' }, { type: 'mark', x: 1 / GM2, label: '1/gm2' }, { type: 'dots', pts: [[rz, s.pm]], color: C.ink, r: 6 }]],
    read: [['The zero is at', Number.isFinite(s.z) && Math.abs(s.z) < 1e6 ? `${t(s.z)} Grad/s` : 'infinity: gone'], ['It', s.z > 0 && s.z < 1e6 ? 'steals phase: right half plane' : s.z < 0 ? 'gives phase: left half plane' : 'does nothing'], ['Phase margin', `${t(s.pm, 1)}°`], ['Cancels p2 at', `RZ = ${t((1 / GM2) * (1 + CL / CC))} kΩ`]],
  };
});
