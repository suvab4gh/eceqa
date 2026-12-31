// Section 8: electromagnetics.
#include "core.h"

// Lossless line of impedance z0 with a load rl + j xl.
// bl = beta * distance from the load. buf = Gamma_re, Gamma_im (at the load),
// Zin_re, Zin_im (at the distance bl).
EXPORT(void, line)(double rl, double xl, double z0, double bl) {
  double nr = rl - z0, dr = rl + z0, d2 = dr * dr + xl * xl;
  double gr = (nr * dr + xl * xl) / d2, gi = (xl * dr - nr * xl) / d2;
  double c = cos(2 * bl), s = sin(2 * bl);
  double r = gr * c + gi * s, i = gi * c - gr * s;  // Gamma e^(-2j bl)
  double e2 = (1 - r) * (1 - r) + i * i;
  buf[0] = gr; buf[1] = gi;
  if (e2 < 1e-24) { buf[2] = 0; buf[3] = 1e300; return; }  // open circuit
  buf[2] = z0 * (1 - r * r - i * i) / e2;
  buf[3] = z0 * 2 * i / e2;
}

// Uniform linear array along z: N isotropic elements, spacing d (wavelengths),
// progressive phase beta (rad). theta is measured from the array axis.
// Returns |AF| normalised so that all elements in phase give 1.
EXPORT(double, array_factor)(int N, double d, double beta, double theta) {
  double half = (2 * PI * d * cos(theta) + beta) / 2, s = sin(half);
  if (abs_(s) < 1e-9) return 1;
  return abs_(sin(N * half) / (N * s));
}

// Peak directivity (linear), by integrating the pattern over the sphere.
EXPORT(double, array_directivity)(int N, double d, double beta) {
  constexpr int STEPS = 4000;
  double sum = 0, peak = 0;
  for (int k = 0; k < STEPS; k++) {
    double th = (k + 0.5) * PI / STEPS, f = array_factor(N, d, beta, th);
    sum += f * f * sin(th);
    peak = max_(peak, f * f);
  }
  return 2 * peak / (sum * PI / STEPS);
}
