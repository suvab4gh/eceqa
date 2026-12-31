import { C } from './lib/colors.js';
import { flat } from './lib/flat.js';

/** Hamming (7,4): positions 1 to 7, parity at 1, 2 and 4, data d3 d5 d6 d7. */
export function encode(d) { const b = [0, 0, 0, (d >> 3) & 1, 0, (d >> 2) & 1, (d >> 1) & 1, d & 1]; b[1] = b[3] ^ b[5] ^ b[7]; b[2] = b[3] ^ b[6] ^ b[7]; b[4] = b[5] ^ b[6] ^ b[7]; return b; }
export const syndrome = (b) => (b[1] ^ b[3] ^ b[5] ^ b[7]) + 2 * (b[2] ^ b[3] ^ b[6] ^ b[7]) + 4 * (b[4] ^ b[5] ^ b[6] ^ b[7]);

// Three circles; each position sits where the circles of its binary digits overlap.
const O = [[-0.62, 0.42], [0.62, 0.42], [0, -0.62]], R = 1.12, AT = { 1: [-1.2, 0.75], 2: [1.2, 0.75], 4: [0, -1.35], 3: [0, 0.98], 5: [-0.72, -0.42], 6: [0.72, -0.42], 7: [0, 0.08] };
const ring = ([x, y]) => Array.from({ length: 73 }, (_, i) => [x + R * Math.cos((i * Math.PI) / 36), y + R * Math.sin((i * Math.PI) / 36)]);

export default flat([{ id: 'd', label: 'Data, 4 bits as a number', value: 11, min: 0, max: 15, step: 1, jump: true }, { id: 'f', label: 'Noise flips position (0: none)', value: 5, min: 0, max: 7, step: 1, jump: true }, { id: 'g', label: 'and also position (0: none)', value: 0, min: 0, max: 7, step: 1, jump: true }], [{ title: 'Every circle must hold an even number of ones', x: [-2.6, 2.6], y: [-1.9, 1.75], square: true, axes: false, hover: false }], ({ d, f, g }) => {
  const sent = encode(d), got = [...sent]; if (f) got[f] ^= 1; if (g) got[g] ^= 1;
  const s = syndrome(got), fixed = [...got]; if (s) fixed[s] ^= 1;
  const right = fixed.slice(1).join('') === sent.slice(1).join(''), odd = [s & 1, (s >> 1) & 1, (s >> 2) & 1];
  return {
    draw: [[...O.map((o, i) => ({ type: 'line', pts: ring(o), color: odd[i] ? C.red : C.green, width: odd[i] ? 4 : 2.5 })), { type: 'text', at: [-1.95, 1.35], text: `circle 1: ${odd[0] ? 'odd' : 'even'}`, size: 14 }, { type: 'text', at: [1.95, 1.35], text: `circle 2: ${odd[1] ? 'odd' : 'even'}`, size: 14 }, { type: 'text', at: [1.55, -1.5], text: `circle 4: ${odd[2] ? 'odd' : 'even'}`, size: 14 }, ...Object.entries(AT).flatMap(([p, at]) => { const bad = +p === f || +p === g; return [...(+p === s ? [{ type: 'dots', pts: [at], color: C.amber, r: 26 }] : []), { type: 'dots', pts: [at], color: bad ? C.red : got[p] ? C.blue : C.pale, r: 18 }, { type: 'text', at, text: String(got[p]), size: 18, on: bad || got[p] ? '#fff' : C.ink }, { type: 'text', at: [at[0] + 0.24, at[1] + 0.2], text: p, size: 13, color: C.muted }]; })]],
    read: [['Sent, positions 1 to 7', sent.slice(1).join(' ')], ['Received', got.slice(1).join(' ')], ['Odd circles add up to', `${[1, 2, 4].filter((v) => s & v).join(' + ') || '0'} = ${s}`], ['Decoder', s ? `flips position ${s}` : 'changes nothing'], ['Result', right ? 'right' : 'wrong: two errors look like one somewhere else']],
  };
});
