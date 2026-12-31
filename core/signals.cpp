// Section 2 (signals) and section 6 (control systems).
#include "core.h"

// Sine-series coefficient b_n of a unit-amplitude wave with period 1.
enum { SQUARE, SAWTOOTH, TRIANGLE };

EXPORT(double, fourier_coef)(int shape, int n) {
  if (n < 1) return 0;
  switch (shape) {
    case SQUARE: return n % 2 ? 4 / (PI * n) : 0;
    case SAWTOOTH: return (n % 2 ? 2 : -2) / (PI * n);
    case TRIANGLE: return n % 2 ? (n % 4 == 1 ? 8 : -8) / (PI * PI * n * n) : 0;
  }
  return 0;
}

// Sum of harmonics 1..N at time t.
EXPORT(double, fourier_sum)(int shape, int N, double t) {
  double s = 0;
  for (int n = 1; n <= N; n++) s += fourier_coef(shape, n) * sin(2 * PI * n * t);
  return s;
}

// Frequency at which a tone f appears after sampling at fs (folded to 0..fs/2).
EXPORT(double, alias_freq)(double f, double fs) {
  return abs_(f - fs * floor_(f / fs + 0.5));
}

// Ideal reconstruction of cos(2 pi f t + phase) from samples at n/fs, using
// the 2M+1 samples nearest to t.
EXPORT(double, reconstruct)(double f, double phase, double fs, double t, int M) {
  double centre = floor_(t * fs + 0.5), s = 0;
  for (int k = -M; k <= M; k++) {
    double n = centre + k, u = PI * (t * fs - n);
    s += cos(2 * PI * f * n / fs + phase) * (abs_(u) < 1e-9 ? 1 : sin(u) / u);
  }
  return s;
}

// H(s) = g / (s^n + a[n-1] s^(n-1) + ... + a[0]), n <= 4.
static double den[4], gain = 1;
static int order = 2;

EXPORT(void, tf_set)(int n, double g, double a0, double a1, double a2, double a3) {
  order = n; gain = g;
  den[0] = a0; den[1] = a1; den[2] = a2; den[3] = a3;
}

static void den_at(double re, double im, double* out) {
  double r = 1, i = 0;
  for (int k = order - 1; k >= 0; k--) {
    double t = r * re - i * im + den[k];
    i = r * im + i * re;
    r = t;
  }
  out[0] = r; out[1] = i;
}

EXPORT(double, tf_mag)(double re, double im) {
  double d[2];
  den_at(re, im, d);
  return abs_(gain) / max_(sqrt_(d[0] * d[0] + d[1] * d[1]), 1e-12);
}

// All poles by Durand-Kerner iteration. buf = re, im, re, im, ...
EXPORT(void, tf_poles)() {
  double r[4], m[4];
  for (int k = 0; k < order; k++) {
    double a = 2 * PI * k / order + 0.4;
    r[k] = 2 * cos(a); m[k] = 2 * sin(a);
  }
  for (int it = 0; it < 500; it++)
    for (int k = 0; k < order; k++) {
      double p[2], qr = 1, qi = 0;
      den_at(r[k], m[k], p);
      for (int j = 0; j < order; j++) {
        if (j == k) continue;
        double dr = r[k] - r[j], di = m[k] - m[j], t = qr * dr - qi * di;
        qi = qr * di + qi * dr;
        qr = t;
      }
      double q2 = qr * qr + qi * qi;
      if (q2 < 1e-300) continue;
      r[k] -= (p[0] * qr + p[1] * qi) / q2;
      m[k] -= (p[1] * qr - p[0] * qi) / q2;
    }
  for (int k = 0; k < order; k++) { buf[2 * k] = r[k]; buf[2 * k + 1] = m[k]; }
}

// Unit-step response, N points dt apart, by fourth-order Runge-Kutta.
static void slope(const double* y, double* dy) {
  for (int i = 0; i + 1 < order; i++) dy[i] = y[i + 1];
  double s = gain;
  for (int i = 0; i < order; i++) s -= den[i] * y[i];
  dy[order - 1] = s;
}

EXPORT(void, tf_step)(double dt, int N) {
  constexpr int SUB = 8;
  double y[4] = {0, 0, 0, 0}, h = dt / SUB, k1[4], k2[4], k3[4], k4[4], t[4];
  for (int i = 0; i < N && i < BUF_SIZE; i++) {
    buf[i] = y[0];
    for (int s = 0; s < SUB; s++) {
      slope(y, k1);
      for (int j = 0; j < order; j++) t[j] = y[j] + h / 2 * k1[j];
      slope(t, k2);
      for (int j = 0; j < order; j++) t[j] = y[j] + h / 2 * k2[j];
      slope(t, k3);
      for (int j = 0; j < order; j++) t[j] = y[j] + h * k3[j];
      slope(t, k4);
      for (int j = 0; j < order; j++) y[j] += h / 6 * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]);
    }
  }
}
