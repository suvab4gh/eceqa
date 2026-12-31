---
title: Plane waves in air, glass and metal
section: 8
year: 3
goal: Far from any antenna every wave looks flat. Two fields at right angles, marching together. What matter does to them explains glass, metal, submarines and why a signal can be slower than its wave.
needs: [maxwell]
covers: [Polarisation, Phase and group velocity, Propagation through media, Skin depth]
drawing: A wave running to the right. Blue is the electric field, red the magnetic. The amber curve at the end is what the tip of E draws. Below, that curve seen from in front, and the strength along the way.
story:
  - say: "E goes up and down, H from side to side, both at the same moment. Their cross product points where the wave goes. This is linear polarisation."
    set: { g: 0, d: 0, q: 0 }
    view: start
  - say: "Give E a second, sideways part, a quarter cycle late and equally strong. The tip no longer swings. It turns, like a screw. Circular polarisation, right-handed."
    set: { g: 45, d: -90, q: 0 }
  - say: "Unequal parts, or another delay, and the circle becomes an ellipse. Every pure wave is one of these. Look at it from the front."
    set: { g: 30, d: -60, q: 0 }
    view: end
  - say: "Now let the medium conduct. Currents take energy from the wave, and it fades. H begins to lag behind E."
    set: { g: 0, d: 0, q: 0.5 }
    view: start
  - say: "In a good conductor it is gone within a fraction of a wavelength. The depth where 37% is left is the skin depth."
    set: { g: 0, d: 0, q: 3 }
sources:
  - { kind: book, title: "Electromagnetics, Volume 1", by: "Steven W. Ellingson, Virginia Tech (free, CC BY-SA)", url: "https://doi.org/10.21061/electromagnetics-vol-1", use: "The chapter on plane waves: polarisation, wave power and lossless media." }
  - { kind: book, title: "Electromagnetics, Volume 2", by: "Steven W. Ellingson, Virginia Tech (free)", url: "https://doi.org/10.21061/electromagnetics-vol-2", use: "Chapter 3: waves in lossy media, skin depth, and good conductors." }
  - { kind: book, title: "Electromagnetics and Applications", by: "David Staelin, MIT (free online)", url: "https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/pages/readings/", use: "Chapters 2 and 9 on uniform plane waves and waves in media." }
---

## The idea

Drop a stone in a pond. Nearby the waves are rings. Far away a small piece of a ring looks straight. Light from the sun is as good as flat when it gets here. So learn the flat wave, and you know nearly all of them.

[Linear](#set:g=0;d=0;q=0) [Circular](#set:g=45;d=-90;q=0) [Elliptical](#set:g=30;d=-60;q=0) [Some loss](#set:g=0;d=0;q=0.5) [Metal-like](#set:g=0;d=0;q=3)

## BTech level

$$E=E_0e^{-\alpha z}\cos(\omega t-\beta z),\qquad v_p=\frac\omega\beta=\frac c{\sqrt{\epsilon_r\mu_r}},\qquad\frac EH=\eta=\sqrt{\frac\mu\epsilon}=\frac{377\ \Omega}{\sqrt{\epsilon_r}}.$$

$\mathbf E$, $\mathbf H$ and the direction of travel are at right angles. Power per area is $\dfrac{E_0^2}{2\eta}$.

**Polarisation** is the path of the tip of $\mathbf E$. Two parts, two questions: equally strong? how far apart in phase?

| Phase difference | Strengths | Result |
|---|---|---|
| 0° or 180° | any | linear |
| ±90° | equal | circular |
| anything else | | elliptical |

*Right-handed* (IEEE): right thumb along the wave, fingers turn with $\mathbf E$. Two circular waves of opposite hand add up to a linear one.

**In matter** ask one question first: does more current flow by conduction or by displacement?

$$\tan\delta=\frac\sigma{\omega\epsilon}$$

[From insulator to conductor](#lab:lab-lossy)

[Sea water, 10 MHz](#set@lab-lossy:er=81;s=4;f=1e7) [Sea water, 100 GHz](#set@lab-lossy:er=81;s=4;f=1e11) [Dry ground, 1 GHz](#set@lab-lossy:er=4;s=0.001;f=1e9)

| | Insulator, $\tan\delta\ll1$ | Conductor, $\tan\delta\gg1$ |
|---|---|---|
| α | $\dfrac\sigma2\sqrt{\dfrac\mu\epsilon}$, no frequency in it | $\sqrt{\pi f\mu\sigma}$ |
| β | $\omega\sqrt{\mu\epsilon}$ | the same as α |
| H lags E by | about 0° | 45° |

The same material can be both. It depends on the frequency.

**Skin depth** $\delta=\dfrac1\alpha=\dfrac1{\sqrt{\pi f\mu\sigma}}$:

[Current hugging the surface](#lab:lab-skin)

[Copper, 50 Hz](#set@lab-skin:m=cu;f=50) [Copper, 1 GHz](#set@lab-skin:m=cu;f=1e9) [Iron, 50 Hz](#set@lab-skin:m=fe;f=50) [Sea water, 10 kHz](#set@lab-skin:m=sea;f=1e4)

Why? A changing current makes a changing $\mathbf B$, which makes an $\mathbf E$ that opposes the current. It opposes it most in the middle, where most $\mathbf B$ surrounds it. So the current is pushed outwards.

## Master's level

**Two speeds.** One pure wave carries no news, for it never changes. News needs a *packet* of nearby frequencies. The crests move at one speed, the packet at another:

[A packet on the move](#lab:lab-group)

[Air: together](#set@lab-group:law=none;k=1.5;t=8) [Waveguide: crests run ahead](#set@lab-group:law=guide;k=1.5;t=12) [Deep water](#set@lab-group:law=water;k=1.5;t=20)

$$v_p=\frac\omega\beta,\qquad v_g=\frac{d\omega}{d\beta},\qquad v_g=v_p+\beta\frac{dv_p}{d\beta}.$$

Slope of the chord, slope of the tangent. Where they are equal at all frequencies nothing spreads. Where $\dfrac{d^2\beta}{d\omega^2}\ne0$, pulses grow wider. In fibre that limits the bit rate.

**Plasma.** Free electrons give $\epsilon_r=1-\dfrac{\omega_p^2}{\omega^2}$. Below $\omega_p$ nothing gets through. So the ionosphere turns short waves back to earth, and metals shine. The curve is that of a waveguide.

**Surface resistance** $R_s=\dfrac1{\sigma\delta}$: treat the conductor as a sheet one skin depth thick. The loss is $\tfrac12R_s\lvert H_t\rvert^2$ per area. It grows as $\sqrt f$, and with it the conductor loss of every cable.

## PhD refresher

- $\gamma^2=j\omega\mu(\sigma+j\omega\epsilon)$. Good conductors obey a *diffusion* equation, $\nabla^2\mathbf H=\mu\sigma\,\partial_t\mathbf H$: the skin effect is the heat equation with an oscillating surface.
- Stokes parameters $(S_0,S_1,S_2,S_3)$ put every polarisation on the Poincaré sphere, linear on the equator, circular at the poles. Partly polarised light lies inside.
- Kramers–Kronig: causality ties loss to dispersion. A lossless medium whose index varies has absorption somewhere else. Where $v_g>c$ there is strong absorption, and the front still moves at $c$ (Sommerfeld, Brillouin).
- Magnetised plasma and ferrite are gyrotropic. Right and left circular waves travel at different speeds, so linear polarisation turns (Faraday rotation), the same way for both directions. Isolators rely on it.
- When the mean free path exceeds δ, the local $\mathbf J=\sigma\mathbf E$ fails: anomalous skin effect, $R_s\propto f^{2/3}$.

## Shortcuts

- **Copper: δ = 66 μm ÷ √f[MHz].** 50 Hz: 9.3 mm. 1 GHz: 2.1 μm.
- **One skin depth = 8.7 dB = one radian of phase.** Five of them: gone.
- **Conductor or not?** Compare $f$ with $\dfrac\sigma{2\pi\epsilon}$. Sea water: 0.9 GHz.
- **η in matter = 377 ÷ √εr.** λ and v shrink by the same factor.
- **$E_x=\cos$, $E_y=\sin$, travelling along $+z$: right circular.** Swap one sign, or the direction: left.
- **Waveguide and plasma:** $v_pv_g=c^2$.

## Worked example

Find the skin depth and the surface resistance of copper at 1 GHz.

1. $\delta=\dfrac1{\sqrt{\pi\times10^9\times4\pi\times10^{-7}\times5.8\times10^7}}=$ **2.09 μm**.
2. $R_s=\dfrac1{5.8\times10^7\times2.09\times10^{-6}}=$ **8.25 mΩ** for every square.

So a few micrometres of silver on brass are as good as solid silver.

## Practice

A submarine listens at 10 kHz. Sea water has σ = 4 S/m. At which depth is the signal 40 dB weaker than just below the surface?

<details>
<summary>Show the answer</summary>

$\tan\delta\approx9\times10^4$: a good conductor. $\delta=\dfrac1{\sqrt{\pi\times10^4\times4\pi\times10^{-7}\times4}}=2.52$ m. 40 dB are $40/8.686=4.6$ skin depths: **11.6 m**.

</details>

## Where people slip

- **Two deltas.** In $\tan\delta$ it is an angle, elsewhere the skin depth.
- **"Phase velocity above c breaks relativity."** Nothing travels with a crest. News goes with the packet.
- **Handedness.** Many optics books look *towards* the source and call it the other way round. Check which one is used.
