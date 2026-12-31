---
title: Phase margin and Miller compensation
section: 4
year: 3
goal: Feedback with a delay can turn from a cure into the disease. One small capacitor in the right place keeps an op-amp calm.
needs: [amplifier-bandwidth, op-amps, s-plane]
covers: [Miller compensation, Phase margin]
drawing: A two-stage amplifier with a capacitor CC across its second stage. Below, the size and phase of its loop gain, with the phase margin drawn as a bar, and the output of the closed loop after a step.
story:
  - say: "Two stages, two slow nodes. By the time the loop gain has fallen to 1, the signal is nearly 180 degrees late. Correction arrives as error, and it rings."
    set: { cc: 0, cl: 2, gm2: 1, beta: 1 }
  - say: "Put a small capacitor across the second stage. Its gain makes it look 50 times larger, so the first pole moves far down."
    set: { cc: 0.3, cl: 2, gm2: 1, beta: 1 }
  - say: "At the same time the second pole moves up. The two split apart. The gain now reaches 1 while the phase is still safe."
    set: { cc: 1.5, cl: 2, gm2: 1, beta: 1 }
  - say: "Hang a heavy load on the output. The second pole comes down again and the margin shrinks. Op-amps dislike capacitors on their output."
    set: { cc: 1.5, cl: 20, gm2: 1, beta: 1 }
sources:
  - { kind: book, title: "Operational Amplifiers: Theory and Practice", by: "James K. Roberge, MIT (free online)", url: "https://ocw.mit.edu/courses/res-6-010-electronic-feedback-systems-spring-2013/pages/open-textbook", use: "Chapters 4, 5 and 13: stability, compensation, and compensation revisited. The classic treatment." }
  - { kind: book, title: "Feedback Systems, second edition", by: "Karl J. Åström and Richard M. Murray (free online)", url: "https://fbsbook.org", use: "Chapters 10 to 12 on loop analysis and design." }
  - { kind: course, title: "Analog circuits, lecture notes and video", by: "IIT Madras, EC5135", url: "https://www.ee.iitm.ac.in/~ani/2012/ec5135/lectures.html", use: "Two-stage op-amp design, with video." }
---

## The idea

You steer a car by looking at the road. Now imagine seeing it two seconds late. You correct, too late, too much, and swing across the lane. *The later the news, the gentler you must steer.*

In an amplifier the lateness is **phase**, and how hard you steer is **loop gain**. Phase margin says how much more delay you could stand at the frequency where the loop gain is 1.

[Nervous](#set:cc=0;cl=2) [Compensated](#set:cc=1.5;cl=2) [Heavy load](#set:cc=1.5;cl=20)

## BTech level

**Reading it from the plots:**

1. Find the frequency where the loop gain $\lvert A\beta\rvert=1$.
2. Read the phase there. $PM=180°+\text{phase}$.
3. Find where the phase is −180°. How far the gain is below 1 there is the **gain margin**.

| Phase margin | After a step |
|---|---|
| 0° | rings for ever |
| 45° | about 23% overshoot |
| 60° | about 9%, quick and clean |
| 76° | no visible overshoot |

**Two-pole rule.** If the second pole is at $p_2$ and the crossover at $\omega_t$, $PM\approx90°-\tan^{-1}\dfrac{\omega_t}{p_2}$.

[Move the second pole and watch the step](#lab:lab-margin)

[Second pole at half](#set@lab-margin:p=0.5) [Equal](#set@lab-margin:p=1) [At 2.2 times](#set@lab-margin:p=2.2) [Four times higher](#set@lab-margin:p=4)

**Worst case** is the most feedback, $\beta=1$: the follower. An op-amp that is stable there is *unity-gain stable*.

**Miller compensation.** $C_C$ across a second stage of gain $A_2$ acts like $C_C(1+A_2)$ at its input. Then

$$p_1\approx\frac1{R_1C_CA_2},\qquad p_2\approx\frac{g_{m2}}{C_L},\qquad\omega_t=\frac{g_{m1}}{C_C}.$$

## Master's level

**Why do the poles split?** At high frequency $C_C$ is a wire from drain to gate, so the output transistor becomes a diode of resistance $1/g_{m2}$. That small resistance on $C_L$ is a fast pole. One capacitor slows one node *and* speeds the other.

**The price is a zero** at $+\dfrac{g_{m2}}{C_C}$. Part of the signal runs forward through $C_C$ and arrives with the wrong sign. In the right half plane a zero raises the gain and *lowers* the phase, both of them bad.

**The cure is one resistor** in series with $C_C$. The zero moves to $\dfrac1{C_C(1/g_{m2}-R_Z)}$: out to infinity at $R_Z=1/g_{m2}$, then back in on the good side.

[Move the zero with one resistor](#lab:lab-nulling)

[None](#set@lab-nulling:rz=0) [1/gm2: gone](#set@lab-nulling:rz=0.5) [Cancels the second pole](#set@lab-nulling:rz=1.76)

**Slew rate comes free from the same formula.** The first stage can give at most its tail current $I$ to $C_C$, so $SR=I/C_C=\omega_tV_{OV}$ for a MOS input pair. Speed for small signals and for large ones are tied together.

## PhD refresher

- For a two-pole loop, $\zeta=\tfrac12\sqrt{p_2/\omega_{u}}$ with $\omega_u=\beta g_{m1}/C_C$, and $PM\approx100\zeta$ up to 65°.
- The exact denominator is $1+a_1s+a_2s^2$ with $a_1=R_1[C_1+C_C(1+g_{m2}R_2)]+R_2(C_C+C_L)$ and $a_2=R_1R_2(C_1C_L+C_1C_C+C_CC_L)$. The drawing uses it.
- Ahuja and other cascode schemes return $C_C$'s current through a common-gate device. They cut the forward path, give a left-half-plane zero, and push $p_2$ to $\dfrac{g_{m2}}{C_L}\cdot\dfrac{C_C}{C_1+C_C}$ and beyond.
- Three-stage amplifiers use nested Miller loops, with the Butterworth condition $GBW\le\tfrac14\dfrac{g_{m3}}{C_L}$.
- A pole–zero pair that does not quite cancel leaves a small, slow tail in the step. It ruins fine settling though the Bode plot looks perfect.

## Shortcuts

- **PM from one ratio:** the second pole right at the crossover gives 45°, 1.7 times higher gives 60°, 4 times higher 76°.
- **ζ ≈ PM ÷ 100.** Then every second-order result you know applies.
- **Each pole costs 45° at its own frequency,** 6° a decade below, 84° a decade above.
- **A delay costs $360°\times f\times T$.** No attenuation to warn you.
- **More $C_C$:** calmer, slower. **More $g_{m2}$:** calmer, more power. **More $C_L$:** nervous.
- **Slope rule:** if the loop gain crosses 1 at −20 dB per decade, you are safe. At −40, you are not.

## Worked example

A two-stage op-amp has $g_{m1}=0.5$ mS, $g_{m2}=2$ mS, $C_C=2$ pF and $C_L=5$ pF, used as a follower. Find the phase margin, without and with $R_Z=1/g_{m2}$.

1. $\omega_t=\dfrac{0.5}2=0.25$ Grad/s (39.8 MHz).
2. $p_2=\dfrac25=0.4$ Grad/s. It costs $\tan^{-1}\dfrac{0.25}{0.4}=32.0°$.
3. The zero is at $\dfrac22=1$ Grad/s and costs another $\tan^{-1}0.25=14.0°$.
4. $PM=90-32-14=$ **44°**. With $R_Z=500$ Ω the zero goes away: **58°**.

## Practice

An amplifier has a loop gain of 1000 at DC, poles at 1 kHz and 1 MHz. With this loop gain, find the crossover and phase margin, using straight lines.

<details>
<summary>Show the answer</summary>

$1000\times1$ kHz $=1$ MHz, exactly at the second pole. The first pole gives −90°, the second −45°, so the margin is **45°**. (The true crossing is at 0.786 MHz, and the margin there is 51.9°.)

</details>

## Where people slip

- **Reading the open-loop gain instead of the loop gain.** Multiply by β first.
- **"More gain makes it unstable at DC."** What matters is only what happens near the crossover.
- **Compensating by loading the first node to ground.** It works, but $p_2$ stays put, so you need a hundred times the capacitor and lose the bandwidth.
