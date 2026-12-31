---
title: Energy bands and carriers
section: 3
year: 2
goal: Why does silicon conduct a little, copper a lot and glass not at all? The answer also tells you how many electrons and holes you get when you dope it.
needs: []
covers: [Energy bands in solids, Intrinsic and extrinsic semiconductors, Equilibrium carrier concentration, Direct and indirect band gaps]
drawing: The conduction band on top, the valence band below and the gap between. On the left the places an electron can sit, in the middle the chance that each is filled, on the right the electrons and holes that result. A second view plots energy against momentum.
story:
  - say: "Electrons may sit only in the shaded bands, never in the gap. Left: how many places there are. Middle, in green: the chance that each is filled."
    set: { show: fill, mat: si, type: i, T: 300 }
  - say: "Multiply the two and you get the carriers on the right. Pure silicon at room temperature has only about 10¹⁰ of each per cm³."
    set: { show: fill, mat: si, type: i, T: 300 }
  - say: "Add donors, one for every few million atoms. The Fermi level moves up, electrons jump to 10¹⁶, and holes nearly vanish."
    set: { show: fill, mat: si, type: n, N: 10000000000000000, T: 300 }
  - say: "Heat it. Electrons torn across the gap finally outnumber the donors, and the doping stops mattering. The device stops working."
    set: { show: fill, mat: si, type: n, N: 10000000000000000, T: 680 }
  - say: "In silicon the lowest seat above the gap has a different momentum. An electron can fall back only with the help of a vibration, so silicon hardly glows."
    set: { show: ek, mat: si }
  - say: "In GaAs the drop is straight down. One photon carries off the energy. That is why LEDs and lasers are made of such materials."
    set: { show: ek, mat: gaas }
sources:
  - { kind: book, title: "Modern Semiconductor Devices for Integrated Circuits", by: "Chenming Hu, UC Berkeley (free online)", url: "https://www.chu.berkeley.edu/modern-semiconductor-devices-for-integrated-circuits-chenming-calvin-hu-2010", use: "Chapter 1 covers everything on this page." }
  - { kind: book, title: "Principles of Semiconductor Devices", by: "Bart Van Zeghbroeck, University of Colorado (free online)", url: "https://truenano.com/PSD20/contents/table%20of%20contents.pdf", use: "More detail on density of states and the Fermi function." }
  - { kind: notes, title: "6.012 lecture notes", by: "MIT", url: "https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/pages/lecture-notes", use: "Lecture 2 is on semiconductor basics." }
---

## The idea

A single atom has sharp energy levels. Bring billions together and each level spreads into a **band**. What matters is the last full band and the next empty one.

- Metal: they overlap, or one is half full. Electrons move freely.
- Insulator: a wide gap. Hardly any electron ever crosses.
- Semiconductor: a gap of about 1 eV. Heat, light or a pinch of impurity can put electrons across.

An electron that crosses leaves an empty seat, a **hole**, and that moves too, like a bubble.

[Pure](#set:show=fill;mat=si;type=i;T=300) [Doped](#set:show=fill;mat=si;type=n;T=300) [Hot](#set:show=fill;mat=si;type=n;T=680)

## BTech level

**Chance that a level is filled:** $f(E)=\dfrac1{1+e^{(E-E_F)/kT}}$. It is one half at the Fermi level $E_F$.

**In equilibrium, always:**

$$np=n_i^2,\qquad n_i\propto T^{3/2}e^{-E_g/2kT}.$$

For silicon at 300 K, $E_g=1.12$ eV and $n_i\approx10^{10}$ per cm³. (Some books, and some GATE papers, use $1.5\times10^{10}$. Use the value given.)

**With doping,** the crystal stays neutral: $n+N_A=p+N_D$. If the net doping is far above $n_i$:

| | Majority | Minority |
|---|---|---|
| n-type | $n\approx N_D-N_A$ | $p=n_i^2/n$ |
| p-type | $p\approx N_A-N_D$ | $n=n_i^2/p$ |

**Where the Fermi level sits:** $E_F-E_i=kT\ln\dfrac n{n_i}$. Up for n-type, down for p-type.

**Direct and indirect gaps.** Light carries energy but almost no momentum. If the bottom of the conduction band sits right above the top of the valence band (GaAs, GaN, InP), an electron can fall and give a photon. In silicon and germanium it needs a vibration as well, which is rare.

Wavelength: $\lambda\,(\text{nm})=\dfrac{1240}{E_g\,(\text{eV})}$.

## Master's level

$$n=N_c\,e^{-(E_c-E_F)/kT},\qquad p=N_v\,e^{-(E_F-E_v)/kT},\qquad N_c=2\left(\frac{2\pi m_n^*kT}{h^2}\right)^{3/2}$$

These need $E_F$ to be at least $3kT$ away from the band edges.

**Three temperature ranges** for doped silicon: at very low temperature the donors keep their electrons (freeze-out). In the middle $n=N_D$ (extrinsic). When hot, $n\approx n_i$ (intrinsic). Devices are used in the middle range. A wide gap, as in SiC or GaN, moves the end of it far up.

**Effective mass** packs the effect of the crystal into one number: $m^*=\hbar^2\left/\dfrac{d^2E}{dk^2}\right.$. A sharply curved band means a light, fast carrier.

**Intrinsic level:** $E_i=\dfrac{E_c+E_v}2+\dfrac34kT\ln\dfrac{m_p^*}{m_n^*}$, very close to mid-gap.

**Where bands come from.** Two atoms split each level in two, as two coupled pendulums get two frequencies. N atoms give N levels, so close together that they act as one band. The gap is what is left between.

[Bring atoms together and watch bands appear](#lab:lab-atoms)

[One atom](#set@lab-atoms:n=1;d=0.4) [Six atoms](#set@lab-atoms:n=6;d=0.25) [Squeezed: a metal](#set@lab-atoms:n=20;d=0.18)

## PhD refresher

- Bands come from Bloch's theorem: $\psi=u_k(r)e^{ik\cdot r}$. Gaps open where waves reflect from the lattice, at the zone edge.
- Above about $10^{18}$ per cm³ use Fermi–Dirac integrals. $np=n_i^2$ then fails, and gap narrowing raises the effective $n_i$. That is what limits emitter efficiency.
- Varshni: $E_g(T)=E_g(0)-\dfrac{\alpha T^2}{T+\beta}$, with 1.17 eV, $4.73\times10^{-4}$ eV/K and 636 K for silicon. The drawing keeps the gap constant.
- Dimensions change the density of states: $\sqrt E$ in bulk, steps in a well, spikes in a wire, single levels in a dot.

## Shortcuts

- **np = nᵢ², always, in equilibrium.** Know one, have the other.
- **60 meV per factor of ten.** Doping of $10^{16}$ is six tens above $n_i$, so $E_F-E_i=6\times60=360$ meV. No logarithm needed.
- **Donors in, Fermi level up.** Acceptors, down. Hotter, back to the middle.
- **nᵢ of silicon doubles about every 11 °C** near room temperature.
- **1240 ÷ gap in eV = wavelength in nm.**

## Worked example

Silicon is doped with $10^{16}$ donors per cm³ at 300 K. Find $n$, $p$ and the position of the Fermi level.

1. $n=10^{16}$ per cm³.
2. $p=\dfrac{(10^{10})^2}{10^{16}}=10^4$ per cm³. Twelve powers of ten fewer.
3. $E_F-E_i=0.02585\times\ln10^6=$ **0.357 eV** above the middle of the gap.

[Check it](#set:show=fill;mat=si;type=n;N=1e16;T=300)

## Practice

Silicon holds $5\times10^{16}$ donors and $2\times10^{16}$ acceptors per cm³. Find $n$ and $p$. What wavelength does GaAs, with a gap of 1.42 eV, emit?

<details>
<summary>Show the answer</summary>

Acceptors swallow an equal number of donor electrons: $n=3\times10^{16}$ per cm³, and $p=\dfrac{10^{20}}{3\times10^{16}}=$ **3.33 × 10³** per cm³.

$\lambda=\dfrac{1239.8}{1.42}=$ **873 nm**, in the infrared.

</details>

## Where people slip

- **"Doping adds charge."** The crystal stays neutral. Each donor that gives an electron is left as a fixed positive ion.
- **Using $n=N_D$ when hot or lightly doped.** Then solve $n^2-(N_D-N_A)n-n_i^2=0$.
- **Forgetting that minority density falls** as you dope more. $np$ stays fixed.
