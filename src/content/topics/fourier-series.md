---
title: Fourier series
section: 2
year: 2
goal: Any repeating signal is a stack of sine waves. Once you see the stack, filters, bandwidth and harmonic distortion all make sense.
needs: []
covers: [Fourier series]
drawing: A red wave at the front is the sum of the blue sine waves lined up behind it, one lane for each harmonic. Amber bars on the right show how large each harmonic is.
story:
  - say: "One sine wave. We want to turn it into a square wave, using nothing but more sine waves."
    set: { shape: "0", n: 1 }
    view: time
  - say: "Add a second, three times as fast and a third as tall. The top flattens. Add the fifth. The corners begin to form."
    set: { n: 5 }
    view: time
  - say: "Walk round to the side. The red wave was never one thing. It is these separate waves, each in its own lane, added together."
    view: start
  - say: "Keep walking, and time disappears. All you see is how tall each wave is. This view is the spectrum: same signal, seen from the side."
    view: freq
  - say: "Use 49 harmonics. The sides are steep and the top is flat, except for a small spike at each jump. It gets narrower, never shorter."
    set: { n: 49 }
    view: time
gate:
  - year: 2025
    q: 55
    asks: "f(t) has period T₀. A second signal is y(t) = f(αt) with α greater than 1. How do their Fourier series compare?"
    solve: "Squeezing time by α changes when things happen, not how much of each harmonic there is. The coefficients are the same. The period becomes T₀/α, so the fundamental frequency becomes αω₀."
    key: "A and D"
sources:
  - { kind: video, title: "But what is a Fourier series? From heat flow to circle drawings", by: "Grant Sanderson, 3Blue1Brown", url: "https://3blue1brown.com/lessons/fourier-series", use: "Rotating arrows that draw any shape, and where Fourier's idea came from." }
  - { kind: video, title: "Lecture 7: Continuous-time Fourier series", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/resources/lecture-7-continuous-time-fourier-series/", use: "The engineering version: analysis and synthesis equations, square wave, convergence." }
  - { kind: notes, title: "The Wilbraham–Gibbs phenomenon in Fourier analysis", by: "C. W. Onneweer", url: "https://sms.math.nus.edu.sg/html/smsmedley/Vol-10-2/The%20Wilbraham%20-%20Gibbs%20phenomenon%20in%20Fourier%20analysis(CW%20Onneweer).pdf", use: "A short proof of the overshoot, and its history." }
---

## The idea

Take any signal that repeats. It can be built by adding sine and cosine waves whose frequencies are whole-number multiples of the repeat rate. The slowest is the **fundamental**. The rest are **harmonics**.

The recipe, how much of each harmonic to use, is the signal's **spectrum**. It carries the same information as the waveform. Turn the drawing and you will see that they are two views of one object.

[Time side](#set:view=time) [Frequency side](#set:view=freq) [Both](#set:view=start)

## BTech level

For a signal of period $T$, with $\omega_0 = 2\pi/T$:

$$x(t) = a_0 + \sum_{n=1}^{\infty}\bigl(a_n\cos n\omega_0 t + b_n \sin n\omega_0 t\bigr)$$

$$a_0 = \frac1T\int_T x\,dt$$

$$a_n = \frac2T\int_T x\cos n\omega_0t\,dt, \qquad b_n = \frac2T\int_T x\sin n\omega_0 t\,dt .$$

**Why this works:** multiply two different harmonics together and average over a period, and you get zero. So multiplying $x(t)$ by one harmonic and averaging picks out that harmonic and ignores the rest.

**Use symmetry first.** It saves most of the work:

| If the wave is | Then |
|---|---|
| even, $x(-t)=x(t)$ | no sine terms |
| odd, $x(-t)=-x(t)$ | no cosine terms, no DC |
| half-wave symmetric, $x(t+T/2)=-x(t)$ | only odd harmonics |

A square wave between −1 and 1 is odd and half-wave symmetric, so

$$x(t) = \frac4\pi\left(\sin\omega_0t + \frac13\sin3\omega_0t + \frac15\sin5\omega_0t+\dots\right).$$

[Square](#set:shape=0;n=9) [Sawtooth](#set:shape=1;n=9) [Triangle](#set:shape=2;n=9)

The triangle looks right with very few terms. Its harmonics fall as $1/n^2$, while the square wave's fall only as $1/n$. **The smoother the wave, the faster its harmonics die away.**

**Symmetry does half the work.** Slide the wave and watch sines turn into cosines, while the size of each harmonic stays put. A delay changes phase, never size.

[Which harmonics can you cross out?](#lab:lab-symmetry)

[Square, odd](#set@lab-symmetry:w=square;s=0) [Same square, now even](#set@lab-symmetry:w=square;s=0.25) [Sawtooth: all harmonics](#set@lab-symmetry:w=saw;s=0) [Rectified](#set@lab-symmetry:w=half;s=0)

## Master's level

The complex form is easier to work with:

$$x(t) = \sum_{n=-\infty}^{\infty}c_ne^{jn\omega_0t}, \qquad c_n = \frac1T\int_T x(t)e^{-jn\omega_0t}dt$$

For $n>0$, $c_n = \tfrac12(a_n - jb_n)$.

**Complex exponentials are eigenfunctions of every LTI system.** $e^{jn\omega_0t}$ goes in and $H(jn\omega_0)e^{jn\omega_0t}$ comes out. So a filter just multiplies each $c_n$ by one number. That is the reason engineers use this basis and not another.

**Parseval:** average power adds up harmonic by harmonic, $\frac1T\int_T|x|^2dt = \sum|c_n|^2$. For the square wave, the fundamental alone holds $8/\pi^2 = 81.1\%$ of the power, and harmonics up to the 5th hold $93.3\%$.

**Decay and smoothness:** if the first discontinuity is in the $k$-th derivative, then $|c_n|$ falls as $1/n^{k+1}$.

Sampling the spectrum of one pulse gives $c_n = \frac1T X_1(jn\omega_0)$. Let $T\to\infty$ and the series becomes the Fourier transform.

## PhD refresher

- $\{e^{jn\omega_0t}\}$ is an orthogonal basis of $L^2[0,T]$. The partial sum is the best mean-square approximation for its order.
- Convergence depends on the sense. In $L^2$: always for $x\in L^2$. Pointwise: to $\frac12[x(t^+)+x(t^-)]$ if $x$ has bounded variation. Almost everywhere for $L^2$: Carleson (1966). Uniform: not across a jump.
- **Gibbs:** the peak next to a jump tends to $\frac2\pi\operatorname{Si}(\pi) = 1.17898$ for a unit square wave, an overshoot of 8.95% of the jump. It does not shrink with $N$; it moves towards the jump as $T/2N$. Fejér (Cesàro) sums or Lanczos σ-factors remove it, at the price of a slower edge.
- The same truncation appears in FIR design. Cutting off an ideal impulse response with a rectangular window gives ripple that a longer filter cannot reduce. Tapered windows are the cure.

## Shortcuts

- **Odd → sines. Even → cosines. Half-wave → odd harmonics only.** Check these before writing an integral.
- **How fast they shrink:** jumps → 1/n. Corners → 1/n². Smoother → faster. So a triangle needs far fewer terms than a square.
- **At a jump the series gives the middle value,** and overshoots by 9% beside it, however many terms you add.
- **$a_0$ is the average.** Read it off the drawing.
- **Differentiate until only spikes are left,** then the coefficients are plain numbers. Divide by $jn\omega_0$ for each step.

## Worked example

A 1 V peak, 1 kHz square wave drives an ideal low-pass filter with cutoff 4 kHz. What comes out, and how much of the power is left?

1. A square wave has harmonics at 1, 3, 5, … kHz. Only 1 kHz and 3 kHz get through.
2. Their amplitudes are $\frac4\pi = 1.273$ V and $\frac{4}{3\pi} = 0.424$ V.
3. Power into 1 Ω is $\frac12(1.273^2 + 0.424^2) = 0.901$ W. The square wave itself has 1 W.

**The output is $1.273\sin\omega_0t + 0.424\sin3\omega_0t$, with 90.1% of the power.**

[See this output](#set:shape=0;n=3;view=time)

## Practice

A signal is $x(t) = 2 + 3\cos(2\pi\,50t) + 4\sin(2\pi\,150t)$. Find its period, its DC value and its average power.

<details>
<summary>Show the answer</summary>

The frequencies are 50 and 150 Hz, so the fundamental is 50 Hz and the period is **20 ms**. The DC value is **2**. The power is $2^2 + \frac{3^2}{2} + \frac{4^2}{2} = 4 + 4.5 + 8 =$ **16.5**.

</details>

## Where people slip

- **Thinking more harmonics will remove the spike.** At 5 harmonics and at 49 it is almost the same height. [Compare](#set:shape=0;n=49;view=time)
- **Forgetting that $a_0$ is the average**, with $1/T$ and not $2/T$.
- **Expecting two sinusoids always to add to something periodic.** They do only if the ratio of their frequencies is a rational number.
