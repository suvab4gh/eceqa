import { circuitPage } from './lib/circuit.js';
import { C } from './lib/colors.js';

/** Value of the 8-bit pattern b. float: 1 sign, 4 exponent (bias 7) and 3 fraction bits. */
export function decode(kind, b) {
  const two = b > 127 ? b - 256 : b;
  if (kind === 'uns') return b;
  if (kind === 'two') return two;
  if (kind === 'fix') return two / 16;
  const s = b > 127 ? -1 : 1, e = (b >> 3) & 15, m = (b & 7) / 8;
  return e === 15 ? (m ? NaN : s * Infinity) : e ? s * (1 + m) * 2 ** (e - 7) : (s * m) / 64;
}
const SPAN = { uns: [-10, 265], two: [-140, 140], fix: [-9, 9], float: [-260, 260] }, NOTE = { uns: '0 to 255, steps of 1', two: '−128 to 127, steps of 1', fix: '−8 to 7.9375, steps of 1/16', float: '±240, with steps that grow' };
const weight = (kind, i) => (kind === 'float' ? ['±', '', '', '', '', '½', '¼', '⅛'][i] : kind === 'fix' ? ['−8', '4', '2', '1', '½', '¼', '⅛', '1/16'][i] : `${kind === 'two' && !i ? '−' : ''}${128 >> i}`);

export default circuitPage([
  { id: 'kind', label: 'Read the bits as', value: 'uns', options: [['uns', 'Unsigned'], ['two', 'Two’s complement'], ['fix', 'Fixed point'], ['float', 'Tiny float']] }, { id: 'b', label: 'Pattern number', value: 77, min: 0, max: 255, step: 1, jump: true },
], [10, 3.4], [{ title: 'What every pattern is worth', x: [0, 255], y: [0, 260], xLabel: 'pattern, 0 to 255' }, { title: 'The values that exist near zero', x: [-4, 4], y: [-1, 1], hover: false }], ({ kind, b }, n) => {
  const bits = b.toString(2).padStart(8, '0'), v = decode(kind, b), group = (i) => (kind === 'float' ? (i === 0 ? C.red : i < 5 ? C.green : C.blue) : i === 0 && kind !== 'uns' ? C.red : C.blue);
  const all = Array.from({ length: 256 }, (_, i) => [i, decode(kind, i)]).filter((p) => Number.isFinite(p[1])), m = (x) => n(x).replace('-', '−'), e = (b >> 3) & 15;
  return {
    parts: [...bits.split('').map((c, i) => ({ k: 'block', at: [1.1 + i * 1.11, 1.7], w: 1, h: 1, label: c, color: group(i), fill: c === '1' ? group(i) : undefined, ink: c === '1' ? '#fff' : undefined })), ...bits.split('').map((_, i) => ({ k: 'text', at: [1.1 + i * 1.11, 2.65], text: weight(kind, i), color: C.muted })), ...(kind === 'float' ? [{ k: 'text', at: [1.1, 0.8], text: 'sign', color: C.red, bold: true }, { k: 'text', at: [3.9, 0.8], text: 'exponent + 7', color: C.green, bold: true }, { k: 'text', at: [7.8, 0.8], text: 'fraction', color: C.blue, bold: true }, { k: 'text', at: [3.9, 2.65], text: `${e}`, color: C.muted }] : [])],
    draw: [{ x: [0, 255], y: SPAN[kind], series: [{ type: 'dots', pts: all, color: C.blue, r: 1.8 }, ...(Number.isFinite(v) ? [{ type: 'dots', pts: [[b, v]], color: C.red, r: 7 }] : [])] }, [{ type: 'dots', pts: all.filter((p) => Math.abs(p[1]) <= 4).map((p) => [p[1], 0]), color: C.blue, r: 3 }, ...(Math.abs(v) <= 4 ? [{ type: 'dots', pts: [[v, 0]], color: C.red, r: 7 }] : [])]],
    read: [['Value', Number.isNaN(v) ? 'not a number' : Number.isFinite(v) ? m(v) : v > 0 ? 'infinity' : '−infinity'], ['How', kind === 'float' ? (e === 15 ? 'the largest exponent is reserved' : e ? `${b > 127 ? '−' : ''}1.${bits.slice(5)}₂ × 2^${String(e - 7).replace('-', '−')}` : `0.${bits.slice(5)}₂ × 2^−6: too small for a leading 1`) : bits.split('').map((c, i) => (c === '1' ? weight(kind, i) : '')).filter(Boolean).join(' + ').replaceAll('+ −', '− ') || '0'], ['In hex', b.toString(16).toUpperCase().padStart(2, '0')], ['Range', NOTE[kind]]],
  };
});
