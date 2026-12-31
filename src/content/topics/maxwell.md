---
title: Maxwell’s equations
section: 8
year: 3
goal: Four sentences behind every wire, motor, antenna and ray of light. Two say where fields begin. Two say how each field makes the other. Together they make waves.
needs: [div-curl, surfaces, line-integrals]
covers: [Differential and integral forms, Boundary conditions, Wave equation, Poynting vector]
drawing: Four scenes, one for each law. Blue arrows are electric, red ones magnetic. An amber ball or loop marks where the law is counted.
story:
  - say: "Electric lines start on charge. Put any closed surface round it and count the lines going out. Make it larger: the field is weaker, the area larger, the count the same."
    set: { law: gauss, r: 1.2 }
    view: start
  - say: "Magnetic lines never start or end. Whatever ball you draw, as many go in as come out. There is no magnetic charge. Cut a magnet, and you get two magnets."
    set: { law: magnet, r: 1.2 }
  - say: "Let a magnetic field change. An electric field appears round it, in rings. Put a wire there and current flows. Every generator and transformer lives on this."
    set: { law: faraday, r: 1.2 }
    view: start
  - say: "A current has rings of magnetic field round it. But look at the gap: no charge crosses it, and the rings are still there. The changing electric field makes them."
    set: { law: ampere, r: 1.2 }
    view: side
sources:
  - { kind: book, title: "Electromagnetics, Volume 1", by: "Steven W. Ellingson, Virginia Tech (free, CC BY-SA)", url: "https://doi.org/10.21061/electromagnetics-vol-1", use: "The four laws one by one, then waves. Free, with worked examples." }
  - { kind: book, title: "Electromagnetics and Applications", by: "David Staelin, MIT (free online)", url: "https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/pages/readings/", use: "Chapter 2: Maxwell's equations, boundary conditions and power." }
  - { kind: book, title: "Electromagnetics, Volume 2", by: "Steven W. Ellingson, Virginia Tech (free)", url: "https://doi.org/10.21061/electromagnetics-vol-2", use: "Continues where volume 1 ends." }
---

## The idea

Before 1865 electricity and magnetism had separate rules. Maxwell put them side by side and saw that one was incomplete. He added a single term. Out of the four came a wave, with a speed that could be worked out from two laboratory numbers. It was the speed of light.

[Charge](#set:law=gauss) [No magnetic charge](#set:law=magnet) [Changing B](#set:law=faraday) [Current and changing E](#set:law=ampere)

## BTech level

| At a point | Over a region | In words |
|---|---|---|
| $\nabla\cdot\mathbf D=\rho$ | $\oint\mathbf D\cdot d\mathbf S=Q$ | lines of $\mathbf D$ start on charge |
| $\nabla\cdot\mathbf B=0$ | $\oint\mathbf B\cdot d\mathbf S=0$ | lines of $\mathbf B$ have no ends |
| $\nabla\times\mathbf E=-\dfrac{\partial\mathbf B}{\partial t}$ | $\oint\mathbf E\cdot d\mathbf l=-\dfrac d{dt}\int\mathbf B\cdot d\mathbf S$ | changing $\mathbf B$ makes rings of $\mathbf E$ |
| $\nabla\times\mathbf H=\mathbf J+\dfrac{\partial\mathbf D}{\partial t}$ | $\oint\mathbf H\cdot d\mathbf l=I+\dfrac d{dt}\int\mathbf D\cdot d\mathbf S$ | current, or changing $\mathbf D$, makes rings of $\mathbf H$ |

The two columns say the same. Gauss's theorem turns a divergence into a surface, Stokes' turns a curl into a loop. In matter $\mathbf D=\epsilon\mathbf E$, $\mathbf B=\mu\mathbf H$, $\mathbf J=\sigma\mathbf E$.

**Why the extra term?** Take the divergence of the last law. The left side is always zero. Without $\partial\mathbf D/\partial t$, no charge could ever pile up anywhere, and a capacitor could not charge. With it, you get $\nabla\cdot\mathbf J=-\dfrac{\partial\rho}{\partial t}$: charge is conserved.

**Boundaries.** Use a flat box and a thin loop across the surface, and shrink them:

$$E_{t1}=E_{t2},\qquad D_{n1}-D_{n2}=\rho_s,\qquad H_{t1}-H_{t2}=J_s,\qquad B_{n1}=B_{n2}.$$

[Follow a field line across](#lab:lab-boundary)

[Glass to air](#set@lab-boundary:e1=4;e2=1;a=60) [Air to glass](#set@lab-boundary:e1=1;e2=4;a=30) [No difference](#set@lab-boundary:e1=2;e2=2;a=45)

On a perfect conductor: $\mathbf E$ stands upright on the surface, $\mathbf H$ lies flat in it.

**The wave.** With no charge and no current, take the curl of one curl law and put in the other:

$$\nabla^2\mathbf E=\mu\epsilon\frac{\partial^2\mathbf E}{\partial t^2},\qquad v=\frac1{\sqrt{\mu\epsilon}},\qquad c=\frac1{\sqrt{\mu_0\epsilon_0}}=3\times10^8\text{ m/s}.$$

[Let the two laws run](#lab:lab-curl-wave)

[Empty space](#set@lab-curl-wave:end=open;t=3) [Meets glass](#set@lab-curl-wave:end=glass;t=6.5) [Meets metal](#set@lab-curl-wave:end=metal;t=6)

Where $H$ slopes, $E$ grows. Where $E$ slopes, $H$ grows. In front of the pulse both rise, behind it both fall. That is all "travelling" means.

**Power** flows where $\mathbf E$ and $\mathbf H$ are both:

$$\mathbf S=\mathbf E\times\mathbf H\ \left[\text{W/m}^2\right],\qquad S_{avg}=\tfrac12\operatorname{Re}\left(\mathbf E\times\mathbf H^*\right)=\frac{E_0^2}{2\eta}.$$

## Master's level

**Where does the power in a cable flow?** Not in the copper:

[Power in a coaxial cable](#lab:lab-coax-power)

[Up to twice the wire radius](#set@lab-coax-power:b=3.5;r=2) [All of it](#set@lab-coax-power:b=3.5;r=3.5)

The metal only guides. Real copper takes a trickle from the side, just enough for its own loss.

**Poynting's theorem** is the balance sheet:

$$-\oint\mathbf S\cdot d\mathbf A=\frac d{dt}\int\left(\tfrac12\epsilon E^2+\tfrac12\mu H^2\right)dV+\int\sigma E^2\,dV.$$

What flows in is either stored or turned into heat. Kirchhoff's laws are the special case in which everything is much smaller than a wavelength. The voltage law forgets $\partial\mathbf B/\partial t$ outside the coils, the current law forgets $\partial\mathbf D/\partial t$ outside the capacitors.

**Potentials.** $\mathbf B=\nabla\times\mathbf A$ and $\mathbf E=-\nabla\phi-\dfrac{\partial\mathbf A}{\partial t}$ satisfy two laws at once. The other two become wave equations for $\phi$ and $\mathbf A$, driven by charge and current *as they were* a time $r/c$ ago.

**On a computer.** The drawing above uses Yee's method: $E$ and $H$ on two grids half a step apart, each computed from the other in turn. Time step and cell must obey $\Delta t\le\Delta x/c$ in one dimension (Courant), or the result explodes.

## PhD refresher

- With $F_{\mu\nu}=\partial_\mu A_\nu-\partial_\nu A_\mu$, all four are $\partial_\mu F^{\mu\nu}=\mu_0J^\nu$ and $\partial_{[\lambda}F_{\mu\nu]}=0$. Magnetism is electricity seen from a moving frame.
- Gauge freedom $A_\mu\to A_\mu+\partial_\mu\chi$ is, by Noether's theorem, conservation of charge.
- Uniqueness: fields are fixed by the sources and *either* tangential $\mathbf E$ *or* tangential $\mathbf H$ on the boundary. From this come image theory and Huygens' and Love's equivalent sources.
- Momentum density is $\mathbf S/c^2$. Light presses with $S/c$, twice that on a mirror: the Maxwell stress tensor.
- Duality $(\mathbf E,\mathbf H)\to(\mathbf H,-\mathbf E)$, $\mu\leftrightarrow\epsilon$ gives slots from dipoles and TM from TE.
- Lorentz reciprocity, $\int(\mathbf E_1\cdot\mathbf J_2-\mathbf E_2\cdot\mathbf J_1)dV=0$, is the source of $Z_{12}=Z_{21}$.

## Shortcuts

- **Is it a possible $\mathbf B$?** Its divergence must be zero. Check that first.
- **Is it a possible static $\mathbf E$?** Its curl must be zero.
- **Across a boundary:** $E$ *along* it, $B$ *across* it. Those two never jump.
- **Lines bend by** $\dfrac{\tan\theta_1}{\tan\theta_2}=\dfrac{\epsilon_1}{\epsilon_2}$. In the larger ε, further from the normal.
- **Displacement current in a capacitor** $=C\,dV/dt$. It equals the current in the wire.
- **Symmetry first.** Sphere: $\dfrac Q{4\pi\epsilon r^2}$. Line: $\dfrac\lambda{2\pi\epsilon r}$. Sheet: $\dfrac\sigma{2\epsilon}$.
- **$E$ and $B$ in a wave:** $E=cB$. $E$ over $H$ is 377 Ω.

## Worked example

Sunlight brings 1361 W/m² to the top of the atmosphere. If it were a single plane wave, how large would $E$ and $H$ be?

1. $E_0=\sqrt{2\eta S}=\sqrt{2\times376.7\times1361}=$ **1013 V/m**.
2. $H_0=\dfrac{1013}{376.7}=$ **2.69 A/m**.

## Practice

Two plates of 10 cm² are 1 mm apart in air. A voltage of 100 V peak at 50 MHz lies across them. Find the peak displacement current.

<details>
<summary>Show the answer</summary>

$C=\dfrac{\epsilon_0A}d=\dfrac{8.854\times10^{-12}\times10^{-3}}{10^{-3}}=8.85$ pF. $I=\omega CV=2\pi\times5\times10^7\times8.85\times10^{-12}\times100=$ **0.278 A**. The wire feeding it carries exactly the same.

</details>

## Where people slip

- **"$\mathbf E$ is conservative."** Only while nothing changes. Round a changing flux a voltage depends on the *path*, and two voltmeters on the same two points may differ.
- **"Flux must touch the wire."** Outside a long coil $\mathbf B$ is zero, and the loop round it still feels a voltage.
- **$\mathbf D$ and free charge.** $\mathbf D$ counts only free charge, $\epsilon_0\mathbf E$ counts all of it.
