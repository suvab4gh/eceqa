---
title: Frequency response, phase delay and group delay
section: 2
year: 2
goal: A filter changes the size of each frequency and also its timing. Bad timing smears pulses together, which is why modems and radars care about it as much as gain.
needs: [convolution, s-plane]
covers: [Frequency response, Group and phase delay]
drawing: A short burst of waves in blue enters a filter, and the red burst comes out. Dashed curves show the two outlines. Below, the gain and the two kinds of delay at every frequency.
story:
  - say: "A burst of waves goes in, blue. It comes out, red, smaller or larger and a little later."
    set: { w: 6, q: 0.7 }
  - say: "Two things are late, by different amounts: the waves inside, and the outline round them. The dashed outline shifts by the group delay."
    set: { w: 6, q: 2 }
  - say: "Sharpen the filter and put the burst right at its corner. Now the outline is very late, and also stretched."
    set: { w: 10, q: 4 }
  - say: "Well above the corner the burst hardly gets through, but the little that does is almost on time."
    set: { w: 18, q: 0.7 }
sources:
  - { kind: course, title: "Signals and Systems, lecture notes", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/pages/lecture-notes", use: "The filtering lecture, and Butterworth filters near the end." }
  - { kind: book, title: "Introduction to Digital Filters with Audio Applications", by: "Julius O. Smith III, Stanford (free online)", url: "https://ccrma.stanford.edu/~jos/filters/", use: "Phase delay and group delay, explained with sound." }
---

## The idea

Feed a sine wave into an LTI system and a sine wave of the same frequency comes out, scaled and shifted. Do that for every frequency and you have the **frequency response** $H(j\omega)$: the gain $\lvert H\rvert$ and the phase $\angle H$.

A burst is many frequencies travelling together. If they are not all delayed equally, the burst changes shape.

[Smooth filter](#set:w=6;q=0.7) [Sharp filter at its corner](#set:w=10;q=4)

## BTech level

If $x(t)=A\cos(\omega_0t)$, then $y(t)=A\lvert H(j\omega_0)\rvert\cos(\omega_0t+\angle H(j\omega_0))$.

**Phase delay** is how late the waves inside are:

$$\tau_p(\omega)=-\frac{\angle H(j\omega)}\omega.$$

**Group delay** is how late the outline is:

$$\tau_g(\omega)=-\frac{d\,\angle H(j\omega)}{d\omega}.$$

**No distortion** means $y(t)=K\,x(t-t_0)$. For that the gain must be flat and the phase a straight line *through zero*, $\angle H=-\omega t_0$. Then both delays equal $t_0$.

For an RC low-pass with $\tau=RC$: $\angle H=-\tan^{-1}\omega\tau$ and $\tau_g=\dfrac\tau{1+(\omega\tau)^2}$.

## Master's level

**Where the two come from.** Near a carrier $\omega_c$, write the phase as $-\omega_c\tau_p-(\omega-\omega_c)\tau_g$. A narrow band signal $a(t)\cos\omega_ct$ then comes out as

$$\lvert H\rvert\,a(t-\tau_g)\cos\left(\omega_c(t-\tau_p)\right).$$

The message $a$ is delayed by $\tau_g$, the carrier by $\tau_p$.

**Every pole adds group delay.** A pole at $-\sigma+j\omega_0$ adds $\dfrac\sigma{\sigma^2+(\omega-\omega_0)^2}$, a hump that is tall when the pole is near the axis. So sharp filters ring and delay. The area under a pole's hump is fixed at $\pi$.

**Which filter?** Butterworth: flattest gain. Chebyshev: sharpest edge for its order, with ripple. Elliptic: sharper still, ripple on both sides. Bessel: flattest delay, gentle edge.

An **all-pass** changes only the phase. Modems use one to even out the delay of the channel.

**Gain alone does not keep a signal’s shape.** Here every harmonic keeps its full size. Only their timing changes.

[Linear phase or not?](#lab:lab-phase)

[Phase in proportion: only later](#set@lab-phase:w=line;p=60) [Same phase for all: ruined](#set@lab-phase:w=same;p=60)

## PhD refresher

- Minimum phase: with all zeros in the left half plane, phase is the Hilbert transform of $\ln\lvert H\rvert$, so gain alone fixes delay. Each right-half-plane zero adds extra delay at the same gain.
- Group delay may be negative or larger than any real travel time where the gain changes fast. No information arrives early, because the front of the signal obeys causality.
- The next phase term, $\tfrac12\beta_2(\omega-\omega_c)^2$, spreads a pulse. In fibre it is chromatic dispersion.
- $\int_0^\infty\tau_g\,d\omega=n\pi/2$ for a minimum phase low-pass with $n$ more poles than zeros. You can move delay about, not remove it.

## Shortcuts

- **First-order corner:** gain 0.707, phase 45°, group delay τ/2.
- **Slope per pole:** −20 dB per decade, which is −6 dB per octave.
- **Pure delay:** gain 1, phase −ωT. Nothing else has that.
- **Phase in degrees over 360 ÷ frequency** is the phase delay in seconds.
- **Symmetric FIR of order M:** delay M/2 samples, no calculation needed.

## Worked example

An RC low-pass has $RC=1$ ms. A tone at 1000 rad/s goes through. Find the gain, the phase and both delays.

1. $\omega\tau=1$, so the gain is $1/\sqrt2=0.707$ and the phase is $-45°=-0.785$ rad.
2. Phase delay: $\dfrac{0.785}{1000}=$ **0.785 ms**.
3. Group delay: $\dfrac{1\text{ ms}}{1+1}=$ **0.5 ms**.

A burst at this frequency has its outline delayed by 0.5 ms while the waves inside slip by 0.785 ms.

## Practice

A smoother averages three samples: $y[n]=\tfrac13(x[n]+x[n-1]+x[n-2])$. What is its group delay, and which frequency does it block completely?

<details>
<summary>Show the answer</summary>

$H=\tfrac13e^{-j\omega}(1+2\cos\omega)$. The phase is $-\omega$, so the group delay is **1 sample** at every frequency.

It is zero when $\cos\omega=-\tfrac12$, at $\omega=2\pi/3$: a wave that repeats every **3** samples. That makes sense, because three such samples always add to zero.

</details>

## Where people slip

- **"Linear phase" with an offset.** $\angle H=-\omega t_0+\pi/4$ has constant group delay, but the wave shape still changes.
- **Using degrees in the delay formulas.** Phase must be in radians.
- **Reading a jump of $\pi$ as delay.** At a zero of $H$ the sign flips. That is not time.
