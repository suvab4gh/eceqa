// Loads the C++ core. Works the same in the browser and in Node (for tests).
import base64 from './core.wasm.js';

const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
const { instance } = await WebAssembly.instantiate(bytes, {
  env: { sin: Math.sin, cos: Math.cos, exp: Math.exp, log: Math.log },
});

/** Every EXPORT(...) function in core/*.cpp, by name. */
export const core = instance.exports;

/** First n numbers the last call left in the shared buffer (a copy). */
export const out = (n) => Array.from(new Float64Array(core.memory.buffer, core.buf_ptr(), n));

/** The variables a product term (value, free) keeps, e.g. "AB′D". */
export function termName(value, free) {
  const s = [...'ABCD'].map((v, i) => {
    const bit = 8 >> i;
    return free & bit ? '' : value & bit ? v : v + '′';
  }).join('');
  return s || '1';
}

/** Prime implicants of a 4-variable function. `on` and `dc` are bit masks. */
export function minimise(on, dc = 0) {
  const n = core.kmap_minimise(on, dc), b = out(4 * n);
  return Array.from({ length: n }, (_, i) => {
    const [value, free, essential, chosen] = b.slice(4 * i, 4 * i + 4);
    return { value, free, essential: !!essential, chosen: !!chosen, name: termName(value, free) };
  });
}
