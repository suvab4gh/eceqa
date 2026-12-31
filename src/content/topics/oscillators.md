---
title: Schmitt triggers and oscillators
section: 4
year: 3
goal: Feed the output back so that it helps itself. A little makes a switch that ignores noise. Enough, at one frequency, makes a circuit that never stops.
needs: [op-amps, s-plane]
covers: [Schmitt trigger, Oscillators]
drawing: Three op-amp circuits whose output is fed back to the + input. Below, their waves in time. The last plot shows the switching loop, or for the sine oscillator where its poles are.
story:
  - say: "A plain comparator with a noisy input. Near zero the noise crosses the line again and again, and the output chatters."
    set: { k: schmitt, b: 0, noise: 1.5 }
  - say: "Feed a fifth of the output back to the + input. Now the limit moves away as soon as it is crossed. One clean flip each time."
    set: { k: schmitt, b: 0.2, noise: 1.5 }
  - say: "Let it feed itself through an RC. The capacitor chases the output, reaches the limit, the output flips, and the chase turns round. A square-wave clock."
    set: { k: relax, b: 0.5, rc: 1 }
  - say: "For a sine, pass the output through a network that returns one frequency without delay. With too little gain it dies away."
    set: { k: wien, K: 2.9, rc: 1 }
  - say: "With a little too much it grows until something limits it. Exactly 3 keeps it steady. Real circuits adjust the gain on their own."
    set: { k: wien, K: 3.06, rc: 1 }
sources:
  - { kind: book, title: "Operational Amplifiers: Theory and Practice", by: "James K. Roberge, MIT (free online)", url: "https://ocw.mit.edu/courses/res-6-010-electronic-feedback-systems-spring-2013/pages/open-textbook", use: "Chapter 12 covers sine oscillators and function generators." }
  - { kind: notes, title: "6.002 Circuits and Electronics, lecture notes", by: "MIT", url: "https://ocw.mit.edu/courses/electrical-engineering-and-computer-science/6-002-circuits-and-electronics-spring-2007/pages/lecture-notes/", use: "The later lectures treat op-amp positive feedback and energy storage." }
  - { kind: book, title: "Feedback Systems, second edition", by: "Karl J. Åström and Richard M. Murray (free online)", url: "https://fbsbook.org", use: "Limit cycles and the describing function, for the theory behind amplitude." }
---

## The idea

Negative feedback corrects. **Positive feedback agrees with itself.** That can do two useful things.

- With no frequency choice, the output runs to one end and stays: a switch with *memory*.
- With a network that favours one frequency, that frequency alone keeps coming back: an oscillator.

[Chatter](#set:k=schmitt;b=0;noise=1.5) [Hysteresis](#set:k=schmitt;b=0.2;noise=1.5) [Square wave](#set:k=relax;b=0.5;rc=1) [Sine](#set:k=wien;K=3.06;rc=1)

## BTech level

**Schmitt trigger** (inverting, output $\pm V_{sat}$, $\beta=\dfrac{R_1}{R_1+R_2}$): it flips at $\pm\beta V_{sat}$. The gap $2\beta V_{sat}$ is the **hysteresis**. Make it larger than the noise from peak to peak.

**Square-wave oscillator.** The capacitor runs between $\pm\beta V_{sat}$, aiming at $\pm V_{sat}$:

$$T=2RC\ln\frac{1+\beta}{1-\beta}.$$

This is only the first-order rule, *start, finish, time constant*, used twice. The supply voltage cancels out.

**Sine oscillators.** Go once round the loop. To repeat for ever, the signal must come back **the same size and in step** (Barkhausen):

$$\lvert A\beta\rvert=1,\qquad\angle A\beta=0°\text{ or }360°.$$

| Circuit | Frequency | Gain needed |
|---|---|---|
| Wien bridge | $\dfrac1{2\pi RC}$ | 3 |
| RC phase shift, three high-pass sections | $\dfrac1{2\pi RC\sqrt6}$ | −29 |
| Colpitts | $\dfrac1{2\pi\sqrt{L\frac{C_1C_2}{C_1+C_2}}}$ | set by $C_2/C_1$ |
| Hartley | $\dfrac1{2\pi\sqrt{(L_1+L_2)C}}$ | set by $L_1/L_2$ |
| Crystal | the crystal's own | small |

[Where is the phase zero, and what gain does it take?](#lab:lab-barkhausen)

[Wien, K = 3](#set@lab-barkhausen:k=wien;K=3) [Phase shift, K = 10: dies](#set@lab-barkhausen:k=shift;K=10) [Phase shift, K = 29](#set@lab-barkhausen:k=shift;K=29)

Phase picks the frequency. Gain decides whether it lives.

## Master's level

**Seen on the s-plane.** Close the loop round the Wien network and the poles obey $s^2+(3-K)s+1=0$ (with $RC=1$). $K=3$ puts them on the axis. This is the Sallen–Key filter pushed over its edge.

**What sets the height?** Not Barkhausen. The linear circuit grows for ever. A lamp, a FET or clipping lowers the average gain to exactly 3 at one amplitude, and the circuit settles there: a **limit cycle**.

**A ring of inverters** needs neither coil nor capacitor. Each adds a delay, and an odd number can never agree with itself:

$$f=\frac1{2Nt_{pd}}.$$

[Follow the edge round a ring](#lab:lab-ring)

[Five](#set@lab-ring:N=5;d=20;t=60) [Three: faster](#set@lab-ring:N=3;d=20;t=60) [Four: it locks](#set@lab-ring:N=4;d=20;t=60)

An even ring settles and *remembers*. Two inverters in a ring are one SRAM cell. Oscillator and memory differ by one inversion.

**555 timer:** two comparators at $\tfrac13$ and $\tfrac23$ of the supply and a latch. High for $0.693(R_A+R_B)C$, low for $0.693R_BC$.

## PhD refresher

- Loop gain of exactly 1 with zero phase is necessary, not sufficient, for start-up. Use Nyquist: a loop with $\lvert T\rvert>1$ at zero phase can still be stable.
- Describing function of a hard limiter: $N(A)=\dfrac{4M}{\pi A}$. Set $N(A)\,\beta(j\omega_0)=1$ to find the amplitude.
- Leeson: $\mathcal L(\Delta f)=10\log\left[\dfrac{2FkT}{P}\left(\dfrac{f_0}{2Q\Delta f}\right)^2\right]$. Phase noise falls with $Q^2$ and with signal power. Hence crystals and large LC swings.
- Injection locking (Adler): an oscillator follows an outside signal if $\lvert\omega_0-\omega_{inj}\rvert<\dfrac{\omega_0}{2Q}\dfrac{I_{inj}}{I_{osc}}$. A PLL does the same with a wide, controlled range.

## Shortcuts

- **Feedback to + → switch or oscillator. To − → amplifier.**
- **Noise wins if hysteresis < noise from peak to peak.** Nothing else to check.
- **ln 3 = 1.1.** With $\beta=\tfrac12$ the period is $2.2RC$. The 555 uses $\ln2=0.693$ instead, since it halves.
- **3 and 29.** Wien needs 3, phase shift needs 29.
- **Three RC sections, 60° each on average,** make the 180° that the inverting amplifier needs.
- **Colpitts has Capacitors tapped, Hartley has Henries tapped.**

## Worked example

A square-wave oscillator has $R=10$ kΩ, $C=0.1$ µF and $R_1=R_2$. Find its frequency.

1. $RC=1$ ms and $\beta=0.5$.
2. $T=2\times1\times\ln\dfrac{1.5}{0.5}=2\ln3=$ **2.197 ms**.
3. $f=$ **455 Hz**, with any supply voltage.

[See it](#set:k=relax;b=0.5;rc=1)

## Practice

A Schmitt trigger with ±10 V output must ignore noise of 3 V from peak to peak. What is the smallest β?

<details>
<summary>Show the answer</summary>

$2\beta\times10\ge3$, so $\beta\ge$ **0.15**. The price: it now reacts 1.5 V late in each direction.

</details>

## Where people slip

- **Virtual short in a Schmitt trigger.** There is none. The inputs are equal only at the instant it flips.
- **"Gain a bit below 3 gives a small sine."** It gives none. Below 1 round the loop, everything dies.
- **Period of the ring oscillator:** the edge must go round *twice* before the output is back where it began.
