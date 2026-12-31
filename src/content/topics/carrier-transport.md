---
title: Drift, diffusion and recombination
section: 3
year: 2
goal: Every current in every chip is one of two things, a push or a spreading out. Add how long carriers live, and you can work out any device.
needs: [energy-bands]
covers: [Diffusion current, Drift current, Mobility and resistivity, Generation and recombination, Poisson and continuity equations]
drawing: A flash of light makes a clump of extra holes in a silicon bar. The clump drifts with the field, spreads out and slowly dies. Below, how many are left, and how mobility falls with doping.
story:
  - say: "A flash of light makes a clump of extra holes at x = 0. With no field they only spread out. Nothing pushes them: this is diffusion."
    set: { E: 0, N: 1000000000000000, tau: 50, t: 4 }
  - say: "Turn on a field. The whole clump now moves along it, while still spreading. That steady movement is drift."
    set: { E: 20, N: 1000000000000000, tau: 50, t: 12 }
  - say: "Some holes meet an electron and vanish. With a short lifetime few of them finish the journey. This is recombination."
    set: { E: 20, N: 1000000000000000, tau: 5, t: 12 }
  - say: "Dope the silicon more. Charged dopant atoms bend the paths of passing carriers, mobility falls, and the clump slows down."
    set: { E: 20, N: 1000000000000000000, tau: 50, t: 12 }
sources:
  - { kind: book, title: "Principles of Semiconductor Devices", by: "Bart Van Zeghbroeck, University of Colorado (free online)", url: "https://truenano.com/PSD20/contents/table%20of%20contents.pdf", use: "Chapter 2: transport, recombination and the continuity equation. The mobility curves here use its fit." }
  - { kind: book, title: "Modern Semiconductor Devices for Integrated Circuits", by: "Chenming Hu, UC Berkeley (free online)", url: "https://www.chu.berkeley.edu/modern-semiconductor-devices-for-integrated-circuits-chenming-calvin-hu-2010", use: "Chapter 2, short and very readable." }
  - { kind: notes, title: "6.012 lecture notes", by: "MIT", url: "https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/pages/lecture-notes", use: "Lecture 3 covers carrier transport." }
---

## The idea

Carriers never stop bouncing about. A field adds a small steady drift on top. A crowd, even with no field, thins out, because more carriers leave a crowded place than enter it. And now and then an electron falls into a hole and both are gone.

[Only spreading](#set:E=0;t=4;tau=50) [Pushed as well](#set:E=20;t=12;tau=50) [Dying early](#set:E=20;t=12;tau=5)

## BTech level

**Drift.** Average speed $v=\mu E$, so

$$J_{drift}=q\,(n\mu_n+p\mu_p)\,E=\sigma E,\qquad\rho=\frac1\sigma.$$

In pure silicon at 300 K, $\mu_n\approx1400$ and $\mu_p\approx470$ cm²/Vs. Doping and heat lower both.

**Diffusion.** From crowded to empty:

$$J_n=+qD_n\frac{dn}{dx},\qquad J_p=-qD_p\frac{dp}{dx}.$$

The signs differ because electrons carry negative charge.

**Einstein's relation** ties the two together: $\dfrac D\mu=\dfrac{kT}q=V_T$. This is no accident. The same collisions that slow the drift also cause the random walk, so a crystal that is easy to drift through is easy to diffuse through.

**Recombination.** Extra minority carriers die off as $\delta p=\delta p(0)\,e^{-t/\tau}$. While they live they wander a **diffusion length** $L=\sqrt{D\tau}$.

**Hall effect.** With a current one way and a magnetic field across it, carriers pile up on one side. The sign of the voltage gives the type, and its size gives the density: $R_H=\dfrac1{qp}$ for holes, $-\dfrac1{qn}$ for electrons.

[Hall effect: which way do they pile up?](#lab:lab-hall)

[Holes](#set@lab-hall:k=p;B=0.8) [Electrons, same field](#set@lab-hall:k=n;B=0.8)

Both kinds are pushed to the *same* side. That is why the voltage changes sign, and why this one measurement can prove that holes behave as positive particles.

## Master's level

**Continuity** is book-keeping for holes in a thin slice: *change = flow in − flow out + made − lost*.

$$\frac{\partial p}{\partial t}=-\frac1q\frac{\partial J_p}{\partial x}+G-\frac{\delta p}{\tau_p}$$

For a small extra crowd of minority carriers in a uniform field this becomes

$$\frac{\partial\delta p}{\partial t}=D_p\frac{\partial^2\delta p}{\partial x^2}-\mu_pE\frac{\partial\delta p}{\partial x}+G_L-\frac{\delta p}{\tau_p}.$$

The large drawing is its answer to one flash. Four special cases cover most exam questions:

| Situation | Solution |
|---|---|
| light switched off, uniform | $\delta p(0)e^{-t/\tau}$ |
| steady light, uniform | $G_L\tau$ |
| steady, injected at one end, long bar | $\delta p(0)e^{-x/L}$ |
| steady, short bar with $\delta p=0$ at the far end | a straight line |

The last two are one curve seen at two scales:

[A long bar gives an exponential, a short bar a straight line](#lab:lab-profiles)

[Transistor base](#set@lab-profiles:w=0.2) [Thick diode](#set@lab-profiles:w=5)

**Poisson** closes the loop: $\dfrac{dE}{dx}=\dfrac q\varepsilon\left(p-n+N_D^+-N_A^-\right)$.

**High field.** Speed stops growing near $10^7$ cm/s in silicon. Short transistors live there.

**Mobility adds up like resistors in parallel:** $\dfrac1\mu=\dfrac1{\mu_{lattice}}+\dfrac1{\mu_{impurity}}$. Each kind of obstacle adds its own rate of collisions, and the worst one wins.

## PhD refresher

- Drift–diffusion is the first two moments of the Boltzmann equation. It misses velocity overshoot and ballistic transport when the channel approaches the mean free path.
- In terms of quasi-Fermi levels, $J_n=n\mu_n\dfrac{dF_n}{dx}$. No slope, no current.
- Shockley–Read–Hall: $U=\dfrac{pn-n_i^2}{\tau_p(n+n_1)+\tau_n(p+p_1)}$. Mid-gap traps kill fastest. Auger grows as $n^2p$ and limits heavily doped emitters. Radiative goes as $Bnp$.
- Ambipolar: electrons and holes made together must move together, with $\mu'=\dfrac{\mu_n\mu_p(n-p)}{n\mu_n+p\mu_p}$. In doped material this reduces to the minority carrier's own mobility, which is why the drawing uses that.

## Shortcuts

- **Silicon at room temperature, 1 Ω cm:** about $5\times10^{15}$ per cm³ if n-type, $1.5\times10^{16}$ if p-type. Holes need three times the doping for the same resistance, because they are about three times slower.
- **Never look up $D$.** It is $\mu/40$, since $V_T\approx1/40$ V.
- **Which case is it?** Compare the bar with $L=\sqrt{D\tau}$. Much shorter: straight line. Much longer: exponential.
- **Steady light, uniform:** the answer is always *rate × lifetime*.

## Worked example

Silicon is doped with $10^{16}$ donors per cm³, where $\mu_n=1184$ cm²/Vs. Find its resistivity, and how far an electron diffuses in 1 µs.

1. $\rho=\dfrac1{qn\mu_n}=\dfrac1{1.602\times10^{-19}\times10^{16}\times1184}=$ **0.527 Ω cm**.
2. $D_n=V_T\mu_n=0.02585\times1184=30.6$ cm²/s.
3. $L=\sqrt{30.6\times10^{-6}}=5.53\times10^{-3}$ cm $=$ **55.3 µm**.

A modern transistor is a thousand times shorter than that, so carriers cross it long before they recombine.

## Practice

Holes fall in a straight line from $10^{17}$ per cm³ to nothing over 2 µm. With $D_p=12$ cm²/s, what current density flows?

<details>
<summary>Show the answer</summary>

$J=qD_p\dfrac{\Delta p}{\Delta x}=1.602\times10^{-19}\times12\times\dfrac{10^{17}}{2\times10^{-4}}=$ **961 A/cm²**, towards the empty side.

</details>

## Where people slip

- **Mixing cm and µm.** Densities are per cm³, so turn every length into cm first.
- **Using majority numbers for minority carriers.** Lifetime, diffusion length and $D$ are those of the *minority* carrier.
- **Signs of diffusion current.** Holes flow downhill and the current goes with them. Electrons flow downhill too, but the current goes the other way.
