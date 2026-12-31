import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

const BITS = [1, 0, 1, 1, 0, 0, 1, 0], sinc = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)), FC = 4;
const sign = BITS.map((b) => 2 * b - 1);
/** The wave at u bits. FSK keeps its phase unbroken; h is the tone spacing times the bit time. */
export function wave(k, u, h = 1) {
  const b = Math.min(7, Math.floor(u)), turns = k === 'fsk' ? (h / 2) * (sign.slice(0, b).reduce((a, v) => a + v, 0) + sign[b] * (u - b)) : 0;
  return (k === 'ask' ? BITS[b] * Math.SQRT2 : k === 'psk' ? sign[b] : 1) * Math.cos(2 * Math.PI * (FC * u + turns));
}
/** Power spectrum at distance x (in bit rates) from the carrier, without the lone spikes. FSK: unbroken phase, Proakis eq. for binary CPFSK. */
export function psd(k, x, h = 1) {
  if (k !== 'fsk') return sinc(x) ** 2 * (k === 'ask' ? 0.5 : 1);
  const p = sinc(x + h / 2), q = sinc(x - h / 2), be = Math.cos(Math.PI * h);
  if (1 - Math.abs(be) < 1e-9) return (p - be * q) ** 2 / 4;
  const w = 2 * Math.PI * x, B = (al) => (Math.cos(w - al) - be * Math.cos(al)) / (1 + be * be - 2 * be * Math.cos(w));
  return Math.max(0, 0.5 * (p * p + q * q) + 0.5 * (B(-Math.PI * h) * p * p + 2 * B(0) * p * q + B(Math.PI * h) * q * q));
}

export default flat([{ id: 'k', label: 'Key the carrier’s', value: 'psk', options: [['ask', 'height: ASK'], ['psk', 'phase: PSK'], ['fsk', 'frequency: FSK']] }, { id: 'h', label: 'Tone spacing × bit time', value: 1, min: 0.25, max: 3, step: 0.05, when: (p) => p.k === 'fsk' }, { id: 'rb', label: 'Bit rate', value: 10, min: 1, max: 100, step: 1, unit: 'kbit/s' }], [{ title: 'Bits 1 0 1 1 0 0 1 0 on a carrier', x: [0, 8], y: [-1.7, 2.6], xLabel: 'bits', hover: false }, { title: 'Power round the carrier', x: [-4, 4], y: [0, 1.8], xLabel: 'distance ÷ bit rate' }, { title: 'The same in dB', x: [-4, 4], y: [-50, 3], xLabel: 'distance ÷ bit rate' }], ({ k, h, rb }, n) => {
  const ts = Array.from({ length: 1601 }, (_, i) => i / 200), s = (f) => Array.from({ length: 401 }, (_, i) => { const x = i / 50 - 4; return [x, f(psd(k, x, h))]; }), bw = k === 'fsk' ? h + 1 : 2, t = (v, d = 1) => n(tidy(v, d)), spikes = k === 'ask' ? [0] : k === 'fsk' && Math.abs(h - Math.round(h)) < 1e-9 ? [-h / 2, h / 2] : [];
  return {
    draw: [[{ type: 'line', name: 'bits', pts: BITS.flatMap((b, i) => [[i, 1.9 + 0.5 * b], [i + 1, 1.9 + 0.5 * b]]), color: C.blue, width: 2.5 }, { type: 'line', name: 'wave', pts: ts.map((u) => [u, wave(k, u, h)]), color: C.red, width: 1.5 }], [{ type: 'band', x: [-bw / 2, bw / 2], y: [0, 1.8], color: C.green, alpha: 0.12 }, { type: 'line', pts: s((v) => v), color: C.red, width: 2.5 }, ...spikes.map((x) => ({ type: 'line', pts: [[x, 0], [x, 1]], color: C.amber, width: 4 }))], [{ type: 'line', pts: s((v) => 10 * Math.log10(Math.max(v, 1e-6))), color: C.red, width: 2.5 }]],
    read: [[k === 'fsk' ? 'Bandwidth by Carson, h + 1' : 'Main lobe, zero to zero', `${t(bw, 2)} × ${n(rb)} = ${t(bw * rb)} kHz`], ...(k === 'fsk' ? [] : [['Least possible, Nyquist pulses', `${n(rb)} kHz`]]), ['Distance between the two signals', { ask: '√2 √Eb', psk: '2 √Eb: the most there can be', fsk: '√2 √Eb, for tones that do not overlap' }[k]], ['Carrier spike', spikes.length ? 'yes: power that carries no bits' : 'none']],
  };
});
