---
title: Op-amp circuits
section: 4
year: 2
goal: Take an amplifier with far too much gain, feed its output back, and the circuit does whatever the few parts around it say. Adding, integrating and filtering all come from one rule.
needs: [circuit-theorems, frequency-response]
covers: [Op-amp amplifiers, Summers, Differentiators and integrators, Active filters]
drawing: An op-amp with an input part and a feedback part, and dots for the current through both. Below, input and output waves, and how the gain changes with frequency. Choose one of six circuits.
story:
  - say: "The output moves until both inputs are equal. Here + is at ground, so the − input sits at 0 V too. It is a virtual ground."
    set: { k: inv, r1: 10, rf: 50, a: 1, f: 1000 }
  - say: "The input current is Vin/R1. The op-amp takes none, so all of it goes on through Rf. That fixes the output at −Rf/R1 times the input."
    set: { k: inv, r1: 10, rf: 80, a: 1, f: 1000 }
  - say: "Several inputs meet at the virtual ground without noticing each other. Their currents add. That is a summer."
    set: { k: sum, r1: 10, rf: 40, a: 1, f: 1000 }
  - say: "Swap Rf for a capacitor. A steady current now fills it at a steady rate. A square wave in gives a ramp out: an integrator."
    set: { k: int, r1: 10, c: 10, a: 1, f: 1000 }
  - say: "Swap R1 for the capacitor instead. Current flows only while the input changes, so the output shows its slope: a differentiator."
    set: { k: dif, rf: 50, c: 10, a: 1, f: 500 }
sources:
  - { kind: book, title: "Operational Amplifiers: Theory and Practice", by: "James K. Roberge, MIT (free online)", url: "https://ocw.mit.edu/courses/res-6-010-electronic-feedback-systems-spring-2013/pages/open-textbook", use: "Chapter 11 is a tour of basic op-amp applications, chapter 12 of the harder ones." }
  - { kind: notes, title: "6.002 Circuits and Electronics, lecture notes", by: "MIT", url: "https://ocw.mit.edu/courses/electrical-engineering-and-computer-science/6-002-circuits-and-electronics-spring-2007/pages/lecture-notes/", use: "The op-amp lectures: from the raw amplifier to feedback." }
---

## The idea

An op-amp does one thing: it pushes its output in whichever direction makes its two inputs equal. Give it a path from output to the − input, and it can.

So use two rules:

1. **No current flows into the inputs.**
2. **The inputs are at the same voltage,** as long as the feedback goes to − and the output is not stuck at a supply.

[Inverting](#set:k=inv;r1=10;rf=50) [Non-inverting](#set:k=non;r1=10;rf=50) [Summer](#set:k=sum;r1=10;rf=40) [Integrator](#set:k=int;r1=10;c=10;f=1000) [Differentiator](#set:k=dif;rf=50;c=10;f=500) [Low-pass](#set:k=lp;r1=10;rf=50;c=10)

## BTech level

One formula covers four of the circuits. With $Z_1$ from the input and $Z_f$ as feedback,

$$\frac{V_{out}}{V_{in}}=-\frac{Z_f}{Z_1}.$$

| $Z_1$ | $Z_f$ | Result | In time |
|---|---|---|---|
| $R_1$ | $R_f$ | $-R_f/R_1$ | scale |
| $R$ | $C$ | $-\dfrac1{sRC}$ | $-\dfrac1{RC}\displaystyle\int v\,dt$ |
| $C$ | $R$ | $-sRC$ | $-RC\,\dfrac{dv}{dt}$ |
| $R_1$ | $R_f\parallel C$ | $-\dfrac{R_f/R_1}{1+sR_fC}$ | low-pass |

**Non-inverting:** $1+R_f/R_1$, with an almost endless input resistance. With $R_f=0$ it is a follower.

**Summer:** $V_{out}=-R_f\left(\dfrac{V_1}{R_1}+\dfrac{V_2}{R_2}+\cdots\right)$. **Difference amplifier:** with matched ratios, $\dfrac{R_f}{R_1}(V_2-V_1)$.

**Why are the inputs equal?** Because the gain is huge. Turn it down and watch the rule fail:

[How much gain does the rule need?](#lab:lab-virtual-ground)

[Poor op-amp, A = 10](#set@lab-virtual-ground:A=10;g=10) [A = 1000](#set@lab-virtual-ground:A=1000;g=10) [A = 100 000](#set@lab-virtual-ground:A=100000;g=10)

## Master's level

**Nothing is free.** The op-amp's own gain falls at 20 dB per decade. The more gain you ask for, the sooner you run out of it.

[Gain times bandwidth stays the same](#lab:lab-gbw)

[Follower: 1 MHz](#set@lab-gbw:G=1;v=1) [Gain 100: 10 kHz](#set@lab-gbw:G=100;v=1) [Large swing: slew rate rules](#set@lab-gbw:G=1;v=10)

**Slew rate** is a second, separate limit: the output can move only so many volts per µs. A sine of peak $V$ needs $2\pi fV$.

**Second-order filters without coils.** Feed the output back through one capacitor of an RC ladder and the poles leave the real axis. One number, the gain $K$, sets how sharp the filter is.

[A Sallen–Key filter: turn up the gain](#lab:lab-sallen-key)

[Soft, K = 1](#set@lab-sallen-key:K=1) [Butterworth, K = 1.586](#set@lab-sallen-key:K=1.59) [Peaky, K = 2.8](#set@lab-sallen-key:K=2.8) [K = 3: it oscillates](#set@lab-sallen-key:K=3)

It is the RLC circuit again. The amplifier's gain plays the part of a *negative* resistor that cancels some of the damping.

## PhD refresher

- With loop gain $T=A\beta$, closed-loop gain is $\dfrac1\beta\cdot\dfrac T{1+T}$. Errors, output resistance and distortion all fall by $1+T$. Inverting and non-inverting stages with the same resistors have the same $\beta$ and so the same bandwidth.
- Output offset is $V_{OS}(1+R_f/R_1)+I_{OS}R_f$. A pure integrator drifts to the supply, so real ones carry a large resistor across $C$ or a reset switch.
- A pure differentiator adds a pole to the loop. With the op-amp's own $-90°$ the margin goes to zero, so a small series resistor is needed.
- Leapfrog and biquad filters copy the state equations of an LC ladder. Low component sensitivity comes with them. On chips, $g_mC$ and switched-capacitor integrators replace RC, the latter with $R=1/(f_{clk}C)$.

## Shortcuts

- **Look at the − input first.** If + is grounded, it is a virtual ground. Every current there must add to zero. That one equation solves the circuit.
- **Feedback to + instead of −?** Then the rules are off. It is a comparator or an oscillator.
- **Capacitor test:** at DC a gap, at high frequency a wire. Look at both ends and you know which filter it is.
- **Integrator:** a square of ±V gives a triangle of slope $V/RC$. **Differentiator:** the reverse. They undo each other.
- **Bandwidth = GBW ÷ $(1+R_f/R_1)$,** for inverting stages too.

## Worked example

An integrator has $R=10$ kΩ and $C=10$ nF. Its input is a ±1 V square wave at 1 kHz. What comes out?

1. $RC=10^4\times10^{-8}=0.1$ ms, so the slope is $\dfrac1{0.1\text{ ms}}=$ **10 V per ms**.
2. Each half lasts 0.5 ms, so the output moves 5 V: a triangle of **±2.5 V**.
3. It falls while the input is positive, because of the minus sign.

[Check it](#set:k=int;r1=10;c=10;a=1;f=1000)

## Practice

A low-pass stage has $R_1=10$ kΩ, $R_f=50$ kΩ and $C=10$ nF. Find its DC gain and corner frequency.

<details>
<summary>Show the answer</summary>

DC gain is −5. The corner is $\dfrac1{2\pi R_fC}=\dfrac1{2\pi\times5\times10^4\times10^{-8}}=$ **318 Hz**. Note that $R_1$ is not in it.

</details>

## Where people slip

- **Virtual ground is not ground.** The current does not go into it. It turns the corner and goes on through $Z_f$.
- **Forgetting the supply.** No formula gives 40 V from ±12 V. Check the peak, then the rules.
- **Loading.** The inverting stage's input resistance is $R_1$, not endless.
