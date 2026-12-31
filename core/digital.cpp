// Section 5: digital circuits.
#include "core.h"

// Exact two-level minimisation of a 4-variable function (Quine-McCluskey).
// Bit m of `on` / `dc` marks minterm m as 1 / don't-care; m = 8A + 4B + 2C + D.
// A product term is (value, free): `free` has a 1 for each variable dropped.
// buf = value, free, essential, chosen for each prime implicant.
// Returns the number of prime implicants.
static int cells(int value, int free) {
  int s = 0;
  for (int m = 0; m < 16; m++)
    if ((m & ~free) == value) s |= 1 << m;
  return s;
}

EXPORT(int, kmap_minimise)(int on, int dc) {
  struct Term { int value, free, cells, literals; } prime[81];
  int n = 0;
  on &= 0xffff; dc &= 0xffff & ~on;

  for (int free = 0; free < 16; free++)
    for (int value = 0; value < 16; value++) {
      if (value & free) continue;
      int c = cells(value, free);
      if ((c & ~(on | dc)) || !(c & on)) continue;
      bool grows = false;  // could it drop one more variable?
      for (int b = 1; b < 16; b <<= 1)
        if (!(free & b) && !(cells(value & ~b, free | b) & ~(on | dc))) grows = true;
      if (!grows) prime[n++] = {value, free, c, 4 - __builtin_popcount(free)};
    }

  int essential = 0;
  for (int m = 0; m < 16; m++) {
    if (!(on >> m & 1)) continue;
    int count = 0, last = 0;
    for (int i = 0; i < n; i++)
      if (prime[i].cells >> m & 1) { count++; last = i; }
    if (count == 1) essential |= 1 << last;
  }

  // Fewest terms, then fewest literals. A 4-variable function has few enough
  // primes to try every subset.
  int best = 0, best_cost = 1 << 30;
  for (int s = 0; s < (1 << n); s++) {
    if ((s & essential) != essential) continue;
    int covered = 0, cost = 0;
    for (int i = 0; i < n; i++)
      if (s >> i & 1) { covered |= prime[i].cells; cost += 100 + prime[i].literals; }
    if (!(on & ~covered) && cost < best_cost) { best = s; best_cost = cost; }
  }

  for (int i = 0; i < n; i++) {
    buf[4 * i] = prime[i].value;
    buf[4 * i + 1] = prime[i].free;
    buf[4 * i + 2] = essential >> i & 1;
    buf[4 * i + 3] = best >> i & 1;
  }
  return n;
}
