---
title: Light in optical fibre
section: 8
year: 4
goal: A thread of glass carries light across an ocean. Total reflection keeps it in, a thin core keeps it tidy, and one lucky colour keeps it alive.
needs: [reflection, waveguides]
covers: [Light in optical fibre]
drawing: A ray enters the end of a fibre and bounces along the core, or leaks out. The amber cone shows which rays get in. Below, how far a short flash is smeared after a kilometre.
story:
  - say: "The core has a slightly higher index than the cladding round it. A ray that meets the wall at a flat angle is totally reflected, again and again, with no loss at the mirror."
    set: { a: 8, n1: 1.48, d: 1 }
  - say: "Come in too steeply and the wall lets part of the light through at every bounce. Before long nothing is left."
    set: { a: 18, n1: 1.48, d: 1 }
  - say: "A larger index step catches a wider cone. Easier to fill with light. But now look at the flash below."
    set: { a: 18, n1: 1.48, d: 3 }
  - say: "Steep rays travel further, so they arrive late. A short flash becomes a long smear, and the next bit runs into it. A small step is better for speed."
    set: { a: 4, n1: 1.48, d: 0.3 }
sources:
  - { kind: book, title: "Electromagnetics, Volume 2", by: "Steven W. Ellingson, Virginia Tech (free)", url: "https://doi.org/10.21061/electromagnetics-vol-2", use: "Chapter 8 is about optical fibre: acceptance angle and dispersion, with worked examples." }
  - { kind: book, title: "Electromagnetic Waves and Antennas", by: "Sophocles J. Orfanidis, Rutgers (free online)", url: "https://www.ece.rutgers.edu/~orfanidi/ewa", use: "Chapters on dielectric waveguides and total internal reflection." }
---

## The idea

Copper cable loses half its signal within some tens of metres at high speed. Good fibre loses half in *fifteen kilometres*. The light is not led by a metal mirror, which would swallow a few percent at each bounce. It is led by **total reflection**, which swallows nothing.

[Stays in](#set:a=8;d=1) [Leaks](#set:a=18;d=1) [Wide cone, long smear](#set:a=18;d=3) [Narrow cone, short smear](#set:a=4;d=0.3)

## BTech level

**Numerical aperture.** Follow the steepest ray that is still totally reflected back out into the air:

$$NA=\sin\theta_{max}=\sqrt{n_1^2-n_2^2}\approx n_1\sqrt{2\Delta},\qquad\Delta=\frac{n_1-n_2}{n_1}.$$

**Smearing between rays** (modal dispersion). The straight ray is fastest, the critical one slowest:

$$\Delta t=\frac Lc\,\frac{n_1}{n_2}(n_1-n_2)\approx\frac{Ln_1\Delta}c.$$

A *graded* core has its index falling smoothly outwards. Outer rays travel further, but faster, and nearly catch up.

**How many modes?** Count them with one number:

$$V=\frac{2\pi a}\lambda NA,\qquad\text{one mode if }V<2.405,\qquad\text{many: }M\approx\frac{V^2}2.$$

[From V to the modes](#lab:lab-v-number)

[Telephone fibre at 1.55 μm](#set@lab-v-number:a=4.1;na=0.12;l=1.55) [The same at 0.85 μm](#set@lab-v-number:a=4.1;na=0.12;l=0.85) [Thick core](#set@lab-v-number:a=10;na=0.2;l=1.3)

2.405 is the first zero of $J_0$. It is the same number that starts TM₀₁ in a round metal pipe.

## Master's level

**Which colour?** Two enemies meet in a valley:

[Loss and dispersion of glass](#lab:lab-fibre-loss)

[0.85 μm: old and short](#set@lab-fibre-loss:l=0.85;L=5;B=10) [1.31 μm: no dispersion](#set@lab-fibre-loss:l=1.31;L=60;B=10) [1.55 μm: least loss](#set@lab-fibre-loss:l=1.55;L=80;B=10)

- *Below* 1.5 μm glass scatters light as $1/\lambda^4$. It is the reason the sky is blue.
- *Above* 1.6 μm the glass itself vibrates and absorbs.
- Near 1.55 μm the sum is least, about 0.16–0.2 dB/km. By luck, erbium amplifies exactly there.

**Dispersion of one mode.** Even a single mode smears, since the bits contain several colours, and their group velocities differ:

$$\Delta t=D\,L\,\Delta\lambda,\qquad D\approx17\ \frac{\text{ps}}{\text{nm km}}\text{ at 1.55 μm}.$$

A faster bit is shorter *and* has a wider spectrum. So the reach falls as $1/B^2$.

**Link budget** in dB: sent − losses − margin ≥ sensitivity. All the multiplications become one subtraction.

## PhD refresher

- For small Δ the vector modes HE, EH, TE, TM merge into LP modes: $u\,\dfrac{J_{l+1}(u)}{J_l(u)}=w\,\dfrac{K_{l+1}(w)}{K_l(w)}$ with $u^2+w^2=V^2$. The curves above solve exactly this.
- LP₀₁ has no cut-off, but at small $V$ it is so loosely held that any bend loses it. Marcuse's fit: $\dfrac wa\approx0.65+1.619V^{-3/2}+2.879V^{-6}$.
- Pulses obey $i\,\partial_zA=\tfrac{\beta_2}2\partial_t^2A-\gamma\lvert A\rvert^2A$. Where $\beta_2<0$ the two effects can balance: solitons.
- The Kerr effect sets a best launch power. Beyond it, more signal means more nonlinear noise, a limit that Shannon's formula for the linear channel does not show.
- Coherent receivers measure phase and both polarisations, and undo chromatic dispersion with a digital all-pass filter.

## Shortcuts

- **$NA\approx n_1\sqrt{2\Delta}$:** Δ of 1% with 1.48 gives 0.21, about 12°.
- **NA does not depend on the core size.** $V$ does.
- **$V<2.4$: single mode.** Make λ longer, the core thinner or the step smaller.
- **Smear per km** $\approx5\,\mu\text{s}\times\Delta$: 1% gives 50 ns.
- **3 dB = half.** At 0.2 dB/km that is 15 km.
- **850 nm** cheap and short, **1310 nm** no dispersion, **1550 nm** least loss.

## Worked example

A fibre has $n_1=1.48$ and $\Delta=1\%$. Find $n_2$, the numerical aperture and the acceptance angle.

1. $n_2=1.48\times0.99=$ **1.4652**.
2. $NA=\sqrt{1.48^2-1.4652^2}=$ **0.209**.
3. $\theta=\arcsin0.209=$ **12.1°**.

[See it](#set:a=12;n1=1.48;d=1)

## Practice

A laser sends 0 dBm, the receiver needs −28 dBm. Connectors cost 3 dB, and you keep 3 dB in reserve. The fibre loses 0.2 dB/km. How far can you go?

<details>
<summary>Show the answer</summary>

$28-3-3=22$ dB for the fibre: $22/0.2=$ **110 km**. Then check dispersion as well. At 10 Gbit/s it may stop you sooner.

</details>

## Where people slip

- **Angle to the axis or to the normal?** The critical angle is measured from the *normal* of the wall. The acceptance angle is from the *axis*, in air.
- **"Multimode carries more."** More light, but fewer bits: the modes arrive at different times.
- **dB/km times km gives dB.** Then convert once. Do not multiply percentages by kilometres.
