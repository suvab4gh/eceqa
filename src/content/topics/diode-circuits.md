---
title: Rectifiers, clippers and clamps
section: 4
year: 2
goal: A diode is a one-way valve. Put it in series, across the output or after a capacitor, and it becomes a power supply, a limiter or a lifter.
needs: [pn-junction]
covers: [Clipping, Clamping, Rectifiers]
drawing: One of four diode circuits with moving dots for current. Below, the input and output over three mains cycles, and the output plotted against the input.
story:
  - say: "The diode opens only when the input is above the output by 0.7 V. The negative halves are gone. That is a half-wave rectifier."
    set: { k: half, vm: 10, cap: 0 }
  - say: "Add a capacitor. It fills at each peak and feeds the load in between. The sag between peaks is the ripple."
    set: { k: half, vm: 10, cap: 50 }
  - say: "Four diodes turn the negative halves over instead of losing them. Twice as many peaks, half the sag, but two diode drops."
    set: { k: bridge, vm: 10, cap: 50 }
  - say: "Now the diodes sit across the output. Nothing happens until the wave reaches battery plus 0.7 V. Then they conduct and hold it there."
    set: { k: clip, vm: 10, bias: 3 }
  - say: "A capacitor before the diode charges once and then keeps its charge. It acts as a battery in series and lifts the whole wave, shape unchanged."
    set: { k: clamp, vm: 10 }
sources:
  - { kind: notes, title: "6.002 Circuits and Electronics, lecture notes", by: "MIT", url: "https://ocw.mit.edu/courses/electrical-engineering-and-computer-science/6-002-circuits-and-electronics-spring-2007/pages/lecture-notes/", use: "Nonlinear circuits, load lines and piecewise-linear diode models." }
  - { kind: book, title: "Operational Amplifiers: Theory and Practice", by: "James K. Roberge, MIT (free online)", url: "https://ocw.mit.edu/courses/res-6-010-electronic-feedback-systems-spring-2013/pages/open-textbook", use: "Chapter 11 puts diodes inside op-amp circuits to remove the 0.7 V drop." }
---

## The idea

Ask one question at every moment: *is the diode on?* On means a wire with 0.7 V lost. Off means a gap. Each circuit is then a plain resistor circuit, twice.

[Half-wave](#set:k=half;cap=0) [With capacitor](#set:k=half;cap=50) [Bridge](#set:k=bridge;cap=50) [Clipper](#set:k=clip;bias=3) [Clamp](#set:k=clamp)

| Where the diode is | What it does |
|---|---|
| in series with the load | rectifies: lets one half through |
| across the output | clips: limits the voltage |
| across the output, after a series capacitor | clamps: shifts the whole wave |

## BTech level

**Without a capacitor, ideal diodes:**

| | Half-wave | Full-wave |
|---|---|---|
| Average | $V_m/\pi$ | $2V_m/\pi$ |
| RMS | $V_m/2$ | $V_m/\sqrt2$ |
| Ripple factor | 1.21 | 0.48 |
| Best efficiency | 40.6% | 81.2% |
| Ripple beats at | $f$ | $2f$ |
| Reverse voltage each diode must stand | $V_m$ | $V_m$ bridge, $2V_m$ centre tap |

**With a capacitor,** the load drains it for almost a whole gap between peaks:

$$V_{ripple}\approx\frac{I_{load}}{fC}\ \text{(half-wave)},\qquad\frac{I_{load}}{2fC}\ \text{(full-wave)}.$$

It is only $Q=CV$: the charge used, over $C$.

**Clipper recipe.** Find the input at which the diode just turns on. On one side of it, out = in. On the other, out is fixed.

**Clamp recipe.** Find the half cycle in which the diode conducts, let the capacitor charge there to the peak, then treat it as a battery. It needs $RC\gg T$.

**How exact must the diode be?** Its true curve and the resistor's straight line cross at one point.

[Which diode model is good enough?](#lab:lab-diode-models)

[5 V supply](#set@lab-diode-models:vs=5;r=1) [1 V: be careful](#set@lab-diode-models:vs=1;r=1) [20 V: ignore the diode](#set@lab-diode-models:vs=20;r=1)

## Master's level

**Clamp plus rectifier = doubler.** The first diode lifts the wave until its bottom sits at zero, so its top is at $2V_m$. The second holds that top. Repeat the pair and you get any multiple. A flash memory chip makes its programming voltage this way.

[Watch a voltage doubler pump up](#lab:lab-doubler)

[After 1 cycle](#set@lab-doubler:n=1;vm=10;load=100) [After 8](#set@lab-doubler:n=8;vm=10;load=100) [Heavy load: it sags](#set@lab-doubler:n=8;vm=10;load=2)

Each cycle hands over half of what is missing, so the output creeps up like $1-2^{-n}$. That is an exponential again, with steps in place of time.

**Charging pulses.** The diode conducts only near the peak, for an angle of about $\sqrt{2V_r/V_m}$ radians. All of the charge must pass in that short time, so peak current is many times the average. That stresses diodes and pollutes the mains.

**Small signals below 0.7 V** never turn a diode on. Put the diode inside an op-amp's loop and the drop is divided by the open-loop gain: a *precision rectifier*.

## PhD refresher

- Synchronous rectifiers replace diodes by MOSFETs switched at the right moment, so the drop is $IR_{on}$ instead of 0.7 V. Low-voltage supplies depend on them.
- Reverse recovery: stored minority charge keeps a junction diode on for $t_{rr}$ after the voltage turns over. Schottky diodes store almost none.
- A full-wave rectifier with a smoothing choke draws current all the time if $L>R/(3\omega)$. Power-factor correction does this actively.
- A diode ring driven by a large oscillator multiplies the signal by a square wave. That is a double-balanced mixer.

## Shortcuts

- **0.637 and 0.318.** Average of a rectified sine: full-wave $0.637V_m$, half-wave $0.318V_m$.
- **Ripple = I ÷ (pulses per second × C).** 1 A, 100 Hz and 1000 µF give 10 V. Scale from there.
- **Count the drops:** half-wave and centre tap lose one diode, a bridge loses two.
- **Clamp direction:** arrow pointing from ground to the output lifts the wave. Arrow to ground pushes it down.
- **Transfer curve first.** For any clipper, sketch out against in. The waveform follows at once.

## Worked example

A bridge with 0.7 V diodes is fed with a 10 V peak, 50 Hz sine. The load is 1 kΩ with 100 µF across it. Find the peak output, the ripple and the average.

1. Two diodes conduct at a time: $10-1.4=$ **8.6 V**.
2. Load current is about 8.6 mA and the peaks are 10 ms apart: $V_{ripple}\approx\dfrac{8.6\times10^{-3}\times0.01}{10^{-4}}=$ **0.86 V**.
3. The average is about half a ripple below the peak: $8.6-0.43=$ **8.17 V**.

The exact simulation in the drawing gives 0.72 V and 8.25 V. The estimate errs on the safe side, because the capacitor refills a little before each peak.

[See it](#set:k=bridge;vm=10;cap=100)

## Practice

A 10 V peak sine goes through a large capacitor to a diode whose arrow points from ground to the output. Between what values does the output swing, with a 0.7 V diode?

<details>
<summary>Show the answer</summary>

The diode stops the output from going below −0.7 V. The capacitor charges to 9.3 V, so the output is $v_{in}+9.3$: from **−0.7 V to 19.3 V**. The swing is still 20 V.

</details>

## Where people slip

- **Reverse voltage with a capacitor.** In a half-wave circuit the cathode stays at $+V_m$ while the input goes to $-V_m$, so the diode must stand $2V_m$.
- **A clamp does not clip.** The swing from top to bottom never changes. A clipper changes the shape, a clamp the average.
- **Forgetting that the diode in a clamp conducts only once,** then just tops up what the load has taken.
