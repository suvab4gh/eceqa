---
title: Current mirrors and differential amplifiers
section: 4
year: 3
goal: Two matched transistors can copy a current, or amplify a difference and ignore everything common to both. Nearly every analog chip is built from these two tricks.
needs: [mosfet, mosfet-amplifier]
covers: [Current mirrors, Differential amplifiers]
drawing: A differential pair whose two sides share one fixed tail current, with dots showing how much flows on each side. Below, the two currents and the output against the input difference.
story:
  - say: "Both inputs are equal, so the tail current splits in half. Raise both together and nothing changes: the sum is fixed from below."
    set: { v: 0, I: 0.4, k: 10, rss: 100 }
  - say: "Make the left input a little higher. Current moves to the left. What one side gains, the other loses, so the outputs move opposite ways."
    set: { v: 100, I: 0.4, k: 10, rss: 100 }
  - say: "Push further and one side takes everything. After that the amplifier is a switch. Fast logic uses it exactly like this."
    set: { v: 350, I: 0.4, k: 10, rss: 100 }
  - say: "Wider transistors switch over within a smaller difference: a steeper middle, more gain, but less room before it saturates."
    set: { v: 100, I: 0.4, k: 40, rss: 100 }
sources:
  - { kind: notes, title: "6.012 lecture notes", by: "MIT", url: "https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/pages/lecture-notes", use: "The lectures on current sources and differential amplifiers." }
  - { kind: course, title: "Analog circuits, lecture notes and video", by: "IIT Madras, EC5135", url: "https://www.ee.iitm.ac.in/~ani/2012/ec5135/lectures.html", use: "Current mirrors, differential pairs and op-amp design, with video." }
  - { kind: book, title: "Operational Amplifiers: Theory and Practice", by: "James K. Roberge, MIT (free online)", url: "https://ocw.mit.edu/courses/res-6-010-electronic-feedback-systems-spring-2013/pages/open-textbook", use: "Chapter 7 explains drift and matching in differential stages." }
---

## The idea

A single transistor is hopeless. Its current depends on temperature, on the batch, on the supply. But two transistors made side by side are wrong *in the same way*. So let one cancel the other's errors.

- **Mirror:** same gate voltage, so same current. Copy it anywhere.
- **Pair:** subtract the two sides. What they share disappears.

[Balanced](#set:v=0) [Small difference](#set:v=100) [Fully steered](#set:v=350)

## BTech level

**Current mirror.** The first transistor turns a current into the gate voltage that belongs to it. The second turns it back.

$$\frac{I_{out}}{I_{in}}=\frac{(W/L)_2}{(W/L)_1}\cdot\frac{1+\lambda V_{DS2}}{1+\lambda V_{DS1}}$$

[A mirror, plain and cascoded](#lab:lab-mirror)

[Works](#set@lab-mirror:kind=plain;v=1.5;r=1) [Too little voltage](#set@lab-mirror:kind=plain;v=0.1;r=1) [Three times wider](#set@lab-mirror:kind=plain;v=1.5;r=3) [Cascode: flat, but needs more volts](#set@lab-mirror:kind=cascode;v=1.5;r=1)

With bipolars the base currents are stolen from the input: $\dfrac{I_{out}}{I_{in}}=\dfrac1{1+2/\beta}$.

**Differential pair.** Split any two inputs into a difference and an average:

$$v_d=v_1-v_2,\qquad v_{cm}=\frac{v_1+v_2}2.$$

- *Difference:* the shared source node stays still, so each half is a common-source stage. $A_d=-g_mR_D$, taking the output between the two drains.
- *Average:* the source node follows, and each half sees $2R_{SS}$ in its source. $A_{cm}\approx-\dfrac{R_D}{2R_{SS}}$ at one drain.
- **Rejection:** $CMRR=\left\lvert\dfrac{A_d}{A_{cm}}\right\rvert\approx g_mR_{SS}$ for one output.

**Large signals.** The currents are

$$I_{1,2}=\frac I2\pm\frac{kv_d}4\sqrt{\frac{4I}k-v_d^2},$$

and one side takes all at $v_d=\sqrt2\,V_{OV}$. A bipolar pair gives $\tanh(v_d/2V_T)$ and is steered fully by about 100 mV.

## Master's level

**Why the world is differential.** Two wires pick up the same hum. Subtract them and it is gone.

[A heartbeat under a volt of mains hum](#lab:lab-cmrr)

[40 dB: useless](#set@lab-cmrr:db=40) [60 dB](#set@lab-cmrr:db=60) [90 dB: clear](#set@lab-cmrr:db=90)

A telephone line, Ethernet, USB and a balanced microphone all work this way.

**Mirror as a load.** Put a current mirror on top of the pair. It copies the left change over to the right, where both add. One output now carries the full gain:

$$A=g_m(r_{o2}\parallel r_{o4}).$$

This five-transistor circuit is the front of almost every op-amp.

**Half circuits** make all of this easy: for the difference ground the shared node, for the average cut the pair down the middle and double what is in the tail.

**Offset** comes from what does not match: $V_{OS}\approx\Delta V_T+\dfrac{V_{OV}}2\left(\dfrac{\Delta R}R+\dfrac{\Delta(W/L)}{W/L}\right)$.

## PhD refresher

- Pelgrom: $\sigma(\Delta V_T)=\dfrac{A_{VT}}{\sqrt{WL}}$, roughly 1 mV µm per nm of oxide. Halving the error costs four times the area.
- Input pairs want large $g_m/I$ (small $V_{OV}$), so that threshold mismatch dominates. Mirrors want small $g_m/I$, because $\dfrac{\Delta I}I=\dfrac{g_m}I\Delta V_T$.
- With perfect matching and a differential output, CMRR is infinite. In practice it is $\Delta$-limited: $CMRR\approx\dfrac{2g_mR_{SS}}{\Delta R/R+\Delta g_m/g_m}$.
- Wide-swing cascode mirrors bias the upper gate at $V_T+2V_{OV}$ and need only $2V_{OV}$ at the output. Gain boosting multiplies $r_o$ again by the gain of an added amplifier.

## Shortcuts

- **Cut and ground.** Difference → ground the shared node. Average → cut in half, double the tail resistor.
- **Everything halves for one output:** single-ended gain of a resistor-loaded pair is $g_mR_D/2$. With a mirror load you get it all back.
- **gm of each side** uses *half* the tail current: MOS $\sqrt{kI}$, bipolar $I/2V_T$.
- **A mirror needs** $V_{OV}$ at its output. A simple cascode needs $V_T+2V_{OV}$.
- **CMRR in dB:** 60 dB means one volt in common looks like one millivolt of signal.

## Worked example

A MOS pair has $I=0.4$ mA, $k=10$ mA/V², $R_D=5$ kΩ and $R_{SS}=100$ kΩ. Find the gain, the CMRR for one output, and the difference that steers everything to one side.

1. $g_m=\sqrt{kI}=\sqrt{10\times0.4}=$ **2 mS**.
2. Differential output: $A_d=2\times5=$ **10**.
3. $CMRR=g_mR_{SS}=200$, which is **46 dB**.
4. $V_{OV}=\sqrt{I/k}=0.2$ V, so full steering needs $\sqrt2\times0.2=$ **283 mV**.

## Practice

A mirror has $\lambda=0.1$ V⁻¹, $V_{GS}=0.9$ V and equal transistors. The input is 100 µA. What is the output current with 3 V at the output?

<details>
<summary>Show the answer</summary>

$I_{out}=100\times\dfrac{1+0.1\times3}{1+0.1\times0.9}=$ **119 µA**. Matched, yet 19% wrong, only because the drains are at different voltages. That is the reason for the cascode.

</details>

## Where people slip

- **"The tail must be perfect for the differential gain."** It hardly matters there. It matters for the average.
- **Mixing the two gains.** Between the drains or from one drain? A factor of two hides there, and exam questions say which.
- **A mirror in the triode region** copies nothing. Check the output voltage first.
