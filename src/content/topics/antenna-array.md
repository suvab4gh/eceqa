---
title: Antenna arrays
section: 8
year: 4
goal: How a 5G tower or a radar points its beam without moving anything. Several simple antennas, fed with the right timing, act as one large one.
needs: [transmission-line, fourier-series]
covers: [Linear antenna arrays]
drawing: A row of red dots, the antennas, inside a blue surface whose distance from the centre shows how strongly the array transmits in each direction. An amber line shows where the beam is aimed.
story:
  - say: "One antenna, idealised to send equally in every direction. A sphere. Most of its power goes where nobody is listening."
    set: { n: 1, d: 0.5, aim: 90 }
    view: start
  - say: "Add a second, half a wavelength away. Straight out from the pair the two waves agree. Along the line they cancel. The sphere gets a waist."
    set: { n: 2 }
  - say: "With eight, the waves agree only in a thin disc at right angles to the row. No extra power: it has just been moved to where you want it."
    set: { n: 8 }
  - say: "Now delay each antenna slightly more than the last. The direction in which they all agree swings round. The beam has turned, and nothing moved."
    set: { aim: 60 }
    view: side
  - say: "Space them too far apart, and the waves agree in a second direction as well. Here the array shouts two ways at once. That is a grating lobe."
    set: { d: 0.9 }
    view: side
sources:
  - { kind: book, title: "Electromagnetic Waves and Antennas, chapter 22: Antenna arrays", by: "Sophocles J. Orfanidis, Rutgers (free online)", url: "https://www.ece.rutgers.edu/%7eorfanidi/ewa/ch22.pdf", use: "Array factor, visible region, grating lobes and steering, with the link to digital filters." }
  - { kind: notes, title: "Lecture 27: Array antennas", by: "Weng Cho Chew, Purdue", url: "https://engineering.purdue.edu/wcchew/ece604f19/Lecture%20Notes/Lect27.pdf", use: "A shorter derivation, with broadside and endfire examples." }
  - { kind: book, title: "Electromagnetics, Volume 2", by: "Steven W. Ellingson, Virginia Tech (free)", url: "https://doi.org/10.21061/electromagnetics-vol-2", use: "What a single antenna does, before you put many together." }
---

## The idea

Two people pushing a swing in time make it go higher. Out of time, they get in each other's way. Antennas are the same. In a direction where their waves arrive in step, the signal is strong. Where they arrive out of step, it is weak.

The distance from each antenna to a far-off listener depends on the direction. So the spacing and the timing of the antennas decide the shape of the beam.

[Two](#set:n=2;d=0.5;aim=90) [Four](#set:n=4;d=0.5;aim=90) [Sixteen](#set:n=16;d=0.5;aim=90)

## BTech level

Take $N$ equal antennas in a row, a distance $d$ apart, each fed with a phase $\beta$ more than the last. Measure $\theta$ from the line of the array. Towards $\theta$, the signals of two neighbours differ in phase by

$$\psi = kd\cos\theta+\beta, \qquad k=\frac{2\pi}{\lambda} .$$

Adding $N$ arrows, each turned by $\psi$ from the last, gives the **array factor**, here scaled so that its peak is 1:

$$|AF| = \left|\frac{\sin(N\psi/2)}{N\sin(\psi/2)}\right| .$$

- **The beam points where $\psi=0$**, so $\cos\theta_0=-\beta/kd$.
- **Broadside** ($\theta_0=90°$) needs $\beta=0$.
- **Endfire** ($\theta_0=0°$) needs $\beta=-kd$.
- **Nulls** are where $N\psi/2$ is a multiple of $\pi$ but $\psi/2$ is not.

**Real antennas are not equal in every direction.** Multiply the patterns: total = pattern of one element × array factor.

[Broadside](#set:n=8;d=0.5;aim=90;view=start) [Steered to 60°](#set:n=8;d=0.5;aim=60;view=side) [Endfire](#set:n=8;d=0.25;aim=0;view=side)

## Master's level

**Look at the second plot.** Against $\psi$, the curve depends only on $N$. Choosing $d$ and $\beta$ just chooses which part of it exists as real directions: a window of width $2kd$ centred on $\beta$, the **visible region**.

- **Grating lobes.** The curve repeats every 360° in $\psi$. If the window reaches the next repeat, you get a second full-strength beam. To avoid that at every angle up to $\theta_0$:

$$\frac d\lambda<\frac1{1+|\cos\theta_0|} .$$

At broadside this is $d<\lambda$. For steering all the way to the axis it is $d<\lambda/2$. [Watch one appear](#set:n=8;d=1;aim=90)

- **Beam width.** At broadside, for a long array, about $50.8°\,\lambda/Nd$. Steering widens it by about $1/\sin\theta_0$, because the array looks shorter from the side.
- **Sidelobes.** Equal feeding gives a first sidelobe near −13 dB, whatever $N$ is. Feeding the ends less, with a Hamming, Taylor or Dolph–Chebyshev taper, lowers them and widens the beam.
- **Directivity.** For isotropic elements spaced $\lambda/2$ apart, it is exactly $N$.

**This is an FIR filter.** The element weights are the filter's taps, and $\psi$ is its digital frequency. A grating lobe is aliasing, and $d<\lambda/2$ is Nyquist's rule in space. Everything you know about window design carries over.

**An array is an FIR filter of space.** Put its zeros on the unit circle. Looking in a direction means standing at one point of the circle, and the gain is the product of your distances to the zeros. Element spacing decides how much of the circle real directions cover.

[The same array, seen as a digital filter](#lab:lab-array-zeros)

[λ/2: exactly once round](#set@lab-array-zeros:d=0.5) [Close together: a small arc](#set@lab-array-zeros:d=0.2) [One λ: the main beam comes back](#set@lab-array-zeros:d=1)

## PhD refresher

- For arbitrary weights, $AF(\psi)=\sum w_ne^{jn\psi}$ is a polynomial on the unit circle (Schelkunoff). Placing its zeros inside the visible region is pattern synthesis.
- Directivity for spacing other than $\lambda/2$: $D=\dfrac{|\mathbf w^H\mathbf a|^2}{\mathbf w^H\mathbf B\mathbf w}$ with $B_{mn}=\operatorname{sinc}(2d(m-n)/\lambda)$. As $d\to0$ the optimum tends to $N^2$ at endfire: superdirectivity, with weights and losses that grow out of hand.
- Mutual coupling makes each element's pattern depend on its neighbours. The embedded element pattern falls as the scan loss, and at some angles the active reflection can approach 1: scan blindness.
- Phase shifters steer correctly at one frequency only. The beam squints by about $\Delta\theta\approx\dfrac{\Delta f}{f}\cot\theta_0$, towards broadside as the frequency rises. Wideband arrays need true time delay.
- Adaptive form: MVDR weights are $\mathbf w=\dfrac{\mathbf R^{-1}\mathbf a}{\mathbf a^H\mathbf R^{-1}\mathbf a}$. With $N$ elements you can place up to $N-1$ independent nulls.

## Shortcuts

- **N equal elements, N−1 nulls** in one turn of ψ. First side lobe −13 dB.
- **Broadside:** β = 0. **End-fire:** β = −kd.
- **Element pattern × array factor = pattern.** Always multiply, never add.
- **Spacing up to λ/2 is always safe.** For broadside only, anything below λ.
- **Beam width ≈ λ ÷ length,** in radians. The Fourier width rule again.

## Worked example

Eight isotropic antennas are spaced $\lambda/2$ apart. (a) Find the first null beside a broadside beam. (b) What phase step points the beam at $\theta_0=60°$?

1. Here $kd=\pi$, so $\psi=\pi\cos\theta+\beta$.
2. (a) With $\beta=0$, the first null is at $N\psi/2=\pi$, so $\psi=\pi/4$ and $\cos\theta=0.25$. Then $\theta=75.5°$, which is 14.5° from the centre of the beam.
3. (b) $\beta=-kd\cos60°=-\pi/2$, or **−90°** per element.

**Nulls at 75.5° and 104.5°, and −90° per element.** The half-power width is 12.8° and the directivity is 8, or 9.0 dBi.

[See the broadside beam](#set:n=8;d=0.5;aim=90;view=side)

## Practice

A radar must steer from broadside ($90°$) to $30°$ from the axis without grating lobes. What is the greatest element spacing, in wavelengths?

<details>
<summary>Show the answer</summary>

The worst case is $\theta_0=30°$, where $|\cos\theta_0|=0.866$. So $d<\dfrac{\lambda}{1.866}=$ **0.536 λ**.

</details>

## Where people slip

- **Measuring the angle from the wrong place.** Some books take $\theta$ from the array axis, as here. Others take it from broadside and write $\sin\theta$. Check the figure.
- **Thinking wider spacing is always better.** It narrows the beam until a grating lobe appears.
- **Reading the pattern as a flat fan.** Round a line of isotropic elements it is the same at every angle about the axis. The broadside beam is a disc, and a steered beam is a cone.
