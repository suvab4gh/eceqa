---
title: The common-source amplifier
section: 4
year: 3
goal: Turning millivolts from an antenna or a sensor into volts you can use. This is the first stage to master, and most others are built from it.
needs: [mosfet]
covers: [Small-signal analysis, Biasing]
drawing: A blue surface shows the transistor's current for every gate and output voltage. An amber plane is the load resistor. They cross in a black curve, and a red ball slides along it as the input signal swings.
story:
  - say: "This surface is the transistor: pick a gate voltage and an output voltage, and its height is the current."
    set: { vb: 1.8, amp: 0, rd: 7 }
    view: start
  - say: "The load resistor has its own rule, drawn as a flat plane. The circuit must obey both at once, so it can only sit where they cross."
    view: load
  - say: "Choose a gate bias. That picks one point on the curve. Now wiggle the gate by 50 mV, and the point slides along it."
    set: { amp: 0.05 }
    view: start
  - say: "Here the curve is steep: 0.05 V in, 0.28 V out, and upside down. The steepness is the gain."
    set: { amp: 0.05 }
  - say: "Swing too far and you reach the bends. The output flattens on one side. Small-signal gain is a promise that holds only for small signals."
    set: { amp: 0.4 }
sources:
  - { kind: video, title: "Lecture 9: MOSFET amplifier, large-signal analysis", by: "Anant Agarwal, MIT 6.002", url: "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/resources/lecture-9-part-1/", use: "Load lines and the valid input range, worked at the board." }
  - { kind: notes, title: "Common-source amplifier, lecture notes", by: "W. C. Chew and Z. H. Chen, Purdue", url: "https://engineering.purdue.edu/wcchew/ece255f17/ECE%20255%20f17%20latex%20pdf%20files/ece255LectureOct26rev.pdf", use: "Small-signal models of the common-source, common-gate and common-drain stages side by side." }
  - { kind: notes, title: "6.012 Lecture 19: Common-source amplifier", by: "MIT OpenCourseWare", url: "https://live.ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/7a51249eb734152c5ce95df393cf4f1f_lec19.pdf", use: "Why a resistor load limits the gain, and what to use instead." }
  - { kind: course, title: "Analog circuits, lecture notes and video", by: "IIT Madras, EC5135", url: "https://www.ee.iitm.ac.in/~ani/2012/ec5135/lectures.html", use: "Amplifiers built up from the idea of a controlled source." }
---

## The idea

A MOSFET turns a gate *voltage* into a drain *current*. A resistor turns that current back into a voltage. Put them together and a small wiggle at the gate becomes a larger, upside-down wiggle at the drain.

You have two jobs:

1. **Bias:** choose a resting point where the transistor is in saturation and the output has room to move both ways.
2. **Gain:** work out how steep the output curve is at that point.

[A good bias](#set:vb=1.8;amp=0.05;rd=7) [Too low, off](#set:vb=0.9;amp=0.05;rd=7) [Too high, no room](#set:vb=2.5;amp=0.05;rd=7)

## BTech level

**First, the resting point (DC).** With supply $V_{DD}$ and load $R_D$:

$$I_D = \tfrac12k_nV_{OV}^2, \qquad V_{out} = V_{DD}-I_DR_D .$$

Then check that $V_{out}\ge V_{OV}$. If not, the transistor is in the linear region and the formulas below do not apply.

**Then the signal (AC).** For small changes, replace the curve by its tangent. The transistor becomes a current source $g_mv_{gs}$ in parallel with $r_o$:

$$g_m = k_nV_{OV} = \frac{2I_D}{V_{OV}}, \qquad r_o = \frac1{\lambda I_D}, \qquad A_v = -g_m\,(R_D\parallel r_o).$$

The minus sign says the output goes down when the input goes up. A fixed supply voltage does not change, so in the small-signal circuit it is ground.

**Which way to more gain?** A larger $R_D$ gives a steeper curve, but it also uses more of the supply. At a fixed bias current the output sinks towards the linear region. [Double the resistor](#set:vb=1.8;amp=0.05;rd=14): the gain goes up a little, and the output is now stuck near the floor.

## Master's level

Ignore $r_o$ for a moment and rewrite the gain with the DC equations:

$$|A_v| = g_mR_D = \frac{2I_DR_D}{V_{OV}} = \frac{2\,(\text{voltage across }R_D)}{V_{OV}} .$$

So with a resistor load, **the supply voltage limits the gain**. Replace the resistor with a current source, and the limit becomes the transistor's own **intrinsic gain**

$$g_mr_o = \frac{2}{\lambda V_{OV}} .$$

- **Bandwidth.** $C_{gd}$ bridges input and output, so the input sees it multiplied by $(1+|A_v|)$: the Miller effect. With a source resistance $R_s$, the pole is near $1/\bigl(R_s[C_{gs}+C_{gd}(1+g_mR_D')]\bigr)$, where $R_D' = R_D\parallel r_o$. A cascode removes most of the multiplication.
- **Source degeneration.** A resistor $R_S$ in the source gives $A_v\approx-\dfrac{g_mR_D}{1+g_mR_S}$: less gain, but more linear and less sensitive to the device.
- **Distortion.** The square law has only a second-order term. For an input amplitude $v_p$, $HD_2 = v_p/4V_{OV}$. A differential pair cancels it.
- **The trade.** Low $V_{OV}$ gives more $g_m$ per ampere. High $V_{OV}$ gives more speed, since $f_T\approx\dfrac{g_m}{2\pi(C_{gs}+C_{gd})}\propto\mu V_{OV}/L^2$.

**Feedback in one resistor.** More current lifts the source and shuts the transistor a little. Gain falls by $1+g_mR_S$, and so does every error.

[A resistor in the source trades gain for calm](#lab:lab-degeneration)

[No resistor](#set@lab-degeneration:r=0;g=4) [0.5 kΩ](#set@lab-degeneration:r=0.5;g=4) [2 kΩ](#set@lab-degeneration:r=2;g=4)

## PhD refresher

- Design by $g_m/I_D$, not by the square law. It runs from about $1/mV_T\approx25$–$30\text{ V}^{-1}$ in weak inversion down to $2/V_{OV}$ in strong inversion, and a measured table of $g_m/I_D$, $f_T$ and $g_mr_o$ against current density covers every region.
- Input-referred noise density: $\overline{v_n^2} = \dfrac{4kT\gamma}{g_m}+\dfrac{4kT}{g_m^2R_D}+\dfrac{K}{C_{ox}WLf}$, with $\gamma = 2/3$ for a long channel in saturation, and larger in short channels.
- $C_{gd}$ also gives a right-half-plane zero at $+g_m/C_{gd}$. In a two-stage op-amp this is what costs phase margin.
- This page's model, $I_D = \frac12k_nV_{OV}^2(1+\lambda V_{DS})$, has $1/r_o = \lambda\,\frac12k_nV_{OV}^2$, which is not quite $\lambda I_D$. The difference is second order, but it explains the last digit in the read-outs.

## Shortcuts

- **gm three ways:** $kV_{OV}=\sqrt{2kI_D}=2I_D/V_{OV}$. Use the one whose letters you have.
- **Gain at a glance:** resistance at the drain ÷ resistance at the source, where the source shows $1/g_m+R_S$.
- **CS:** −gmR. **CD (follower):** just under 1. **CG:** +gmR, input resistance 1/gm.
- **Headroom:** gain ≈ 2 × (voltage across RD) ÷ VOV. So a low supply means low gain.
- **Kill the DC sources, then solve.** Supply → ground, ideal current source → gap.

## Worked example

$V_{DD}=5$ V, $R_D=7$ kΩ, $k_n=1$ mA/V², $V_{th}=1$ V, $\lambda=0.02$ V⁻¹. The gate is biased at 1.8 V. Find the resting output and the gain.

1. $V_{OV}=0.8$ V. Ignoring $\lambda$, $I_D=\tfrac12(0.8)^2=0.32$ mA and $V_{out}=5-0.32\times7=2.76$ V.
2. $2.76>0.8$, so the transistor is saturated. ✓
3. $g_m=1\times0.8=0.8$ mS and $r_o=1/(0.02\times0.32)=156$ kΩ.
4. $A_v=-0.8\,(7\parallel156)=-5.36$.

**About 2.76 V and −5.4.** Keeping $\lambda$ in the DC step as well gives 2.64 V and −5.64, which is what the drawing shows. Hand analysis is within about 5%, and that is enough to design with.

[See it](#set:vb=1.8;amp=0.05;rd=7)

## Practice

A common-source stage has 2 V across $R_D$ and an overdrive of 0.2 V. Ignoring $r_o$, what is the size of its gain? The supply cannot change. Name one way to get more.

<details>
<summary>Show the answer</summary>

$|A_v| = 2\times2/0.2 =$ **20**. Lower the overdrive (a wider transistor at the same current), or replace the resistor with a current-source load.

</details>

## Where people slip

- **Finding the gain before checking the region.** If the transistor is not saturated, $g_m(R_D\parallel r_o)$ is meaningless.
- **Mixing up total and small-signal quantities.** $V_{OUT}$ is 2.64 V. $v_{out}$ is a change around it.
- **Leaving out the minus sign.** Two such stages in a row are *not* inverting.
