// Transfer functions as polynomials in s, lowest power first: [1, 2, 3] is 1 + 2s + 3s².

/** N(jw)/D(jw) as [real, imaginary]. */
export function resp(num, den, w) {
  const at = (c) => c.reduceRight(([re, im], k) => [k - im * w, re * w], [0, 0]);
  const [a, b] = at(num), [c, d] = at(den), m = c * c + d * d;
  return [(a * c + b * d) / m, (b * c - a * d) / m];
}

/** Size and phase (degrees, without jumps) on a log scale of w. */
export function bode(num, den, w0, w1, n = 400) {
  const mag = [], phase = [];
  let last = null;
  for (let i = 0; i <= n; i++) {
    const w = w0 * (w1 / w0) ** (i / n), [re, im] = resp(num, den, w);
    let p = (Math.atan2(im, re) * 180) / Math.PI;
    if (last !== null) p -= 360 * Math.round((p - last) / 360);
    last = p;
    mag.push([w, Math.hypot(re, im)]); phase.push([w, p]);
  }
  return { mag, phase };
}

export const mul = (p, q) => { const r = Array(p.length + q.length - 1).fill(0); p.forEach((a, i) => q.forEach((b, j) => { r[i + j] += a * b; })); return r; };
export const add = (p, q, k = 1) => Array.from({ length: Math.max(p.length, q.length) }, (_, i) => (p[i] ?? 0) + k * (q[i] ?? 0));

/** All roots as [real, imaginary], by the Durand–Kerner method. */
export function roots(c) {
  let n = c.length - 1;
  while (n > 0 && Math.abs(c[n]) < 1e-14) n--;
  const a = c.slice(0, n + 1).map((v) => v / c[n]), r = Math.max(...a.slice(0, n).map((v, i) => Math.abs(v) ** (1 / (n - i))), 1e-9);
  let z = Array.from({ length: n }, (_, i) => [r * Math.cos((2 * Math.PI * i) / n + 0.4), r * Math.sin((2 * Math.PI * i) / n + 0.4)]);
  const times = ([x, y], [u, v]) => [x * u - y * v, x * v + y * u];
  for (let k = 0; k < 300; k++) z = z.map((x, i) => {
    let p = [1, 0], q = [1, 0];
    for (let j = n - 1; j >= 0; j--) { p = times(p, x); p[0] += a[j]; }
    z.forEach((y, j) => { if (j !== i) q = times(q, [x[0] - y[0], x[1] - y[1]]); });
    const m = q[0] ** 2 + q[1] ** 2 || 1e-300;
    return [x[0] - (p[0] * q[0] + p[1] * q[1]) / m, x[1] - (p[1] * q[0] - p[0] * q[1]) / m];
  });
  return z.map(([x, y]) => [x, Math.abs(y) < 1e-6 * r ? 0 : y]).sort((p, q) => q[0] - p[0] || q[1] - p[1]);
}

const times = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
/** e^A for a small matrix. */
export function expm(A) {
  const big = Math.max(...A.map((r) => r.reduce((s, v) => s + Math.abs(v), 0))), k = Math.max(0, Math.ceil(Math.log2(big || 1e-9)) + 3), B = A.map((r) => r.map((v) => v / 2 ** k));
  let S = A.map((r, i) => r.map((_, j) => +(i === j))), T = S;
  for (let i = 1; i < 12; i++) { T = times(T, B).map((r) => r.map((v) => v / i)); S = S.map((r, a) => r.map((v, b) => v + T[a][b])); }
  for (let i = 0; i < k; i++) S = times(S, S);
  return S;
}

/** Output of num/den for a unit step, as [[t, y], ...] up to time T. Exact at every point. */
export function step(num, den, T, n = 500) {
  const m = den.length - 1, d = den.map((v) => v / den[m]), b = d.map((_, i) => (num[i] ?? 0) / den[m]);
  const A = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => ((i === m ? 0 : i === m - 1 ? (j === m ? 1 : -d[j]) : +(j === i + 1)) * T) / n)), E = expm(A);
  let x = Array(m + 1).fill(0); x[m] = 1;
  const pts = [];
  for (let k = 0; k <= n; k++) {
    pts.push([(k * T) / n, b[m] + x.slice(0, m).reduce((s, v, i) => s + v * (b[i] - b[m] * d[i]), 0)]);
    x = E.map((r) => r.reduce((s, v, i) => s + v * x[i], 0));
  }
  return pts;
}
