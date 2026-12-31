---
title: z-transform and digital filters
section: 2
year: 3
goal: The equaliser in your phone and the filter in every software radio is a few multiplications per sample. This page shows how poles and zeros decide what those multiplications do.
needs: [dft, s-plane, frequency-response]
covers: [z-transform, FIR filter design, IIR filter design]
drawing: The size of H(z) as a surface over the z-plane. Poles are amber posts that push it up, zeros pull it to the floor. A red line runs round the unit circle on the surface, and its height is the frequency response shown below.
story:
  - say: "The height of this sheet is |H(z)|. Two poles hold it up like tent posts. A walk round the unit circle, the red line, is the frequency response."
    set: { kind: poles, wc: 60, r: 0.8 }
  - say: "Move the poles closer to the circle. The red line passes near the posts and rises sharply there: a narrow filter that rings for longer."
    set: { kind: poles, wc: 60, r: 0.97 }
  - say: "Push them outside. The impulse response now grows for ever. A stable causal filter keeps its poles inside the circle."
    set: { kind: poles, wc: 60, r: 1.05 }
  - say: "An IIR low-pass needs only two poles and two zeros to do this. The zeros at ω = π pin the sheet to the floor."
    set: { kind: iir, wc: 60 }
  - say: "An FIR filter has all its poles at the centre, so it is always stable. It shapes the response with zeros alone, and needs many."
    set: { kind: fir, wc: 60, m: 20 }
    view: top
  - say: "A longer FIR gives a sharper edge. Its impulse response is symmetric, so every frequency is delayed by the same time."
    set: { kind: fir, wc: 60, m: 60 }
sources:
  - { kind: book, title: "Introduction to Digital Filters with Audio Applications", by: "Julius O. Smith III, Stanford (free online)", url: "https://ccrma.stanford.edu/~jos/filters/", use: "Transfer functions, poles and zeros, and design, with sound examples." }
  - { kind: book, title: "The Scientist and Engineer's Guide to Digital Signal Processing", by: "Steven W. Smith (free online)", url: "https://www.analog.com/en/content/scientist_engineers_guide/fca.html", use: "Chapters 14 to 21. Chapter 16 is the windowed-sinc design used here." }
  - { kind: course, title: "Signals and Systems, lecture notes", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/pages/lecture-notes", use: "The z-transform and the mapping from continuous to discrete filters." }
---

## The idea

A digital filter adds up recent inputs, and perhaps recent outputs, each times a constant. The z-transform turns that recipe into a fraction. Where the bottom is zero the filter wants to shout (a **pole**). Where the top is zero it goes silent (a **zero**). Frequencies live on the unit circle, so what matters is how close the poles and zeros come to each point of it.

[Gentle](#set:kind=poles;wc=60;r=0.8) [Sharp](#set:kind=poles;wc=60;r=0.97) [Unstable](#set:kind=poles;wc=60;r=1.05)

## BTech level

$$X(z)=\sum_nx[n]z^{-n},\qquad x[n-1]\to z^{-1}X(z),\qquad a^nu[n]\to\frac1{1-az^{-1}},\ \lvert z\rvert>\lvert a\rvert$$

The **region of convergence** matters. $-a^nu[-n-1]$ has the same formula with $\lvert z\rvert<\lvert a\rvert$.

- Right-sided signal: outside the outermost pole. Left-sided: inside the innermost. Two-sided: a ring.
- **Stable** if the region contains the unit circle. **Causal and stable** if all poles are inside it.
- Frequency response: put $z=e^{j\omega}$.

A difference equation $y[n]=\sum b_kx[n-k]-\sum a_ky[n-k]$ gives $H(z)=\dfrac{\sum b_kz^{-k}}{1+\sum a_kz^{-k}}$.

| | FIR | IIR |
|---|---|---|
| Uses past outputs | no | yes |
| Always stable | yes | no |
| Exactly linear phase | easy | not possible if causal |
| Work for a sharp edge | a lot | little |

**FIR by windowing.** Take the ideal response, a sinc, keep $M+1$ samples and fade the ends:

$$h[n]=\frac{\sin\omega_c(n-M/2)}{\pi(n-M/2)}\,w[n].$$

With a Hamming window the edge is about $6.6\pi/M$ wide.

**IIR by the bilinear transform.** Start from an analog filter and put $s=\dfrac2T\,\dfrac{1-z^{-1}}{1+z^{-1}}$. The whole $j\omega$ axis wraps once round the circle, so there is no aliasing, but frequency is bent: $\Omega=\dfrac2T\tan\dfrac\omega2$. Correct the cut-off for this first (**pre-warping**).

## Master's level

**Impulse invariance** samples the analog response instead: a pole at $s_k$ goes to $e^{s_kT}$. Frequencies stay straight but alias, so it suits only low-pass and band-pass filters.

**Linear phase** needs $h[n]=\pm h[M-n]$. Its zeros come in sets of four: $z,\,z^*,\,1/z,\,1/z^*$. The four types have forced zeros: even symmetry with odd $M$ must be zero at $\omega=\pi$, so it cannot be a high-pass filter.

**Reading the plane.** At frequency $\omega$ the gain is *(product of distances to the zeros) ÷ (product of distances to the poles)*. A pole at radius $r$ gives a peak about $2(1-r)$ radians wide.

**Parks–McClellan** spreads the error evenly over each band and needs a shorter filter than windowing.

**Why pre-warping is needed.** The bilinear transform squeezes an endless analog axis onto half a circle, so high frequencies bend. Aim for the bent value and the cut-off lands where you want.

[Bent frequency, and how to correct it](#lab:lab-warp)

[30°: hardly bent](#set@lab-warp:w=30) [150°: badly bent](#set@lab-warp:w=150)

## PhD refresher

- Finite word length: poles near the circle move a lot when coefficients are rounded. Use second-order sections. Direct form of high order is the classic failure.
- Limit cycles: rounding inside a feedback loop can keep a small output alive with no input.
- Any stable $H$ splits into minimum phase times all-pass. Spectral factorisation picks the minimum phase factor from $\lvert H\rvert^2$.
- Polyphase form puts a decimating filter after the down-sampler (noble identities), so work is done at the low rate.

## Shortcuts

- **Stable and causal:** poles inside the unit circle. That is the whole test.
- **$z=1$ is DC, $z=-1$ is half the sampling rate.** Put them in $H(z)$ to know what kind of filter it is in ten seconds.
- **Only $b$ terms → FIR.** Any $a$ term → IIR.
- **Zeros on the circle** kill that frequency completely. A notch is a zero on the circle with a pole just behind it.
- **Second-order denominator** $1-2r\cos\theta\,z^{-1}+r^2z^{-2}$: read off $r$ and θ directly.

## Worked example

Design a second-order Butterworth low-pass with its cut-off at a quarter of the sampling rate.

1. $\omega_c=2\pi\times\tfrac14=\tfrac\pi2$. Pre-warp: $K=\tan\dfrac{\omega_c}2=1$.
2. Analog prototype: $\dfrac1{s^2+\sqrt2s+1}$, with $s\to\dfrac1K\cdot\dfrac{1-z^{-1}}{1+z^{-1}}$.
3. Collect terms: $H(z)=\dfrac{0.293\,(1+2z^{-1}+z^{-2})}{1+0.172z^{-2}}$.
4. Check at the cut-off, $z=j$: $\lvert H\rvert=\dfrac{0.293\times2}{0.828}=$ **0.707**.

[See it](#set:kind=iir;wc=90)

## Practice

$y[n]=0.5\,y[n-1]+x[n]$. Is it stable, and what is its gain at $\omega=0$ and at $\omega=\pi$?

<details>
<summary>Show the answer</summary>

$H(z)=\dfrac1{1-0.5z^{-1}}$. The pole is at 0.5, inside the circle: stable.

At $\omega=0$, $z=1$: gain $=\dfrac1{0.5}=$ **2**. At $\omega=\pi$, $z=-1$: gain $=\dfrac1{1.5}=$ **0.667**. A low-pass filter.

</details>

## Where people slip

- **Quoting $X(z)$ without its region.** The same formula can mean two different signals.
- **Skipping the pre-warp.** The cut-off then lands too low.
- **Signs of the feedback terms.** $y[n]=0.5y[n-1]+\dots$ gives $1-0.5z^{-1}$ in the denominator.
