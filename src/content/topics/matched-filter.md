---
title: Inter-symbol interference and the matched filter
section: 7
year: 4
goal: Two enemies wait at the receiver. The neighbours of a symbol leak into it, and noise lies on top. Pulse shape beats the first, one particular filter beats the second.
needs: [convolution, digital-carriers, random-signals]
covers: [Inter-symbol interference, Matched filter receiver]
drawing: An eye diagram, ninety symbols drawn over each other. Below, one pulse with dots where its neighbours are sampled, and the spectrum of the pulse.
story:
  - say: "Every trace passes through one of two points at the sampling moment. The eye is wide open. Sample there and you cannot go wrong."
    set: { a: 0.5, e: 0, s: 0, t: 0 }
  - say: "A wider pulse spectrum opens it further. The secret: each pulse is zero at the centre of all its neighbours. They overlap, but nobody looks there."
    set: { a: 1, e: 0, s: 0, t: 0 }
  - say: "Squeeze the bandwidth. The pulse rings for longer. At the exact centre all is well, but a small error in timing is now deadly."
    set: { a: 0.05, e: 0, s: 0, t: 0.15 }
  - say: "Add an echo from the channel, turned upside down by a reflection. The zeros no longer fall where they should, and the eye closes, without any noise at all."
    set: { a: 0.5, e: -0.5, s: 0, t: 0 }
  - say: "Noise makes the traces fuzzy. The opening that is left is your safety margin. Every receiver designer looks at this picture first."
    set: { a: 0.5, e: -0.2, s: 0.12, t: 0 }
sources:
  - { kind: course, title: "6.450 Principles of Digital Communications I", by: "Robert Gallager and Lizhong Zheng, MIT", url: "https://ocw.mit.edu/courses/6-450-principles-of-digital-communications-i-fall-2006", use: "Nyquist pulses, matched filters and detection." }
  - { kind: course, title: "6.02 Digital Communication Systems, slides and notes", by: "MIT", url: "https://ocw.mit.edu/courses/6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/pages/lecture-slides/", use: "Lecture 11: the LTI channel, interference and eye diagrams." }
---

## The idea

People speaking in a hall with an echo must speak slowly, or words run into each other. That is **inter-symbol interference** (ISI). And to hear one voice in a crowd, you listen for *that voice*: you match what you hear against what you expect. That is the **matched filter**.

[Open eye](#set:a=0.5;e=0;s=0;t=0) [Narrow band](#set:a=0.05;e=0;s=0;t=0.15) [Echo](#set:a=0.5;e=-0.5;s=0;t=0) [Noise too](#set:a=0.5;e=-0.2;s=0.12;t=0)

## BTech level

**No ISI in time:** $p(0)=1$, $p(kT)=0$ for every other $k$.

**The same in frequency (Nyquist):** copies of $P(f)$, shifted by $1/T$, must add up to a constant:

$$\sum_kP\left(f-\frac kT\right)=T.$$

So the least bandwidth for $R_s$ symbols a second is $R_s/2$. That is the sampling theorem read backwards.

**Raised cosine:** leaves room for real filters. $B=\dfrac{1+\alpha}{2T}$ at baseband, twice that on a carrier. A larger α costs bandwidth, but its tails die as $1/t^3$, so timing matters less.

**Matched filter.** To detect a pulse $s(t)$ in white noise, the best linear filter is

$$h(t)=s(T-t),\qquad SNR_{max}=\frac{2E}{N_0}.$$

[Average for how long?](#lab:lab-matched)

[Too short](#set@lab-matched:w=0.2;s=1) [Matched](#set@lab-matched:w=1;s=1) [Too long](#set@lab-matched:w=2.5;s=1)

Too short: you throw signal away. Too long: you collect only noise. For a rectangular pulse, the matched filter is *integrate for $T$, then look*.

- Its output at $T$ is the **correlation** of what came with what you hoped for.
- Its output for the pulse alone is the pulse's **autocorrelation**, largest at $T$.
- Only the *energy* of the pulse counts, never its shape.

## Master's level

**Why it is best** is one line. The output at $T$ is an inner product $\langle h,r\rangle$. Noise power goes with $\lVert h\rVert^2$. By Cauchy–Schwarz $\langle h,s\rangle^2\le\lVert h\rVert^2\lVert s\rVert^2$, with equality only if $h$ is parallel to $s$. *Point your filter at the signal.*

**Both at once.** Split the raised cosine: a square root in the transmitter, a square root in the receiver. The pair has no ISI, and the receiver is matched. This is standard in modems.

**When the channel spoils it,** undo it. An **equaliser** is a filter with response $1/H(f)$.

[Undo an echo with a few taps](#lab:lab-equaliser)

[One tap: nothing](#set@lab-equaliser:a=0.5;n=1) [Four taps](#set@lab-equaliser:a=0.5;n=4) [Strong echo: slow, and noisy](#set@lab-equaliser:a=0.9;n=12)

*Zero-forcing* removes all ISI, but where $H$ is small it lifts the noise. *MMSE* balances the two: $\dfrac{H^*}{\lvert H\rvert^2+N_0/E_s}$. *Decision feedback* subtracts the tails of symbols already decided, without adding noise, until one decision is wrong.

**Partial response:** allow *known* ISI. Duobinary, $1+D$, reaches the Nyquist rate with a filter that can be built.

## PhD refresher

- The sampled outputs of the matched filter are sufficient statistics. Nothing is lost by throwing the rest away.
- The best detector with ISI is a sequence detector: Viterbi on a trellis of $M^L$ states (Forney). Its loss is set by the shortest error event, $d_{min}^2$, not by noise enhancement.
- Faster than Nyquist (Mazo): sinc pulses may be sent up to about 25% faster before $d_{min}$ of binary signalling falls at all.
- OFDM turns one channel with ISI into many flat ones: the cyclic prefix makes the channel matrix circulant, and the DFT diagonalises it. Sines are the eigenvectors.
- With coloured noise, whiten first: $H(f)=\dfrac{S^*(f)}{S_n(f)}e^{-j2\pi fT}$.

## Shortcuts

- **Nyquist check:** is $P(f)$ odd-symmetric about $\left(\tfrac1{2T},\tfrac T2\right)$? Then there is no ISI. Look, do not integrate.
- **Peak of a matched filter** = energy of the pulse. **Noise variance** = $\tfrac{N_0}2E$.
- **Rectangular pulse → triangular output.** Base $2T$, peak at $T$.
- **Binary receiver:** filter matched to $s_1-s_0$, threshold half way.
- **Symbol rate** in a baseband channel of $B$: $\dfrac{2B}{1+\alpha}$. On a carrier with bandwidth $B$: $\dfrac B{1+\alpha}$.

## Worked example

A baseband channel has 2400 Hz. With roll-off 0.5 and 8 levels per symbol, how many bits a second go through?

1. $R_s=\dfrac{2\times2400}{1.5}=3200$ symbols/s.
2. 3 bits each: **9600 bit/s**.

## Practice

A pulse of 2 V lasts 1 ms, in white noise with $N_0/2=10^{-4}$ W/Hz (1 Ω). Find the best output signal-to-noise ratio.

<details>
<summary>Show the answer</summary>

$E=2^2\times10^{-3}=4$ mJ. $\dfrac{2E}{N_0}=\dfrac{8\times10^{-3}}{2\times10^{-4}}=$ **40**, or **16 dB**.

</details>

## Where people slip

- **Forgetting to turn the pulse round.** $h(t)=s(T-t)$. For a symmetric pulse it does not show, otherwise it does.
- **"No ISI" means no overlap.** They overlap a great deal. Only the sampling moments are clean.
- **Matched to what was sent?** It must match what *arrives*, after the channel.
