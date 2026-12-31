import { C } from './lib/colors.js';
import { flat, tidy } from './lib/flat.js';

export default flat([
  { id: 'a', label: 'Direction of a', value: 15, min: 0, max: 180, step: 1, unit: '°' }, { id: 'b', label: 'Direction of b', value: 80, min: 0, max: 180, step: 1, unit: '°' },
  { id: 'x', label: 'Steps along a', value: 2, min: -3, max: 3, step: 0.1 }, { id: 'y', label: 'Steps along b', value: 1, min: -3, max: 3, step: 0.1 },
], [{ title: 'Every point is so many a plus so many b', x: [-6, 6], y: [-3.2, 3.2], square: true, hover: false }], ({ a, b, x, y }, n) => {
  const A = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)], B = [1.2 * Math.cos((b * Math.PI) / 180), 1.2 * Math.sin((b * Math.PI) / 180)], at = (u, v) => [u * A[0] + v * B[0], u * A[1] + v * B[1]], det = A[0] * B[1] - A[1] * B[0], grid = [];
  for (let k = -9; k <= 9; k++) grid.push({ type: 'line', quiet: true, pts: [at(k, -9), at(k, 9)], color: C.pale, width: 1 }, { type: 'line', quiet: true, pts: [at(-9, k), at(9, k)], color: C.pale, width: 1 });
  const flatNow = Math.abs(det) < 0.02;
  return {
    draw: [[...grid, { type: 'arrow', from: [0, 0], to: at(x, 0), color: C.blue }, { type: 'arrow', from: at(x, 0), to: at(x, y), color: C.red }, { type: 'arrow', from: [0, 0], to: A, color: C.blue, label: 'a', width: 4 }, { type: 'arrow', from: [0, 0], to: B, color: C.red, label: 'b', width: 4 }, { type: 'dots', pts: [at(x, y)], color: C.amber, r: 7 }]],
    read: [['You reach', `(${n(tidy(at(x, y)[0], 2))}, ${n(tidy(at(x, y)[1], 2))})`], ['Area of one tile, det [a b]', n(tidy(det))], ['Rank', flatNow ? '1' : '2'], ['Together they reach', flatNow ? 'only a line: dependent' : 'the whole plane: a basis']],
  };
});
