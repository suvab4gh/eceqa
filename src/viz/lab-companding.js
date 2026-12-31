import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const squeeze = (x, mu) => (mu < 0.01 ? x : (Math.sign(x) * Math.log(1 + mu * Math.abs(x))) / Math.log(1 + mu)), open = (y, mu) => (mu < 0.01 ? y : (Math.sign(y) * ((1 + mu) ** Math.abs(y) - 1)) / mu);
/** Signal-to-noise (dB) of an 8-bit code for a sine whose peak is db below full scale. */
export function snr(db, mu) {
  const a = 10 ** (db / 20), S = 2 / 256;
  let s = 0, e = 0;
  for (let i = 0; i < 2000; i++) { const x = a * Math.sin(2 * Math.PI * i * 0.6180339), y = open((Math.min(127, Math.floor(squeeze(x, mu) / S)) + 0.5) * S, mu); s += x * x; e += (x - y) ** 2; }
  return 10 * Math.log10(s / e);
}

export default flat([{ id: 'mu', label: 'Compression μ', value: 255, min: 0, max: 255, step: 5 }, { id: 'db', label: 'How loud you speak', value: -30, min: -50, max: 0, step: 1, unit: 'dB' }], [{ title: 'Signal-to-noise for quiet and loud speech (dB)', x: [-50, 0], y: [-5, 55], xLabel: 'level below the loudest (dB)' }, { title: 'The squeeze', x: [0, 1], y: [0, 1.05], xLabel: 'in' }], ({ mu, db }, n) => {
  const pts = (m) => Array.from({ length: 51 }, (_, i) => [i - 50, snr(i - 50, m)]), t = (v) => n(tidy(v, 1));
  return {
    draw: [[{ type: 'line', name: 'even steps', pts: pts(0), color: C.pale, width: 3 }, { type: 'line', name: 'squeezed', pts: pts(mu), color: C.red, width: 3 }, { type: 'dots', pts: [[db, snr(db, mu)]], color: C.ink, r: 6 }], [{ type: 'line', pts: Array.from({ length: 101 }, (_, i) => [i / 100, squeeze(i / 100, mu)]), color: C.blue, width: 3 }]],
    read: [['At this loudness', `${t(snr(db, mu))} dB`], ['With even steps', `${t(snr(db, 0))} dB`], ['Bargain', 'loud speech loses a little, quiet speech gains a lot'], ['Where', 'telephones: μ-law or A-law, 8 bits, 64 kbit/s']],
  };
});
