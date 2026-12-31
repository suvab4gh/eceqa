// Section 3 (electronic devices) and section 4 (analog circuits).
// Doping in cm^-3, lengths in cm, silicon at 300 K.
#include "core.h"

EXPORT(double, thermal_voltage)() { return VT; }

// p-n junction, abrupt, depletion approximation.
EXPORT(double, pn_vbi)(double na, double nd) { return VT * log(na / NI_SI * (nd / NI_SI)); }

EXPORT(double, pn_width)(double na, double nd, double va) {
  double v = max_(pn_vbi(na, nd) - va, 0);
  return sqrt_(2 * EPS_SI / Q_E * (1 / na + 1 / nd) * v);
}

// Share of the depletion region on the n side; the p side gets the rest.
EXPORT(double, pn_xn)(double na, double nd, double va) { return pn_width(na, nd, va) * na / (na + nd); }

EXPORT(double, pn_emax)(double na, double nd, double va) {
  return Q_E * nd * pn_xn(na, nd, va) / EPS_SI;
}

EXPORT(double, pn_cj)(double na, double nd, double va) { return EPS_SI / pn_width(na, nd, va); }

EXPORT(double, diode_current)(double is, double v, double vt) { return is * (exp(v / vt) - 1); }

// Long-channel NMOS square law. kn = un Cox W/L in A/V^2.
EXPORT(double, mos_id)(double vgs, double vds, double vth, double kn, double lambda) {
  double vov = vgs - vth;
  if (vov <= 0 || vds <= 0) return 0;
  double clm = 1 + lambda * vds;  // in both regions, so the curve has no jump
  return vds < vov ? kn * (vov * vds - vds * vds / 2) * clm : kn / 2 * vov * vov * clm;
}

EXPORT(double, mos_gm)(double vgs, double vds, double vth, double kn, double lambda) {
  double vov = vgs - vth;
  if (vov <= 0 || vds <= 0) return 0;
  return kn * min_(vds, vov) * (1 + lambda * vds);
}

// Channel potential at a fraction u of the way from source to drain
// (gradual-channel approximation).
EXPORT(double, mos_channel_v)(double vov, double vds, double u) {
  if (vov <= 0) return 0;
  double vd = min_(max_(vds, 0), vov);
  return vov - sqrt_(max_(vov * vov - u * (2 * vov * vd - vd * vd), 0));
}

// Common-source stage with a resistor load: the output voltage at which the
// resistor and the transistor carry the same current.
EXPORT(double, cs_vout)(double vin, double vdd, double rd, double vth, double kn, double lambda) {
  double lo = 0, hi = vdd;
  for (int i = 0; i < 60; i++) {
    double v = (lo + hi) / 2;
    if (mos_id(vin, v, vth, kn, lambda) * rd > vdd - v) hi = v; else lo = v;
  }
  return (lo + hi) / 2;
}
