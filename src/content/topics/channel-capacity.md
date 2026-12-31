---
title: Mutual information and channel capacity
section: 7
year: 4
goal: Every channel has a speed limit, set by its bandwidth and its noise. Below it, errors can be made as rare as you like. Above it, never.
needs: [entropy, qam-noise]
covers: [Mutual information, Channel capacity theorem]
drawing: A channel with its inputs, outputs and the chance of each path. Below, how many bits really get through, for every way of choosing the inputs.
story:
  - say: "One bit in ten arrives flipped. How much gets through? Not 0.9 bits. You do not know which ones are wrong, and that doubt costs too."
    set: { k: bsc, e: 0.1, q: 0.5 }
  - say: "Send almost only zeros and there is little to learn. The best is an even mix. The top of this curve is the capacity: 0.531 bits a use."
    set: { k: bsc, e: 0.1, q: 0.9 }
  - say: "At one flip in two the output has nothing to do with the input. Capacity is zero. And with every bit flipped? Full capacity: just turn them over."
    set: { k: bsc, e: 0.5, q: 0.5 }
  - say: "Losing a bit is kinder than flipping it, because you know which one is missing. One in ten lost leaves exactly 0.9."
    set: { k: bec, e: 0.1, q: 0.5 }
sources:
  - { kind: book, title: "Information Theory, Inference, and Learning Algorithms", by: "David MacKay, Cambridge (free to read online)", url: "http://www.inference.phy.cam.ac.uk/mackay/itila/", use: "Chapters 8 to 11: dependence, noisy channels, and the real theorem." }
  - { kind: paper, title: "A Mathematical Theory of Communication", by: "C. E. Shannon, 1948", url: "https://people.csail.mit.edu/dmoshkov/courses/codes/shannon1948.pdf", use: "Part II, the discrete channel with noise." }
  - { kind: course, title: "6.451 Principles of Digital Communication II", by: "MIT OpenCourseWare", url: "https://ocw.mit.edu/courses/6-451-principles-of-digital-communication-ii-spring-2005/", use: "Lectures 1 to 4: the gap to capacity on real channels." }
---

## The idea

Before you look at the output you are $H(X)$ bits in doubt about what was sent. Afterwards, $H(X\mid Y)$ bits of doubt remain. What the channel gave you is the difference:

$$I(X;Y)=H(X)-H(X\mid Y).$$

[1 in 10 flipped](#set:k=bsc;e=0.1;q=0.5) [Half flipped: useless](#set:k=bsc;e=0.5;q=0.5) [All flipped: perfect](#set:k=bsc;e=1;q=0.5) [1 in 10 lost](#set:k=bec;e=0.1;q=0.5)

## BTech level

**Mutual information** is symmetric, never negative, and has three faces:

$$I=H(X)-H(X\mid Y)=H(Y)-H(Y\mid X)=H(X)+H(Y)-H(X,Y).$$

The second is usually the easy one: $H(Y\mid X)$ is just the noise.

**Capacity** $C=\max_{p(x)}I(X;Y)$, in bits per use.

| Channel | Capacity |
|---|---|
| Binary symmetric, flips with $p$ | $1-H(p)$ |
| Binary erasure, loses with $\varepsilon$ | $1-\varepsilon$ |
| Noiseless, $M$ symbols | $\log_2M$ |
| Gaussian noise, bandwidth $B$ | $B\log_2\left(1+\dfrac SN\right)$ bit/s |

**Shannon's theorem.** For any rate $R<C$ there are codes whose error chance is as small as you like. For $R>C$ there are none.

**Bandwidth against power,** with $N=N_0B$:

[More bandwidth, or more power?](#lab:lab-shannon)

[Narrow](#set@lab-shannon:b=0.5;s=10) [Medium](#set@lab-shannon:b=5;s=10) [Very wide: no more gain](#set@lab-shannon:b=80;s=10)

More bandwidth lets in more noise as well. The limit is $C_\infty=\dfrac P{N_0\ln2}=1.44\dfrac P{N_0}$.

- *Short of bandwidth* (left): doubling $B$ nearly doubles $C$, doubling power adds one bit per Hz.
- *Short of power* (right): doubling power doubles $C$, bandwidth is worth nothing.

## Master's level

**The price of a bit.** Put $R=C$ and $P=E_bR$, and let $\eta=R/B$ be the bits per second per hertz:

$$\frac{E_b}{N_0}\ge\frac{2^\eta-1}\eta\ \xrightarrow{\ \eta\to0\ }\ \ln2=-1.59\text{ dB}.$$

[Where real modulations stand](#lab:lab-gap)

[4-QAM](#set@lab-gap:M=4;e=-5) [16-QAM](#set@lab-gap:M=16;e=-5) [256-QAM](#set@lab-gap:M=256;e=-5)

Without coding all of them stand some 7–8 dB to the right of the limit. Turbo and LDPC codes close nearly all of that. This took from 1948 to 1993.

**Why a code can work at all.** In $n$ uses the noise moves a word to about $2^{nH(Y\mid X)}$ typical places. There is room for $2^{nH(Y)}$ in all. So $2^{n(H(Y)-H(Y\mid X))}=2^{nI}$ words fit with hardly any overlap. It is sphere packing in very many dimensions.

**Several channels, one power budget.** Pour power like water into a vessel whose floor is the noise: good channels get more, the worst nothing. This is *water-filling*. Every ADSL modem does it, tone by tone.

## PhD refresher

- Converse by Fano: $H(X\mid Y)\le1+P_e\log\lvert\mathcal X\rvert$, so $P_e\ge1-\dfrac CR-\dfrac1{nR}$ above capacity. The strong converse sends $P_e\to1$.
- Finite length (Polyanskiy–Poor–Verdú): $R\approx C-\sqrt{\dfrac Vn}\,Q^{-1}(\varepsilon)$, with dispersion $V$. For a BSC, $V=p(1-p)\log_2^2\dfrac{1-p}p$.
- Feedback does not raise the capacity of a memoryless channel. It can simplify coding greatly (Schalkwijk–Kailath).
- MIMO: $C=\log_2\det\left(I+\dfrac\rho{n_t}HH^\dagger\right)$, growing as $\min(n_t,n_r)$ at high SNR: the singular values of the channel are parallel pipes.
- Polar codes reach capacity provably, by splitting $n$ uses into almost perfect and almost useless ones.

## Shortcuts

- **3 dB more power → about 1 bit/s/Hz more,** once SNR is high.
- **$\log_2(1+SNR)\approx SNR_{dB}/3$.** 30 dB → 10 bit/s/Hz.
- **SNR of 1, 3, 7, 15, 31, 63 → 1, 2, 3, 4, 5, 6.** Exams love these.
- **Convert dB first.** 20 dB is 100, not 20.
- **−1.59 dB:** the wall. Anything that claims less is wrong.
- **BSC at 0.11 has half capacity.**

## Worked example

A telephone line has 3.1 kHz of bandwidth and a signal-to-noise ratio of 30 dB. Find its capacity.

1. 30 dB is 1000.
2. $C=3100\times\log_21001=$ **30.9 kbit/s**.

Modems over analog lines at both ends stopped at 33.6 kbit/s, on slightly better lines. It was not for lack of trying.

## Practice

A channel has $P/N_0=10^6$ Hz. Compare the capacities for 1 MHz and for endless bandwidth.

<details>
<summary>Show the answer</summary>

$10^6\log_22=$ **1 Mbit/s**. Endless: $1.443\times10^6=$ **1.443 Mbit/s**. All the spectrum in the world gives only 44% more.

</details>

## Where people slip

- **"Capacity is the rate with no errors."** It is the edge of what coding *can* reach, with long blocks and delay.
- **Using $N_0$ for $N$.** $N=N_0B$, so $N$ grows as you widen the band.
- **Taking $1-p$ for a flipping channel.** That is the erasure channel.
