---
title: AM, FM and the superheterodyne receiver
section: 7
year: 3
goal: A voice cannot leave an antenna. A carrier can. Let the voice change the carrier's height or its pitch, and get it back at the other end.
needs: [fourier-transform, random-signals, diode-circuits]
covers: [Amplitude modulation, Angle modulation, Spectra of AM and FM, Superheterodyne receivers]
drawing: A carrier modulated by a tone, by one of four methods. Below, the lines of its spectrum on both sides of the carrier.
story:
  - say: "AM: the message is the outline of the carrier. A diode and a capacitor can follow it. In the spectrum: the carrier and a copy of the message on each side."
    set: { k: am, m: 0.6 }
  - say: "Modulate more than 100% and the outline folds over. The diode now follows the wrong shape. That is overmodulation."
    set: { k: am, m: 1.4 }
  - say: "The carrier line holds most of the power and no message. Leave it out and save the power. But then the receiver must make its own carrier, in step."
    set: { k: dsb }
  - say: "FM: the height never changes, only the pitch. Noise that rides on the height can be cut off. The price is many lines instead of two."
    set: { k: fm, b: 3 }
  - say: "At an index of 2.40 the carrier line vanishes altogether. All the power has moved to the sides. Engineers use this to measure the index."
    set: { k: fm, b: 2.4 }
sources:
  - { kind: course, title: "6.02 Digital Communication Systems, slides and notes", by: "MIT", url: "https://ocw.mit.edu/courses/6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/pages/lecture-slides/", use: "Lectures 15 and 16 on modulation and demodulation." }
  - { kind: notes, title: "Notes for lectures 21 and 25: second-order systems, feedback", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/pages/lecture-notes", use: "The lectures on amplitude modulation and demodulation, with a live radio." }
---

## The idea

Multiply by a carrier and the message moves up in frequency. That is the shift property of the Fourier transform, and nothing more. Everything else is about getting it *back*.

[AM](#set:k=am;m=0.6) [Too much](#set:k=am;m=1.4) [No carrier](#set:k=dsb) [One side](#set:k=ssb) [FM](#set:k=fm;b=3) [Carrier gone](#set:k=fm;b=2.4)

## BTech level

$$s_{AM}=A_c[1+\mu\cos\omega_mt]\cos\omega_ct,\qquad s_{FM}=A_c\cos(\omega_ct+\beta\sin\omega_mt)$$

| | Bandwidth | Useful power | Receiver |
|---|---|---|---|
| AM | $2f_m$ | $\dfrac{\mu^2}{2+\mu^2}$, at most 33% | a diode |
| DSB | $2f_m$ | 100% | multiplier, carrier in step |
| SSB | $f_m$ | 100% | multiplier |
| FM | $2(\beta+1)f_m$ | – | discriminator or PLL |

**AM power:** $P_t=P_c\left(1+\dfrac{\mu^2}2\right)$. Several tones: $\mu^2=\mu_1^2+\mu_2^2+\cdots$. From a scope: $\mu=\dfrac{V_{max}-V_{min}}{V_{max}+V_{min}}$.

**The diode detector** must be slow for the carrier and fast for the message:

$$\frac1{f_c}\ll RC<\frac{\sqrt{1-\mu^2}}{2\pi f_m\mu}.$$

[Choose the RC of the detector](#lab:lab-envelope)

[Good](#set@lab-envelope:tau=0.1;mu=0.6) [Too slow: cuts corners](#set@lab-envelope:tau=0.6;mu=0.6) [Too fast: ripples](#set@lab-envelope:tau=0.02;mu=0.6)

**FM.** $\beta=\dfrac{\Delta f}{f_m}=\dfrac{k_fA_m}{f_m}$. The lines have heights $J_n(\beta)$ at $f_c\pm nf_m$. Total power is always $A_c^2/2$. **Carson:** $B=2(\Delta f+f_m)$ holds about 98%.

*Phase modulation* is the same with $\beta_p=k_pA_m$, which does not depend on $f_m$. FM of $m(t)$ is PM of $\int m$.

## Master's level

**The superheterodyne.** A sharp filter that can be tuned over the whole band is nearly impossible. So do not tune the filter. *Move the station* to one fixed frequency, and filter there.

$$f_{LO}=f_{RF}+f_{IF},\qquad f_{image}=f_{RF}+2f_{IF}.$$

[One oscillator, two stations](#lab:lab-superhet)

[AM broadcast](#set@lab-superhet:f=1000;fi=455;Q=20) [Low IF: image too near](#set@lab-superhet:f=1000;fi=100;Q=20) [High station](#set@lab-superhet:f=1600;fi=455;Q=20)

Mixing gives sum *and* difference, so two stations land on the IF. The filter *before* the mixer must remove the image. The one after it must remove the neighbours. High IF helps the first, low IF the second. Good receivers convert twice, or use two mixers 90° apart to cancel the image.

**Why FM sounds better.** After the discriminator, noise density grows as $f^2$, since differentiating favours high frequencies. In the audio band little of it remains:

$$\frac{SNR_{FM}}{SNR_{base}}=\frac32\beta^2,\qquad\text{at the price of bandwidth}.$$

**Pre-emphasis** lifts treble before sending and lowers it after, together with that $f^2$ noise.

**Threshold.** Below about 10 dB of carrier-to-noise the noise vector sometimes swings right round the origin. Each turn is a click, and quality collapses.

## PhD refresher

- $e^{j\beta\sin\theta}=\sum J_n(\beta)e^{jn\theta}$ (Jacobi–Anger). $\sum J_n^2=1$. Significant lines number about $2(\beta+1)$, since $J_n(\beta)$ falls super-exponentially for $n>\beta$.
- Woodward: for large $\beta$ the FM spectrum takes the shape of the message's *amplitude distribution*. A triangle message gives a flat spectrum.
- A PLL demodulator lowers the threshold by 2–3 dB: it tracks with a loop bandwidth narrower than Carson's.
- Hartley, Weaver and polyphase receivers trade the image filter for matching. 1° and 0.1 dB of error leave about 40 dB of rejection. Zero IF removes the image, but adds offset, LO leakage and $1/f$ noise.

## Shortcuts

- **μ = 1: a third of the power is useful,** a sixth per sideband.
- **Image = station + 2 × IF** (oscillator above). **IF = 455 kHz** for AM, 10.7 MHz for FM.
- **FM broadcast:** 75 + 15 → $2\times90=180$ kHz.
- **Double the message amplitude:** Δf and β double. **Double its frequency:** Δf stays, β halves.
- **Frequency multiplier × n:** Δf and β × n, $f_m$ unchanged. **Mixer:** only $f_c$ moves.
- **Instantaneous frequency** = derivative of the angle ÷ 2π. Always start there.

## Worked example

An AM transmitter gives 10 kW without modulation and 11.8 kW with a tone. Find μ and the useful share of the power.

1. $1+\dfrac{\mu^2}2=1.18$, so $\mu=\sqrt{0.36}=$ **0.6**.
2. Sidebands carry 1.8 of 11.8 kW: **15.3%**.

[See it](#set:k=am;m=0.6)

## Practice

$s(t)=10\cos(2\pi10^6t+4\sin2\pi10^3t)$. Find the deviation, the bandwidth by Carson, and the power into 1 Ω.

<details>
<summary>Show the answer</summary>

$\beta=4$, $f_m=1$ kHz, so $\Delta f=$ **4 kHz**, $B=2(4+1)=$ **10 kHz**, and $P=\dfrac{10^2}2=$ **50 W**, whatever β is.

</details>

## Where people slip

- **A diode on DSB.** It gives $\lvert m(t)\rvert$, with every zero crossing turned into a corner.
- **Multiplying β by 2 for bandwidth.** Carson's 1 is there too.
- **"FM takes bandwidth 2Δf, so make Δf tiny."** Even $\beta\ll1$ needs $2f_m$, as much as AM.
