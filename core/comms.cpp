// Section 7: communications.
#include "core.h"

// Gaussian tail probability Q(x) = P(N(0,1) > x).
EXPORT(double, qfunc)(double x) {
  if (x < 0) return 1 - qfunc(-x);
  double z = x / sqrt_(2.0);
  if (z < 2) {  // erf by its Taylor series
    double term = z, sum = z;
    for (int n = 1; n < 80; n++) {
      term *= -z * z / n;
      sum += term / (2 * n + 1);
    }
    return 0.5 - sum / sqrt_(PI);
  }
  double f = 0;  // erfc by its continued fraction
  for (int k = 80; k >= 1; k--) f = k / 2.0 / (z + f);
  return 0.5 * exp(-z * z) / (sqrt_(PI) * (z + f));
}

// Symbol error rate of BPSK (M = 2) or square QAM (M = 4, 16, 64) in white
// Gaussian noise with a maximum-likelihood receiver. snr = Es/N0, linear.
EXPORT(double, ser_theory)(int M, double snr) {
  if (M == 2) return qfunc(sqrt_(2 * snr));
  double p = 2 * (1 - 1 / sqrt_(M)) * qfunc(sqrt_(3 * snr / (M - 1)));
  return 1 - (1 - p) * (1 - p);
}

static unsigned rng;
static double uniform() {
  rng ^= rng << 13; rng ^= rng >> 17; rng ^= rng << 5;
  return (rng + 0.5) / 4294967296.0;
}

// Sends n random symbols (average energy 1) and counts wrong decisions.
// The first `keep` received points go to buf as I, Q, wrong.
EXPORT(int, ser_simulate)(int M, double snr, int n, int keep, unsigned seed) {
  rng = seed ? seed : 1;
  int L = M == 2 ? 2 : (int)(sqrt_(M) + 0.5), errors = 0;
  double a = M == 2 ? 1 : sqrt_(3.0 / (2 * (M - 1)));  // half the spacing
  double sigma = sqrt_(1 / (2 * snr));
  for (int k = 0; k < n; k++) {
    int si = (int)(uniform() * L), sq = M == 2 ? 0 : (int)(uniform() * L);
    double r = sigma * sqrt_(-2 * log(uniform())), t = 2 * PI * uniform();
    double x = (2 * si - (L - 1)) * a + r * cos(t);
    double y = (M == 2 ? 0 : (2 * sq - (L - 1)) * a) + r * sin(t);
    int di = (int)min_(max_(floor_((x / a + L) / 2), 0), L - 1);
    int dq = M == 2 ? 0 : (int)min_(max_(floor_((y / a + L) / 2), 0), L - 1);
    bool wrong = di != si || dq != sq;
    errors += wrong;
    if (k < keep && 3 * k + 2 < BUF_SIZE) {
      buf[3 * k] = x; buf[3 * k + 1] = y; buf[3 * k + 2] = wrong;
    }
  }
  return errors;
}
