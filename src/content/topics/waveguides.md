---
title: Rectangular and circular waveguides
section: 8
year: 4
goal: A hollow pipe carries microwaves with no wire inside. But only above a certain frequency, and only in certain patterns. Both facts have one cause, the walls.
needs: [heat-wave, plane-waves, reflection]
covers: [Rectangular and circular waveguides]
drawing: A metal pipe, 22.86 by 10.16 mm, with arrows for the electric field moving along it. Below, the field across the pipe, and the phase constant β of each mode against frequency.
story:
  - say: "The simplest pattern, TE₁₀. The field is strongest in the middle and zero at the side walls, for metal shorts it out. Half a wave fits across."
    set: { m: te10, f: 10 }
    view: start
  - say: "Lower the frequency. The arrows stretch further and further along the pipe, until at 6.56 GHz the wavelength in it is endless."
    set: { m: te10, f: 6.8 }
    view: top
  - say: "Below that, nothing travels. The field just fades within millimetres. A pipe is a perfect high-pass filter."
    set: { m: te10, f: 5 }
  - say: "At high frequency more patterns fit. Here two half waves lie across. Each pattern has its own speed, so a signal shared between them falls apart."
    set: { m: te20, f: 16 }
    view: start
  - say: "This one varies both ways. Its arrows end on all four walls. Engineers choose the size so that only the first pattern can run."
    set: { m: tm11, f: 20 }
    view: end
sources:
  - { kind: book, title: "Electromagnetics, Volume 2", by: "Steven W. Ellingson, Virginia Tech (free)", url: "https://doi.org/10.21061/electromagnetics-vol-2", use: "Chapter 6: parallel-plate and rectangular waveguides, mode by mode." }
  - { kind: book, title: "Electromagnetic Waves and Antennas", by: "Sophocles J. Orfanidis, Rutgers (free online)", url: "https://www.ece.rutgers.edu/~orfanidi/ewa", use: "The chapter on waveguides: power, losses and bandwidth." }
---

## The idea

Metal walls short out any electric field along them. So the field must be zero there, and only whole numbers of half waves fit across the pipe. It is the plucked string again, in two directions. The number of half waves names the mode.

[TE₁₀](#set:m=te10;f=10) [TE₂₀](#set:m=te20;f=16) [TE₁₁](#set:m=te11;f=20) [TM₁₁](#set:m=tm11;f=20) [Below cut-off](#set:m=te10;f=5)

**Why a lowest frequency?** Look at it from above. A mode is two plane waves, bouncing from side to side:

[Two waves in a zigzag](#lab:lab-zigzag)

[Just above cut-off](#set@lab-zigzag:q=1.05) [Usual](#set@lab-zigzag:q=1.5) [Far above](#set@lab-zigzag:q=3.5)

The lower the frequency, the steeper the zigzag. At cut-off the wave bounces straight across and makes no progress.

## BTech level

$$f_c=\frac c2\sqrt{\left(\frac ma\right)^2+\left(\frac nb\right)^2},\qquad\beta=\frac{2\pi f}c\,F,\qquad F=\sqrt{1-\left(\frac{f_c}f\right)^2}.$$

Everything else is that one factor $F$:

| | |
|---|---|
| Guide wavelength | $\lambda_g=\lambda/F$, longer |
| Phase velocity | $v_p=c/F$, faster than light |
| Group velocity | $v_g=cF$, slower, and $v_pv_g=c^2$ |
| Impedance TE | $\eta/F$ |
| Impedance TM | $\eta F$ |

- **TE:** no $E$ along the pipe. $m$ or $n$ may be zero, not both.
- **TM:** no $H$ along the pipe. Neither may be zero, so the first is TM₁₁.
- **TEM** cannot exist in a hollow pipe. It needs a second conductor.

**Which modes can run?**

[Choose the pipe](#lab:lab-mode-chart)

[X band, WR-90](#set@lab-mode-chart:a=22.86;b=10.16) [Square: two modes at once](#set@lab-mode-chart:a=22.86;b=22.86) [Very flat](#set@lab-mode-chart:a=22.86;b=5)

With $a\ge2b$ the first mode runs alone for a full octave. A smaller $b$ gains nothing in band, and costs loss and power.

## Master's level

**Round pipes** use Bessel functions instead of sines. Their zeros replace $m\pi/a$:

$$f_c=\frac{p\,c}{2\pi r},\qquad TE_{11}:1.841,\quad TM_{01}:2.405,\quad TE_{21}:3.054,\quad TE_{01}=TM_{11}:3.832.$$

[Patterns in a round pipe](#lab:lab-round-guide)

[TE₁₁](#set@lab-round-guide:m=te11) [TM₀₁](#set@lab-round-guide:m=tm01) [TE₀₁](#set@lab-round-guide:m=te01)

**Loss.** Currents flow in the walls within a skin depth, $R_s=\sqrt{\pi f\mu/\sigma}$. Near cut-off the wave bounces often, so loss is high. For most modes it later grows again as $\sqrt f$. TE₀₁ in a round pipe is the exception: it has no current along the axis, and its loss falls for ever.

**Where to cut a slot.** A slot *along* the current does nothing. A slot *across* it radiates. So a measuring slot runs down the middle of the broad wall, and slot antennas are placed off centre.

**A cavity** is a guide closed at both ends, with $d$ a whole number of $\lambda_g/2$:

$$f=\frac c2\sqrt{\left(\frac ma\right)^2+\left(\frac nb\right)^2+\left(\frac ld\right)^2}.$$

## PhD refresher

- $\nabla_t^2\psi+k_c^2\psi=0$ with Dirichlet (TM) or Neumann (TE) walls. The modes are complete and orthogonal in power. A step in the pipe is solved by matching expansions.
- $v_g=c^2/v_p$ follows from $\omega^2=\omega_c^2+c^2k^2$, which is the relation of a relativistic particle with rest mass $\hbar\omega_c/c^2$. Cut-off is the rest energy.
- In a square or round pipe two modes share a cut-off. Any small asymmetry couples them. This is used on purpose, for circular polarisation.
- A periodic guide gives stop bands (Floquet). The first of them is the electromagnetic version of a semiconductor's band gap.
- Perturbation: $\dfrac{\Delta\omega}\omega\approx\dfrac{\int_{\Delta V}(\mu H^2-\epsilon E^2)dV}{\int(\mu H^2+\epsilon E^2)dV}$ for a wall pushed inwards (Slater). Tuning screws obey it.

## Shortcuts

- **$f_c$ of TE₁₀ in GHz = 150 ÷ (a in mm).** 22.86 mm → 6.56.
- **Work out $F$ once.** Then divide or multiply.
- **$\dfrac1{\lambda^2}=\dfrac1{\lambda_g^2}+\dfrac1{\lambda_c^2}$,** a right-angled triangle.
- **Filled with dielectric:** all cut-offs ÷ $\sqrt{\epsilon_r}$.
- **Order for $a=2b$:** TE₁₀, then TE₂₀ and TE₀₁ together at $2f_c$, then TE₁₁/TM₁₁ at $2.24f_c$.
- **Round pipe, TE₁₁:** $f_c[\text{GHz}]=87.8\div r[\text{mm}]$.

## Worked example

A guide of 22.86 × 10.16 mm works at 10 GHz. Find the cut-off, the guide wavelength, the phase velocity and the impedance.

1. $f_c=\dfrac{299.8}{2\times22.86}=$ **6.56 GHz**.
2. $F=\sqrt{1-0.6557^2}=0.755$.
3. $\lambda_g=29.98/0.755=$ **39.7 mm**.
4. $v_p=c/0.755=$ **1.32 c**.
5. $Z_{TE}=376.7/0.755=$ **499 Ω**.

[See it](#set:m=te10;f=10)

## Practice

A round pipe has a radius of 10 mm. Between which frequencies does it carry one mode only?

<details>
<summary>Show the answer</summary>

TE₁₁ starts at $\dfrac{1.841\,c}{2\pi\times0.01}=$ **8.78 GHz**, TM₀₁ at $\dfrac{2.405\,c}{2\pi\times0.01}=$ **11.5 GHz**. A ratio of only 1.31, against 2 for a rectangle. (TE₁₁ comes in two orientations, though.)

</details>

## Where people slip

- **"Faster than light."** The *pattern* is. Energy and news move at $v_g<c$.
- **Confusing cut-off with loss.** Below cut-off the wave is not absorbed. It is turned back.
- **TM₁₀.** It does not exist. Its field along the pipe would be zero everywhere.
