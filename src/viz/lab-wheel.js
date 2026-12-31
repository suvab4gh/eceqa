import { C } from './lib/colors.js';
import { flat } from './lib/flat.js';

const spot = (v, r) => { const a = Math.PI / 2 - (v * Math.PI) / 8; return [r * Math.cos(a), r * Math.sin(a)]; };
/** Adds two 4-bit two's complement numbers: { sum, carry, over }. */
export function add4(a, b) {
  const raw = (a & 15) + (b & 15), s = raw & 15, sum = s > 7 ? s - 16 : s;
  return { sum, carry: raw > 15, over: sum !== a + b };
}

export default flat([{ id: 'a', label: 'Start at a', value: 5, min: -8, max: 7, step: 1 }, { id: 'b', label: 'Walk b steps', value: 4, min: -8, max: 7, step: 1 }], [{ title: 'Sixteen patterns, joined end to end', x: [-1.7, 1.7], y: [-1.35, 1.35], square: true, axes: false, hover: false }], ({ a, b }, n) => {
  const { sum, carry, over } = add4(a, b), arc = Array.from({ length: 61 }, (_, i) => spot(a + (b * i) / 60, 0.72));
  return {
    draw: [[{ type: 'line', pts: [spot(7.5, 0.6), spot(7.5, 1.3)], color: C.red, dash: [5, 4] }, { type: 'text', at: spot(7.5, 0.45), text: 'the seam' }, ...Array.from({ length: 16 }, (_, i) => { const v = i > 7 ? i - 16 : i; return { type: 'text', at: spot(v, 1.16), text: `${v}  ${(i >>> 0).toString(2).padStart(4, '0')}`, align: 'center' }; }), { type: 'dots', pts: Array.from({ length: 16 }, (_, i) => spot(i, 0.88)), color: C.pale, r: 5 }, { type: 'line', pts: arc, color: over ? C.red : C.amber, width: 5 }, { type: 'dots', pts: [spot(a, 0.88)], color: C.blue, r: 8 }, { type: 'dots', pts: [spot(sum, 0.88)], color: C.red, r: 8 }]],
    read: [['True sum', String(a + b).replace('-', '−')], ['What 4 bits hold', String(sum).replace('-', '−')], ['Overflow', over ? 'yes: crossed the seam' : 'no'], ['Carry out', carry ? '1, only passing zero' : '0']],
  };
});
