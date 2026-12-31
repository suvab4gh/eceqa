// Section 1: engineering mathematics.
#include "core.h"

double buf[BUF_SIZE];
EXPORT(double*, buf_ptr)() { return buf; }

// Eigenvalues and unit eigenvectors of [[a, b], [c, d]].
// buf = re1, im1, re2, im2, v1x, v1y, v2x, v2y. Returns how many independent
// real eigenvectors exist: 2, 1 (defective matrix) or 0 (complex pair).
static void eigvec(double a, double b, double c, double d, double l, double* v) {
  double x = b, y = l - a;                            // from the first row
  if (abs_(x) + abs_(y) < 1e-9) { x = l - d; y = c; } // from the second row
  double n = sqrt_(x * x + y * y);
  if (n < 1e-9) { v[0] = 1; v[1] = 0; return; }       // l * identity
  v[0] = x / n; v[1] = y / n;
}

EXPORT(int, eig2)(double a, double b, double c, double d) {
  double half_tr = (a + d) / 2, det = a * d - b * c;
  double disc = half_tr * half_tr - det;
  if (disc < -1e-12) {
    double im = sqrt_(-disc);
    buf[0] = half_tr; buf[1] = im; buf[2] = half_tr; buf[3] = -im;
    for (int i = 4; i < 8; i++) buf[i] = 0;
    return 0;
  }
  double r = sqrt_(max_(disc, 0));
  double l1 = half_tr + r, l2 = half_tr - r;
  buf[0] = l1; buf[1] = 0; buf[2] = l2; buf[3] = 0;
  if (abs_(b) + abs_(c) < 1e-9) {                     // already diagonal
    bool first = a >= d;
    buf[4] = first; buf[5] = !first; buf[6] = !first; buf[7] = first;
    return 2;
  }
  eigvec(a, b, c, d, l1, buf + 4);
  eigvec(a, b, c, d, l2, buf + 6);
  return r < 1e-9 ? 1 : 2;
}

// Vector fields for the divergence and curl page.
enum { SOURCE, VORTEX, SHEAR, POINT_CHARGE, LINE_VORTEX, SADDLE };

static void field_at(int kind, double x, double y, double z, double* f) {
  double r2 = x * x + y * y, r3 = (r2 + z * z) * sqrt_(r2 + z * z);
  f[0] = f[1] = f[2] = 0;
  switch (kind) {
    case SOURCE: f[0] = x; f[1] = y; f[2] = z; break;
    case VORTEX: f[0] = -y; f[1] = x; break;
    case SHEAR: f[0] = y; break;
    case POINT_CHARGE:
      if (r3 > 1e-12) { f[0] = x / r3; f[1] = y / r3; f[2] = z / r3; }
      break;
    case LINE_VORTEX:
      if (r2 > 1e-12) { f[0] = -y / r2; f[1] = x / r2; }
      break;
    case SADDLE: f[0] = y; f[1] = x; break;
  }
}

// buf = Fx, Fy, Fz.
EXPORT(void, field)(int kind, double x, double y, double z) { field_at(kind, x, y, z, buf); }

// Net outward flux through a cube of side h centred on (x, y, z).
EXPORT(double, box_flux)(int kind, double x, double y, double z, double h, int n) {
  double sum = 0, da = (h / n) * (h / n), f[3];
  for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) {
      double u = ((i + 0.5) / n - 0.5) * h, v = ((j + 0.5) / n - 0.5) * h;
      for (int s = -1; s <= 1; s += 2) {
        field_at(kind, x + s * h / 2, y + u, z + v, f); sum += s * f[0];
        field_at(kind, x + u, y + s * h / 2, z + v, f); sum += s * f[1];
        field_at(kind, x + u, y + v, z + s * h / 2, f); sum += s * f[2];
      }
    }
  return sum * da;
}

// Circulation, anticlockwise, round a square loop of side h in the plane z.
EXPORT(double, loop_circulation)(int kind, double x, double y, double z, double h, int n) {
  double sum = 0, f[3];
  for (int i = 0; i < n; i++) {
    double u = ((i + 0.5) / n - 0.5) * h;
    field_at(kind, x + u, y - h / 2, z, f); sum += f[0];
    field_at(kind, x + h / 2, y + u, z, f); sum += f[1];
    field_at(kind, x + u, y + h / 2, z, f); sum -= f[0];
    field_at(kind, x - h / 2, y + u, z, f); sum -= f[1];
  }
  return sum * h / n;
}
