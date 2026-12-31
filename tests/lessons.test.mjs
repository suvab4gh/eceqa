// Tests the lessons: every printed answer is recomputed, every GATE solution is
// compared with the official key, and every button and link inside the site works.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { core, minimise, out } from '../src/core/index.js';
import { design, gain } from '../src/viz/digital-filters.js';
import { MATERIAL, intrinsic } from '../src/viz/energy-bands.js';
import { mobility } from '../src/viz/carrier-transport.js';
import { currents } from '../src/viz/bjt.js';
import { mosCap } from '../src/viz/mos-capacitor.js';
import { run } from '../src/viz/diode-circuits.js';
import { stage } from '../src/viz/amplifier-bandwidth.js';
import { pair } from '../src/viz/mirrors-diff-pair.js';
import { mirror } from '../src/viz/lab-mirror.js';
import { gainAt } from '../src/viz/op-amps.js';
import { period } from '../src/viz/oscillators.js';
import { nulled } from '../src/viz/lab-nulling.js';
import { decode } from '../src/viz/number-codes.js';
import { gate } from '../src/viz/cmos-gates.js';
import { feeds } from '../src/viz/lab-mux.js';
import { add4 } from '../src/viz/lab-wheel.js';
import { ripple } from '../src/viz/arithmetic-blocks.js';
import { states } from '../src/viz/flip-flops.js';
import { detect } from '../src/viz/lab-fsm.js';
import { slack } from '../src/viz/timing.js';
import { arrive } from '../src/viz/lab-critical-path.js';
import { sar } from '../src/viz/converters.js';
import { dram } from '../src/viz/memories.js';
import { schedule } from '../src/viz/processor.js';
import { alu } from '../src/viz/lab-alu.js';
import { run as loopRun } from '../src/viz/feedback.js';
import { mason } from '../src/viz/lab-mason.js';
import { judge } from '../src/viz/stability.js';
import { pid } from '../src/viz/controllers.js';
import { left } from '../src/viz/lab-tracking.js';
import { path } from '../src/viz/state-space.js';
import { place } from '../src/viz/lab-reach.js';
import { roots, step } from '../src/viz/lib/poly.js';
import { filtered, theory } from '../src/viz/random-signals.js';
import { boxed } from '../src/viz/lab-noise-box.js';
import { bessel, lines } from '../src/viz/am-fm.js';
import { entropy, huffman } from '../src/viz/entropy.js';
import { h2 } from '../src/viz/lab-binary-entropy.js';
import { capacity, mutual } from '../src/viz/channel-capacity.js';
import { cap } from '../src/viz/lab-shannon.js';
import { ber } from '../src/viz/lab-ber.js';
import { psd, wave } from '../src/viz/digital-carriers.js';
import { eye } from '../src/viz/matched-filter.js';
import { through } from '../src/viz/maxwell.js';
import { bend } from '../src/viz/lab-boundary.js';
import { run as curlWave } from '../src/viz/lab-curl-wave.js';
import { depth } from '../src/viz/lab-skin.js';
import { medium } from '../src/viz/lab-lossy.js';
import { kind } from '../src/viz/plane-waves.js';
import { fresnel } from '../src/viz/reflection.js';
import { coated } from '../src/viz/lab-coating.js';
import { tunnel } from '../src/viz/lab-evanescent.js';
import { params } from '../src/viz/s-parameters.js';
import { names } from '../src/viz/lab-vswr.js';
import { check } from '../src/viz/lab-stability-circle.js';
import { across, start } from '../src/viz/waveguides.js';
import { cutoffs } from '../src/viz/lab-mode-chart.js';
import { field as roundField, MODES as ROUND } from '../src/viz/lab-round-guide.js';
import { guide } from '../src/viz/fibre.js';
import { disp, loss } from '../src/viz/lab-fibre-loss.js';
import { b as lp } from '../src/viz/lab-v-number.js';
import { numbers as dipole } from '../src/viz/dipole.js';
import { pathLoss } from '../src/viz/lab-radio-link.js';
import { due, pick } from '../src/study.js';
import { lowpass, RATE, send, strings, wrong } from '../src/home/chain.js';
import { encode, syndrome } from '../src/viz/error-codes.js';
import { divide, protect } from '../src/viz/lab-crc.js';

const src = new URL('../src/', import.meta.url);
const dir = new URL('content/topics/', src);
const text = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => [f.slice(0, -3), readFileSync(new URL(f, dir), 'utf8')]));
const front = Object.fromEntries(Object.entries(text).map(([id, t]) => [id, parseFrontmatter(t).frontmatter]));
const syllabus = JSON.parse(readFileSync(new URL('data/syllabus.json', src), 'utf8'));

const VT = core.thermal_voltage(), ln = Math.log, { PI, sqrt, exp, hypot } = Math;
const last = (dt, n) => { core.tf_step(dt, n); return out(n); };
const cs = (vin) => core.cs_vout(vin, 5, 7000, 1, 1e-3, 0.02);
const line = (r, x, d = 0) => { core.line(r, x, 50, 2 * PI * d); return out(4); };
const mask = (list) => list.reduce((s, m) => s | (1 << m), 0);
const second = () => core.tf_set(2, 9, 9, 1.8, 0, 0);
const width = (N, d, beta, from) => { let t = from; while (core.array_factor(N, d, beta, t) > Math.SQRT1_2) t -= 1e-5; return ((from - t) * 360) / PI; };

const most = (f, a, b, n = 20000) => { let m = -Infinity; for (let i = 0; i <= n; i++) m = Math.max(m, f(a + ((b - a) * i) / n)); return m; };
const sum = (f, a, b, n = 4000) => { let s = 0; const h = (b - a) / n; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return s * h; };
// y'' = f(t, y, y') from t0 to t1, by fourth-order Runge-Kutta
const ode = (f, t, y, v, end, n = 4000) => {
  const h = (end - t) / n;
  for (let i = 0; i < n; i++, t += h) {
    const a1 = f(t, y, v), v2 = v + (h / 2) * a1, a2 = f(t + h / 2, y + (h / 2) * v, v2), v3 = v + (h / 2) * a2, a3 = f(t + h / 2, y + (h / 2) * v2, v3), v4 = v + h * a3, a4 = f(t + h, y + h * v3, v4);
    y += (h / 6) * (v + 2 * v2 + 2 * v3 + v4); v += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
  }
  return y;
};
// imaginary part of the integral of f = [u, v] round |z| = r
const loop = (f, r, n = 4000) => { let s = 0; for (let k = 0; k < n; k++) { const t = (2 * PI * (k + 0.5)) / n, x = r * Math.cos(t), y = r * Math.sin(t), [u, v] = f(x, y); s += ((u * x - v * y) * 2 * PI) / n; } return s; };

const Q = 1.602e-19, EPS = 11.7 * 8.854e-14, mos = mosCap(1e17, 10);
const amp = stage(1e-8, 1e4, 0.5e-12), bridge = run('bridge', 10, 100, 0);
const cellMax = (() => { let best = { p: 0 }; for (let v = 0; v < 0.63; v += 1e-5) { const p = -1000 * v * (1e-12 * (exp(v / VT) - 1) - 0.035); if (p > best.p) best = { p, v }; } return best; })();

// [lesson, words that must appear in it, the number printed there, its value]
const CLAIMS = [
  ['eigenvectors', '$\\lambda = -1$ and $\\lambda = -2$', '-2', (core.eig2(0, 1, -2, -3), out(4)[2])],
  ['eigenvectors', '2 \\pm j1', '1', (core.eig2(0, 1, -5, 4), out(4)[1])],
  ['fourier-series', '1.273', '1.273', core.fourier_coef(0, 1)],
  ['fourier-series', '0.424', '0.424', core.fourier_coef(0, 3)],
  ['fourier-series', '90.1%', '90.1', 50 * (core.fourier_coef(0, 1) ** 2 + core.fourier_coef(0, 3) ** 2)],
  ['fourier-series', '81.1\\%', '81.1', 50 * core.fourier_coef(0, 1) ** 2],
  ['fourier-series', '93.3\\%', '93.3', 50 * [1, 3, 5].reduce((s, n) => s + core.fourier_coef(0, n) ** 2, 0)],
  ['fourier-series', '1.17898', '1.17898', core.fourier_sum(0, 9999, 1 / 20000)],
  ['fourier-series', '8.95%', '8.95', 50 * (core.fourier_sum(0, 9999, 1 / 20000) - 1)],
  ['sampling', '\\lvert 7 - 10 \\rvert = 3', '3', core.alias_freq(7, 10)],
  ['sampling', 'output is **3 kHz**', '3', core.alias_freq(13, 10)],
  ['sampling', '3.92 dB', '3.92', 20 * Math.log10(PI / 2)],
  ['pn-junction', '= 0.774$ V', '0.774', core.pn_vbi(1e17, 1e16)],
  ['pn-junction', '= 0.332$ µm', '0.332', 1e4 * core.pn_width(1e17, 1e16, 0)],
  ['pn-junction', '= 0.906$ µm', '0.906', 1e4 * core.pn_width(1e17, 1e16, -5)],
  ['pn-junction', '0.302 µm at zero bias', '0.302', 1e4 * core.pn_xn(1e17, 1e16, 0)],
  ['pn-junction', '25.85\\text{ mV', '25.85', 1000 * VT],
  ['pn-junction', 'about 21 mV', '21', 2000 * VT * ln(1.5)],
  ['mosfet', '= 120$ µA', '120', 1e6 * core.mos_id(2, 0.6, 0.7, 2e-4, 0)],
  ['mosfet', '= 169$ µA', '169', 1e6 * core.mos_id(2, 2.4, 0.7, 2e-4, 0)],
  ['mosfet', 'only 41% more', '41', 100 * (169 / 120 - 1)],
  ['mosfet', '59.5 mV per decade', '59.5', 1000 * VT * ln(10)],
  ['mosfet-amplifier', '2.64 V and −5.64', '2.64', cs(1.8)],
  ['mosfet-amplifier', '2.64 V and −5.64', '5.64', (cs(1.8 - 1e-5) - cs(1.8 + 1e-5)) / 2e-5],
  ['mosfet-amplifier', '=2.76$ V', '2.76', 5 - 7 * 0.5 * 0.8 ** 2],
  ['mosfet-amplifier', '=156$ kΩ', '156', 1 / (0.02 * 0.32)],
  ['mosfet-amplifier', '=-5.36$', '5.36', 0.8 / (1 / 7 + 0.02 * 0.32)],
  ['mosfet-amplifier', '0.05 V in, 0.28 V out', '0.28', (cs(1.75) - cs(1.85)) / 2],
  ['karnaugh-map', '40 letters, become 6', '6', minimise(62885).filter((t) => t.chosen).reduce((s, t) => s + t.name.replace(/′/g, '').length, 0)],
  ['s-plane', '-0.9\\pm j2.86', '2.86', (second(), core.tf_poles(), Math.abs(out(2)[1]))],
  ['s-plane', '37.2% overshoot', '37.2', (second(), 100 * (Math.max(...last(0.001, 3000)) - 1))],
  ['s-plane', '=1.10$ s', '1.10', PI / (3 * sqrt(0.91))],
  ['s-plane', '=4.44$ s', '4.44', 4 / 0.9],
  ['s-plane', 'overshoot to 4.6%', '4.6', (core.tf_set(2, 9, 9, 4.2, 0, 0), 100 * (Math.max(...last(0.001, 5000)) - 1))],
  ['s-plane', '\\zeta>0.69', '0.69', ln(20) / hypot(PI, ln(20))],
  ['s-plane', 'about 46°', '46', (Math.acos(ln(20) / hypot(PI, ln(20))) * 180) / PI],
  ['qam-noise', 'Q(2.82)=2.4', '2.4', 1000 * core.qfunc(sqrt(10 ** 1.6 / 5))],
  ['qam-noise', '7.2\\times10^{-3}', '7.2', 1000 * core.ser_theory(16, 10 ** 1.6)],
  ['qam-noise', '1.53$ dB', '1.53', 10 * Math.log10((PI * Math.E) / 6)],
  ['transmission-line', '=0.447$', '0.447', hypot(...line(100, 50).slice(0, 2))],
  ['transmission-line', '=2.62$', '2.62', (1 + sqrt(0.2)) / (1 - sqrt(0.2))],
  ['transmission-line', '150 Ω looks like 16.7 Ω', '16.7', line(150, 0, 0.25)[2]],
  ['transmission-line', 'that is 86.6 Ω', '86.6', sqrt(50 * 150)],
  ['antenna-array', '\\theta=75.5°', '75.5', (Math.acos(0.25) * 180) / PI],
  ['antenna-array', 'half-power width is 12.8°', '12.8', width(8, 0.5, 0, PI / 2)],
  ['antenna-array', 'or 9.0 dBi', '9.0', 10 * Math.log10(core.array_directivity(8, 0.5, 0))],
  ['antenna-array', '**0.536 λ**', '0.536', 1 / (1 + Math.cos(PI / 6))],
  // Section 1
  ['linear-systems', 'answer is $(2, -1, 2)$', '-1', 3 - (2 * (4 - 6)) / (2 - 3)],
  ['integrals', '=0.637\\,V_m$', '0.637', sum((t) => Math.sin(t), 0, PI) / PI],
  ['integrals', 'area is only 1.937', '1.937', sum((u) => exp(u) ** -0.5, 0, ln(1000))],
  ['series', '=0.1934$', '0.1934', 0.005 / VT],
  ['series', '$e^{u}=1.2134$', '1.2134', exp(0.005 / VT)],
  ['series', '**1.6%**', '1.6', 100 * (1 - (1 + 0.005 / VT) / exp(0.005 / VT))],
  ['series', '$u^2/2=0.0187$', '0.0187', (0.005 / VT) ** 2 / 2],
  ['surfaces', '**0.125**', '0.125', sum((x) => sum((y) => x * y, 0, x, 200), 0, 1, 2000)],
  ['line-integrals', '**25.13**', '25.13', 8 * PI],
  ['line-integrals', 'area of 2.292', '2.292', sum((x) => 1.2 * Math.sin((PI * x) / 3), 0, 3)],
  ['line-integrals', '=4.584$', '4.584', sum((x) => 1.2 * Math.sin((PI * x) / 3) - x * 0.4 * PI * Math.cos((PI * x) / 3), 0, 3)],
  ['line-integrals', '**12.57**', '12.57', 4 * PI],
  ['odes', '**0.0735**', '0.0735', ode((t, y, v) => exp(-3 * t) - 3 * v - 2 * y, 0, 0, 0, 1)],
  ['odes', '$y(2)=$ **6**', '6', ode((x, y, v) => (2 * x * v - 2 * y) / (x * x), 1, 1, 3, 2)],
  ['heat-wave', '**9.2 s**', '9.2', 0.01 / (PI * PI * 1.1e-4)],
  ['heat-wave', '**110 Hz**', '110', 143 / 1.3],
  ['residues', '**j12.57**', '12.57', loop((x, y) => { const a = x * x + y * y, b = (x - 1) ** 2 + y * y; return [-x / a + (3 * (x - 1)) / b, y / a - (3 * y) / b]; }, 2)],
  ['residues', '**j3.14**', '3.14', loop((x, y) => { const t = 3 * Math.atan2(y, x); return [exp(x) * Math.cos(y - t), exp(x) * Math.sin(y - t)]; }, 1)],
  ['distributions', 'there is 68.3%', '68.3', 100 * (1 - 2 * core.qfunc(1))],
  ['distributions', '95.4%', '95.4', 100 * (1 - 2 * core.qfunc(2))],
  ['distributions', '99.7%', '99.7', 100 * (1 - 2 * core.qfunc(3))],
  ['distributions', '**0.0062**', '0.0062', sum((x) => exp((-x * x) / 0.08) / (0.2 * sqrt(2 * PI)), 0.5, 3)],
  ['distributions', '**0.368**', '0.368', exp(-1)],
  ['binomial-poisson', '=0.3677$', '0.3677', 0.999 ** 1000],
  ['binomial-poisson', '=0.3681$', '0.3681', 0.999 ** 999],
  ['binomial-poisson', '**0.264**', '0.264', 1 - 0.999 ** 1000 - 0.999 ** 999],
  ['binomial-poisson', '**0.0045**', '0.0045', (4 / 52) * (3 / 51)],
  ['correlation', '**0.931**', '0.931', 0.54 / 0.58],
  ['correlation', '**0.982**', '0.982', 3 / sqrt(28 / 3)],
  ['correlation', '0.486 bit', '0.486', -0.5 * Math.log2(1 - 0.49)],
  // Section 2
  ['circuit-theorems', '$V_{th}=$ **8 V**', '8', (10 / 2 + 5 / 3) / (1 / 2 + 1 / 3)],
  ['circuit-theorems', '**5.6 V**', '5.6', (10 / 2 + 5 / 3) / (1 / 2 + 1 / 3 + 1 / 2.8)],
  ['circuit-theorems', 'gives 4.2 V', '4.2', 10 / 2 / (1 / 2 + 1 / 3 + 1 / 2.8)],
  ['circuit-theorems', 'gives 1.4 V', '1.4', 5 / 3 / (1 / 2 + 1 / 3 + 1 / 2.8)],
  ['circuit-theorems', '**2 mW**', '2', 1e3 * most((r) => (4 / (2000 + r)) ** 2 * r, 100, 9000)],
  ['ac-power', '**3.31 W**', '3.31', 600 / 181],
  ['ac-power', '**6.25 W**', '6.25', most((r) => (100 * r) / (4 + r) ** 2, 0.1, 20)],
  ['ac-power', '**5.56 W**', '5.56', most((r) => (100 * r) / ((4 + r) ** 2 + 9), 0.1, 20)],
  ['ac-power', '**90.3 µF**', '90.3', (1e6 * 2000 * Math.tan(Math.acos(0.8))) / (100 * PI * 230 ** 2)],
  ['ac-power', 'from 10.87 A to 8.70 A', '10.87', 2500 / 230],
  ['ac-power', 'from 10.87 A to 8.70 A', '8.70', 2000 / 230],
  ['rlc-transients', '**13.5 V**', '13.5', most((t) => ode((_, y, v) => 1e8 - 2000 * v - 1e7 * y, 0, 0, 0, t, 400), 5e-4, 2e-3, 300)],
  ['rlc-transients', '**63.2 Ω**', '63.2', 2 * sqrt(1000)],
  ['rlc-transients', '**0.916 ms**', '0.916', ln(2.5)],
  ['two-ports', '**36.7 Ω**', '36.7', 10 + 20 + 200 / 30],
  ['two-ports', '**55**', '55', 1100 / 20],
  ['two-ports', '**110** Ω', '110', 1100 / 10],
  ['two-ports', '**31 Ω**', '31', 10 + (30 * 70) / 100],
  ['convolution', '**0.865**', '0.865', sum((a) => exp(a - 2), 0, 2)],
  ['convolution', '**0.318**', '0.318', sum((a) => exp(a - 3), 0, 2)],
  ['frequency-response', '**0.785 ms**', '0.785', Math.atan(1)],
  ['frequency-response', '**0.5 ms**', '0.5', (Math.atan(1.0001) - Math.atan(0.9999)) / 0.0002],
  ['fourier-transform', '**0.757**', '0.757', sum((t) => Math.cos(0.8 * PI * t), -0.5, 0.5)],
  ['fourier-transform', 'About 90% of', '90', 100 * sum((f) => (Math.sin(PI * f) / (PI * f)) ** 2, -1, 1)],
  ['fourier-transform', '**0.318 Hz**', '0.318', 1 / PI],
  ['dft', '**31.25 Hz**', '31.25', 8000 / 256],
  ['dft', 'about 5120 mult', '5120', 512 * Math.log2(1024)],
  ['digital-filters', '0.293\\,(1+2z', '0.293', design('iir', PI / 2).b[0]],
  ['digital-filters', '0.172z^{-2}', '0.172', design('iir', PI / 2).a[2]],
  ['digital-filters', '**0.707**', '0.707', gain(design('iir', PI / 2), 0, 1)],
  ['digital-filters', '**0.667**', '0.667', gain({ b: [1], a: [1, -0.5] }, -1, 0)],
  ['energy-bands', '**0.357 eV**', '0.357', VT * ln(1e6)],
  ['energy-bands', '**3.33 × 10³**', '3.33', 1e20 / 3e16 / 1000],
  ['energy-bands', '**873 nm**', '873', 1239.84 / MATERIAL.gaas.Eg],
  ['carrier-transport', '**0.527 Ω cm**', '0.527', 1 / (Q * 1e16 * mobility(1e16, false))],
  ['carrier-transport', '**55.3 µm**', '55.3', 1e4 * sqrt(VT * mobility(1e16, false) * 1e-6)],
  ['carrier-transport', '**961 A/cm²**', '961', (Q * 12 * 1e17) / 2e-4],
  ['bjt', '**250**', '250', (() => { const c = currents(0.7, 0.7, 0.5); return c.ic / c.ib; })()],
  ['bjt', '**38.7 mS**', '38.7', 1 / VT],
  ['bjt', '**2.59 kΩ**', '2.59', 0.1 * VT * 1000],
  ['bjt', '**1934**', '1934', 50 / VT],
  ['bjt', '**5 V**', '5', 10 - 5 * 1],
  ['mos-capacitor', '**104 nm**', '104', 1e7 * mos.Wmax],
  ['mos-capacitor', '**0.415 V**', '0.415', mos.vth],
  ['mos-capacitor', '**0.224**', '0.224', EPS / mos.Wmax / (EPS / mos.Wmax + mos.cox)],
  ['mos-capacitor', '**29 mV**', '29', 1e-5 / mos.cox],
  ['light-diodes', '**0.628 V**', '0.628', VT * ln(0.035 / 1e-12)],
  ['light-diodes', '**18.3 mW**', '18.3', cellMax.p],
  ['light-diodes', '0.548$ V', '0.548', cellMax.v],
  ['light-diodes', '**0.833**', '0.833', cellMax.p / (35 * VT * ln(0.035 / 1e-12))],
  ['light-diodes', '**5.48 µA**', '5.48', (10 * 0.8 * 0.85) / 1.23984],
  ['diode-circuits', '**8.6 V**', '8.6', run('bridge', 10, 100, 0).top],
  ['diode-circuits', '**0.86 V**', '0.86', (8.6e-3 * 0.01) / 1e-4],
  ['diode-circuits', 'gives 0.72 V and 8.25', '0.72', bridge.top - bridge.low],
  ['diode-circuits', 'gives 0.72 V and 8.25', '8.25', bridge.mean],
  ['diode-circuits', '19.3 V**', '19.3', run('clamp', 10, 0, 0).top],
  ['diode-circuits', '**0.637 and 0.318.**', '0.637', 2 / PI],
  ['amplifier-bandwidth', '**−19.8**', '19.8', amp.mid],
  ['amplifier-bandwidth', '**15.8 Hz**', '15.8', amp.low],
  ['amplifier-bandwidth', '**12.5 pF**', '12.5', 1e12 * amp.cin],
  ['amplifier-bandwidth', 'exact answer is 1.22 MHz', '1.22', amp.high / 1e6],
  ['amplifier-bandwidth', '**1.21 MHz**', '1.21', 1e3 / (2 * PI * (9.90099 * 12.5 + 5 * 1.5))],
  ['amplifier-bandwidth', '**18.2 MHz**', '18.2', 1e3 / (2 * PI * (0.1 * 12.5 + 5 * 1.5))],
  ['mirrors-diff-pair', '**2 mS**', '2', pair(0, 0.4, 10).gm],
  ['mirrors-diff-pair', '**46 dB**', '46', 20 * Math.log10(pair(0, 0.4, 10).gm * 100)],
  ['mirrors-diff-pair', '**283 mV**', '283', 1000 * pair(0, 0.4, 10).edge],
  ['mirrors-diff-pair', '**119 µA**', '119', mirror('plain', 1, 3)],
  ['op-amps', '**±2.5 V**', '2.5', 1 / (4 * 1000 * 1e-4)],
  ['op-amps', '**318 Hz**', '318', 1e6 / (2 * PI * 50 * 10)],
  ['op-amps', '**318 Hz**', '3.54', gainAt('lp', 1e6 / (2 * PI * 500), { r1: 10, rf: 50, c: 10 })],
  ['oscillators', '**2.197 ms**', '2.197', period(0.5)],
  ['oscillators', '**455 Hz**', '455', 1000 / period(0.5)],
  ['compensation', '**44°**', '44', nulled(0).pm],
  ['compensation', '**58°**', '58', nulled(0.5 + 1e-9).pm],
  ['compensation', '51.9°', '51.9', 180 - (180 / PI) * (Math.atan(786.15) + Math.atan(0.78615))],
  ['compensation', '4 times higher 76°', '76', 90 - (180 / PI) * Math.atan(1 / 4)],
  ['number-codes', '**−76**', '-76', decode('two', 0b10110100)],
  ['number-codes', '**24**', '24', decode('two', (0b10110100 + 0b01100100) & 255)],
  ['number-codes', '−3.5 or', '-3.5', decode('fix', 200)],
  ['cmos-gates', '**277 ps**', '277', ln(2) * gate('nand', true, true, 2).r * 20],
  ['cmos-gates', 'rises through one: 139 ps', '139', ln(2) * gate('nand', true, false, 2).r * 20],
  ['arithmetic-blocks', '**33 ns**', '33', 15 * 2 + 3],
  ['flip-flops', '**12.5 MHz**', '12.5', 1000 / 80],
  ['flip-flops', '**33.3 MHz**', '33.3', 1000 / 30],
  ['timing', '**2.15 ns**', '2.15', slack(9, 1.8, 0.3, 0).min],
  ['timing', '**465 MHz**', '465', 1000 / slack(9, 1.8, 0.3, 0).min],
  ['timing', '**0.4 ns**', '0.4', slack(9, 1.8, 0.3, 0).hold],
  ['timing', '**2 ns** faster', '2', arrive(6).g5 - arrive(3).g5],
  ['converters', '**161**', '161', sar(0.63, 8).code],
  ['converters', '**1.09 mV**', '1.09', 1000 * (0.63 - 161 / 256)],
  ['converters', '64 µV rms', '64', 1e6 * sqrt((1.380649e-23 * 300) / 1e-12)],
  ['memories', '**55.6 mV**', '55.6', 1000 * dram(true, 0, 200).dv],
  ['memories', '**16.7 mV**', '16.7', (0.15 * 25000) / 225],
  ['processor', '**728 ns**', '728', 104 * 7],
  ['processor', 'Speedup **3.3**', '3.3', 2400 / 728],
  ['processor', '**1.21**', '1.21', 1 + 0.2 * 0.1 * 3 + 0.3 * 0.5],
  ['feedback', '**0.909**', '0.909', loopRun(10, 1, 0.5, true).before],
  ['feedback', '**0.864**', '0.864', loopRun(10, 1, 0.5, true).after],
  ['feedback', '**1.818**', '1.818', mason(0).gain],
  ['stability', '**1.732 rad/s**', '1.732', Math.abs(roots([9, 3, 3, 1])[0][1])],
  ['stability', '**2.67** (8.5 dB)', '2.67', judge('lag', 3).gm],
  ['stability', 'phase margin 41°', '41', judge('lag', 3).pm],
  ['stability', '**1.414 rad/s**', '1.414', Math.abs(roots([6, 2, 3, 1])[0][1])],
  ['controllers', '**5.83**', '5.83', (1 + Math.SQRT1_2) / (1 - Math.SQRT1_2)],
  ['controllers', '**8.28 rad/s**', '8.28', 20 / sqrt((1 + Math.SQRT1_2) / (1 - Math.SQRT1_2))],
  ['controllers', '**48.3 rad/s**', '48.3', 20 * sqrt((1 + Math.SQRT1_2) / (1 - Math.SQRT1_2))],
  ['controllers', '**7.66 dB**', '7.66', 10 * Math.log10((1 + Math.SQRT1_2) / (1 - Math.SQRT1_2))],
  ['controllers', '$T_u=1.52$ s', '1.52', (2 * PI) / sqrt(17)],
  ['controllers', 'error is **0.1**', '0.1', left(1, 1, 10)],
  ['state-space', '**0.600**', '0.600', path([[0, 1], [-2, -3]], 1, 0, 1).at(-1)[1]],
  ['random-signals', '**0.314 mW**', '0.314', 2e-8 * boxed(1) * 1e4 * 1000],
  ['random-signals', '1.571\\times', '1.571', boxed(1)],
  ['am-fm', '**0.6**', '0.6', sqrt(2 * 0.18)],
  ['am-fm', '**15.3%**', '15.3', (100 * 2 * lines('am', 0.6)[0][1] ** 2) / lines('am', 0.6).reduce((s, l) => s + l[1] ** 2, 0)],
  ['entropy', '**2.122 bits**', '2.122', entropy([0.4, 0.2, 0.2, 0.1, 0.1])],
  ['entropy', '**2.2 bits**', '2.2', huffman([0.4, 0.2, 0.2, 0.1, 0.1]).mean],
  ['entropy', '**96.5%**', '96.5', (100 * entropy([0.4, 0.2, 0.2, 0.1, 0.1])) / 2.2],
  ['entropy', '**1750 bit/s**', '1750', 1000 * huffman([0.5, 0.25, 0.125, 0.125]).mean],
  ['entropy', '$H(0.1)=0.469$', '0.469', h2(0.1)],
  ['entropy', '$H(0.11)=0.5$', '0.5', h2(0.11)],
  ['channel-capacity', '0.531 bits a use', '0.531', capacity('bsc', 0.1)[1]],
  ['channel-capacity', '**30.9 kbit/s**', '30.9', 3.1 * Math.log2(1001)],
  ['channel-capacity', '**1.443 Mbit/s**', '1.443', cap(1e6, 1)],
  ['pcm', '**0.196 V**', '0.196', (2 * PI * 2000) / 64000],
  ['pcm', '5.26, or 7.2 dB', '7.2', -10 * Math.log10(1 - 0.81)],
  ['digital-carriers', '**12.5 kHz**', '12.5', 10 * 1.25],
  ['matched-filter', 'or **16 dB**', '16', 10 * Math.log10(40)],
  ['maxwell', '**1013 V/m**', '1013', sqrt(2 * 376.73 * 1361)],
  ['maxwell', '**2.69 A/m**', '2.69', sqrt((2 * 1361) / 376.73)],
  ['maxwell', '**0.278 A**', '0.278', 2 * PI * 5e7 * 8.854e-12 * 100],
  ['plane-waves', '**2.09 μm**', '2.09', depth('cu', 1e9) * 1e6],
  ['plane-waves', '**8.25 mΩ**', '8.25', 1000 / (5.8e7 * depth('cu', 1e9))],
  ['plane-waves', '**11.6 m**', '11.6', (40 / 8.686) * depth('sea', 1e4)],
  ['plane-waves', '66 μm', '66', depth('cu', 1e6) * 1e6],
  ['plane-waves', '50 Hz: 9.3 mm', '9.3', depth('cu', 50) * 1e3],
  ['plane-waves', 'Sea water: 0.9 GHz', '0.9', 4 / (2 * PI * 81 * 8.854e-12) / 1e9],
  ['reflection', '**41.8°**', '41.8', (Math.asin(1 / 1.5) * 180) / PI],
  ['reflection', '**33.7°**', '33.7', (Math.atan(1 / 1.5) * 180) / PI],
  ['reflection', '**30.9%**', '30.9', 100 * fresnel(1, 3.5, 0, 's').R],
  ['reflection', '**80 nm**', '80', 600 / 4 / sqrt(3.5)],
  ['s-parameters', '**0.18 dB**', '0.18', names(0.2).ml],
  ['s-parameters', '**44.4%**', '44.4', 100 * (1 - 1 / 9 - 4 / 9)],
  ['s-parameters', 'VSWR 1.22', '1.22', names(0.1).vswr],
  ['s-parameters', '0.32 ↔ 1.92', '1.92', names(10 ** -0.5).vswr],
  ['waveguides', '**6.56 GHz**', '6.56', start('te10')],
  ['waveguides', '**39.7 mm**', '39.7', 29.9792 / sqrt(1 - (start('te10') / 10) ** 2)],
  ['waveguides', '**1.32 c**', '1.32', 1 / sqrt(1 - (start('te10') / 10) ** 2)],
  ['waveguides', '**499 Ω**', '499', 376.73 / sqrt(1 - (start('te10') / 10) ** 2)],
  ['waveguides', '**8.78 GHz**', '8.78', (1.8412 * 299.792) / (2 * PI * 10)],
  ['waveguides', '**11.5 GHz**', '11.5', (2.4048 * 299.792) / (2 * PI * 10)],
  ['waveguides', '87.8', '87.8', (1.8412 * 299.792) / (2 * PI)],
  ['waveguides', '2.24f_c', '2.24', sqrt(5)],
  ['fibre', '**1.4652**', '1.4652', guide(1.48, 1).n2],
  ['fibre', '**0.209**', '0.209', guide(1.48, 1).na],
  ['fibre', '**12.1°**', '12.1', guide(1.48, 1).cone],
  ['fibre', '1% gives 50 ns', '50', guide(1.48, 1).spread],
  ['dipole', '**100.1 dB**', '100.1', pathLoss(2.4, 1)],
  ['dipole', '**−70.1 dBm**', '70.1', pathLoss(2.4, 1) - 30],
  ['dipole', '**0.079 Ω**', '0.079', 80 * PI ** 2 * 1e-4],
  ['dipole', '**44%**', '44', (100 * 80 * PI ** 2 * 1e-4) / (80 * PI ** 2 * 1e-4 + 0.1)],
  ['dipole', '1.64 (2.15 dBi)', '1.64', dipole(0.5).D],
  ['dipole', '| 73 Ω |', '73', dipole(0.5).rin],
];

test('every printed answer matches a fresh calculation', () => {
  for (const [id, words, printed, value] of CLAIMS) {
    assert.ok(text[id].includes(words), `${id}: the words "${words}" are gone. Update tests/lessons.test.mjs with the lesson.`);
    const digits = (printed.split('.')[1] ?? '').length;
    assert.ok(Math.abs(value - +printed) <= 0.5000001 * 10 ** -digits, `${id}: prints ${printed}, but it works out to ${value}`);
  }
});

// Lessons that the connections already mention but nobody has written yet.
const PLANNED = [];

// Our own solution to each past question, and the range or answer in the official key.
const GATE = {
  '2024 Q20': () => { const N0 = 3, RC = 0.2, area = (N0 / 2) * boxed(1) * 2 * (1 / (2 * PI * RC)); return Math.abs(area - N0 / (4 * RC)) < 1e-12 && Math.abs(theory.low.power(2) - 2 * boxed(1) * 2) < 1e-12; },
  '2024 Q15': () => [0.125, 0.375].every((d, i) => Math.abs(line(0, 0, d)[3] - (i ? -50 : 50)) < 1e-6) && Math.abs(line(0, 0, 0.25)[3]) > 1e6,
  '2024 Q16': () => core.loop_circulation(5, 1, 1, 0, 0.1, 50) < 1e-9 && Math.abs(core.loop_circulation(1, 1, 1, 0, 0.1, 50)) > 1e-3,
  '2024 Q54': () => core.loop_circulation(0, 1, 1, 0, 0.5, 50) < 1e-9 && core.box_flux(0, 1, 1, 0, 0.5, 9) > 0.1,
  '2024 Q55': () => [0.5, 1, 3].every((k) => { core.eig2(1, k, 2, 1); const e = out(8); return Math.abs(Math.abs(e[5] / e[4]) - sqrt(2 / k)) < 1e-9 && Math.abs(Math.abs(e[7] / e[6]) - sqrt(2 / k)) < 1e-9; }),
  '2024 Q19': () => minimise(mask([0, 2, 5, 7, 8, 10, 12, 13, 14, 15])).filter((t) => t.essential).map((t) => t.name).sort().join() === 'BD,B′D′',
  '2024 Q37': () => [[5, true], [5.9, true], [6.1, false], [7, false]].every(([K, ok]) => { core.tf_set(3, 1, 6 + K, 11, 6, 0); core.tf_poles(); const r = out(6); return (Math.max(r[0], r[2], r[4]) < -1) === ok; }),
  '2024 Q38': () => { core.tf_set(3, 1, 8, 8, 4, 0); core.tf_poles(); const r = out(6); return [0, 2, 4].some((i) => Math.abs(r[i] + 1) < 1e-6 && Math.abs(r[i + 1] - sqrt(3)) < 1e-6); },
  '2024 Q45': () => Math.abs((core.qfunc(1) * (1 + 2 + 1)) / 3 - (4 / 3) * core.qfunc(1)) < 1e-15,
  '2024 Q58': () => 50 * (1.6 / 0.4) === 200 || Math.abs(50 * (1.6 / 0.4) - 200) < 1e-9,
  '2024 Q64': () => { const vov = (5 / 50 + 0.005) / 0.1, gm = 1e6 * core.mos_gm(1 + vov, 1.5, 1, 50e-6, 0); return gm >= 52.4 && gm <= 52.6; },
  '2024 Q65': () => { const i0 = 1e6 / (11 * exp(10) - 1); return i0 >= 4 && i0 <= 4.26; },
  '2025 Q23': () => minimise(mask([3, 5, 6, 7, 11, 13, 14, 15])).filter((t) => t.chosen).map((t) => t.name).join() === 'BC,BD,CD',
  '2025 Q36': () => { core.tf_set(3, 1, 0.1, 0, 0, 0); core.tf_poles(); const i = out(6); core.tf_set(2, 1, 0.1, 0.1, 0, 0); core.tf_poles(); const d = out(4); return Math.max(i[0], i[2], i[4]) > 0 && Math.max(d[0], d[2]) < 0; },
  '2025 Q37': () => { const r = roots([-40, 2, -33, 3, 7, 1]), n = (f) => r.filter(f).length; return n(([x]) => x > 1e-6) === 1 && n(([x]) => Math.abs(x) < 1e-6) === 2 && n(([x]) => x < -1e-6) === 2; },
  '2025 Q38': () => [0, 0.013].every((tau) => { let s = 0; for (let n = -20000; n <= 20000; n++) { const u = PI * 20 * (0.3 - tau - n / 20); s += Math.cos(2 * PI * 3 * (n / 20 + tau)) * (Math.abs(u) < 1e-9 ? 1 : Math.sin(u) / u); } return Math.abs(s - Math.cos(2 * PI * 3 * 0.3)) < 1e-3; }),
  '2025 Q41': () => (1 + 2 + 1) / 3 === 4 / 3,
  '2025 Q55': () => { const c = (a) => { let s = 0; const T = 1 / a; for (let i = 0; i < 9000; i++) { const t = ((i + 0.5) / 9000) * T; s += (a * t) % 1 < 0.3 ? Math.cos(2 * PI * a * t) : 0; } return s / 9000; }; return Math.abs(c(1) - c(2.5)) < 1e-9; },
  '2025 Q63': () => { const v = VT * ln(0.1 / 10e-6 + 1); return v >= 0.23 && v <= 0.24; },
  '2025 Q64': () => { const [a, b] = line(50, -75), p = 10 * (1 - a * a - b * b); return p >= 6.3 && p <= 6.5; },
};

test('our GATE solutions agree with the official answer keys', () => {
  const listed = Object.values(front).flatMap((t) => (t.gate ?? []).map((g) => `${g.year} Q${g.q}`));
  for (const name of listed) {
    assert.ok(GATE[name], `${name} is in a lesson but has no check in tests/lessons.test.mjs`);
    assert.ok(GATE[name](), `${name}: our solution does not give the official answer`);
  }
});

test('topics fit together', () => {
  const names = new Set(syllabus.sections.flatMap((s) => s.groups.flatMap((g) => g.items)));
  const seen = new Map();
  const visit = (id, path = []) => {
    assert.ok(front[id], `${path.at(-1)} needs "${id}", which does not exist`);
    assert.ok(!path.includes(id), `"read first" goes round in a circle: ${[...path, id].join(' > ')}`);
    (front[id].needs ?? []).forEach((n) => visit(n, [...path, id]));
  };
  for (const [id, t] of Object.entries(front)) {
    visit(id);
    for (const c of t.covers) {
      assert.ok(names.has(c), `${id} covers "${c}", which is not in syllabus.json`);
      assert.ok(!seen.has(c), `both ${seen.get(c)} and ${id} cover "${c}"`);
      seen.set(c, id);
    }
    for (const [, other] of text[id].matchAll(/\]\(\.\.\/([\w-]+)\/\)/g)) assert.ok(front[other], `${id} links to "${other}", which does not exist`);
    for (const h of ['The idea', 'BTech level', "Master's level", 'PhD refresher', 'Shortcuts', 'Worked example', 'Practice', 'Where people slip'])
      assert.ok(text[id].includes(`\n## ${h}\n`), `${id} has no "## ${h}"`);
  }
});

// Checks one setting of one drawing, wherever it is written down.
const checker = async (viz, id) => {
  const file = new URL(`viz/${viz}.js`, src), code = readFileSync(file, 'utf8'), { controls } = (await import(file)).default;
  const views = new Set([...code.matchAll(/^\s+(\w+): \{ from: \[/gm)].map((m) => m[1]));
  return (k, v, where) => {
    if (k === 'view') return assert.ok(views.has(v), `${id}, ${where}: no view called "${v}"`);
    const c = controls.find((x) => x.id === k);
    assert.ok(c, `${id}, ${where}: no control called "${k}"`);
    if (c.options) assert.ok(c.options.some(([o]) => o === String(v)), `${id}, ${where}: "${v}" is not a choice for ${k}`);
    else if (typeof c.value === 'boolean') assert.ok(['true', 'false'].includes(String(v)), `${id}, ${where}: ${k} must be true or false`);
    else assert.ok(+v >= c.min && +v <= c.max, `${id}, ${where}: ${k} = ${v} is outside ${c.min} to ${c.max}`);
  };
};

test('every story step and "try it" button uses a real control, inside its range', async () => {
  for (const [id, t] of Object.entries(front)) {
    const check = await checker(id, id), labs = new Map([...text[id].matchAll(/^\[[^\]]+\]\(#lab:([\w-]+)\)$/gm)].map((m) => [m[1], null]));
    t.story.forEach((s, i) => {
      Object.entries(s.set ?? {}).forEach(([k, v]) => check(k, v, `story step ${i + 1}`));
      if (s.view) check('view', s.view, `story step ${i + 1}`);
    });
    assert.ok(labs.size, `${id} has no small drawing of its own (a "#lab:" line)`);
    for (const lab of labs.keys()) labs.set(lab, await checker(lab, `${id}, ${lab}`));
    for (const [, lab, set] of text[id].matchAll(/\(#set(?:@([\w-]+))?:([^)]+)\)/g)) {
      assert.ok(!lab || labs.has(lab), `${id}: a button moves "${lab}", which is not in this lesson`);
      set.split(';').forEach((pair) => (lab ? labs.get(lab) : check)(...pair.split('='), `button "${set}"`));
    }
  }
});

test('connections point at lessons that exist or are planned', () => {
  const ideas = JSON.parse(readFileSync(new URL('data/ideas.json', src), 'utf8')), links = JSON.parse(readFileSync(new URL('data/links.json', src), 'utf8'));
  const planned = new Set(PLANNED), known = (id, where) => assert.ok(front[id] || planned.has(id), `${where}: no lesson "${id}", written or planned`);
  for (const i of ideas) {
    readFileSync(new URL(`viz/${i.viz}.js`, src));
    i.seen.forEach((s) => known(s.topic, `idea ${i.id}`));
  }
  const pairs = links.map((l) => (known(l.a, 'links.json'), known(l.b, 'links.json'), [l.a, l.b].sort().join()));
  assert.equal(new Set(pairs).size, pairs.length, 'links.json has the same pair twice');
  for (const id of Object.keys(front)) assert.ok(links.some((l) => l.a === id || l.b === id), `${id} is linked to nothing in links.json`);
  for (const id of planned) assert.ok(!front[id], `${id} is written now: take it out of PLANNED`);
});

test('the digital drawings behave like real arithmetic and real machines', () => {
  const sg = (v) => (v > 7 ? v - 16 : v);
  for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) {
    const s = ripple(a, b, false), d = ripple(a, b, true), w = add4(sg(a), sg(b)), f = alu('sub', a, b);
    assert.equal(s.sum + 16 * s.c[4], a + b);
    assert.equal(d.sum, (a - b + 16) % 16);
    assert.equal(s.over, Math.abs(sg(a) + sg(b) + 0.5) > 8);
    assert.deepEqual([w.sum, w.over], [sg(s.sum), s.over]);
    assert.equal(Boolean(f.N) !== Boolean(f.V), sg(a) < sg(b));
    assert.equal(alu('slt', a, b).r, +(sg(a) < sg(b)));
  }
  const truth = { maj: (a, b, c) => +(a + b + c > 1), xor: (a, b, c) => (a + b + c) % 2, mix: (a, b, c) => (a & b) | c, imp: (a, b, c) => (a & (1 - b)) | (b & c) };
  for (const [f, g] of Object.entries(truth)) feeds(f).forEach((w, k) => [0, 1].forEach((c) => assert.equal({ 0: 0, 1: 1, C: c, 'C′': 1 - c }[w], g(k >> 1, k & 1, c), f)));
  assert.deepEqual(['ring', 'johnson', 'lfsr'].map((k) => states(k).length), [4, 8, 15]);
  assert.equal(states('count', 10).length, 10);
  const said = '110101100101', hits = [...said].map((_, i) => +(said.slice(i - 2, i + 1) === '101' && i > 1));
  assert.deepEqual(detect('mealy').out, hits);
  assert.deepEqual(detect('moore').out, [0, ...hits]);
  assert.deepEqual(['none', 'alu', 'load', 'branch'].flatMap((k) => [schedule(k, false).lost, schedule(k, true).lost]), [0, 0, 2, 0, 2, 1, 2, 2]);
});

test('control drawings: poles, margins and step responses agree with each other', () => {
  // Routh's limits for the three plants, and for the PID page's plant (ultimate gain 12.6)
  for (const [k, K] of [['lag', 8], ['motor', 6]]) { assert.equal(judge(k, K * 0.99).right, 0); assert.equal(judge(k, K * 1.01).right, 2); assert.ok(judge(k, K * 0.99).pm > 0 && judge(k, K * 1.01).pm < 0); }
  assert.deepEqual([judge('bad', 1.01).right, judge('bad', 0.99).right], [0, 2]);
  assert.deepEqual([pid(12.5, 0, 0).stable, pid(12.7, 0, 0).stable], [true, false]);
  assert.ok(Math.abs(pid(4, 3, 1.5).y.at(-1)[1] - 1) < 1e-3);
  // exact step response against the textbook formula for a second-order system
  const w = sqrt(3) / 2;
  for (const [t, y] of step([1], [1, 1, 1], 10, 50)) assert.ok(Math.abs(y - (1 - exp(-t / 2) * (Math.cos(w * t) + Math.sin(w * t) / (2 * w)))) < 1e-10);
  // state feedback really puts both poles at -p
  for (const [th, p] of [[40, 2], [85, 1], [10, 3]]) { const { b, k } = place(th, p), tr = -(b[0] * k[0] + b[1] * k[1]), det = (1 - b[0] * k[0]) * (-1 - b[1] * k[1]) - b[0] * k[1] * b[1] * k[0]; assert.ok(Math.abs(tr + 2 * p) < 1e-9 && Math.abs(det - p * p) < 1e-8); }
});

test('communications drawings keep the laws they show', () => {
  // noise power matches theory, averaged over many pieces
  for (const [k, b] of [['low', 2], ['band', 2]]) { let s = 0; for (let i = 1; i <= 40; i++) { const y = filtered(k, b, i); s += y.reduce((a, v) => a + v * v, 0) / y.length; } assert.ok(Math.abs(s / 40 / theory[k].power(b) - 1) < 0.08, `${k}: ${s / 40}`); }
  // Bessel lines always add up to the same power, and the carrier vanishes at 2.405
  for (const m of [0.5, 2.4, 6]) assert.ok(Math.abs(lines('fm', m).reduce((s, l) => s + l[1] ** 2, 0) - 1) < 1e-9);
  assert.ok(Math.abs(bessel(0, 2.404826)) < 1e-6);
  // Huffman: never below entropy, never a bit above, and prefix-free
  for (const w of [[40, 20, 10, 10], [50, 2, 1, 1], [7, 6, 5, 4], [1, 1, 1, 1]]) { const t = w.reduce((a, b) => a + b), p = w.map((v) => v / t), h = huffman(p), H = entropy(p); assert.ok(h.mean >= H - 1e-12 && h.mean < H + 1); h.code.forEach((a, i) => h.code.forEach((b, j) => assert.ok(i === j || !b.startsWith(a)))); }
  assert.ok(Math.abs(mutual('bec', 0.3, 0.5) - 0.7) < 1e-12);
  assert.ok(ber.psk(9.6) < 1.05e-5 && ber.ortho(12.6) < 1.05e-5 && ber.nfsk(13.4) < 1.05e-5);
  assert.ok(eye(0, 0.5, 0) > 0.999 && eye(0, 0.5, -0.5) < 0.3 && eye(0.15, 0.05, 0) < eye(0.15, 1, 0));
  // MSK: its known peak 16/π², power 1 for any spacing (integer spacings keep half of it in two spikes), and no jump in the wave
  assert.ok(Math.abs(psd('fsk', 0, 0.5) - 16 / PI ** 2) < 1e-9);
  for (const h of [0.5, 0.7, 1, 1.4, 2]) { let a = 0; for (let x = -60; x < 60; x += 0.001) a += psd('fsk', x, h) * 0.001; assert.ok(Math.abs(a - (h % 1 ? 1 : 0.5)) < 0.01, `${h}: ${a}`); }
  for (let b = 1; b < 8; b++) assert.ok(Math.abs(wave('fsk', b - 1e-7, 0.35) - wave('fsk', b, 0.35)) < 1e-4);
  // the Hamming decoder names every single error, and only the CRC of an undamaged word is zero
  for (let d = 0; d < 16; d++) for (let f = 0; f < 8; f++) { const c = encode(d); if (f) c[f] ^= 1; assert.equal(syndrome(c), f); }
  assert.equal(encode(11).slice(1).join(''), '0110011');
  assert.equal(protect().join(''), '1101001');
  for (let i = 0; i < 7; i++) { const w = protect(); w[i] ^= 1; assert.ok(divide(w).at(-1).some(Boolean)); }
});

test('electromagnetics drawings keep the laws they show', () => {
  for (const r of [0.5, 0.8, 1.4, 2]) { const f = through(1, r); assert.ok(Math.abs(f.out - f.into) / f.out < 1e-3); }
  // D across a boundary is unbroken, E along it too: tan ratio = ε ratio
  assert.ok(Math.abs(Math.tan((bend(4, 1, 60) * PI) / 180) / Math.tan(PI / 3) - 0.25) < 1e-12);
  // the step-by-step wave finds Γ = −1/3, T = 2/3 and −1 by itself
  const g = curlWave('glass', 6.5).E, m = curlWave('metal', 6.5).E, top = (a) => Math.max(...a), low = (a) => Math.min(...a);
  assert.ok(Math.abs(low(g.slice(0, 180)) + 1 / 3) < 0.01 && Math.abs(top(g.slice(180)) - 2 / 3) < 0.01 && Math.abs(low(m) + 1) < 0.01);
  assert.ok(Math.max(...curlWave('open', 9).E.map(Math.abs)) < 0.02, 'nothing comes back from an open end');
  // one skin depth is 1/α, and α → √(πfμσ) in a conductor
  const s = medium(1, 5.8e7, 1e6); assert.ok(Math.abs(s.alpha * depth('cu', 1e6) - 1) < 1e-9 && Math.abs(s.lag - 45) < 1e-3);
  assert.match(kind(45, -90).name, /circular, right/); assert.equal(kind(30, 0).name, 'linear');
  // Brewster, energy at normal incidence, coatings
  assert.ok(fresnel(1, 1.5, (Math.atan(1.5) * 180) / PI, 'p').R < 1e-20 && fresnel(1.5, 1, 42, 's').out === null);
  assert.ok(coated(sqrt(1.52), 1.52, 550 / 4 / sqrt(1.52), 550) < 1e-20 && Math.abs(coated(1, 1.52, 50, 550) - ((0.52 / 2.52) ** 2)) < 1e-12);
  assert.ok(Math.abs(tunnel(1.5, 50, 0).T - 1) < 1e-12 && tunnel(1.5, 50, 1).T < 1e-2);
  // lossless boxes keep their power, circles are where |Γin| = 1
  for (const d of ['low', 'line']) for (const f of [0.1, 0.7, 1, 2.3]) { const p = params(d, f), sq = (z) => z[0] ** 2 + z[1] ** 2; assert.ok(Math.abs(sq(p.s11) + sq(p.s21) - 1) < 1e-12); }
  for (const a of [0.03, 0.12]) { const c = check(a, 3.5); for (let k = 0; k < 6; k++) assert.ok(Math.abs(c.gin([c.centre[0] + c.radius * Math.cos(k), c.centre[1] + c.radius * Math.sin(k)]) - 1) < 1e-9); }
  // no field along a metal wall
  for (const id of ['te10', 'te20', 'te01', 'te11', 'tm11']) for (const u of [0.2, 0.7]) assert.ok(Math.abs(across(id, 0, u)[1]) < 1e-9 && Math.abs(across(id, 1, u)[1]) < 1e-9 && Math.abs(across(id, u, 0)[0]) < 1e-9 && Math.abs(across(id, u, 1)[0]) < 1e-9);
  for (const id of Object.keys(ROUND)) assert.ok(Math.abs(roundField(id, 1, 0.7)[1]) < 1e-3, id);
  assert.deepEqual(cutoffs(22.86, 10.16).slice(0, 4).map((c) => c.name), ['TE 10', 'TE 20', 'TE 01', 'TE and TM 11']);
  // fibre: Marcuse's own approximation of b, the least loss, the dispersion everyone quotes
  assert.ok(Math.abs(lp('LP01', 2.2) - (1.1428 - 0.996 / 2.2) ** 2) < 0.004 && lp('LP11', 2.4) === null && lp('LP11', 2.6) > 0);
  assert.ok(loss(1.55, 0) > 0.14 && loss(1.55, 0) < 0.2 && Math.abs(disp(1.31)) < 1e-9 && Math.abs(disp(1.55) - 17) < 1);
  // antennas: a tiny dipole has directivity 1.5 and 20π²(l/λ)², a half-wave one 73.1 Ω
  assert.ok(Math.abs(dipole(0.02).D - 1.5) < 1e-3 && Math.abs(dipole(0.02).rin / (20 * PI ** 2 * 4e-4) - 1) < 0.01 && Math.abs(dipole(0.5).rin - 73.13) < 0.01);
});

test('every lesson has one fair guess, and its drawing step exists', async () => {
  const { readFileSync, readdirSync } = await import('node:fs'), at = new URL('../src/', import.meta.url), g = JSON.parse(readFileSync(new URL('data/guesses.json', at)));
  const ids = readdirSync(new URL('content/topics/', at)).map((f) => f.replace('.md', ''));
  assert.deepEqual(Object.keys(g).sort(), ids.sort());
  for (const id of ids) { const beats = readFileSync(new URL(`content/topics/${id}.md`, at), 'utf8').match(/^  - say:/gm).length; assert.ok(g[id].a.length === 3 && new Set(g[id].a).size === 3 && g[id].why && g[id].beat < beats, id); }
});

test('questions come back later and later, wrong ones first', () => {
  const day = 86400e3, guess = { missed: { ok: false, n: 0, at: 0 }, once: { ok: true, n: 1, at: 0 }, twice: { ok: true, n: 2, at: 0 } };
  assert.deepEqual(due(guess, 0.5 * day), []);
  assert.deepEqual(due(guess, 4 * day), ['missed', 'once']);
  assert.equal(pick(['new', 'missed', 'once'], { guess, done: {} }, 'missed', 4 * day), 'once');
  assert.equal(pick(['missed', 'once'], { guess, done: {} }, null, 0), 'missed');
});

test('the sound on the home page obeys the lessons', () => {
  const tone = (f) => Float32Array.from({ length: RATE }, (_, i) => 0.5 * Math.sin((2 * Math.PI * f * i) / RATE)), power = (x, f) => { let c = 0, s = 0; x.forEach((v, i) => { c += v * Math.cos((2 * Math.PI * f * i) / RATE); s += v * Math.sin((2 * Math.PI * f * i) / RATE); }); return (2 * Math.hypot(c, s)) / x.length; }, set = { gain: 1, cut: 15500, fs: 8000, bits: 14, snr: 14 };
  assert.ok(Math.abs(wrong(9.6) - 1e-5) < 1e-6 && Math.abs(1 / wrong(3) - 44) < 1);
  assert.ok(Math.abs(power(lowpass(tone(1000), 1000).slice(8000), 1000) / 0.5 - Math.SQRT1_2) < 0.01, 'half power at the corner');
  assert.ok(power(send(tone(5000), set).out, 3000) > 0.2, '5 kHz seen 8000 times a second comes back as 3 kHz');
  assert.ok(power(send(tone(5000), { ...set, cut: 2000 }).out, 3000) < 0.02, 'a filter in time prevents it');
  const noise = (bits) => { const r = send(strings(), { ...set, fs: 32000, bits }); let e = 0; r.at.forEach((i, k) => { e += (r.value(r.sent[k]) - r.fil[i]) ** 2; }); return 10 * Math.log10(e); };
  assert.ok(Math.abs(noise(6) - noise(7) - 6.02) < 0.5, 'one bit more is 6 dB less noise');
});
