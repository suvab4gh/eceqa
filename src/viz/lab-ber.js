import { core } from '../core/index.js';
import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

/** Bit error rate against Eb/N0 in dB. */
export const ber = { psk: (d) => core.qfunc(Math.sqrt(2 * 10 ** (d / 10))), ortho: (d) => core.qfunc(Math.sqrt(10 ** (d / 10))), dpsk: (d) => 0.5 * Math.exp(-(10 ** (d / 10))), nfsk: (d) => 0.5 * Math.exp(-(10 ** (d / 10)) / 2) };
const NAME = { psk: 'BPSK, QPSK', dpsk: 'DPSK, no carrier recovery', ortho: 'FSK or on–off ASK, coherent', nfsk: 'FSK by envelope' }, COL = { psk: C.red, dpsk: C.amber, ortho: C.blue, nfsk: C.green };

export default flat([{ id: 'd', label: 'Energy per bit over noise, Eb/N₀', value: 9.6, min: 0, max: 15, step: 0.1, unit: 'dB' }], [{ title: 'Share of bits that come out wrong', x: [0, 15], y: [1e-7, 1], ylog: true, xLabel: 'Eb/N₀ (dB)' }], ({ d }, n) => ({
  draw: [[...Object.keys(NAME).map((k) => ({ type: 'line', name: NAME[k], pts: Array.from({ length: 151 }, (_, i) => [i / 10, Math.max(1e-9, ber[k](i / 10))]), color: COL[k], width: 3 })), { type: 'mark', x: d }]],
  read: [...Object.keys(NAME).map((k) => [NAME[k], `1 in ${n(+(1 / ber[k](d)).toPrecision(2))}`]), ['BPSK leads FSK by', `${n(tidy(3.01, 0))} dB, always`]],
}));
