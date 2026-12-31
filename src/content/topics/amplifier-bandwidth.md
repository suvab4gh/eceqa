---
title: AC coupling and amplifier bandwidth
section: 4
year: 3
goal: Every amplifier works only between two frequencies. Large capacitors in series set the lower one, tiny ones across the signal set the upper one, and one tiny capacitor counts twenty times over.
needs: [mosfet-amplifier, rlc-transients, frequency-response]
covers: [AC coupling, Amplifier frequency response]
drawing: A common-source amplifier with its coupling capacitor and the small capacitances of the transistor. Below, its gain against frequency with the useful band shaded, and what happens to a square wave at a frequency you choose.
story:
  - say: "In the middle of the band the coupling capacitor is a wire and the tiny capacitors are gaps. The gain is flat, and a square wave comes out square."
    set: { cc: 0.00000001, rs: 10000, cgd: 0.5, f: 10000 }
  - say: "Lower the frequency. The coupling capacitor now has time to charge up during each half, so the flat tops sag. This is the lower corner."
    set: { cc: 0.00000001, rs: 10000, cgd: 0.5, f: 30 }
  - say: "Raise it. Now the small capacitors must be filled through the source resistance before anything happens. The edges turn into slow curves."
    set: { cc: 0.00000001, rs: 10000, cgd: 0.5, f: 1000000 }
  - say: "Take away the gate–drain capacitance. It is only 0.5 pF, yet the upper corner jumps about six times higher. The gain had multiplied it."
    set: { cc: 0.00000001, rs: 10000, cgd: 0, f: 1000000 }
sources:
  - { kind: notes, title: "6.012 lecture notes", by: "MIT", url: "https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/pages/lecture-notes", use: "The lectures on frequency response, the Miller effect and open-circuit time constants." }
  - { kind: book, title: "Operational Amplifiers: Theory and Practice", by: "James K. Roberge, MIT (free online)", url: "https://ocw.mit.edu/courses/res-6-010-electronic-feedback-systems-spring-2013/pages/open-textbook", use: "Chapters 7 and 8 look at amplifier stages and their bandwidth." }
  - { kind: course, title: "Analog circuits, lecture notes and video", by: "IIT Madras, EC5135", url: "https://www.ee.iitm.ac.in/~ani/2012/ec5135/lectures.html", use: "A full first course on analog circuits, with video." }
---

## The idea

A capacitor needs time to fill. In *series* with the signal, it blocks whatever is slow. *Across* the signal, it swallows whatever is fast. Every amplifier has both kinds, so every amplifier has a band.

[Middle](#set:f=10000) [Too slow](#set:f=30) [Too fast](#set:f=1000000)

It is the RC circuit twice, once at each end. Sagging tops and rounded edges are the same exponential, seen on two time scales.

## BTech level

**Lower corner.** The capacitor sees the resistance on both sides of it:

$$f_L=\frac1{2\pi C_C(R_s+R_{in})}.$$

**Middle.** Coupling and bypass capacitors are wires, device capacitances are gaps: $A=-g_mR_D\,\dfrac{R_{in}}{R_{in}+R_s}$.

**Upper corner.** Each node has a resistance and a capacitance to ground. The largest product wins:

$$f_H\approx\frac1{2\pi\left(R_sC_{in}+R_DC_{out}\right)}.$$

**The Miller effect.** $C_{gd}$ joins the input to an output that moves $A$ times as far, the other way. So the input must fill it as if it were bigger:

$$C_{in}=C_{gs}+C_{gd}(1+g_mR_D).$$

[A capacitor between two ends that move](#lab:lab-miller)

[Gain −20](#set@lab-miller:a=-20) [Gain −50](#set@lab-miller:a=-50) [Follower, +0.9: it nearly vanishes](#set@lab-miller:a=0.9)

**Bypass capacitor** across a source or emitter resistor: gain is low below $1/(R_SC_S)$ and rises to its full value at about $g_m/C_S$. It usually sets $f_L$, because it sees the small resistance $1/g_m$.

## Master's level

**Open-circuit time constants.** For any circuit with real poles, take each capacitor in turn, open all the others, and find the resistance it sees. Then $\omega_H\approx1/\sum R_kC_k$. The list also tells you *which* capacitor to blame.

**The cure is a cascode.** A second transistor on top holds the first one's drain almost still. Its gain there is only about −1, so $C_{gd}$ counts twice, not $1+A$ times.

[One transistor or a cascode?](#lab:lab-cascode)

[Low gain: no use](#set@lab-cascode:a=2;rs=5) [Gain 50](#set@lab-cascode:a=50;rs=5) [Gain 200](#set@lab-cascode:a=200;rs=5)

**Which stage when?**

| Stage | $C_{gd}$ counts | Good for |
|---|---|---|
| common source | $1+A$ times | gain, if the source resistance is small |
| common gate | once, to ground | speed, from a low source resistance |
| follower | once, and $C_{gs}$ hardly at all | driving capacitive loads |
| cascode | twice | gain and speed together |

**Transit frequency.** $f_T=\dfrac{g_m}{2\pi(C_{gs}+C_{gd})}\approx\dfrac{3\mu V_{OV}}{4\pi L^2}$. Shorten the channel by two and speed grows fourfold, until carriers reach their top speed. After that it is only twofold.

## PhD refresher

- Exact two-node result: $a_1=R_s[C_{gs}+C_{gd}(1+g_mR_D)]+R_D(C_{gd}+C_L)$ and $a_2=R_sR_D[C_{gs}C_L+C_{gs}C_{gd}+C_{gd}C_L]$. The drawing uses this. Then $p_1\approx1/a_1$, $p_2\approx a_1/a_2$.
- $C_{gd}$ also makes a zero at $+g_m/C_{gd}$, in the right half plane: a direct path that opposes the transistor.
- Gain–bandwidth is not a law. Inductive peaking gains up to 1.85×, a T-coil 2.8×, and distributed amplifiers trade delay instead.
- Neutralisation adds $-C_{gd}$ from the opposite side of a differential pair. It cancels Miller to first order and restores stability at mm-wave.

## Shortcuts

- **f = 159 kHz for 1 kΩ and 1 nF.** Scale from there: 10 times larger R or C, 10 times lower.
- **Lower corner → large capacitors. Upper corner → small ones.** Never mix them in one formula.
- **Low corner: the largest $f$ wins. High corner: the smallest $f$ wins.** Both ends squeeze inwards.
- **Rise time = 0.35 ÷ bandwidth.** A scope trace gives you $f_H$ directly.
- **Sag of a flat top** ≈ $2\pi f_L\times$ (length of the flat part), as a fraction.
- **Miller in reverse:** a capacitor across a gain of +1 is not there.

## Worked example

$g_m=4$ mS, $R_D=5$ kΩ, $R_s=10$ kΩ, $R_{in}=1$ MΩ, $C_C=10$ nF, $C_{gs}=2$ pF, $C_{gd}=0.5$ pF and $C_L=1$ pF. Find the band.

1. Middle: $-4\times5\times\dfrac{1000}{1010}=$ **−19.8**.
2. $f_L=\dfrac1{2\pi\times10^{-8}\times1.01\times10^6}=$ **15.8 Hz**.
3. $C_{in}=2+0.5\times21=$ **12.5 pF**. So 0.5 pF outweighs 2 pF five to one.
4. $a_1=9.9\text{k}\times12.5\text{p}+5\text{k}\times1.5\text{p}=131$ ns, so $f_H\approx\dfrac1{2\pi\times131\text{ ns}}=$ **1.21 MHz**. The exact answer is 1.22 MHz.

## Practice

With the same transistor, the source resistance is cut to 100 Ω. What does $f_H$ become, and which capacitor limits it now?

<details>
<summary>Show the answer</summary>

$a_1=100\times12.5\text{p}+5\text{k}\times1.5\text{p}=1.25+7.5=8.75$ ns, so $f_H\approx$ **18.2 MHz**. Now the output node dominates. The Miller effect hurts only when something resistive must supply the charge.

</details>

## Where people slip

- **Using Miller for the output node.** From the output side the factor is $1+1/A$, which is about 1.
- **Forgetting that Miller needs an inverting gain.** With a follower the capacitor shrinks.
- **"More gain is always better."** With a resistive source, doubling $R_D$ nearly halves the bandwidth.
