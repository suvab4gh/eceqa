---
title: The MOSFET
section: 3
year: 2
goal: Billions of these switch inside every chip. A voltage on the gate creates the path that current flows through.
needs: [pn-junction]
covers: [MOSFET, MOSFET scaling]
drawing: A block of p-type silicon with blue n-type source and drain regions and an amber gate above. When the gate voltage passes the threshold a blue channel forms under the gate, and electrons move along it from source to drain.
story:
  - say: "Two pockets of n-type silicon in a p-type block. Between them there is no path for electrons. The transistor is off."
    set: { vgs: 0, vds: 0.1, vth: 0.7, lambda: 0 }
    view: start
  - say: "Raise the gate. Past the threshold, its field pulls electrons to the surface, and a thin conducting channel appears."
    set: { vgs: 2 }
    view: channel
  - say: "A small drain voltage pushes electrons along it. The channel is nearly even, so it acts as a resistor: twice the voltage, twice the current."
    set: { vds: 0.4 }
  - say: "More drain voltage. Near the drain, the gate has less grip, so the channel thins there. The current curve starts to bend."
    set: { vds: 1 }
  - say: "At VDS = VGS − Vth the channel closes at the drain end. More drain voltage no longer adds current. This flat part is saturation."
    set: { vds: 2.4 }
  - say: "Now only the gate controls the current. That is what lets a transistor amplify."
    set: { vgs: 2.7 }
    view: start
gate:
  - year: 2024
    q: 64
    asks: "An NMOS with µnCox(W/L) = 50 µA/V² carries 5 µA in the linear region at VDS = 0.1 V. The gate voltage is kept the same and VDS is raised to 1.5 V. Find the transconductance in µA/V."
    solve: "5 = 50(0.1 Vov − 0.1²/2) gives Vov = 1.05 V. At 1.5 V the drain voltage is above Vov, so the device is saturated and gm = 50 × 1.05 = 52.5 µA/V."
    key: "52.40 to 52.60"
sources:
  - { kind: book, title: "Modern Semiconductor Devices for Integrated Circuits, chapters 5 to 7", by: "Chenming Hu, UC Berkeley (free from the author)", url: "https://www.chu.berkeley.edu/modern-semiconductor-devices-for-integrated-circuits-chenming-calvin-hu-2010", use: "From the MOS capacitor to modern short-channel devices, by one of the inventors of the FinFET." }
  - { kind: course, title: "Semiconductor Devices and Circuits, weeks 8 to 10", by: "Sanjiv Sambandan, IISc (NPTEL)", url: "https://archive.nptel.ac.in/courses/108108112", use: "Lectures on the MOS capacitor and MOSFET I–V, on video." }
  - { kind: notes, title: "6.012 lecture notes, from L7 on", by: "MIT OpenCourseWare", url: "https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/pages/lecture-notes", use: "MOS electrostatics, then the I–V curves, slide by slide." }
  - { kind: paper, title: "Design of Ion-Implanted MOSFET's with Very Small Physical Dimensions", by: "Robert H. Dennard and others, 1974", url: "https://www.nationalacademies.org/read/12980/chapter/13", use: "The scaling rules the industry followed for decades, reprinted in full." }
---

## The idea

A MOSFET is a tap for electrons. The gate sits on a thin insulator, so no steady current flows into it. Its *field* does the work: enough positive voltage pulls electrons to the silicon surface and joins the source to the drain.

Remember one quantity, the **overdrive** $V_{OV} = V_{GS}-V_{th}$. It is how far you are past the point where the channel first forms. Everything else is written in terms of it.

[Off](#set:vgs=0.4;vds=1) [Linear](#set:vgs=2;vds=0.3) [Saturated](#set:vgs=2;vds=2.4)

## BTech level

With $k_n = \mu_nC_{ox}\dfrac WL$ (200 µA/V² in the drawing), an n-channel MOSFET has three regions:

| Region | When | Drain current |
|---|---|---|
| Off | $V_{GS}<V_{th}$ | about 0 |
| Linear | $V_{DS}<V_{OV}$ | $k_n\left(V_{OV}V_{DS}-\tfrac12V_{DS}^2\right)$ |
| Saturation | $V_{DS}\ge V_{OV}$ | $\tfrac12k_nV_{OV}^2$ |

**Always find the region first.** Compare $V_{DS}$ with $V_{OV}$, then choose the formula. The two agree where they meet.

**Why does the channel taper?** At a point where the channel has already risen to a voltage $V$, the gate has only $V_{OV}-V$ left to hold electrons with. At the drain end that is $V_{OV}-V_{DS}$. When it reaches zero, the channel is *pinched off*.

Electrons still get across. At the pinch-off point they are swept through the empty region into the drain by a strong field.

**Transconductance** says how strongly the gate controls the current: $g_m = \partial I_D/\partial V_{GS} = k_nV_{OV}$ in saturation.

**Find your region before choosing a formula.** Two lines divide the map: is there a channel, and has it pinched off?

[A map of the three regions](#lab:lab-mos-map)

[Cut-off](#set@lab-mos-map:g=0.5;d=1) [Triode](#set@lab-mos-map:g=2.5;d=0.4) [Saturation](#set@lab-mos-map:g=1.5;d=2)

## Master's level

The square law comes from adding up the channel from source to drain. The same current crosses every point:

$$I_D\,dx = W\mu_nC_{ox}\bigl(V_{GS}-V_{th}-V(x)\bigr)dV .$$

This is the **gradual-channel approximation**. It assumes that the field along the channel changes much more slowly than the field across it, which fails near pinch-off. In the drawing the electrons are spaced by this result: they crowd at the source, and thin out and speed up towards the drain.

What the simple law leaves out:

- **Channel-length modulation.** The pinch-off point moves back as $V_{DS}$ rises: $I_D\to I_D(1+\lambda V_{DS})$, and $r_o\approx1/\lambda I_D$. [Turn it on](#set:vgs=2;vds=2;lambda=0.1)
- **Body effect.** $V_{th} = V_{t0}+\gamma\left(\sqrt{2\phi_F+V_{SB}}-\sqrt{2\phi_F}\right)$.
- **Subthreshold conduction.** Below $V_{th}$ the current does not stop. It falls exponentially, at best ten times for every 60 mV at room temperature.
- **Velocity saturation.** In short channels electrons reach a top speed of about $10^7$ cm/s, and $I_D$ grows closer to $V_{OV}$ than to $V_{OV}^2$.

**Scaling.** Dennard's rule: divide every length and voltage by $\kappa$ and multiply doping by $\kappa$. The field stays the same, delay falls by $\kappa$, power per device falls by $\kappa^2$, and power per area does not change. It ended when $V_{th}$ could not be lowered any further without too much subthreshold leakage.

## PhD refresher

- Charge-sheet view: the current is a drift part, $\mu\frac WL\int Q_i\,d\psi_s$, plus a diffusion part, $\mu\frac WLV_T\,\Delta Q_i$, valid from weak to strong inversion. The square law is its strong-inversion limit with the bulk charge held constant. Letting the bulk charge vary gives $V_{DS,sat} = V_{OV}/m$ with $m = 1+C_{dep}/C_{ox}$.
- Subthreshold swing $S = mV_T\ln10$, so 59.5 mV per decade is the thermal limit at 300 K for any barrier-controlled device. Tunnel FETs and negative-capacitance gates try to get round it.
- Electrostatic control: the scale length for a thin body with a single gate is $\sqrt{(\varepsilon_{si}/\varepsilon_{ox})\,t_{si}t_{ox}}$, and it is smaller for double, tri- and all-round gates. Hence FinFETs and nanosheets. Keep the gate length at several scale lengths.
- In the quasi-ballistic limit, $I_D = W Q_i(0)\,v_{inj}\,\dfrac{1-r}{1+r}$. The current is set by injection at the top of the source barrier, not by drift along the channel.

## Shortcuts

- **Gate tied to drain → always in saturation** (if it conducts at all).
- **Saturation:** $V_{DS}\ge V_{OV}$. Current $\tfrac12kV_{OV}^2$. Double the overdrive, four times the current.
- **Deep triode:** a resistor of $1/(kV_{OV})$.
- **Two in series, same W and L:** acts as one with 2L. In parallel: one with 2W.
- **PMOS:** turn the picture upside down and use sizes only. Then every NMOS formula works.

## Worked example

An NMOS has $k_n = 200$ µA/V² and $V_{th} = 0.7$ V. Find $I_D$ at $V_{GS} = 2$ V for $V_{DS} = 0.6$ V and for $V_{DS} = 2.4$ V.

1. Overdrive: $V_{OV} = 2-0.7 = 1.3$ V.
2. $V_{DS}=0.6 < 1.3$, so linear: $I_D = 200\,(1.3\times0.6-0.18) = 120$ µA.
3. $V_{DS}=2.4 > 1.3$, so saturated: $I_D = \tfrac12\times200\times1.3^2 = 169$ µA.

**120 µA, then 169 µA.** Four times the drain voltage gave only 41% more current.

[Set the first point](#set:vgs=2;vds=0.6;vth=0.7;lambda=0) [Set the second](#set:vgs=2;vds=2.4;vth=0.7;lambda=0)

## Practice

A saturated MOSFET carries 1 mA at an overdrive of 0.2 V. What is $g_m$? You keep the same current but make $W/L$ four times larger. What is $g_m$ now?

<details>
<summary>Show the answer</summary>

In saturation $g_m = 2I_D/V_{OV} = 2\times1/0.2 =$ **10 mS**. At the same current, four times $W/L$ halves the overdrive to 0.1 V, so $g_m =$ **20 mS**.

</details>

## Where people slip

- **"Saturation" means different things for a MOSFET and a BJT.** A saturated MOSFET is ready to amplify. A saturated BJT is a closed switch.
- **Thinking pinch-off stops the current.** It stops the current from *growing*.
- **Comparing $V_{DS}$ with $V_{GS}$.** Compare it with $V_{GS}-V_{th}$.
