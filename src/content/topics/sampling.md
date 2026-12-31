---
title: Sampling and aliasing
section: 2
year: 2
goal: Every phone call, song and sensor reading becomes numbers by sampling. This tells you how fast you must sample, and what goes wrong if you don't.
needs: [fourier-series]
covers: [Sampling theorem, Sampling and reconstruction]
drawing: One second of a cosine wave with dots where it is sampled, and the wave a receiver would rebuild from those dots alone. Below it, the spectrum after sampling and a folding diagram.
story:
  - say: "A 3 Hz wave, measured 20 times a second. The black dots are all we keep. The curve between them is thrown away."
    set: { f: 3, fs: 20, phase: 0, rebuilt: false }
  - say: "From the dots alone, the ideal filter rebuilds the wave exactly. Red lies on blue: nothing was lost."
    set: { rebuilt: true }
  - say: "Now slow the sampling. In the spectrum, copies of the signal slide inwards, because they sit at multiples of the sampling rate."
    set: { fs: 8 }
  - say: "Below 6 samples a second a copy crosses into the band the filter keeps. The dots now fit a slower wave, and that is the one you get."
    set: { fs: 5 }
  - say: "Follow the zigzag: raise the input frequency and the output climbs to fs/2, then folds back down. Two inputs, one output, no way to tell them apart."
    set: { f: 13, fs: 10 }
gate:
  - year: 2025
    q: 38
    asks: "A band-limited signal is sampled by an ideal impulse train that is shifted in time by τ, then passed through an ideal low-pass filter of gain Ts. What comes out?"
    solve: "Shifting the impulses multiplies the copy at kωs by a phase, exp(−jkωsτ). The copy at k = 0 has no phase change, and it is the only one the filter keeps. So f(t) comes back unshifted, as long as the copies do not overlap and the cutoff lies between the signal band and the next copy."
    key: "A"
sources:
  - { kind: video, title: "Lecture 16: Sampling", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/resources/lecture-16-sampling/", use: "A full lecture on this page's subject, with a strobe-light demonstration of aliasing." }
  - { kind: notes, title: "Lecture 16 notes", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/resources/mitres_6_007s11_lec16", use: "The slides and reading list that go with the lecture." }
  - { kind: video, title: "Lecture 21: Sampling", by: "Dennis Freeman, MIT", url: "https://ocw.mit.edu/courses/6-003-signals-and-systems-fall-2011/resources/lecture-21-sampling/", use: "A second explanation, by a different teacher." }
  - { kind: paper, title: "Communication in the Presence of Noise", by: "C. E. Shannon, 1949", url: "https://ieeexplore.ieee.org/document/1697831", use: "The paper that put the sampling theorem at the centre of communications." }
---

## The idea

Sampling keeps the value of a signal at regular moments and forgets the rest. That sounds like it must lose something. The surprise is that it doesn't, provided the signal contains no frequency at or above half the sampling rate.

If it does, those frequencies are not simply lost. They come back disguised as lower ones. That disguise is called **aliasing**.

[Sample fast enough](#set:f=3;fs=20;rebuilt=true) [Sample too slowly](#set:f=3;fs=5;rebuilt=true)

## BTech level

A signal whose highest frequency is $f_m$ can be rebuilt exactly from samples taken at a rate

$$f_s > 2 f_m .$$

The rate $2f_m$ is the **Nyquist rate**. Half the sampling rate, $f_s/2$, is the highest frequency you can trust.

**Why two samples per cycle?** Multiplying by an impulse train in time makes copies of the spectrum in frequency, one at every multiple of $f_s$:

$$X_s(f) = f_s \sum_{k=-\infty}^{\infty} X(f - k f_s).$$

The original occupies $-f_m$ to $f_m$. The first copy starts at $f_s - f_m$. They stay apart only if $f_s - f_m > f_m$. A low-pass filter then keeps the original and removes every copy.

**To find an alias**, subtract the nearest multiple of $f_s$ and drop the sign:

$$f_\text{out} = \lvert f - k f_s \rvert, \quad k = \text{nearest whole number to } f/f_s.$$

[Watch 7 Hz become 3 Hz](#set:f=7;fs=10;rebuilt=true)

## Master's level

The ideal filter's impulse response is a sinc, so reconstruction is a sum of sincs, one per sample:

$$x(t) = \sum_n x(nT)\,\operatorname{sinc}\!\left(\frac{t-nT}{T}\right).$$

These shifted sincs are orthogonal. Samples are the coordinates of a band-limited signal in that basis, which is why a signal of bandwidth $B$ lasting a time $T_0$ has about $2BT_0$ independent numbers in it.

In practice:

- **No signal is strictly band-limited**, so an anti-aliasing filter goes before the sampler. Once aliasing has happened, no later filter can undo it.
- **The sinc is not causal and dies away only as $1/t$.** Real systems oversample, so that a gentler filter is enough.
- **A band-pass signal** of bandwidth $B$ between $f_L$ and $f_H$ can be sampled far below $2f_H$, if the copies land in the gaps. The allowed rates are $\dfrac{2f_H}{n} \le f_s \le \dfrac{2f_L}{n-1}$ for whole numbers $n \le f_H/B$.
- **A DAC holds each sample** instead of making an impulse. That multiplies the spectrum by $\operatorname{sinc}(f/f_s)$, a loss of 3.92 dB at $f_s/2$.

**You need twice the *bandwidth*, not twice the top frequency.** If a band sits neatly between two multiples of $f_s/2$, a slow sampler folds it down without damage. Software radios depend on this.

[Sampling a band that starts high up](#lab:lab-bandpass)

[23 MHz works](#set@lab-bandpass:fs=23) [30 MHz fails](#set@lab-bandpass:fs=30) [Faster is not always safer: 50](#set@lab-bandpass:fs=50)

## PhD refresher

- Statement: if $\operatorname{supp} X \subseteq [-B, B]$ and $f_s > 2B$, then $x$ is determined by $x(n/f_s)$. At exactly $f_s = 2B$ it holds for finite-energy signals, but fails for a sinusoid at $B$: $\sin(2\pi B t)$ is zero at every sample. [See it fail](#set:f=5;fs=10;phase=90;rebuilt=true)
- Sampling is an isometry (up to scale) from the Paley–Wiener space $PW_B$ onto $\ell^2$. For uneven sampling, Landau's density result replaces the rate: the average density must still be at least the measure of the spectrum.
- The theorem uses only the spectral support. With other structure, such as sparsity, stable recovery is possible below this rate. That is compressed sensing, and it does not contradict the theorem.
- Quantisation is a separate loss. The usual $6.02N + 1.76$ dB figure assumes a full-scale sine and error that is uniform and uncorrelated with the signal.

## Shortcuts

- **Alias:** subtract the nearest multiple of $f_s$ and drop the sign. 7 kHz at 10 kHz becomes 3.
- **Strictly more than twice,** not equal: a sine sampled at exactly twice can give all zeros.
- **Bandpass:** $f_s\ge2f_H/n$, with $n$ the whole part of $f_H/B$.
- **Filter before the sampler, never after.** Once folded, an alias cannot be told from the truth.
- **Squaring a signal doubles its bandwidth. Multiplying two adds theirs.** Work that out before choosing $f_s$.

## Worked example

A sensor output contains tones at 3 Hz and 7 Hz. It is sampled at 10 Hz with no filter in front. What does the reconstructed signal contain?

1. The trusted band ends at $f_s/2 = 5$ Hz.
2. 3 Hz is inside it, so it comes back as 3 Hz.
3. 7 Hz is outside. The nearest multiple of 10 is 10, so it comes back as $\lvert 7 - 10 \rvert = 3$ Hz.

**Both tones land on 3 Hz and add together.** Nobody looking at the samples can tell how much came from each.

## Practice

A 13 kHz tone is sampled at 10 kHz and rebuilt with an ideal low-pass filter that cuts off at 5 kHz. What frequency comes out? What sampling rate would avoid the problem?

<details>
<summary>Show the answer</summary>

The nearest multiple of 10 kHz to 13 kHz is 10 kHz, so the output is **3 kHz**. To avoid aliasing, sample at more than $2 \times 13 =$ **26 kHz**.

[Check it on the drawing](#set:f=13;fs=10;rebuilt=true)

</details>

## Where people slip

- **"At least twice" or "more than twice"?** At exactly twice, a sine can be sampled at every zero crossing and vanish. Use *more than*.
- **Filtering after sampling to remove aliasing.** The alias sits inside the band you want to keep. The filter has to come before.
- **Taking the highest frequency from the look of the wave.** For a product such as $\cos(2\pi\,3t)\cos(2\pi\,5t)$, first turn it into a sum. It contains 2 Hz and 8 Hz.
