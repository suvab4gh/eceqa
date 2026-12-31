---
title: Fourier transform
section: 2
year: 2
goal: Any signal, even one that never repeats, is a mix of pure tones. The transform tells you how much of each, and so how much bandwidth the signal needs.
needs: [fourier-series, integrals]
covers: [Fourier transform]
drawing: A signal wound round a circle at a speed you choose. A red dot marks the centre of mass of the winding. Its distance from the middle, times the signal's length, is the Fourier transform at that speed, traced on a plot below.
story:
  - say: "Wind the signal round the origin, f turns a second. At this speed its parts nearly cancel, and the red dot sits close to the middle."
    set: { s: burst, w: 3, f: 0.9 }
  - say: "At 2 Hz the winding matches the tone inside the signal. All its humps land on the same side and the dot swings out."
    set: { s: burst, w: 3, f: 2 }
  - say: "Plot that distance for every winding speed: a peak at each frequency the signal contains. That plot is the Fourier transform."
    set: { s: burst, w: 3, f: 2.4 }
  - say: "Now a plain pulse, 1 s long. Its transform is a wide hump that first reaches zero at 1 Hz."
    set: { s: pulse, w: 1, f: 1 }
  - say: "Make the pulse shorter and the hump gets wider. A signal cannot be short in time and narrow in frequency at once."
    set: { s: pulse, w: 0.4, f: 1 }
sources:
  - { kind: video, title: "But what is the Fourier Transform? A visual introduction", by: "Grant Sanderson, 3Blue1Brown", url: "https://www.3blue1brown.com/lessons/fourier-transforms", use: "The winding picture used here comes from this lesson. Watch it first." }
  - { kind: video, title: "Lecture 8: Continuous-time Fourier transform", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/resources/lecture-8-continuous-time-fourier-transform", use: "From series to transform, then the properties one by one." }
---

## The idea

To ask "how much 2 Hz is in this signal?", wind the signal round a circle twice a second. If it holds nothing at that rate, the pieces spread all round and cancel. If it does, they gather on one side. The centre of mass tells you the answer.

[Off the tone](#set:s=burst;w=3;f=0.9) [On the tone](#set:s=burst;w=3;f=2)

## BTech level

$$X(f)=\int_{-\infty}^\infty x(t)\,e^{-j2\pi ft}\,dt,\qquad x(t)=\int_{-\infty}^\infty X(f)\,e^{j2\pi ft}\,df.$$

With $\omega=2\pi f$ the inverse gets a factor $\dfrac1{2\pi}$.

**Pairs to know:**

| $x(t)$ | $X(f)$ |
|---|---|
| pulse, height 1, width $T$ | $T\,\dfrac{\sin\pi fT}{\pi fT}$ |
| $\dfrac{\sin2\pi Bt}{2\pi Bt}$ | flat, height $\dfrac1{2B}$, for $\lvert f\rvert<B$ |
| $e^{-at}u(t)$ | $\dfrac1{a+j2\pi f}$ |
| $e^{-\pi t^2}$ | $e^{-\pi f^2}$ |
| $\delta(t)$ | 1 |
| $\cos2\pi f_0t$ | $\tfrac12\delta(f-f_0)+\tfrac12\delta(f+f_0)$ |

**What happens when you…**

- delay by $t_0$: multiply by $e^{-j2\pi ft_0}$ (size unchanged)
- multiply by $\cos2\pi f_ct$: half-size copies at $\pm f_c$
- squeeze, $x(at)$: spread, $\dfrac1{\lvert a\rvert}X\left(\dfrac fa\right)$
- differentiate: multiply by $j2\pi f$
- convolve in time: multiply in frequency, and the other way round

A real signal has $X(-f)=X^*(f)$. **Parseval:** $\int\lvert x\rvert^2dt=\int\lvert X\rvert^2df$.

$X(0)$ is the area of $x$, and $x(0)$ is the area of $X$. Many exam integrals fall to these two lines.

**Three moves cover most table questions.** Watch which side changes, and how.

[Delay, squeeze, multiply by a tone](#lab:lab-ft-moves)

[Delay: only phase](#set@lab-ft-moves:d=1;a=1;f=0) [Squeeze: wider](#set@lab-ft-moves:d=0;a=2.5;f=0) [Tone: copies](#set@lab-ft-moves:d=0;a=1;f=3)

## Master's level

**Duality.** If $x(t)\to X(f)$, then $X(t)\to x(-f)$. One table entry gives two.

**Time and bandwidth.** With rms widths, $\Delta t\,\Delta f\ge\dfrac1{4\pi}$, with equality only for the bell curve. A radar that wants fine range needs bandwidth, and so on.

**Smoothness decides the tails.** A jump gives tails like $1/f$, a corner $1/f^2$. That is why sharp pulses spill into neighbouring channels and why transmitters shape them.

**From periodic to not.** Repeating $x$ every $T_0$ samples its transform every $1/T_0$. So the [Fourier series](../fourier-series/) coefficients are $c_k=\dfrac1{T_0}X\left(\dfrac k{T_0}\right)$. [Sampling](../sampling/) in time does the mirror image.

## PhD refresher

- $L^1$: $X$ is continuous and tends to 0 (Riemann–Lebesgue). $L^2$: a unitary map (Plancherel), defined as a limit. Tones and steps need tempered distributions.
- The bell curve and the Hermite functions are eigenfunctions, with eigenvalues $1,-j,-1,j$.
- Paley–Wiener: a causal signal cannot have $\lvert X\rvert=0$ over a band. A strictly band-limited signal cannot be time-limited.
- Slepian: prolate spheroidal functions pack the most energy into a band. About $2BT$ of them fit, which is the real meaning of "$2BT$ degrees of freedom".

## Shortcuts

- **Area ↔ centre value:** $X(0)=\int x\,dt$ and $x(0)=\int X\,df$.
- **Energy ↔ energy:** if one side is a box, integrate the square there.
- **Real and even → real and even.** Real and odd → imaginary and odd.
- **A triangle is a box convolved with itself,** so its transform is sinc².
- **Multiply by $t$ ↔ differentiate in $f$.** Delay ↔ twist. Each rule has a mirror.

## Worked example

A radar sends a 1 µs rectangular pulse. Where is the first zero of its spectrum, and how large is the spectrum at 0.4 MHz compared with its peak?

1. $X(f)=T\,\dfrac{\sin\pi fT}{\pi fT}$. The first zero is at $fT=1$: **1 MHz**.
2. At $fT=0.4$: $\dfrac{\sin(0.4\pi)}{0.4\pi}=$ **0.757** of the peak.

About 90% of the pulse's energy lies between the first zeros. [The same shape at 1 s](#set:s=pulse;w=1;f=0.4)

## Practice

$x(t)=e^{-2t}u(t)$. Find $X(0)$ and the frequency in Hz where $\lvert X\rvert$ falls to $1/\sqrt2$ of that.

<details>
<summary>Show the answer</summary>

$X(0)=\dfrac12=$ **0.5**, the area of $x$.

$\lvert X\rvert=\dfrac1{\sqrt{4+\omega^2}}$ falls by $\sqrt2$ at $\omega=2$, so $f=\dfrac2{2\pi}=$ **0.318 Hz**.

</details>

## Where people slip

- **Mixing $f$ and $\omega$ forms.** Use one, and keep its $2\pi$ in the right place.
- **Forgetting the half** in the copies made by a cosine.
- **Expecting a delay to show in the size.** It only turns the phase. [Compare](#set:s=decay;w=1;f=0.4)
