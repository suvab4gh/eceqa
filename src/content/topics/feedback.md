---
title: Feedback, block diagrams and signal flow graphs
section: 6
year: 3
goal: Measure what really happened, compare it with what you wanted, and act on the difference. That one habit runs aeroplanes, amplifiers and your own hand.
needs: [s-plane]
covers: [Basic components, Feedback principle, Block diagrams, Signal flow graphs]
drawing: A control loop as blocks, with the wire that carries the measurement back. Below, the output with and without feedback, when the plant is not as expected and a load arrives.
story:
  - say: "Without feedback the controller has one fixed setting. If the plant is exactly as the book says and nothing disturbs it, that is fine."
    set: { closed: false, K: 10, g: 1, d: 0 }
  - say: "But the real plant is 40% stronger, and after 5 seconds a load comes on. Nobody looks at the output, so nobody notices."
    set: { closed: false, K: 10, g: 1.4, d: 0.5 }
  - say: "Connect the sensor. Same wrong plant, same load. Now the controller sees the error and pushes against it, whatever caused it."
    set: { closed: true, K: 10, g: 1.4, d: 0.5 }
  - say: "More gain, less error. Every fault is divided by one plus the loop gain, and the system even becomes faster. So why not endless gain? See stability."
    set: { closed: true, K: 60, g: 1.4, d: 0.5 }
sources:
  - { kind: book, title: "Feedback Systems, second edition", by: "Karl J. Åström and Richard M. Murray (free online)", url: "https://fbsbook.org", use: "Chapters 1 and 2: what feedback is and what it buys. Free, and beautifully written." }
  - { kind: notes, title: "Notes for lectures 21 and 25: second-order systems, feedback", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/pages/lecture-notes", use: "Lecture 25: feedback, with block diagrams." }
  - { kind: book, title: "Operational Amplifiers: Theory and Practice", by: "James K. Roberge, MIT (free online)", url: "https://ocw.mit.edu/courses/res-6-010-electronic-feedback-systems-spring-2013/pages/open-textbook", use: "Chapter 2 treats feedback in amplifiers and block diagram algebra." }
---

## The idea

Drive with your eyes shut and you must know the road, the car and the wind exactly. Open them, and you need to know hardly anything.

[Eyes shut](#set:closed=false;g=1.4;d=0.5) [Eyes open](#set:closed=true;K=10;g=1.4;d=0.5) [High gain](#set:closed=true;K=60;g=1.4;d=0.5)

Feedback does not need to know *why* there is an error. That is its whole power.

## BTech level

**The parts:** *plant* (the thing you control), *sensor*, *comparator* (target minus measurement), *controller*, *actuator* (muscle).

**The one formula.** With forward gain $G$ and sensor $H$:

$$\frac YR=\frac G{1+GH},\qquad\frac ER=\frac1{1+GH}\ \ (H=1),\qquad\frac YD=\frac{G_2}{1+G_1G_2H}$$

for a disturbance $D$ entering between $G_1$ and $G_2$. The bottom is always the same: **1 + loop gain**.

**What $1+GH$ buys:**

| | Without | With |
|---|---|---|
| change in plant of 10% | output changes 10% | $\dfrac{10\%}{1+GH}$ |
| disturbance | full | divided by $1+GH$ |
| time constant τ of a first-order plant | τ | $\dfrac\tau{1+GH}$ |
| gain | $G$ | $\dfrac G{1+GH}$, the price |

**Block diagram rules.** Three are enough, and a little care when you move a tap or a sum.

[Block diagram rules, with numbers](#lab:lab-blocks)

[Loop](#set@lab-blocks:k=loop;g=10;h=0.5) [Large G: only H matters](#set@lab-blocks:k=loop;g=100;h=0.5) [Side by side](#set@lab-blocks:k=parallel;g=10;h=0.5) [Moved tap](#set@lab-blocks:k=move;g=10;h=0.5)

## Master's level

**Signal flow graph.** Nodes are signals, arrows are gains. **Mason's rule** gives any gain without redrawing:

$$T=\frac{\sum_kP_k\Delta_k}\Delta,\qquad\Delta=1-\sum L_i+\sum L_iL_j-\cdots$$

- $P_k$: gain of a forward path. $L_i$: gain of a loop.
- Products are taken only over loops that share **no** node.
- $\Delta_k$: the same $\Delta$, leaving out every loop that touches path $k$.

[Find the paths and loops](#lab:lab-mason)

[Path 1](#set@lab-mason:v=p1) [Path 2](#set@lab-mason:v=p2) [Loop 1](#set@lab-mason:v=l1) [Loop 2](#set@lab-mason:v=l2) [Loop 4: easy to miss](#set@lab-mason:v=l4)

It is Cramer's rule in disguise. The graph is a set of linear equations, $\Delta$ is their determinant.

**Two jobs, one knob.** $S=\dfrac1{1+L}$ is what is left of disturbances, $T=\dfrac L{1+L}$ is what passes of the target *and of sensor noise*. $S+T=1$. You cannot have both small. So make $L$ large at low frequency, where loads live, and small at high frequency, where noise lives.

## PhD refresher

- Bode's integral: for a stable loop with at least two more poles than zeros, $\displaystyle\int_0^\infty\ln\lvert S(j\omega)\rvert\,d\omega=0$. Push sensitivity down here and it rises there: the waterbed. With unstable poles the integral equals $\pi\sum\mathrm{Re}\,p_i$.
- A right-half-plane zero $z$ forces $S(z)=1$, a pole $p$ forces $T(p)=1$. Together they bound the achievable peak: $M_S\ge\left\lvert\dfrac{z+p}{z-p}\right\rvert$.
- Internal model principle: to reject a disturbance completely, the loop must contain a model of what generates it. The integrator is the special case of constants.
- With two degrees of freedom, target response is shaped by a prefilter and no longer by $T$ alone.

## Shortcuts

- **Always: forward ÷ (1 + loop).** For positive feedback, 1 − loop.
- **High loop gain:** the answer is $1/H$. Check your algebra this way.
- **Disturbance:** forward path is *from where it enters* to the output. The bottom stays the same.
- **Mason:** list loops first, then pairs that do not touch, then paths. Most mistakes are loops not seen.
- **Moving a tap past G** needs $1/G$ (forwards) or $G$ (backwards). **Moving a sum** is the other way round.
- **Sensitivity** of $T$ to $G$ is $\dfrac1{1+GH}$, to $H$ about −1. So spend your money on the sensor.

## Worked example

In the drawing, set $K=10$, a plant gain of 1 and a load of 0.5. Find the steady output before and after the load.

1. Before: $\dfrac{10}{1+10}=$ **0.909**.
2. The load alone: $\dfrac{-0.5}{1+10}=-0.045$.
3. After: **0.864**. Without feedback it would have dropped from 1 to 0.5.

[See it](#set:closed=true;K=10;g=1;d=0.5)

## Practice

In the graph above with $g=0$: $a=2$, $b=3$, $c=2$, loops $-1$, $-2$ and $-0.6$. Loops 1 and 2 do not touch. Find the gain.

<details>
<summary>Show the answer</summary>

$\Delta=1-(-1-2-0.6)+(-1)(-2)=6.6$. One path, touching everything: $P=12$. Gain $=\dfrac{12}{6.6}=$ **1.818**.

</details>

## Where people slip

- **Sign.** The minus of the comparator belongs to the loop gain. Decide once and keep it.
- **Multiplying loops that touch.** One shared node is enough to forbid it.
- **"Feedback raises gain."** Negative feedback lowers it, and sells the difference for accuracy and speed.
