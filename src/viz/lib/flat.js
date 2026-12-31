// For drawings made only of plots: the first is the large one.
// compute(p, number) returns { draw: one entry per plot, read: [[name, value], ...] }.
// An entry is a list of series, or { series, x, y } to change the axes as well.
export const flat = (controls, plots, compute) => ({
  controls,
  create(stage) {
    const made = plots.map((o, i) => (i ? stage.plot(o) : stage.big(o)));
    return {
      update(p) {
        const r = compute(p, stage.number);
        r.draw.forEach((d, i) => (Array.isArray(d) ? made[i].draw(d) : made[i].draw(d.series, d)));
        stage.read(r.read);
      },
    };
  },
});

/** Points of y = f(x) from a to b. */
export const curve = (f, a, b, n = 300) => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, f(x)]; });

/** A number rounded for a read-out. */
export const tidy = (v, digits = 3) => +v.toFixed(digits) || 0;
