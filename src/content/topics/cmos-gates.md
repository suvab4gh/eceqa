---
title: Boolean algebra and CMOS gates
section: 5
year: 2
goal: A gate is two networks of switches, one to the supply and one to ground, that are never on together. Its logic, its speed and its power all follow from that picture.
needs: [mosfet, karnaugh-map, rlc-transients]
covers: [Boolean algebra, Logic gates in static CMOS, Propagation delay]
drawing: An inverter, NAND or NOR gate made of transistors, with the ones that are on in colour. Below, how its output rises or falls, and how delay grows with the load.
story:
  - say: "A = 1 turns the lower switch on and the upper one off. The output is pulled to ground. One input, two switches, always opposite."
    set: { g: inv, A: true, cl: 20, w: 2 }
  - say: "NAND: two switches in a row below, two side by side above. The output is low only if both lower ones are on."
    set: { g: nand, A: true, B: true, cl: 20, w: 2 }
  - say: "Turn one input off. The path down is broken, a path up opens, and the load charges through it like any RC circuit."
    set: { g: nand, A: true, B: false, cl: 20, w: 2 }
  - say: "NOR turns it round: the two slow PMOS are now in a row. It rises half as fast. That is why chips are built mostly from NANDs."
    set: { g: nor, A: false, B: false, cl: 20, w: 2 }
sources:
  - { kind: course, title: "6.004, unit 3: CMOS", by: "MIT", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c3/c3s1/", use: "CMOS gates, their complements and their timing." }
  - { kind: course, title: "6.004, unit 8: Design tradeoffs", by: "MIT", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c8/c8s1", use: "Power, speed and area." }
  - { kind: book, title: "Modern Semiconductor Devices for Integrated Circuits", by: "Chenming Hu, UC Berkeley (free online)", url: "https://www.chu.berkeley.edu/modern-semiconductor-devices-for-integrated-circuits-chenming-calvin-hu-2010", use: "Chapters 6 and 7: the transistor as a switch, and what scaling did to it." }
---

## The idea

An NMOS is a switch that closes on 1 and is good at pulling *down*. A PMOS closes on 0 and is good at pulling *up*. Use NMOS below, PMOS above, and wire the two networks as opposites:

> **in series below ⇔ in parallel above**

Then exactly one network conducts for any input. The output is always driven, and no current flows at rest.

[Inverter](#set:g=inv;A=true) [NAND](#set:g=nand;A=true;B=true) [NOR](#set:g=nor;A=false;B=false)

De Morgan is the same sentence in algebra: $\overline{AB}=\bar A+\bar B$. *Series* is AND, *parallel* is OR, and turning a network over swaps them.

## BTech level

**Boolean algebra, the useful part:**

| Law | AND form | OR form |
|---|---|---|
| Identity | $A\cdot1=A$ | $A+0=A$ |
| Null | $A\cdot0=0$ | $A+1=1$ |
| Same | $AA=A$ | $A+A=A$ |
| Opposite | $A\bar A=0$ | $A+\bar A=1$ |
| Absorb | $A(A+B)=A$ | $A+AB=A$ |
| Simplify | $A(\bar A+B)=AB$ | $A+\bar AB=A+B$ |
| De Morgan | $\overline{AB}=\bar A+\bar B$ | $\overline{A+B}=\bar A\,\bar B$ |

The right column is the left one with AND and OR, 0 and 1 swapped. This **duality** halves what you must remember.

**From a function to transistors.** Write the output as $\overline{f}$. Build $f$ from NMOS below: AND in series, OR in parallel. Turn it over for the PMOS. Every single stage *inverts*. An AND needs a NAND and an inverter: 6 transistors against 4.

**Delay.** The path that is on is a resistor, the load a capacitor:

$$t_{pd}=0.69\,RC_L$$

$R$ depends on the inputs, so quote the worst case. Series transistors add.

**Is it still digital if the input is a little off?** The curve of output against input is flat at both ends and steep in the middle. The flat parts are where noise dies.

[The inverter’s curve, and its noise margins](#lab:lab-vtc)

[Balanced](#set@lab-vtc:r=1) [Weak PMOS](#set@lab-vtc:r=0.25) [Strong PMOS](#set@lab-vtc:r=4)

$V_M=\dfrac{V_{DD}}2$ if PMOS and NMOS are equally strong. PMOS carriers are slower, so it is made about twice as wide.

## Master's level

**Power.** Each rise takes $C_LV_{DD}^2$ from the supply. Half heats the PMOS, half is stored and then heats the NMOS, *whatever their resistance*:

$$P=\alpha C_LV_{DD}^2f\ +\ V_{DD}I_{leak}.$$

Voltage counts twice. That is why it was lowered for thirty years, until leakage below threshold stopped it.

**Driving a big load.** A small inverter cannot drive a pin. A huge one cannot be driven. So use a row of growing ones. How many?

[Best chain for a large load](#lab:lab-fanout)

[One alone](#set@lab-fanout:F=1000;N=1) [Three](#set@lab-fanout:F=1000;N=3) [Five: best](#set@lab-fanout:F=1000;N=5) [Ten: too many](#set@lab-fanout:F=1000;N=10)

Let every stage carry the same effort, about 4. This is **logical effort**: a gate's delay is $gh+p$, where $g$ says how much worse than an inverter it is at driving. NAND2 has $g=\tfrac43$, NOR2 $\tfrac53$.

## PhD refresher

- Path delay is least when each stage has effort $\hat f=(GBH)^{1/N}$. The best number of stages is about $\log_4(GBH)$.
- With $R\propto\dfrac{V_{DD}}{(V_{DD}-V_T)^\alpha}$, energy–delay is lowest near $V_{DD}\approx3V_T$ for $\alpha=2$, and moves towards $2V_T$ as $\alpha$ falls to 1.3.
- Lowest energy per operation lies *below* threshold, near 0.3 V, where leakage per slowed cycle equals switching energy.
- Landauer's bound is $kT\ln2\approx3\times10^{-21}$ J per erased bit. A modern gate spends some ten thousand times more.

## Shortcuts

- **Series below, parallel above.** Draw one network and turn it over.
- **Count:** $n$-input NAND or NOR has $2n$ transistors.
- **Any function from NAND alone,** or NOR alone. XOR from four NANDs.
- **XOR facts:** $A\oplus0=A$, $A\oplus1=\bar A$, $A\oplus A=0$. A controlled inverter.
- **Prove an identity** by its truth table or by areas, never by cancelling. There is no subtraction in Boolean algebra.
- **NAND is fast to rise, NOR is fast to fall.** The parallel side is quick.

## Worked example

An NMOS has 10 kΩ. PMOS are twice as wide, so also 10 kΩ. A 2-input NAND and a 2-input NOR each drive 20 fF. Find their worst delays.

1. NAND falls through two in series: $0.693\times20\text{k}\times20\text{f}=$ **277 ps**. It rises through one: 139 ps.
2. NOR rises through two in series, also 277 ps, and falls in 139 ps.
3. But NOR's PMOS are already twice as wide. To make it equal costs 4× width, against 2× for the NAND. That is the case for NAND.

## Practice

Simplify $F=AB+A(B+C)+B(B+C)$.

<details>
<summary>Show the answer</summary>

$AB+AB+AC+B+BC$. $B$ absorbs $AB$ and $BC$, leaving **$B+AC$**.

</details>

## Where people slip

- **PMOS below and NMOS above.** Each then stops a threshold short, and the levels are no longer full.
- **"An on gate uses no power because no current flows."** True at rest. It pays at every change.
- **Cancelling:** $A+B=A+C$ does *not* give $B=C$.
