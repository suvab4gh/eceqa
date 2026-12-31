---
title: Node analysis, superposition, Thevenin and Norton
section: 2
year: 1
goal: However large a linear circuit is, any two of its terminals behave like one source and one resistor. This page shows why, and how to find them.
needs: [linear-systems]
covers: [Node and mesh analysis, Superposition, "Thevenin's theorem", "Norton's theorem", Reciprocity]
drawing: A circuit with two sources and a load between them. Dots move along the wires at a speed set by the current. You can switch each source off, or swap the whole circuit for its Thevenin or Norton twin. Below, the line of voltages and currents the circuit allows, crossed by the load's own line.
story:
  - say: "Two sources feed one load. The dots show the current. The question is always the same: what is the voltage at the middle node?"
    set: { show: full, on: both, v1: 10, v2: 5, rl: 2.8 }
  - say: "Switch V₂ off, which means replacing it by a wire. V₁ alone gives the load 4.2 V."
    set: { show: full, on: one, v1: 10, v2: 5, rl: 2.8 }
  - say: "Now V₂ alone gives 1.4 V. Add the two and you get 5.6 V, the full answer. That is superposition."
    set: { show: full, on: two, v1: 10, v2: 5, rl: 2.8 }
  - say: "Replace everything except the load by one source and one resistor. The load cannot tell the difference: still 5.6 V and 2 mA."
    set: { show: thevenin, v1: 10, v2: 5, rl: 2.8 }
  - say: "Norton's version uses a current source with the same resistor beside it. The blue line on the chart has not moved at all."
    set: { show: norton, v1: 10, v2: 5, rl: 2.8 }
sources:
  - { kind: video, title: "Lecture 2: Basic circuit analysis method", by: "Anant Agarwal, MIT", url: "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/resources/lecture-2", use: "KCL, KVL and the node method." }
  - { kind: video, title: "Lecture 3: Superposition, Thévenin and Norton", by: "Anant Agarwal, MIT", url: "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/resources/lecture-3", use: "The same three ideas on one running example." }
---

## The idea

Charge does not pile up at a node, so the currents leaving it add to zero. Write that for each node and you have [linear equations](../linear-systems/). Everything else on this page follows from the word *linear*: causes add, so you may take them one at a time, and any pair of terminals must show a straight line of voltage against current. A straight line needs only two numbers.

[The real circuit](#set:show=full;on=both) [Thevenin](#set:show=thevenin) [Norton](#set:show=norton)

## BTech level

**Node analysis.** Pick a ground. At every other node write *sum of (this voltage − neighbour) ÷ resistance = current pushed in*. If a voltage source joins two nodes, draw one loop round both (a supernode) and add the equation the source gives.

**Mesh analysis.** Give each window a circulating current and add the voltages round it. If a current source sits between two windows, go round both (a supermesh).

**Superposition.** Keep one independent source and switch the others off: *voltage source → wire, current source → gap*. Solve, repeat, add. Dependent sources always stay on.

**Thevenin and Norton.**

- $V_{th}$ is the voltage with nothing connected.
- $I_N$ is the current through a wire across the terminals.
- $R_{th}=V_{th}/I_N$. It is also the resistance you see with the independent sources off.
- If there are dependent sources, put a 1 A test current in and read the voltage.

**Reciprocity.** In a circuit of only R, L, C and transformers, a source at A that causes a current at B would cause the same current at A if moved to B.

## Master's level

Node analysis in matrix form is $\mathbf{Gv}=\mathbf i$. The entry $G_{kk}$ is the sum of the conductances at node $k$, and $G_{jk}$ is minus the one between $j$ and $k$. The matrix is symmetric when there are no dependent sources. That symmetry is reciprocity, because then $\mathbf G^{-1}$ is symmetric too.

Circuit simulators use *modified* nodal analysis, which adds the currents of voltage sources as extra unknowns. For a nonlinear device they replace it at each step by its tangent line, which is a Norton twin, and repeat until it settles.

**Limits.** Superposition gives voltages and currents, never powers: $(a+b)^2\ne a^2+b^2$. A Thevenin twin is right for the load, but not for the heat inside the original circuit.

**Reciprocity, tested.** Move the battery to the other side and the meter to where the battery was. The reading does not change, though every other current does.

[Swap the source and the meter](#lab:lab-reciprocity)

[Source on the left](#set@lab-reciprocity:side=left) [Source on the right](#set@lab-reciprocity:side=right)

## PhD refresher

- Tellegen: $\sum v_ki_k=0$ over all branches, for any voltages that obey KVL and any currents that obey KCL, even from two different circuits with the same graph. Reciprocity and the adjoint method for sensitivities both follow from it.
- $R_{th}$ can be negative or absent with dependent sources. If the terminals fix neither voltage nor current, no twin exists.
- For noise, Thevenin works on spectra: the open-circuit noise of a passive one-port is $4kT\,\mathrm{Re}\,Z(f)$ (Nyquist).

## Shortcuts

- **Voltage source off = wire. Current source off = gap.**
- **Millman:** sources through resistors into one node give $V=\dfrac{\sum V_k/R_k}{\sum1/R_k}$. It is one node equation, solved once and for all.
- **Balanced bridge** ($R_1/R_2=R_3/R_4$): no current in the middle, so remove that branch.
- **$R_{th}$ with dependent sources:** open-circuit voltage ÷ short-circuit current. Always works.
- **Nodes or meshes?** Count unknowns: nodes − 1 against windows. Take the smaller.

## Worked example

$V_1=10$ V through 2 kΩ and $V_2=5$ V through 3 kΩ meet at a node. The load is 2.8 kΩ. Find its voltage.

1. **Open circuit.** $\dfrac{V-10}2+\dfrac{V-5}3=0$ gives $V_{th}=$ **8 V**.
2. **Sources off.** $R_{th}=2\parallel3=1.2$ kΩ.
3. **Load.** $V=8\times\dfrac{2.8}{1.2+2.8}=$ **5.6 V**, and $I=$ **2 mA**.

Check by superposition: $V_1$ alone gives 4.2 V and $V_2$ alone gives 1.4 V.

## Practice

A 12 V source feeds 6 kΩ in series, then 3 kΩ to ground. Find the Thevenin twin across the 3 kΩ, and the largest power any load could take from it.

<details>
<summary>Show the answer</summary>

$V_{th}=12\times\dfrac39=4$ V and $R_{th}=6\parallel3=2$ kΩ.

The largest power is $\dfrac{V_{th}^2}{4R_{th}}=\dfrac{16}{8000}=$ **2 mW**, into a 2 kΩ load.

</details>

## Where people slip

- **Switching off dependent sources.** They follow another voltage or current. Leave them on.
- **Adding powers in superposition.** Add voltages first, then find the power.
- **Taking $R_{th}$ with the load still connected.** Remove it first.
