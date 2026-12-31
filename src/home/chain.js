// One sound through a whole communication system. Plain arithmetic, no browser
// needed, so that the tests can run it.
export const RATE = 32000;
const TUNE = [1, 9 / 8, 5 / 4, 3 / 2, 2].map((r) => 220 * r), NOTE = 0.44, TAIL = 0.7; // sa re ga pa sa

function random(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Five plucked notes. A string is a delay line that goes round and loses a little each time (Karplus and Strong). */
export function strings() {
  const out = new Float32Array(Math.round((TUNE.length * NOTE + TAIL) * RATE)), rnd = random(7);
  TUNE.forEach((f, k) => {
    const N = Math.round(RATE / f), line = Float32Array.from({ length: N }, () => rnd() * 2 - 1), from = Math.round(k * NOTE * RATE);
    for (let i = 0; from + i < out.length; i++) { const p = i % N, v = line[p]; line[p] = 0.4985 * (v + line[(p + 1) % N]); out[from + i] += v * Math.min(1, i / 40); }
  });
  let top = 0; for (const v of out) top = Math.max(top, Math.abs(v));
  return out.map((v) => (0.5 * v) / top);
}

/** Fourth-order Butterworth low-pass: two second-order sections. */
export function lowpass(x, fc) {
  if (fc >= 0.47 * RATE) return x;
  let y = x;
  for (const Q of [0.5412, 1.3066]) {
    const w = (2 * Math.PI * fc) / RATE, al = Math.sin(w) / (2 * Q), c = Math.cos(w), a0 = 1 + al, b0 = (1 - c) / 2 / a0, b1 = (1 - c) / a0, a1 = (-2 * c) / a0, a2 = (1 - al) / a0, out = new Float32Array(y.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < y.length; i++) { const v = b0 * y[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = y[i]; y2 = y1; y1 = v; out[i] = v; }
    y = out;
  }
  return y;
}

/** Chance that one bit, sent as plus or minus, is read wrongly at Eb/N0 in dB. */
export function wrong(db) { // Q(√(2 Eb/N0)) = ½ erfc(√(Eb/N0)), with a rational fit good to 1e-7 (Numerical Recipes)
  const z = Math.sqrt(10 ** (db / 10)), t = 1 / (1 + z / 2);
  return 0.5 * t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
}

/** Everything the page draws and plays. gain: ×, cut: Hz, fs: samples/s, bits, snr: Eb/N0 in dB. */
export function send(src, { gain, cut, fs, bits, snr }) {
  let cutOff = 0;
  const amp = src.map((v) => { const y = gain * v; if (Math.abs(y) > 1) cutOff++; return Math.max(-1, Math.min(1, y)); });
  const fil = lowpass(amp, cut), n = Math.floor((src.length / RATE) * fs), L = 2 ** bits, at = new Int32Array(n), sent = new Uint16Array(n), got = new Uint16Array(n), rnd = random(11), p = wrong(snr);
  let bad = 0;
  for (let k = 0; k < n; k++) {
    at[k] = Math.min(src.length - 1, Math.round((k * RATE) / fs));
    sent[k] = got[k] = Math.max(0, Math.min(L - 1, Math.floor(((fil[at[k]] + 1) / 2) * L)));
    for (let b = 0; b < bits; b++) if (rnd() < p) { got[k] ^= 1 << b; bad++; }
  }
  const value = (c) => ((c + 0.5) / L) * 2 - 1, hold = new Float32Array(src.length);
  for (let i = 0, k = 0; i < src.length; i++) { while (k + 1 < n && at[k + 1] <= i) k++; hold[i] = value(got[k]); }
  return { src, amp, fil, at, sent, got, value, hold, out: lowpass(hold, 0.45 * fs), p, bad, clipped: cutOff / src.length, rate: fs * bits };
}
