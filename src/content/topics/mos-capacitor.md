---
title: The MOS capacitor
section: 3
year: 2
goal: A gate voltage can turn p-type silicon into n-type at the surface, without touching it. That single trick is the MOSFET, and this is where it happens.
needs: [energy-bands, pn-junction]
covers: [MOS capacitor]
drawing: The energy bands from the gate, through the thin oxide, into p-type silicon. They bend as you turn the gate voltage. Below, the capacitance at each gate voltage for a slow and a fast test signal.
story:
  - say: "At this voltage the bands are flat: the gate does nothing to the silicon. It is not at 0 V, because gate and silicon are different materials."
    set: { v: -0.9, tox: 10, Na: 100000000000000000 }
  - say: "Make the gate more negative. The bands bend up at the surface and holes crowd there. Accumulation: it behaves like a plain capacitor."
    set: { v: -2.4, tox: 10, Na: 100000000000000000 }
  - say: "Now go positive. Holes are pushed away and leave a strip with only fixed charge. The strip adds to the thickness, so the capacitance falls."
    set: { v: 0, tox: 10, Na: 100000000000000000 }
  - say: "Bend the bands far enough and the middle line dips below the Fermi level at the surface. Electrons gather there: an n-type skin on p-type silicon."
    set: { v: 1.5, tox: 10, Na: 100000000000000000 }
  - say: "A thinner oxide lets the gate reach in more strongly. The threshold drops. That is why oxides have been thinned for fifty years."
    set: { v: 1.5, tox: 3, Na: 100000000000000000 }
sources:
  - { kind: book, title: "Modern Semiconductor Devices for Integrated Circuits", by: "Chenming Hu, UC Berkeley (free online)", url: "https://www.chu.berkeley.edu/modern-semiconductor-devices-for-integrated-circuits-chenming-calvin-hu-2010", use: "Chapter 5 is the MOS capacitor, step by step." }
  - { kind: notes, title: "6.012 lecture notes", by: "MIT", url: "https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/pages/lecture-notes", use: "Lectures 7 and 8." }
---

## The idea

Gate, oxide, silicon: a capacitor. But one of its plates is a semiconductor, and that plate can change its nature. Pull with a negative gate and holes gather. Push with a positive one and they retreat. Push hard and electrons come instead, and the surface has turned into the opposite type.

[Holes gather](#set:v=-2.4) [Empty strip](#set:v=0) [Electrons gather](#set:v=1.5)

## BTech level

For p-type silicon, with $\varphi_F=V_T\ln\dfrac{N_A}{n_i}$ and surface potential $\psi_s$:

| State | Gate voltage | $\psi_s$ | At the surface |
|---|---|---|---|
| Accumulation | below $V_{FB}$ | negative | extra holes |
| Flat band | $V_{FB}$ | 0 | nothing changes |
| Depletion | between | 0 to $2\varphi_F$ | bare acceptor ions |
| Inversion | above $V_{TH}$ | about $2\varphi_F$ | electrons |

$$V_{FB}=\varphi_{ms}-\frac{Q_{ox}}{C_{ox}},\qquad C_{ox}=\frac{\varepsilon_{ox}}{t_{ox}}$$

$$V_{TH}=V_{FB}+2\varphi_F+\frac{\sqrt{4q\varepsilon_sN_A\varphi_F}}{C_{ox}}$$

At threshold the electrons at the surface are as many per cm³ as the holes deep inside. After that the empty strip stops growing, at

$$W_{max}=\sqrt{\frac{4\varepsilon_s\varphi_F}{qN_A}}.$$

**Capacitance.** Oxide and silicon are in series: $C=\dfrac{C_{ox}C_s}{C_{ox}+C_s}$.

- Accumulation: $C=C_{ox}$.
- Depletion: smaller, because $C_s=\varepsilon_s/W$.
- Inversion: back up to $C_{ox}$ with a slow signal. It stays at the minimum with a fast one, because electrons are generated too slowly to follow.

## Master's level

**In a MOSFET** the source and drain supply electrons at once, so even a fast signal sees the full $C_{ox}$ in inversion.

**Reading a measured curve.** The maximum gives $t_{ox}$, the minimum $N_A$, a sideways shift the oxide charge, a stretched slope the interface traps.

**Below threshold** the surface potential still follows the gate, by the divider $\dfrac{d\psi_s}{dV_G}=\dfrac1m$ with $m=1+\dfrac{C_{dep}}{C_{ox}}$. Electron density grows as $e^{\psi_s/V_T}$, so the current drops tenfold for every $2.3\,mV_T$ of gate voltage. At best that is 60 mV at room temperature.

**Body effect.** Reverse bias between source and body raises the charge needed: $V_{TH}=V_{T0}+\gamma\left(\sqrt{2\varphi_F+V_{SB}}-\sqrt{2\varphi_F}\right)$ with $\gamma=\dfrac{\sqrt{2q\varepsilon_sN_A}}{C_{ox}}$.

**The slope that limits every phone battery.** Below threshold, current falls tenfold for each step called the swing. It can never be under 60 mV at room temperature, so lowering the threshold to go faster always makes the transistor leak more.

[How sharply can a gate switch off?](#lab:lab-swing)

[Thin oxide](#set@lab-swing:x=1;vt=0.45) [Thick oxide](#set@lab-swing:x=20;vt=0.45) [Low threshold: leaky](#set@lab-swing:x=5;vt=0.15)

## PhD refresher

- The exact charge: $Q_s=\mp\dfrac{\sqrt2\varepsilon_sV_T}{L_D}\left[\left(e^{-u}+u-1\right)+e^{-2u_F}\left(e^u-u-1\right)\right]^{1/2}$ with $u=\psi_s/V_T$. The drawing solves this for $\psi_s$ at every gate voltage.
- Poly depletion and the quantum shift of the electron cloud away from the interface add roughly 0.3–0.5 nm each to the electrical thickness. Metal gates remove the first.
- High-κ oxides give the same $C_{ox}$ with a thicker film. Tunnelling falls exponentially with thickness. EOT $=t\cdot3.9/\kappa$.
- Beating 60 mV per decade needs something other than a thermal barrier: tunnelling, or negative capacitance.

## Shortcuts

- **Order of states as the gate goes up on p-type:** accumulation, flat band, depletion, inversion. On n-type, read it backwards.
- **Threshold = flat band + bend + oxide drop:** $V_{FB}+2\varphi_F+Q_d/C_{ox}$.
- **$C_{ox}$ in your head:** 3.45 ÷ thickness in nm, in µF/cm². 10 nm → 0.345.
- **Positive oxide charge** shifts everything left by $Q/C_{ox}$, for both types.
- **High frequency → minimum capacitance. Low frequency, or a real MOSFET → back to $C_{ox}$.**

## Worked example

$N_A=10^{17}$ per cm³, $t_{ox}=10$ nm, $V_{FB}=-0.9$ V. Find $V_{TH}$ and the smallest capacitance relative to $C_{ox}$.

1. $\varphi_F=0.02585\ln10^7=0.417$ V.
2. $C_{ox}=\dfrac{3.9\times8.854\times10^{-14}}{10^{-6}}=345$ nF/cm².
3. $W_{max}=\sqrt{\dfrac{4\times1.036\times10^{-12}\times0.417}{1.602\times10^{-19}\times10^{17}}}=1.04\times10^{-5}$ cm $=$ **104 nm**.
4. Charge in the strip: $qN_AW_{max}=1.66\times10^{-7}$ C/cm², which needs $0.482$ V across the oxide.
5. $V_{TH}=-0.9+0.833+0.482=$ **0.415 V**.
6. $C_s=\dfrac{\varepsilon_s}{W_{max}}=99.8$ nF/cm², so $\dfrac{C_{min}}{C_{ox}}=\dfrac{99.8}{99.8+345}=$ **0.224**.

## Practice

The same device has $+10^{-8}$ C/cm² of fixed charge added in its oxide, right at the silicon. By how much does the threshold move?

<details>
<summary>Show the answer</summary>

$\Delta V_{TH}=\Delta V_{FB}=-\dfrac{10^{-8}}{3.45\times10^{-7}}=-0.029$ V: it falls by **29 mV**.

Positive charge in the oxide does part of the gate's job. That is why early MOS chips, full of sodium ions, were so unreliable.

</details>

## Where people slip

- **"Inversion starts when $\psi_s=\varphi_F$."** There the surface is only intrinsic. Strong inversion needs $2\varphi_F$.
- **Sign of $\varphi_F$ and of the strip's charge** for n-type silicon. Every sign turns over.
- **Using the fast curve for a MOSFET.** The channel is fed from the source, so it does not apply.
