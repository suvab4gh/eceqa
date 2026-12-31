---
title: Setup, hold and the critical path
section: 5
year: 3
goal: How fast can a chip run? One path decides, and two small windows around the clock edge decide whether it runs at all.
needs: [flip-flops, cmos-gates]
covers: [Setup and hold time, Critical path delay]
drawing: One period between two flip-flops. The data lane shows old data, a stretch where it is changing, and new data. Two shaded windows around the clock edges must not touch the changing stretch.
story:
  - say: "The first flip-flop lets data go at 0. After the logic, the new value is ready. It must arrive before the setup window of the next edge."
    set: { T: 2.5, long: 1.8, short: 0.3, skew: 0 }
  - say: "Speed the clock up. The next edge comes too early and lands on data that are still changing. A setup failure: too slow for this clock."
    set: { T: 1.8, long: 1.8, short: 0.3, skew: 0 }
  - say: "Delay the second clock. Setup gets easier, but the old data must now stay longer. A fast path ruins them: a hold failure."
    set: { T: 2.5, long: 1.8, short: 0.05, skew: 0.4 }
  - say: "Slow the clock as much as you like. The hold failure stays, because the period is not in it. That chip is dead at any speed."
    set: { T: 4.5, long: 1.8, short: 0.05, skew: 0.4 }
sources:
  - { kind: course, title: "6.004, unit 5: Sequential logic", by: "MIT", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c5/c5s1/", use: "Setup, hold and the timing of sequential circuits." }
  - { kind: course, title: "6.004, unit 7: Performance measures", by: "MIT", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c7/c7s1", use: "Critical paths, latency and throughput." }
---

## The idea

A flip-flop takes a photograph at the clock edge. Whatever it photographs must hold still: a little before the edge (**setup**) and a little after (**hold**).

- *Setup* asks: did the slowest new data arrive in time?
- *Hold* asks: did the fastest new data arrive too soon, on top of the old?

[Fine](#set:T=2.5;skew=0;short=0.3) [Clock too fast](#set:T=1.8;skew=0;short=0.3) [Hold failure](#set:T=2.5;skew=0.4;short=0.05)

## BTech level

With $t_{cq}$ the flip-flop's own delay and $t_{skew}$ how much later the second clock comes:

$$\text{setup:}\quad T\ \ge\ t_{cq}+t_{logic,max}+t_{su}-t_{skew}$$

$$\text{hold:}\quad t_{cq}+t_{logic,min}\ \ge\ t_h+t_{skew}$$

The first gives the fastest clock, $f_{max}=1/T_{min}$. The second has no $T$ in it at all.

**Critical path.** Go through the network from left to right. A gate is ready at *its own delay plus its latest input*. The path that sets the last arrival is critical. Only speeding up *that* path helps.

[Which path is critical?](#lab:lab-critical-path)

[Gate 4 slow](#set@lab-critical-path:d=6) [Both equal](#set@lab-critical-path:d=4) [Gate 4 fast: no longer matters](#set@lab-critical-path:d=2)

## Master's level

**Fixing failures.** Setup: slow the clock, move logic across the register (retiming), pipeline, or use larger gates. Hold: add buffers to the short path. No hold failure at all can be allowed, since no user can cure one by slowing down.

**What if the input does not know your clock?** A button or another chip will sooner or later change inside the window. The latch is then left balanced on a ridge, and falls to one side after an unpredictable time.

[Balanced on a ridge](#lab:lab-metastable)

[Tilted a lot](#set@lab-metastable:d=-1;w=300) [Tilted by a hair](#set@lab-metastable:d=-9;w=300) [Wait longer](#set@lab-metastable:d=-4;w=700)

The tilt grows as $e^{t/\tau}$: the exponential of decay, run backwards. So waiting pays enormously:

$$MTBF=\frac{e^{t_{wait}/\tau}}{T_w\,f_{clk}\,f_{data}}.$$

That is why outside signals pass through two flip-flops in a row before a chip uses them.

## PhD refresher

- With latches instead of flip-flops, slow stages may borrow time from the next phase. The constraint becomes one on every *loop* of the latch graph, not on every stage.
- Useful skew: choose clock arrival times $s_i$ to maximise the smallest slack. It is a linear program, with the maximum mean cycle as the limit.
- Statistical timing: with thousands of near-critical paths the slowest is far out in the tail. The mean of the maximum grows like $\sqrt{2\ln N}\,\sigma$. Balancing all paths perfectly makes this worse.
- $\tau$ of a latch is about $C/g_m$ at the balance point, so it rises steeply at low supply voltage. Synchronisers fail there first.

## Shortcuts

- **Setup uses max, hold uses min.** Setup has $T$, hold has none.
- **Later capture clock:** helps setup, hurts hold, by the same amount.
- **Loops are not special.** A counter's path from Q round to D obeys the same two rules, with zero skew.
- **Longest path:** write the ready time on every gate. Never list the paths.
- **Asked for a frequency?** Find $T_{min}$ first and invert it last.

## Worked example

$t_{cq}=0.2$ ns, $t_{su}=0.15$ ns, $t_h=0.1$ ns. The logic takes between 0.3 and 1.8 ns, with no skew. Find the fastest clock and check hold.

1. $T_{min}=0.2+1.8+0.15=$ **2.15 ns**.
2. $f_{max}=$ **465 MHz**.
3. Hold: $0.2+0.3=0.5\ge0.1$. It passes, with **0.4 ns** to spare.

[See it at 2.15 ns](#set:T=2.15;long=1.8;short=0.3;skew=0)

## Practice

In the small network above, gate 4 has a delay of 6 ns. The designer makes it 3 ns. By how much does the block speed up?

<details>
<summary>Show the answer</summary>

Before: $1+6+1=8$ ns, by gates 2, 4, 5. After: that path takes 5 ns, but the path 1, 3, 5 takes $2+3+1=6$ ns. The block goes from 8 to 6 ns: **2 ns** faster, not 3.

</details>

## Where people slip

- **Using the longest path for hold.** Hold fails on the *shortest* one.
- **Subtracting skew twice,** or with the wrong sign. Ask who gets more time, then write it.
- **Forgetting $t_{cq}$.** Data do not leave at the edge.
