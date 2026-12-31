---
title: RC, RL and RLC transients
section: 2
year: 1
goal: Nothing in a circuit changes instantly. This page shows how fast voltages can move, why some circuits ring, and how Laplace turns it all into algebra.
needs: [circuit-theorems, odes]
covers: ["RL, RC and RLC circuits", Network equations by Laplace transform]
drawing: A 10 volt source, a switch, a resistor, a coil and a capacitor. Dots move with the current at each moment. Below, the voltage and current over time with a dot marking now, and the poles of the circuit.
story:
  - say: "The switch closes. A capacitor's voltage cannot jump, so it starts at 0 and climbs. The current starts large and fades."
    set: { kind: rc, r: 100 }
  - say: "A larger resistor lets less current through, so everything takes longer. One time constant is R times C."
    set: { kind: rc, r: 200 }
  - say: "With a coil it is the current that cannot jump. It starts at 0 and climbs, while the coil's voltage fades."
    set: { kind: rl, r: 20 }
  - say: "Put coil and capacitor together. The coil keeps the current going after the capacitor is full, so the voltage overshoots and swings back."
    set: { kind: rlc, r: 20 }
  - say: "At about 63 Ω the ringing just disappears and the two poles meet. This is critical damping."
    set: { kind: rlc, r: 63 }
  - say: "More resistance than that only makes it slow. One pole has moved close to zero, and that one sets the pace."
    set: { kind: rlc, r: 180 }
sources:
  - { kind: notes, title: "Circuits and Electronics, lecture notes", by: "Anant Agarwal, MIT", url: "https://ocw.mit.edu/courses/electrical-engineering-and-computer-science/6-002-circuits-and-electronics-spring-2007/pages/lecture-notes/", use: "First-order and second-order transients, just before sinusoidal steady state." }
  - { kind: video, title: "Lecture 20: The Laplace transform", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/resources/lecture-20-the-laplace-transform/", use: "Where the s in 1/sC comes from." }
---

## The idea

A capacitor stores charge, and charge takes time to arrive: **its voltage cannot jump**. A coil stores energy in its current: **its current cannot jump**. So after every switch the circuit begins from where it was and heads for where it must end. With one storage element the path is a plain curve. With two, energy can pass back and forth, and the circuit may ring.

[RC](#set:kind=rc;r=100) [RL](#set:kind=rl;r=20) [Ringing](#set:kind=rlc;r=20) [No ringing](#set:kind=rlc;r=180)

## BTech level

**One storage element.** Every voltage and current follows

$$x(t)=x(\infty)+\left[x(0^+)-x(\infty)\right]e^{-t/\tau},\qquad\tau=RC\ \text{ or }\ L/R,$$

where $R$ is the Thevenin resistance seen by the storage element. So you need just three numbers:

1. $x(0^+)$: keep $v_C$ and $i_L$ as they were just before the switch.
2. $x(\infty)$: capacitor → gap, coil → wire.
3. $\tau$.

After one $\tau$ it has gone 63.2% of the way, after five 99.3%.

**Series RLC.** $\alpha=\dfrac R{2L}$, $\;\omega_0=\dfrac1{\sqrt{LC}}$, and the poles are $-\alpha\pm\sqrt{\alpha^2-\omega_0^2}$. For parallel RLC, $\alpha=\dfrac1{2RC}$.

| | Name | Look |
|---|---|---|
| $\alpha<\omega_0$ | underdamped | rings at $\omega_d=\sqrt{\omega_0^2-\alpha^2}$ |
| $\alpha=\omega_0$ | critical | fastest without overshoot |
| $\alpha>\omega_0$ | overdamped | slow crawl |

**The whole first-order method in one drawing.** Set where it starts, where it ends and how fast. There is nothing else to find.

[Start, finish, time constant](#lab:lab-three-numbers)

[Charging](#set@lab-three-numbers:a=0;b=8;t=1;v=5) [Discharging](#set@lab-three-numbers:a=8;b=0;t=1;v=4) [Through zero](#set@lab-three-numbers:a=-5;b=10;t=1;v=0)

## Master's level

**Laplace.** Replace each part, starting values included, and solve as if it were DC:

- $R\to R$
- $L\to sL$ in series with a source $L\,i(0^-)$
- $C\to\dfrac1{sC}$ in series with a source $\dfrac{v(0^-)}s$

For the series circuit with a step $V/s$ and no stored energy,

$$V_C(s)=\frac Vs\cdot\frac{\omega_0^2}{s^2+2\alpha s+\omega_0^2}.$$

The poles of the network are roots of this denominator. They belong to the circuit, not to the source.

**Checks without inverting:** $x(0^+)=\lim_{s\to\infty}sX(s)$ and $x(\infty)=\lim_{s\to0}sX(s)$. The second is only valid if all poles of $sX(s)$ are in the left half plane.

**Quality factor.** For a series circuit $Q=\dfrac{\omega_0L}R=\dfrac{\omega_0}{2\alpha}$, and it rings for roughly $Q$ cycles.

## PhD refresher

- $0^-$ or $0^+$: with the $0^-$ Laplace transform, impulses at the switching moment are included, so you never have to find the $0^+$ values first.
- A loop of only capacitors and voltage sources, or a cut of only coils and current sources, lowers the order, and does allow jumps, through impulses.
- $\operatorname{Re}Z(j\omega)\ge0$ and analytic in the right half plane (positive real) is exactly what makes an impedance buildable from passive parts (Brune).
- For on-chip RC trees the Elmore delay $\sum R_{ki}C_i$ is the first moment of the impulse response, an upper bound on the 50% step delay.

## Shortcuts

- **Just after the switch:** capacitor = battery at its old voltage, coil = current source at its old current. **Long after:** capacitor = gap, coil = wire.
- **Time to reach a level:** $t=\tau\ln\dfrac{\text{start}-\text{final}}{\text{level}-\text{final}}$.
- **1, 2, 3, 5 time constants:** 63, 86, 95, 99%.
- **Series:** more R damps more. **Parallel:** less R damps more.
- **Critical:** $R=2\sqrt{L/C}$ in series, $R=\tfrac12\sqrt{L/C}$ in parallel.

## Worked example

In the drawing $V=10$ V, $L=10$ mH, $C=10$ µF and $R=20$ Ω. How high does the capacitor voltage peak, and which $R$ stops the ringing?

1. $\omega_0=\dfrac1{\sqrt{10^{-7}}}=3162$ rad/s, and $\alpha=\dfrac{20}{0.02}=1000$ /s. Since $\alpha<\omega_0$, it rings.
2. Damping ratio $\zeta=\alpha/\omega_0=0.316$. Overshoot $=e^{-\pi\zeta/\sqrt{1-\zeta^2}}=0.351$.
3. Peak $=10(1+0.351)=$ **13.5 V**.
4. Critical when $\dfrac R{2L}=\omega_0$: $R=2\sqrt{L/C}=$ **63.2 Ω**.

## Practice

A 1 µF capacitor charges from 0 V towards 5 V through 1 kΩ. When does it reach 3 V?

<details>
<summary>Show the answer</summary>

$3=5(1-e^{-t/\tau})$, so $t=\tau\ln\dfrac5{5-3}=1\text{ ms}\times0.916=$ **0.916 ms**.

</details>

## Where people slip

- **Keeping the wrong thing fixed.** The capacitor's *current* can jump. The coil's *voltage* can jump.
- **Using $R$ from the drawing.** Use the resistance the storage element sees, with sources off.
- **The final value theorem on a ringing circuit without damping.** There is no final value, but the formula still gives a number.
