---
title: Two-port parameters and star–delta
section: 2
year: 2
goal: A filter, a cable or an amplifier has an input and an output. Four numbers describe all of it, and let you chain blocks without opening them.
needs: [circuit-theorems]
covers: [Two-port parameters, Wye-delta transformation]
drawing: Three resistors between an input port and an output port, drawn either as a star or as the delta that behaves identically. The output port can be left open or shorted, and the current changes to match.
story:
  - say: "Push 1 A into port 1 with port 2 left open. All of it goes down through Rc. The voltages you read now are z₁₁ and z₂₁."
    set: { form: y, port: open, a: 10, b: 20, c: 30 }
  - say: "Short port 2 instead. The current now splits, and port 1 looks smaller. Readings with a short give the y parameters."
    set: { form: y, port: short, a: 10, b: 20, c: 30 }
  - say: "Here is a delta with three different resistors. From outside the ports, no measurement can tell it from the star."
    set: { form: d, port: open, a: 10, b: 20, c: 30 }
  - say: "Make Rc small. Less voltage reaches port 2, so z₂₁ falls: the two ports are now loosely coupled."
    set: { form: y, port: open, a: 10, b: 20, c: 3 }
sources:
  - { kind: video, title: "Lecture 3: Superposition, Thévenin and Norton", by: "Anant Agarwal, MIT", url: "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/resources/lecture-3", use: "The one-port version of the same idea. Get this first." }
  - { kind: book, title: "Electromagnetic Waves and Antennas", by: "Sophocles J. Orfanidis, Rutgers (free online)", url: "https://www.ece.rutgers.edu/~orfanidi/ewa", use: "The chapter on S-parameters begins from Z and ABCD matrices and shows all the conversions." }
---

## The idea

At each port there is one voltage and one current: four quantities. A linear block with no sources inside ties them together with two equations. Choose which two to call causes, and the other two follow. Each choice gives a set of four numbers, and each number can be measured by leaving a port open or shorting it.

[Port 2 open](#set:form=y;port=open) [Port 2 shorted](#set:form=y;port=short) [The delta twin](#set:form=d;port=open)

## BTech level

Currents point *into* both ports.

| Set | Equations | Measure with | Use it for |
|---|---|---|---|
| $z$ | $V_1=z_{11}I_1+z_{12}I_2$, $\;V_2=z_{21}I_1+z_{22}I_2$ | ports open | blocks in series |
| $y$ | $I_1=y_{11}V_1+y_{12}V_2$, $\;I_2=y_{21}V_1+y_{22}V_2$ | ports shorted | blocks in parallel |
| $h$ | $V_1=h_{11}I_1+h_{12}V_2$, $\;I_2=h_{21}I_1+h_{22}V_2$ | one of each | transistors |
| $ABCD$ | $V_1=AV_2-BI_2$, $\;I_1=CV_2-DI_2$ | both | chains |

For a chain, multiply the $ABCD$ matrices in order.

**Reciprocal** (only R, L, C, transformers): $z_{12}=z_{21}$, $\;y_{12}=y_{21}$, $\;h_{12}=-h_{21}$, $\;AD-BC=1$.
**Symmetrical:** also $z_{11}=z_{22}$, or $A=D$.

For a star (T) of $R_a,R_b,R_c$: $z_{11}=R_a+R_c$, $\;z_{22}=R_b+R_c$, $\;z_{12}=z_{21}=R_c$.

**Star to delta.** Each delta resistor is *the sum of all products in pairs, over the opposite star resistor*:

$$R_{ab}=\frac{R_aR_b+R_bR_c+R_cR_a}{R_c}.$$

**Delta to star.** Each star resistor is *the two delta resistors that touch its corner, multiplied, over the sum of all three*:

$$R_a=\frac{R_{ab}R_{ac}}{R_{ab}+R_{bc}+R_{ac}}.$$

With three equal ones, $R_\Delta=3R_Y$.

## Master's level

$[y]=[z]^{-1}$, so if $\det z=0$ there is no $y$ set. A single series resistor has no $z$ set, and a single shunt resistor has no $y$ set.

**With source and load attached:** $Z_{in}=z_{11}-\dfrac{z_{12}z_{21}}{z_{22}+Z_L}$. The second term is how the load shows through. If $z_{12}=0$ the block is **unilateral**: the input does not feel the load.

A transmission line of length $l$ is a two-port with $A=D=\cosh\gamma l$, $B=Z_0\sinh\gamma l$, $C=\sinh\gamma l/Z_0$. Cascading lines and lumped parts is then just matrix multiplication.

At microwave frequencies good opens and shorts are hard to make, so [S-parameters](../transmission-line/) are measured with matched loads instead.

**Chain many small blocks.** The near end soon stops caring what is at the far end, and settles at one value, $Z_0$. That is exactly how a cable gets its characteristic impedance.

[A chain of two-ports](#lab:lab-ladder)

[2 sections, open](#set@lab-ladder:n=2;e=open) [2 sections, shorted](#set@lab-ladder:n=2;e=short) [10 sections](#set@lab-ladder:n=10;e=open)

## PhD refresher

- Passive: $\mathbf Z+\mathbf Z^\dagger\succeq0$ at every real frequency. Lossless: equal to zero.
- Unconditional stability of an active two-port: $K=\dfrac{2\operatorname{Re}y_{11}\operatorname{Re}y_{22}-\operatorname{Re}(y_{12}y_{21})}{\lvert y_{12}y_{21}\rvert}>1$ with both real parts positive.
- Joining blocks in series or parallel is only valid if the port condition (equal current in and out of each port) still holds after joining. Brune's test checks it.
- Star–delta is Gaussian elimination of one node (Kron reduction). With more than three arms, star to mesh always exists, but mesh to star usually does not.

## Shortcuts

- **Which set to use?** Series–series → add $z$. Parallel–parallel → add $y$. Chain → multiply $ABCD$.
- **Star to delta: multiply up, divide by the opposite.** Equal arms: times 3. Capacitors go the other way, because they add like conductances.
- **Read $z$ off a T at sight:** the shared leg is $z_{12}$. **Read $y$ off a Π:** the bridge is $-y_{12}$.
- **Reciprocal check:** $AD-BC=1$. If not, there is a dependent source or a mistake.

## Worked example

A star has $R_a=10$, $R_b=20$, $R_c=30$ Ω. Find $z$, $ABCD$ and the delta.

1. $z_{11}=40$, $z_{22}=50$, $z_{12}=z_{21}=30$ Ω. $\det z=2000-900=1100$.
2. $A=\dfrac{z_{11}}{z_{21}}=1.333$, $\;B=\dfrac{\det z}{z_{21}}=$ **36.7 Ω**, $\;C=\dfrac1{z_{21}}=33.3$ mS, $\;D=\dfrac{z_{22}}{z_{21}}=1.667$. Check: $AD-BC=1$.
3. Sum of products $=200+600+300=1100$. $R_{ab}=\dfrac{1100}{30}=36.7$, $\;R_{ac}=\dfrac{1100}{20}=$ **55**, $\;R_{bc}=\dfrac{1100}{10}=$ **110** Ω.

## Practice

The star above drives a 50 Ω load. What resistance does the source see?

<details>
<summary>Show the answer</summary>

$Z_{in}=40-\dfrac{30^2}{50+50}=$ **31 Ω**.

Check directly: $10+30\parallel(20+50)=10+21=31$.

</details>

## Where people slip

- **The minus sign in ABCD.** $I_2$ points into the port here. Many books use the outward current and drop the sign.
- **$z_{11}$ is not $1/y_{11}$.** One is measured with port 2 open, the other with it shorted.
- **Mixing up the rules.** Star to delta makes resistors *larger*. If yours got smaller, you used the wrong one.
