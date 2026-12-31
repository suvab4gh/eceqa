// Shared by every file in core/. The core is compiled straight to WebAssembly
// with no standard library, so the few maths functions it needs come from the
// JavaScript side (see src/core/index.js).
#pragma once

#define EXPORT(ret, name) extern "C" __attribute__((export_name(#name))) ret name

extern "C" {
double sin(double);
double cos(double);
double exp(double);
double log(double);
}

inline double sqrt_(double x) { return __builtin_sqrt(x); }
inline double abs_(double x) { return __builtin_fabs(x); }
inline double floor_(double x) { return __builtin_floor(x); }
inline double max_(double a, double b) { return a > b ? a : b; }
inline double min_(double a, double b) { return a < b ? a : b; }

constexpr double PI = 3.14159265358979323846;

// Functions that return more than one number write them here.
constexpr int BUF_SIZE = 65536;
extern double buf[BUF_SIZE];

// Physical constants (SI, except lengths in cm as device textbooks do).
constexpr double Q_E = 1.602176634e-19;    // C
constexpr double K_B = 1.380649e-23;       // J/K
constexpr double EPS0 = 8.8541878128e-14;  // F/cm
constexpr double EPS_SI = 11.7 * EPS0;     // F/cm
constexpr double NI_SI = 1.0e10;           // cm^-3, silicon at 300 K
constexpr double VT = K_B * 300.0 / Q_E;   // V, thermal voltage at 300 K
