// Tests the C++ core against maths that does not share its code.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { core, minimise, out } from '../src/core/index.js';

const near = (a, b, tol, what = '') => assert.ok(Math.abs(a - b) <= tol, `${what} got ${a}, expected ${b} ± ${tol}`);
const integrate = (f, a, b, n = 20000) => { // midpoint rule
  let s = 0;
  const h = (b - a) / n;
  for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h);
  return s * h;
};
let seed = 1;
const rand = (a = 0, b = 1) => a + ((b - a) * ((seed = (seed * 48271) % 2147483647) - 1)) / 2147483646;

test('eigenvectors satisfy Av = λv, for random matrices', () => {
  for (let k = 0; k < 500; k++) {
    const [a, b, c, d] = Array.from({ length: 4 }, () => rand(-3, 3)), count = core.eig2(a, b, c, d), e = out(8);
    near(e[0] + e[2], a + d, 1e-9, 'trace');
    near(e[0] * e[2] - e[1] * e[3], a * d - b * c, 1e-9, 'determinant');
    for (let i = 0; i < count; i++) {
      const l = e[2 * i], x = e[4 + 2 * i], y = e[5 + 2 * i];
      near(a * x + b * y, l * x, 1e-7); near(c * x + d * y, l * y, 1e-7);
      near(Math.hypot(x, y), 1, 1e-9, 'length');
    }
  }
  assert.equal(core.eig2(1, 1, 0, 1), 1, 'a shear has one eigenvector');
  assert.equal(core.eig2(0, -1, 1, 0), 0, 'a rotation has none');
});

test('box flux and circulation agree with derivatives of the field', () => {
  const F = (k, x, y, z) => { core.field(k, x, y, z); return out(3); }, h = 1e-4;
  for (let kind = 0; kind < 6; kind++) {
    const [x, y, z] = [1.3, 0.9, 0], d = (i, dx, dy, dz) => (F(kind, x + dx * h, y + dy * h, z + dz * h)[i] - F(kind, x - dx * h, y - dy * h, z - dz * h)[i]) / (2 * h);
    near(core.box_flux(kind, x, y, z, 0.05, 20) / 0.05 ** 3, d(0, 1, 0, 0) + d(1, 0, 1, 0) + d(2, 0, 0, 1), 2e-3, `divergence of field ${kind}`);
    near(core.loop_circulation(kind, x, y, z, 0.05, 100) / 0.05 ** 2, d(1, 1, 0, 0) - d(0, 0, 1, 0), 2e-3, `curl of field ${kind}`);
  }
  for (const size of [0.5, 1, 2]) near(core.box_flux(3, 0, 0, 0, size, 200), 4 * Math.PI, 1e-3, 'flux of a point charge');
  near(core.loop_circulation(4, 0, 0, 0, 1, 2000), 2 * Math.PI, 1e-5, 'circulation round a wire');
});

test('Fourier coefficients equal the defining integral', () => {
  const waves = [(t) => (t < 0.5 ? 1 : -1), (t) => (t < 0.5 ? 2 * t : 2 * t - 2), (t) => (t < 0.25 ? 4 * t : t < 0.75 ? 2 - 4 * t : 4 * t - 4)];
  waves.forEach((w, k) => {
    for (let n = 1; n <= 9; n++) near(core.fourier_coef(k, n), 2 * integrate((t) => w(t) * Math.sin(2 * Math.PI * n * t), 0, 1), 1e-5, `wave ${k}, harmonic ${n}`);
  });
  const gibbs = (2 / Math.PI) * integrate((u) => Math.sin(u) / u, 0, Math.PI);
  near(core.fourier_sum(0, 999, 1 / 2000), gibbs, 1e-5, 'Gibbs peak');
});

test('rebuilding from samples returns the signal, or its alias', () => {
  for (const [f, fs] of [[3, 20], [7, 10], [13, 10], [2.2, 5]]) {
    const back = core.alias_freq(f, fs);
    assert.ok(back <= fs / 2 + 1e-12);
    for (let n = 0; n < 40; n++) near(Math.cos((2 * Math.PI * back * n) / fs), Math.cos((2 * Math.PI * f * n) / fs), 1e-9, 'same samples');
    for (const t of [0.123, 0.456, 0.789]) near(core.reconstruct(f, 0, fs, t, 20000), Math.cos(2 * Math.PI * back * t), 1e-3, `${f} Hz at ${fs} Hz`);
  }
});

test('poles are roots, and the step response matches the exact formula', () => {
  for (let k = 0; k < 200; k++) {
    const n = 2 + (k % 3), a = Array.from({ length: 4 }, () => rand(-5, 5));
    core.tf_set(n, 1, ...a);
    core.tf_poles();
    const r = out(2 * n);
    for (let i = 0; i < n; i++) {
      let re = 1, im = 0;
      for (let j = n - 1; j >= 0; j--) [re, im] = [re * r[2 * i] - im * r[2 * i + 1] + a[j], im * r[2 * i] + re * r[2 * i + 1]];
      near(Math.hypot(re, im), 0, 1e-5, 'D(pole)');
    }
  }
  const [z, w] = [0.3, 3], wd = w * Math.sqrt(1 - z * z);
  core.tf_set(2, w * w, w * w, 2 * z * w, 0, 0);
  core.tf_step(0.01, 500);
  out(500).forEach((y, i) => {
    const t = i * 0.01;
    near(y, 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t)), 1e-8, 'step response');
  });
  near(core.tf_mag(0, 3), 1 / (2 * z), 1e-12, 'gain at the natural frequency');
});

test('p-n junction: charges balance, and Poisson’s equation gives the barrier', () => {
  const q = 1.602176634e-19, eps = 11.7 * 8.8541878128e-14;
  for (const [na, nd, va] of [[1e17, 1e16, 0], [1e15, 1e18, -5], [1e16, 1e16, 0.4]]) {
    const w = core.pn_width(na, nd, va), xn = core.pn_xn(na, nd, va), xp = w - xn;
    near(na * xp, nd * xn, 1e-9 * na * xp, 'charge');
    const field = (x) => (x < 0 ? (q * na * (x + xp)) / eps : (q * nd * (xn - x)) / eps);
    near(integrate(field, -xp, xn), core.pn_vbi(na, nd) - va, 1e-6, 'area under the field');
    near(core.pn_emax(na, nd, va), field(0), 1e-6 * field(0), 'peak field');
  }
});

test('MOSFET: current is the sum along the channel, and gm is its slope', () => {
  const [vth, kn] = [0.7, 2e-4];
  for (const [vgs, vds] of [[2, 0.6], [2, 2.5], [1.2, 0.1], [2.7, 3]]) {
    const vov = vgs - vth, end = Math.min(vds, vov), I = core.mos_id(vgs, vds, vth, kn, 0);
    near(I, kn * integrate((v) => vov - v, 0, end), 1e-12, 'current');
    const f = (u) => core.mos_channel_v(vov, vds, u), h = 1e-5;
    for (const u of [0.1, 0.5, 0.9]) near((kn * (vov - f(u)) * (f(u + h) - f(u - h))) / (2 * h), I, 1e-3 * I, 'same current at every point');
    near((core.mos_id(vgs + h, vds, vth, kn, 0.05) - core.mos_id(vgs - h, vds, vth, kn, 0.05)) / (2 * h), core.mos_gm(vgs, vds, vth, kn, 0.05), 1e-9, 'gm');
  }
  assert.equal(core.mos_id(0.5, 1, vth, kn, 0), 0);
  for (const vin of [0.5, 1.5, 1.8, 2.6]) {
    const v = core.cs_vout(vin, 5, 7000, 1, 1e-3, 0.02);
    near((5 - v) / 7000, core.mos_id(vin, v, 1, 1e-3, 0.02), 1e-12, 'resistor and transistor current');
  }
});

test('logic minimiser: right answer, and never more terms than an exhaustive search', () => {
  const cubes = [];
  for (let free = 0; free < 16; free++) for (let value = 0; value < 16; value++) {
    if (value & free) continue;
    let c = 0;
    for (let m = 0; m < 16; m++) if ((m & ~free) === value) c |= 1 << m;
    cubes.push(c);
  }
  for (let k = 0; k < 250; k++) {
    const on = Math.floor(rand(1, 65535)), dc = k % 2 ? Math.floor(rand(0, 65535)) & ~on : 0;
    const terms = minimise(on, dc).filter((t) => t.chosen);
    let covered = 0;
    for (const t of terms) for (let m = 0; m < 16; m++) if ((m & ~t.free) === t.value) covered |= 1 << m;
    assert.equal(covered & on, on, 'covers every 1');
    assert.equal(covered & ~(on | dc) & 0xffff, 0, 'covers no 0');
    // Independent: breadth-first search over sets of covered minterms.
    const usable = cubes.filter((c) => !(c & ~(on | dc)) && c & on).map((c) => c & on);
    let front = new Set([0]), steps = 0;
    const seen = new Set([0]);
    while (!front.has(on)) {
      const next = new Set();
      for (const s of front) for (const c of usable) if (!seen.has(s | c)) { seen.add(s | c); next.add(s | c); }
      front = next; steps++;
    }
    assert.equal(terms.length, steps, `fewest terms for ${on}, ${dc}`);
  }
});

test('Q function and symbol error rates', () => {
  for (const x of [0, 0.5, 1, 2, 2.8, 3, 4.5]) {
    const exact = integrate((u) => Math.exp((-u * u) / 2) / Math.sqrt(2 * Math.PI), x, x + 12, 200000);
    near(core.qfunc(x), exact, 1e-6 * exact + 1e-15, `Q(${x})`);
  }
  near(core.qfunc(-1), 1 - core.qfunc(1), 1e-15);
  for (const [M, dB] of [[2, 4], [4, 8], [16, 14], [64, 20]]) {
    const n = 1e6, p = core.ser_theory(M, 10 ** (dB / 10)), seen = core.ser_simulate(M, 10 ** (dB / 10), n, 0, 99) / n;
    near(seen, p, 4 * Math.sqrt((p * (1 - p)) / n), `simulated error rate, M = ${M}`);
  }
});

test('transmission line against the textbook impedance formula', () => {
  for (let k = 0; k < 200; k++) {
    const [r, x, bl] = [rand(1, 300), rand(-200, 200), rand(0, 1.4)], z0 = 50, t = Math.tan(bl);
    core.line(r, x, z0, bl);
    const [gr, gi, zr, zx] = out(4);
    const [nr, ni, dr, di] = [r, x + z0 * t, z0 - x * t, r * t], d2 = dr * dr + di * di;
    near(zr, (z0 * (nr * dr + ni * di)) / d2, 1e-6 * (1 + zr), 'Re Zin');
    near(zx, (z0 * (ni * dr - nr * di)) / d2, 1e-6 * (1 + Math.abs(zx)), 'Im Zin');
    near(1 - gr * gr - gi * gi, (4 * r * z0) / ((r + z0) ** 2 + x * x), 1e-12, 'power delivered');
  }
});

test('array factor is the sum of the arrows, and directivity matches its closed form', () => {
  for (let k = 0; k < 200; k++) {
    const [N, d, beta, th] = [1 + Math.floor(rand(0, 16)), rand(0.1, 1.5), rand(-3, 3), rand(0, Math.PI)], psi = 2 * Math.PI * d * Math.cos(th) + beta;
    let re = 0, im = 0;
    for (let n = 0; n < N; n++) { re += Math.cos(n * psi); im += Math.sin(n * psi); }
    near(core.array_factor(N, d, beta, th), Math.hypot(re, im) / N, 1e-7, 'array factor');
  }
  for (const [N, d, aim] of [[8, 0.5, 90], [8, 0.5, 60], [5, 0.3, 90], [10, 0.8, 90]]) {
    const kd = 2 * Math.PI * d, beta = -kd * Math.cos((aim * Math.PI) / 180);
    let sum = N;
    for (let m = 1; m < N; m++) sum += (2 * (N - m) * Math.sin(m * kd) * Math.cos(m * beta)) / (m * kd);
    near(core.array_directivity(N, d, beta), (N * N) / sum, 2e-3 * N, 'directivity');
  }
});
