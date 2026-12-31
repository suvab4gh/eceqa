---
title: Dipole and monopole antennas
section: 8
year: 4
goal: Shake electric charge and part of its field lets go and never returns. The length of the wire decides how much, where to, and what the transmitter feels.
needs: [maxwell, transmission-line]
covers: [Dipole and monopole antennas]
drawing: A wire with its current in red, inside a blue surface whose distance from the centre is the strength in that direction. Below, the same as a curve, and the resistance the transmitter sees.
story:
  - say: "A very short wire. The pattern is a doughnut: strong all round, nothing along the wire. From its end you cannot see the charge move."
    set: { L: 0.1, g: di }
    view: start
  - say: "Half a wavelength. The doughnut is only a little flatter. What has changed is below: the resistance is now 73 Ω, easy to feed."
    set: { L: 0.5, g: di }
  - say: "Longer still, and the parts of the wire begin to agree better straight out. At 1.25 wavelengths the beam is sharpest."
    set: { L: 1.25, g: di }
    view: side
  - say: "Beyond that, parts of the current run backwards. They cancel the middle and build new beams at a slant. More wire is not more beam."
    set: { L: 1.5, g: di }
  - say: "Put half of it on a metal ground. The ground mirrors the other half. Same shape above, half the resistance, twice the directivity. Every radio mast is this."
    set: { L: 0.5, g: mono }
    view: start
sources:
  - { kind: book, title: "Electromagnetics, Volume 2", by: "Steven W. Ellingson, Virginia Tech (free)", url: "https://doi.org/10.21061/electromagnetics-vol-2", use: "Chapters 9 and 10: radiation from a current moment, dipoles, gain and links." }
  - { kind: book, title: "Electromagnetic Waves and Antennas", by: "Sophocles J. Orfanidis, Rutgers (free online)", url: "https://www.ece.rutgers.edu/~orfanidi/ewa", use: "The chapters on radiation fields, linear antennas and Friis." }
---

## The idea

A charge at rest has a field, but gives nothing away. A charge that is *shaken* has a kink in its field lines. The kink runs outwards at the speed of light. That is radiation.

[Watch the lines tear off](#lab:lab-near-far)

[Very near](#set@lab-near-far:r=0.05) [Where all three are equal](#set@lab-near-far:r=0.16) [Far](#set@lab-near-far:r=2)

Near the wire, field lines grow out and shrink back. Energy is lent. Further out they are too late to come home. They close on themselves and leave.

[Short](#set:L=0.1;g=di) [Half wave](#set:L=0.5;g=di) [Sharpest](#set:L=1.25;g=di) [Too long](#set:L=1.5;g=di) [On the ground](#set:L=0.5;g=mono)

## BTech level

**Three fields** at distance $r$ from a tiny antenna:

- $1/r^3$: that of a still dipole,
- $1/r^2$: that of a steady current (Biot–Savart),
- $1/r$: **radiation**. Only this one carries power for ever: $\left(\frac1r\right)^2\times4\pi r^2$ does not shrink.

They are equal at $r=\lambda/2\pi$.

**The numbers to know:**

| | Short dipole | Half-wave dipole | Quarter-wave monopole |
|---|---|---|---|
| Pattern | $\sin\theta$ | $\dfrac{\cos(\frac\pi2\cos\theta)}{\sin\theta}$ | the upper half |
| Directivity | 1.5 (1.76 dBi) | 1.64 (2.15 dBi) | 3.28 (5.16 dBi) |
| Radiation resistance | see below | 73 Ω | 36.5 Ω |
| Beam width | 90° | 78° | 39° |

For a tiny element with *equal* current along its length, $R_r=80\pi^2(l/\lambda)^2$. In a real short dipole the current falls to zero at the ends, so it is a quarter of that: $20\pi^2(l/\lambda)^2$.

**Gain** = directivity × efficiency, with $e=\dfrac{R_r}{R_r+R_{loss}}$.

**Receiving.** Every antenna has an effective area, whatever it looks like:

$$A_e=\frac{\lambda^2}{4\pi}G.$$

**Friis:** spread the power over a sphere, catch what falls on $A_e$:

$$P_r=P_tG_tG_r\left(\frac\lambda{4\pi d}\right)^2.$$

[Plan a radio link](#lab:lab-radio-link)

[Wi-Fi, 100 m](#set@lab-radio-link:p=20;g=4;f=2.4;d=0.1;b=20) [Satellite TV](#set@lab-radio-link:p=50;g=72;f=12;d=38000;b=30) [Mars](#set@lab-radio-link:p=50;g=120;f=8.4;d=2e8;b=0.1)

## Master's level

**Where the pattern comes from.** Cut the wire into tiny antennas and add them with their delays:

$$F(\theta)=\sin\theta\int_{-L/2}^{L/2}I(z)\,e^{jkz\cos\theta}dz=2I_m\frac{\cos\left(\frac{kL}2\cos\theta\right)-\cos\frac{kL}2}{k\sin\theta}.$$

That integral is a **Fourier transform** of the current. A wide current gives a narrow beam. An array is the same with a sum.

**Impedance.** A half-wave dipole has $73+j42.5$ Ω. Make it a few percent shorter and the $j$ part vanishes. Below resonance it behaves like a capacitor, above like a coil: a series resonant circuit whose resistance is the rest of the world.

**Images.** Over a perfect ground, a vertical current has an image in the *same* direction, a horizontal one in the *opposite*. So a horizontal wire close to the ground shorts itself out.

**Reciprocity.** The same pattern, gain and impedance for sending and receiving.

**Where does "far" begin?** At $r>\dfrac{2D^2}\lambda$, when the path to the edge differs from the path to the middle by less than λ/16.

**Balun.** A coaxial cable is not symmetrical, a dipole is. Without a balun, current flows back on the outside of the shield, and the cable radiates.

## PhD refresher

- $\mathbf A=\dfrac\mu{4\pi}\displaystyle\int\frac{\mathbf J(t-R/c)}RdV$. In the far zone $\mathbf E=-j\omega\mathbf A_\perp$: only the part of the current at right angles to the line of sight counts.
- The sinusoidal current is an assumption. Hallén's and Pocklington's integral equations give the true one. The method of moments (Harrington) turns them into $[Z][I]=[V]$.
- Chu–Harrington: a lossless antenna within a sphere of radius $a$ has $Q\ge\dfrac1{(ka)^3}+\dfrac1{ka}$. Small, efficient, broadband: choose two.
- $A_e=G\lambda^2/4\pi$ follows from reciprocity and detailed balance with black-body radiation. Noise from the sky: $kT_AB$.
- Babinet and Booker: a slot is a dipole with $E$ and $H$ exchanged, $Z_{slot}Z_{dipole}=\eta^2/4$. Self-complementary shapes have 188.5 Ω at every frequency.

## Shortcuts

- **λ [m] = 300 ÷ f [MHz].** Half-wave dipole ≈ 143 ÷ f [MHz] metres after shortening.
- **Monopole:** R halves, D doubles.
- **dBi = dBd + 2.15.**
- **Path loss** = $32.4+20\log f_{MHz}+20\log d_{km}$. 2.4 GHz at 1 km: 100 dB.
- **Twice as far: 6 dB less.** In the open. In a city, more like 10 to 12.
- **Nulls lie along the wire.** Do not point its end at the listener.
- **Short dipole, half the length:** $R_r$ ÷ 4.

## Worked example

A 2.4 GHz link sends 20 dBm over 1 km. Both antenna gains together are 10 dB. How much arrives?

1. Path loss $=20\log\dfrac{4\pi\times1000}{0.1249}=$ **100.1 dB**.
2. $P_r=20+10-100.1=$ **−70.1 dBm**, about 0.1 nW.

It is enough for hundreds of Mbit/s. Noise in 20 MHz is only −101 dBm.

## Practice

A tiny element 3 cm long, with equal current along it, works at 100 MHz. Its wire has 0.1 Ω. Find the radiation resistance and the efficiency.

<details>
<summary>Show the answer</summary>

$\lambda=3$ m, so $l/\lambda=0.01$. $R_r=80\pi^2\times10^{-4}=$ **0.079 Ω**. Efficiency $\dfrac{0.079}{0.179}=$ **44%**. Small antennas mostly heat themselves.

</details>

## Where people slip

- **Free-space loss is not absorption.** Power spreads out. The $f^2$ in it comes from the *receiving* antenna being smaller.
- **Quarter-wave monopole, 73 Ω?** That is the dipole. Half, 36.5.
- **Directivity is not amplification.** It is taken from other directions.
