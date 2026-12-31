---
title: The p-n junction
section: 3
year: 2
goal: Diodes, solar cells, LEDs and every transistor are made of this one boundary. Its barrier decides which way current can go.
needs: [div-curl]
covers: [p-n junction]
drawing: A block of silicon, p-type on the left with red holes and n-type on the right with blue electrons. An amber region at the boundary has no moving carriers. Below it, the energy bands, the electric field and the current.
story:
  - say: "On the left, silicon with spare holes. On the right, silicon with spare electrons. Where they meet, neighbours diffuse across and cancel out."
    set: { va: 0, na: 100000000000000000, nd: 10000000000000000 }
    view: start
  - say: "That leaves a strip with no free carriers, only fixed charged atoms. Look closely: negative ones on the p side, positive ones on the n side."
    view: close
  - say: "Those charges make a field that pushes carriers back. In the band diagram it is a hill. Diffusion and the hill balance, and no current flows."
    view: start
  - say: "Reverse bias makes the hill higher and the empty strip wider. Almost nothing can cross. The junction blocks."
    set: { va: -8 }
  - say: "Forward bias lowers the hill. The number of carriers that can climb it grows exponentially, so a few tenths of a volt turn a trickle into a flood."
    set: { va: 0.65 }
gate:
  - year: 2025
    q: 63
    asks: "An ideal germanium diode has a reverse saturation current of 10 µA at 300 K. What forward voltage gives 100 mA?"
    solve: "V = VT ln(I/I₀ + 1) = 0.02585 × ln(10001) = 0.238 V."
    key: "0.23 to 0.24"
  - year: 2024
    q: 65
    asks: "A solar cell has a photocurrent of 1 mA and gives its greatest power at 0.3 V, with VT = 30 mV. Find the reverse saturation current in nA."
    solve: "I = IL − I₀(e^(V/VT) − 1). Setting d(IV)/dV = 0 gives IL + I₀ = I₀ e^(V/VT)(1 + V/VT). With V/VT = 10, I₀ = 1 mA ÷ (11e¹⁰ − 1) = 4.13 nA."
    key: "4.00 to 4.26"
sources:
  - { kind: book, title: "Modern Semiconductor Devices for Integrated Circuits, chapter 4", by: "Chenming Hu, UC Berkeley (free from the author)", url: "https://www.chu.berkeley.edu/modern-semiconductor-devices-for-integrated-circuits-chenming-calvin-hu-2010", use: "The textbook to read next. Clear, and free chapter by chapter." }
  - { kind: book, title: "Principles of Semiconductor Devices", by: "Bart Van Zeghbroeck, University of Colorado", url: "https://truenano.com/PSD20/contents/table%20of%20contents.pdf", use: "Chapter 4, for the full derivations and the graded junction." }
  - { kind: course, title: "Semiconductor Devices and Circuits, week 6", by: "Sanjiv Sambandan, IISc (NPTEL)", url: "https://archive.nptel.ac.in/courses/108108112", use: "Indian university lectures on video, in the order most BTech courses follow." }
  - { kind: notes, title: "6.012 lecture notes, L4 to L6 and L15", by: "MIT OpenCourseWare", url: "https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/pages/lecture-notes", use: "Slides with the depletion approximation set out step by step." }
  - { kind: paper, title: "The Theory of p-n Junctions in Semiconductors and p-n Junction Transistors", by: "William Shockley, Bell System Technical Journal, 1949", url: "https://vtda.org/pubs/BSTJ/vol28-1949/bstj-vol28-issue03.html", use: "Where the diode equation comes from." }
---

## The idea

P-type silicon has plenty of free holes. N-type has plenty of free electrons. Join them, and each kind spreads into the other side and disappears by recombining. What stays behind are the dopant atoms, which are charged and cannot move.

Those fixed charges set up an electric field across a thin empty strip, the **depletion region**. The field pushes back against any further spreading. The result is a barrier that a voltage from outside can raise or lower.

[No bias](#set:va=0) [Reverse](#set:va=-5) [Forward](#set:va=0.65)

## BTech level

**Barrier height.** In equilibrium the built-in voltage is

$$V_{bi} = \frac{kT}{q}\ln\frac{N_AN_D}{n_i^2}, \qquad \frac{kT}{q} = 25.85\text{ mV at 300 K}.$$

**Width of the depletion region.** An applied voltage $V_A$ (positive for forward) changes the barrier to $V_{bi}-V_A$:

$$W = \sqrt{\frac{2\varepsilon_s}{q}\left(\frac1{N_A}+\frac1{N_D}\right)(V_{bi}-V_A)} .$$

**Which side is wider?** The charges must balance, $N_Ax_p = N_Dx_n$. So the region reaches further into the **lightly doped** side.

[Dope the p side heavily](#set:na=1e18;nd=1e15;va=0) [Now the n side](#set:na=1e15;nd=1e18;va=0)

**Current.** The ideal diode equation is

$$I = I_0\left(e^{V_A/V_T}-1\right).$$

Every extra 60 mV of forward voltage gives about ten times the current.

**Capacitance.** Charge at the two edges of an empty strip is a parallel-plate capacitor, $C_j = \varepsilon_s/W$ per unit area. Reverse bias widens the strip and lowers the capacitance. That is a varactor.

## Master's level

The electrostatics come from Poisson's equation, $\dfrac{dE}{dx} = \dfrac{\rho}{\varepsilon_s}$. Assume that the strip holds only dopant charge and that everything outside is neutral. The field is then a triangle with its peak at the junction:

$$E_{max} = \frac{qN_Dx_n}{\varepsilon_s} = \frac{2(V_{bi}-V_A)}{W} .$$

The area of the triangle is the barrier voltage. When $E_{max}$ gets near $3\times10^5$ V/cm in silicon, the junction breaks down. The figure depends on doping.

The current is set at the **edges** of the strip, not inside it. The law of the junction gives the minority carriers there, $n_p(-x_p) = n_{p0}e^{V_A/V_T}$, and these then diffuse away:

$$J_0 = q\,n_i^2\left(\frac{D_n}{L_nN_A}+\frac{D_p}{L_pN_D}\right).$$

Because $J_0\propto n_i^2$, the more lightly doped side carries most of the injected current, and the leakage rises steeply with temperature.

Real silicon diodes differ from this:

- **Low forward bias:** recombination inside the strip adds a term that goes as $e^{V_A/2V_T}$, so the ideality factor moves towards 2.
- **Reverse bias:** generation in the strip usually far exceeds $J_0$, and it grows with $W$.
- **High current:** high-level injection and series resistance bend the curve over.

**Why the voltage falls when it gets hot.** $V_T$ grows, which should raise it. But leakage grows far faster, and wins. The result, about −2 mV per kelvin, makes a diode a thermometer.

[What heat does to a diode](#lab:lab-diode-heat)

[Cold](#set@lab-diode-heat:T=250) [Hot](#set@lab-diode-heat:T=400)

## PhD refresher

- Validity of the depletion approximation: $W \gg L_D = \sqrt{\varepsilon_sV_T/qN}$. The majority-carrier tails subtract about $2V_T$ from the barrier in $C$–$V$ work: $W^2\propto V_{bi}-V_A-2V_T$.
- Quasi-Fermi levels are flat across the depletion region and split by $qV_A$, so $pn = n_i^2e^{V_A/V_T}$ there. This assumes low-level injection and mobility high enough for the net current to be a small difference between large drift and diffusion terms.
- $1/C_j^2$ against $V_A$ is a straight line for an abrupt one-sided junction; its slope gives the doping. For general profiles $N(W) = \dfrac{2}{q\varepsilon_s}\left[\dfrac{d(1/C^2)}{dV}\right]^{-1}$, resolved to a few Debye lengths.
- Above about $10^{18}$ cm⁻³ Boltzmann statistics and the undoped $n_i$ are no longer good enough. Include Fermi–Dirac statistics and band-gap narrowing.
- This page uses $n_i = 10^{10}$ cm⁻³ and $\varepsilon_r = 11.7$ for silicon at 300 K. Older books use $1.5\times10^{10}$, which lowers $V_{bi}$ by about 21 mV.

## Shortcuts

- **60 mV per ten times the current. 18 mV to double it.**
- **Barrier in your head:** 60 mV × (tens of $N_A$ + tens of $N_D$ − 20). For $10^{17}$ and $10^{16}$: 60 × 13 = 0.78 V.
- **The depletion region lies mostly in the lightly doped side.** Same charge each side, so $N_Ax_p=N_Dx_n$.
- **Width and capacitance:** four times the total voltage → twice the width → half the capacitance.
- **Peak field = 2 × voltage ÷ width.** It is the height of a triangle.

## Worked example

A silicon junction has $N_A = 10^{17}$ and $N_D = 10^{16}$ cm⁻³ at 300 K. Find the built-in voltage, the depletion width with no bias, and the width at 5 V reverse bias.

1. $V_{bi} = 0.02585\,\ln\dfrac{10^{17}\times10^{16}}{10^{20}} = 0.02585\times29.93 = 0.774$ V.
2. $W_0 = \sqrt{\dfrac{2\times1.036\times10^{-12}}{1.602\times10^{-19}}\left(10^{-17}+10^{-16}\right)\times0.774} = 3.32\times10^{-5}$ cm $= 0.332$ µm.
3. The width goes as the square root of the barrier: $W = 0.332\sqrt{\dfrac{5.774}{0.774}} = 0.906$ µm.

**0.774 V, 0.332 µm and 0.906 µm.** Ten elevenths of the strip, 0.302 µm at zero bias, lies in the more lightly doped n side.

[Check on the drawing](#set:na=1e17;nd=1e16;va=-5)

## Practice

A one-sided abrupt junction has $V_{bi} = 0.8$ V and a capacitance of 12 pF at zero bias. What is the capacitance at 2.4 V reverse bias?

<details>
<summary>Show the answer</summary>

The barrier goes from 0.8 V to 3.2 V, which is four times as much. The width doubles, so the capacitance halves: **6 pF**.

</details>

## Where people slip

- **Trying to measure $V_{bi}$ with a voltmeter.** You read zero. The contacts have their own built-in voltages, and round the loop they cancel.
- **Getting the wide side wrong.** The empty strip is wide where doping is *light*.
- **Saying forward bias "narrows the strip, so current flows".** The narrowing is a side effect. The current flows because the barrier is lower.
