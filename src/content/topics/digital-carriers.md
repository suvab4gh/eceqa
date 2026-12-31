---
title: ASK, PSK and FSK
section: 7
year: 3
goal: Three ways to put a bit on a carrier. Change its height, its phase or its pitch. One is simple, one is strongest, one is sturdy, and geometry says why.
needs: [am-fm, qam-noise]
covers: [ASK and FSK, Bandwidth]
drawing: Eight bits sent on a carrier by one of three methods. Below, how the power spreads around the carrier, once plainly and once in dB, with the usual bandwidth shaded.
story:
  - say: "On and off. The simplest: a lamp. But half the time you send nothing, and noise only has to look like a little signal."
    set: { k: ask, rb: 10 }
  - say: "Turn the carrier upside down for a 0. Now both bits send full power, and they are exact opposites. Nothing can be further apart."
    set: { k: psk, rb: 10 }
  - say: "Two pitches. The height stays constant, which kind amplifiers love, and a simple receiver just asks which filter is louder."
    set: { k: fsk, h: 2, rb: 10 }
  - say: "Move the tones together to save bandwidth. Half a cycle of difference per bit is the least that keeps them apart. That is MSK, close to what GSM uses."
    set: { k: fsk, h: 0.5, rb: 10 }
sources:
  - { kind: course, title: "6.450 Principles of Digital Communications I", by: "Robert Gallager and Lizhong Zheng, MIT", url: "https://ocw.mit.edu/courses/6-450-principles-of-digital-communications-i-fall-2006", use: "Signals as points in a space, and passband modulation." }
  - { kind: course, title: "6.02 Digital Communication Systems, slides and notes", by: "MIT", url: "https://ocw.mit.edu/courses/6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/pages/lecture-slides/", use: "Modulation, noise and bit errors." }
---

## The idea

Two bits are two waves. Noise shoves the received one about. What matters is only **how far apart** the two waves are, compared with the noise. Distance here is energy of the difference:

$$d^2=\int_0^T\left(s_1-s_0\right)^2dt.$$

[Height](#set:k=ask) [Phase](#set:k=psk) [Pitch](#set:k=fsk;h=1) [Pitch, closest](#set:k=fsk;h=0.5)

- **PSK:** the waves are opposite, $\leftarrow\ \rightarrow$, so $d=2\sqrt{E_b}$.
- **FSK:** the waves are at right angles, $\uparrow\ \rightarrow$, so $d=\sqrt2\sqrt{E_b}$.
- **ASK:** one is nothing, the other twice the average energy: also $\sqrt2\sqrt{E_b}$.

## BTech level

$$P_b=Q\left(\frac d{\sqrt{2N_0}}\right)$$

| | Coherent $P_b$ | Without the phase | Main lobe |
|---|---|---|---|
| ASK (on–off) | $Q\left(\sqrt{E_b/N_0}\right)$ | about 1 dB worse | $2R_b$ |
| BPSK | $Q\left(\sqrt{2E_b/N_0}\right)$ | DPSK: $\tfrac12e^{-E_b/N_0}$ | $2R_b$ |
| FSK | $Q\left(\sqrt{E_b/N_0}\right)$ | $\tfrac12e^{-E_b/2N_0}$ | tone spacing $+\,2R_b$ |
| QPSK | as BPSK | – | $R_b$ |

**Bandwidth.** The null-to-null values above are for rectangular pulses. With raised-cosine pulses of roll-off α:

$$B=R_s(1+\alpha),\qquad R_s=\frac{R_b}{\log_2M}.$$

More bits per symbol, fewer symbols, less bandwidth. (For *M-ary FSK* it is the reverse: more tones, *more* bandwidth, less power.)

**How close may two tones be?** Multiply them and average over one bit. When the average is zero, neither filter hears the other.

[Two tones, moved apart](#lab:lab-orthogonal)

[½: just orthogonal](#set@lab-orthogonal:h=0.5) [0.72: slightly opposed](#set@lab-orthogonal:h=0.72) [¼: confused](#set@lab-orthogonal:h=0.25) [1: OFDM](#set@lab-orthogonal:h=1)

$$\Delta f_{min}=\frac1{2T}\ \text{(phase known)},\qquad\frac1T\ \text{(not known)}.$$

It is orthogonality of sines, as in the Fourier series. OFDM packs a thousand carriers exactly $1/T$ apart, overlapping and yet deaf to each other.

## Master's level

[Error rates side by side](#lab:lab-ber)

[9.6 dB](#set@lab-ber:d=9.6) [12.6 dB](#set@lab-ber:d=12.6)

**What you pay for not knowing the phase.** DPSK compares each symbol with the last one, so noise enters twice: under 1 dB worse at low error rates. For FSK too the loss is about 1 dB.

**Why constant height matters.** A power amplifier is efficient only near its limit, where it is not linear. FSK, MSK and GMSK do not care. QPSK passes through zero when both bits flip. Offset-QPSK shifts one stream by half a symbol, so it never does.

**Continuous phase.** If the phase does not jump at bit edges, side lobes fall faster: $1/f^4$ for MSK against $1/f^2$. Compare them in dB: [PSK](#set:k=psk) [MSK](#set:k=fsk;h=0.5). GMSK rounds the corners further with a Gaussian filter.

Such FSK *is* FM with a square message. Carson's rule fits: $\Delta f=\tfrac h2R_b$ and $f_m=\tfrac12R_b$ give $B=(h+1)R_b$.

## PhD refresher

- Average PSD of linear modulation: $S(f)=\dfrac{\sigma_a^2}T\lvert P(f)\rvert^2+\dfrac{\lvert m_a\rvert^2}{T^2}\sum\left\lvert P\left(\tfrac nT\right)\right\rvert^2\delta\left(f-\tfrac nT\right)$. Spikes come from the mean of the symbols. That is ASK's carrier.
- $M$ orthogonal signals approach $E_b/N_0=\ln2$ as $M\to\infty$, with bandwidth efficiency going to zero: capacity from the power-limited side.
- CPM with memory gains distance over MSK without extra bandwidth. Laurent writes it as a sum of a few PAM pulses, which gives simple receivers.
- On a Rayleigh fading channel $P_b\approx\dfrac1{4\,E_b/N_0}$: a straight line, not a cliff. Diversity of order $L$ gives slope $L$.

## Shortcuts

- **Draw the points, measure $d$, put it in $Q(d/\sqrt{2N_0})$.** It covers every binary scheme.
- **PSK beats FSK and ASK by 3 dB** at the same average energy.
- **$10^{-5}$ needs** 9.6 dB (BPSK), 12.6 dB (coherent FSK), 13.4 dB (envelope FSK).
- **QPSK = two BPSKs at right angles:** same $P_b$, half the bandwidth.
- **Number of tones or phases:** bandwidth of PSK falls with $\log_2M$, that of FSK grows with $M$.

## Worked example

Bits at 10 kbit/s are sent by BPSK with $\alpha=0.25$ pulses. Find the bandwidth. And with 16-PSK?

1. BPSK: $R_s=10$ kBd, $B=10\times1.25=$ **12.5 kHz**.
2. 16-PSK carries 4 bits: $R_s=2.5$ kBd, $B=$ **3.125 kHz**.

But the 16 points sit on one circle, much closer together. The bandwidth is paid for in power.

## Practice

What is the least tone spacing for coherent FSK at 20 kbit/s? And without known phase?

<details>
<summary>Show the answer</summary>

$T=50$ µs. Coherent: $\dfrac1{2T}=$ **10 kHz**. Otherwise $\dfrac1T=$ **20 kHz**.

</details>

## Where people slip

- **Peak or average energy for ASK.** With the same *peak*, ASK is 6 dB worse than PSK. With the same average, 3 dB.
- **DPSK is not PSK with a differential encoder** and a coherent receiver. That one makes about twice the errors of PSK.
- **Baud and bits.** Bandwidth follows the symbol rate.
