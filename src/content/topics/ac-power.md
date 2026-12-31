---
title: Phasors, AC power and matching
section: 2
year: 1
goal: A phasor turns calculus into arithmetic. With it you can find how much power an AC source really delivers, and how to get the most out of an antenna or an amplifier.
needs: [circuit-theorems]
covers: [Phasors, Complex power, Maximum power transfer]
drawing: Two arrows, the load's voltage and current, turning together at a fixed angle. Beside them, both waves and the power at each moment, with its average. A third plot shows the average power for every load resistance.
story:
  - say: "Two arrows turn at the same speed. Their shadows on the flat axis are the voltage and current waves below. The angle between them never changes."
    set: { r: 6, x: 6 }
  - say: "The amber curve is v times i. Part of each cycle it goes below zero: the load is handing energy back to the source."
    set: { r: 1, x: 8 }
  - say: "Remove the reactance and the arrows line up. Power never goes negative now. Nothing is wasted going back and forth."
    set: { r: 6, x: 0 }
  - say: "Make the load's reactance −3 to cancel the source's +3. The source now drives only resistance, and the power jumps."
    set: { r: 6, x: -3 }
  - say: "Then match the resistance too: R = 4. This is the peak, 6.25 W. No load can take more from this source."
    set: { r: 4, x: -3 }
sources:
  - { kind: notes, title: "Circuits and Electronics, lectures 16 to 18", by: "Anant Agarwal, MIT", url: "https://ocw.mit.edu/courses/electrical-engineering-and-computer-science/6-002-circuits-and-electronics-spring-2007/pages/lecture-notes/", use: "Sinusoidal steady state, the impedance model and filters." }
  - { kind: book, title: "Electromagnetics, Volume 1", by: "Steven W. Ellingson, Virginia Tech (free, CC BY-SA)", url: "https://doi.org/10.21061/electromagnetics-vol-1", use: "A clear section on phasors, and matching from the wave point of view." }
---

## The idea

In a linear circuit driven at one frequency, everything is a sine wave at that same frequency. Only size and timing differ. So keep just those two numbers, as an arrow: the **phasor**. Its length is the size, its angle the timing.

Differentiating a turning arrow multiplies it by $j\omega$. Calculus has become multiplication.

[Out of step](#set:r=6;x=6) [In step](#set:r=6;x=0) [Best match](#set:r=4;x=-3)

## BTech level

$v(t)=\sqrt2\,V\cos(\omega t+\theta)$ is written $\mathbf V=V\angle\theta$, with $V$ the rms value.

**Impedance:** $Z_R=R$, $\;Z_L=j\omega L$, $\;Z_C=\dfrac1{j\omega C}$. Every DC method still works, with complex numbers.

In an inductor the current lags the voltage by 90°. In a capacitor it leads by 90°.

**Complex power** into a load, with rms phasors:

$$S=\mathbf V\mathbf I^*=P+jQ,\qquad P=VI\cos\varphi,\qquad Q=VI\sin\varphi.$$

- $P$ (watts) is the average that does work.
- $Q$ (VAR) goes back and forth. Positive for inductive loads.
- $\lvert S\rvert$ (VA) sets how thick the wires must be.
- $\cos\varphi=P/\lvert S\rvert$ is the **power factor**.

**Maximum power transfer** from a source with impedance $Z_s=R_s+jX_s$:

| You can change | Choose | Power |
|---|---|---|
| R and X | $Z_L=Z_s^*$ | $V_s^2/4R_s$ |
| only R, no X | $R_L=\lvert Z_s\rvert$ | less than that |

$V_s$ here is the open-circuit rms voltage.

**Why L and C are opposites.** A coil resists change of current, so it blocks fast signals. A capacitor resists change of voltage, so it blocks slow ones.

[R, L and C one at a time](#lab:lab-impedance)

[Coil](#set@lab-impedance:e=l) [Capacitor](#set@lab-impedance:e=c) [Resistor](#set@lab-impedance:e=r)

## Master's level

At the conjugate match the efficiency is only 50%: as much heat in the source as in the load. A power station never does this. It wants a small source resistance and high efficiency. A radio receiver does, because the signal's power is precious and heat does not matter.

If the *source* resistance is yours to choose, matching is wrong: make it as small as you can.

In RF terms the available power is $V_s^2/4R_s$, and a mismatch delivers the fraction $1-\lvert\Gamma\rvert^2$ of it, with $\Gamma=\dfrac{Z_L-Z_s^*}{Z_L+Z_s}$. See [transmission lines](../transmission-line/).

Complex power is conserved: the sum of $S$ over all parts of a circuit is zero, so $P$ and $Q$ balance separately.

## PhD refresher

- $S=\mathbf V\mathbf I^*$ rather than $\mathbf V\mathbf I$, because only the first is unchanged when you shift the time origin.
- With harmonics, $\lvert S\rvert^2=P^2+Q^2+D^2$. A diode rectifier can have low power factor with no phase shift at all.
- Bode–Fano limits matching over a band: $\int_0^\infty\ln\dfrac1{\lvert\Gamma\rvert}d\omega\le\dfrac\pi{RC}$ for a parallel RC load.
- Matching for the least noise differs from matching for the most power. LNA design trades one for the other.

## Shortcuts

- **CIVIL:** in a **C**, **I** comes before **V**. **V** comes before **I** in an **L**.
- **Ends of the scale:** DC → L is a wire, C is a gap. Very high frequency → the other way round. Check every filter this way first.
- **3-4-5 and 5-12-13** hide in most exam impedances.
- **Two loads on one supply:** add $P$ with $P$ and $Q$ with $Q$. Never add the VA.
- **Only R free → $R=\lvert Z_s\rvert$. Both free → conjugate.**

## Worked example

A source of 10 V rms has $Z_s=4+j3$ Ω. Find the power into $6+j6$ Ω, and the most any load could take.

1. Total impedance: $10+j9$, so $\lvert Z\rvert^2=181$.
2. $P=I^2R=\dfrac{100}{181}\times6=$ **3.31 W**. The power factor of the load is $\cos45°=0.707$, lagging.
3. Best load: $4-j3$ Ω. Then $P=\dfrac{10^2}{4\times4}=$ **6.25 W**.
4. If only a resistor is allowed: $R=\lvert4+j3\rvert=5$ Ω and $P=\dfrac{100\times5}{9^2+3^2}=$ **5.56 W**.

## Practice

A 230 V, 50 Hz motor takes 2 kW at a power factor of 0.8 lagging. Which capacitor across it makes the power factor 1?

<details>
<summary>Show the answer</summary>

$Q=P\tan\varphi=2000\times0.75=1500$ VAR. The capacitor must supply $\omega CV^2=1500$:

$C=\dfrac{1500}{2\pi\times50\times230^2}=$ **90.3 µF**.

The supply current falls from 10.87 A to 8.70 A for the same work.

</details>

## Where people slip

- **Peak or rms?** With peak phasors, $S=\tfrac12\mathbf V\mathbf I^*$, and the available power is $V_{pk}^2/8R_s$.
- **Forgetting the conjugate.** Without it the sign of $Q$ and the value of $P$ come out wrong.
- **Matching reactance with the same sign.** It must be opposite, so that the two cancel.
