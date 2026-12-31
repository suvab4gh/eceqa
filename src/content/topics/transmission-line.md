---
title: Transmission lines and the Smith chart
section: 8
year: 3
goal: At high frequency a wire is not just a wire. Match it badly and your power bounces back. This is how you see that, and fix it.
needs: [div-curl]
covers: [Line equations and characteristic impedance, Impedance matching, Impedance transformation, Smith chart]
drawing: Three waves along a line that ends in a load. Blue travels to the load, red bounces back, and black is their sum, held between two amber outlines. A Smith chart below shows the same thing as one moving point.
story:
  - say: "A wave runs down a 50 Ω line into a 50 Ω load. All of it is absorbed. Nothing comes back, and the total is just the blue wave."
    set: { r: 50, x: 0, d: 0 }
    view: start
  - say: "Now make the load 150 Ω. The voltage and current no longer fit together, so part of the wave has to turn round. That is the red one."
    set: { r: 150 }
  - say: "Added together they stop looking like a moving wave. In some places the voltage swings widely, in others it hardly moves. That is a standing wave."
    set: { r: 300 }
    view: side
  - say: "Walk back from the load. The two waves meet with a different phase at each step, so the impedance you would measure changes as you go."
    set: { r: 150, d: 0.125 }
    view: start
  - say: "A quarter wavelength back, 150 Ω looks like 16.7 Ω. On the Smith chart the whole walk is half a turn round the centre."
    set: { d: 0.25 }
gate:
  - year: 2024
    q: 58
    asks: "A lossless 50 Ω line has |Γ| = 0.6. What is the greatest magnitude of the input impedance along the line, in ohms?"
    solve: "At a voltage maximum the impedance is real and as large as it gets: Z₀(1 + |Γ|)/(1 − |Γ|) = 50 × 1.6/0.4 = 200 Ω."
    key: "200"
  - year: 2025
    q: 64
    asks: "A 50 Ω lossless line ends in 50 − j75 Ω. The average incident power is 10 mW. How much reaches the load, in mW?"
    solve: "Γ = −j75/(100 − j75), so |Γ|² = 5625/15625 = 0.36. The load takes 10 × (1 − 0.36) = 6.4 mW."
    key: "6.3 to 6.5"
  - year: 2024
    q: 15
    asks: "A lossless line ends in a short circuit. Give the normalised input impedance at points λ/8, λ/4, 3λ/8 and λ/2 from it."
    solve: "For a short, z = j tan(βl). At those four points, βl is 45°, 90°, 135° and 180°, which gives +j1, ∞, −j1 and 0."
    key: "A"
sources:
  - { kind: book, title: "Electromagnetics, Volume 1", by: "Steven W. Ellingson, Virginia Tech (free, CC BY-SA)", url: "https://doi.org/10.21061/electromagnetics-vol-1", use: "The transmission lines chapter: from the lumped model to matching, with worked examples." }
  - { kind: book, title: "Electromagnetic Waves and Antennas", by: "Sophocles J. Orfanidis, Rutgers (free online)", url: "https://www.ece.rutgers.edu/~orfanidi/ewa", use: "The impedance matching chapters, for stubs, transformers and Bode–Fano." }
---

## The idea

When a wire is much shorter than a wavelength, the voltage is the same all along it. When it is not, a voltage takes time to travel, and the wire carries *waves*.

A wave on a line has a fixed ratio of voltage to current, the **characteristic impedance** $Z_0$. The load has its own ratio, $Z_L$. If the two differ, the load cannot accept the wave as it arrives, and part of it is sent back.

[Matched](#set:r=50;x=0;d=0) [Short circuit](#set:r=0;x=0;d=0) [Mostly reactive](#set:r=10;x=80;d=0)

## BTech level

**How much comes back** is the reflection coefficient at the load:

$$\Gamma_L=\frac{Z_L-Z_0}{Z_L+Z_0}.$$

| Load | $\Gamma_L$ |
|---|---|
| matched, $Z_L=Z_0$ | 0 |
| short circuit | −1 |
| open circuit | +1 |
| purely reactive | size 1, some angle |

The two waves add in some places and cancel in others. The ratio of largest to smallest voltage is

$$\text{VSWR}=\frac{1+|\Gamma|}{1-|\Gamma|}, \qquad \text{power into the load}=1-|\Gamma|^2 .$$

**What you measure at a distance $l$ from the load:**

$$Z_{in}=Z_0\,\frac{Z_L+jZ_0\tan\beta l}{Z_0+jZ_L\tan\beta l}, \qquad \beta=\frac{2\pi}\lambda .$$

Two lengths to know by heart:

- **Half a wavelength:** $Z_{in}=Z_L$. The line disappears.
- **A quarter wavelength:** $Z_{in}=Z_0^2/Z_L$. Large becomes small, and a short becomes an open.

[A quarter wave from 150 Ω](#set:r=150;x=0;d=0.25) [A quarter wave from a short](#set:r=0;x=0;d=0.25)

## Master's level

**The Smith chart is the plane of $\Gamma$.** Every impedance with a positive resistance has $|\Gamma|\le1$, so they all fit inside one circle. The curved grid is just $z=Z/Z_0$ drawn through

$$\Gamma=\frac{z-1}{z+1}.$$

This is a Möbius map, so lines of constant $r$ and $x$ become circles.

**Why it is so useful:** moving a distance $l$ towards the generator multiplies $\Gamma$ by $e^{-2j\beta l}$. The ugly tangent formula becomes *a turn round the centre*, clockwise, once per half wavelength.

**Matching.** To deliver all the power, bring $\Gamma$ to the centre:

- **Quarter-wave transformer:** for a real load, insert a $\lambda/4$ section of impedance $\sqrt{Z_0Z_L}$. For 150 Ω on 50 Ω that is 86.6 Ω. It is exact at one frequency.
- **Single stub:** move along until the *admittance* is $1+jb$, then cancel $jb$ with a shorted stub in parallel.
- **L-network:** two reactances do the same job when a line would be too long.

**Where the equations come from.** Each short length has series $R, L$ and shunt $G, C$:

$$\gamma=\sqrt{(R+j\omega L)(G+j\omega C)}, \qquad Z_0=\sqrt{\frac{R+j\omega L}{G+j\omega C}} .$$

Without loss these become $\beta=\omega\sqrt{LC}$ and $Z_0=\sqrt{L/C}$. If $R/L=G/C$ the line is distortionless even though it is lossy.

**In the end every cable is just a wire.** The first wave sees only $Z_0$, because it has not met the load yet. Each bounce corrects a little, until the plain divider appears. Ringing on a circuit board is these steps.

[A step travels, bounces and settles](#lab:lab-bounce)

[Matched source: one step](#set@lab-bounce:s=50;l=500;t=1.6) [Low source, open end: rings](#set@lab-bounce:s=10;l=500;t=3.5) [Matched load: no echo](#set@lab-bounce:s=20;l=50;t=1.6)

## PhD refresher

- **Bode–Fano** limits any lossless match. For a parallel $RC$ load, $\int_0^\infty\ln\frac1{|\Gamma|}\,d\omega\le\frac{\pi}{RC}$. A perfect match over a band is impossible. The best strategy is a constant $|\Gamma|$ in the band and total reflection outside.
- $\Gamma$ generalises to the scattering matrix. For a lossless network $S^\dagger S=I$; for a reciprocal one $S=S^T$. Power waves $a=\dfrac{V+Z_RI}{2\sqrt{\operatorname{Re}Z_R}}$ extend this to a complex reference impedance, where $\Gamma=\dfrac{Z-Z_R^*}{Z+Z_R}$.
- $Z_0$ and $V$ have a clear meaning only for TEM modes. In a waveguide the impedance is a matter of definition; the wave amplitudes are not.
- On a lossy line $Z_0$ is complex, and $|\Gamma|>1$ is possible with a passive load. Power does not then split simply into incident minus reflected.
- The chart is a disc model of the hyperbolic plane. Lossless two-ports act on it as isometries, which is why distances between mismatches are preserved through them.

## Shortcuts

- **Half a wave repeats the load. A quarter wave inverts it:** $Z_{in}=Z_0^2/Z_L$.
- **Shorted stub:** under λ/4 it is a coil, at λ/4 a gap, beyond it a capacitor. Open stub: the other way round.
- **Real load:** VSWR is simply the larger of $R/Z_0$ and $Z_0/R$.
- **Smith chart:** once round = λ/2. Right side open, left side short, centre matched.
- **$Z_0=\sqrt{Z_{open}Z_{short}}$.** Two measurements and you know the cable.

## Worked example

A 50 Ω line ends in $Z_L=100+j50$ Ω. Find $|\Gamma|$, the VSWR and the share of power delivered.

1. $\Gamma_L=\dfrac{50+j50}{150+j50}=0.4+j0.2$.
2. $|\Gamma|=\sqrt{0.16+0.04}=0.447$.
3. VSWR $=\dfrac{1.447}{0.553}=2.62$.
4. Power delivered: $1-0.2=80\%$.

**0.447, 2.62 and 80%.** A mismatch that looks bad on paper costs less than 1 dB of power. The standing wave can still trouble the transmitter.

[See it](#set:r=100;x=50;d=0)

## Practice

You measure a VSWR of 3 on a 50 Ω line, with a voltage *minimum* right at the load. What is the load?

<details>
<summary>Show the answer</summary>

At a voltage minimum the impedance is real and as small as it gets: $Z_0/\text{VSWR}=50/3=$ **16.7 Ω**. If it had been a maximum, the load would be 150 Ω.

</details>

## Where people slip

- **A full turn on the Smith chart is half a wavelength**, not a whole one. The angle is $2\beta l$.
- **Turning the wrong way.** Towards the generator is clockwise.
- **Using a quarter-wave section on a complex load.** First move along the line to a point where the impedance is real.
