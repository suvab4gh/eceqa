---
title: QAM, noise and errors
section: 7
year: 3
goal: Wi-Fi and 5G speed up when the signal is good and slow down when it is not. This picture is the reason.
needs: [fourier-series]
covers: [PSK and QAM, MAP and ML detection, SNR and BER]
drawing: A landscape of rounded hills, one over each symbol a transmitter can send, showing where the noisy signal is likely to land. Dots on the surface are 1500 received symbols, red where the receiver would guess wrong.
story:
  - say: "The transmitter picks one of two points and sends it. Noise pushes it off target, so it lands somewhere on a hill around the point it sent."
    set: { m: "2", snr: 10 }
    view: start
  - say: "The receiver sees only where it landed, and guesses the nearest point. With just two hills, far apart, it is almost never wrong."
    view: top
  - say: "Two points carry one bit each time. Use sixteen, and each carries four bits: four times the data, in the same bandwidth."
    set: { m: "16", snr: 22 }
    view: start
  - say: "But the power is the same, so the points sit closer together. Turn the noise up, the hills run into each other, and red dots appear."
    set: { snr: 13 }
  - say: "More bits per symbol, or fewer mistakes: at a given power you choose. Your phone makes this choice again and again as you move."
    set: { m: "64", snr: 24 }
    view: top
gate:
  - year: 2024
    q: 45
    asks: "Symbols −4, 0 and +4 are equally likely. Gaussian noise of variance 4 is added. Find the error probability of the best receiver, in terms of Q."
    solve: "Neighbours are 4 apart, so the threshold is 2 away, and with σ = 2 each crossing has probability Q(1). The outer symbols can go wrong one way and the middle one two ways: (1 + 2 + 1)/3 × Q(1) = (4/3)Q(1)."
    key: "B, (4/3)Q(1)"
  - year: 2025
    q: 41
    asks: "Symbols −2, 0 and 2 are equally likely and are sent through Gaussian noise N to a maximum-likelihood receiver. If Pe = α P(N > 1), what is α?"
    solve: "The thresholds are at ±1, one unit from each symbol. As above, the average is (1 + 2 + 1)/3 = 4/3."
    key: "D, 4/3"
sources:
  - { kind: course, title: "6.450 Principles of Digital Communications I", by: "Robert Gallager and Lizhong Zheng, MIT", url: "https://ocw.mit.edu/courses/6-450-principles-of-digital-communications-i-fall-2006", use: "Full video course and free notes. The chapters on detection cover this page at Master's level." }
  - { kind: course, title: "6.451 Principles of Digital Communication II", by: "MIT OpenCourseWare", url: "https://ocw.mit.edu/courses/6-451-principles-of-digital-communication-ii-spring-2005/", use: "What comes next: coding, and getting close to Shannon's limit." }
  - { kind: paper, title: "A Mathematical Theory of Communication", by: "C. E. Shannon, 1948", url: "https://people.csail.mit.edu/dmoshkov/courses/codes/shannon1948.pdf", use: "Why there is a limit at all, and why it can be approached with almost no errors." }
---

## The idea

A radio wave of one frequency has two parts you can set independently: how much cosine (**I**, in phase) and how much sine (**Q**, quadrature). So one symbol is one point on a flat map.

Agree on a set of points in advance, the **constellation**. Send one point at a time. With 16 points to choose from, each symbol tells the receiver 4 bits.

Noise moves every received point a little, in a random direction. The receiver picks the nearest agreed point. An error happens when the noise carries a symbol across the halfway line.

## BTech level

White Gaussian noise of density $N_0/2$ spreads each symbol by $\sigma=\sqrt{N_0/2}$ in each direction. The chance of crossing a line at distance $d/2$ is

$$P = Q\!\left(\frac{d/2}{\sigma}\right) = Q\!\left(\frac{d}{\sqrt{2N_0}}\right), \qquad Q(x)=\frac1{\sqrt{2\pi}}\int_x^\infty e^{-u^2/2}du .$$

**Everything depends on the smallest distance $d$ between points.**

| Scheme | Bits per symbol | Symbol error rate |
|---|---|---|
| BPSK | 1 | $Q\!\left(\sqrt{2E_s/N_0}\right)$ |
| QPSK | 2 | about $2Q\!\left(\sqrt{E_s/N_0}\right)$ |
| 16-QAM | 4 | about $3Q\!\left(\sqrt{E_s/5N_0}\right)$ |

**QPSK is a bargain.** It is two BPSK signals at right angles, which do not disturb each other. *Per bit*, its error rate equals BPSK's, $Q(\sqrt{2E_b/N_0})$, at twice the bits in the same bandwidth.

Remember to convert: $E_s = E_b\log_2M$.

[BPSK](#set:m=2;snr=8) [QPSK](#set:m=4;snr=8) [16-QAM](#set:m=16;snr=16) [64-QAM](#set:m=64;snr=22)

## Master's level

**Why "nearest"?** The best receiver picks the symbol with the greatest posterior probability (MAP):

$$\hat s = \arg\max_i\; p(\mathbf r\mid s_i)\,P(s_i).$$

If all the symbols are equally likely this is maximum likelihood, and for white Gaussian noise the largest likelihood means the smallest $\lVert\mathbf r-\mathbf s_i\rVert$. If they are not equally likely, each threshold moves towards the *less* likely symbol, by $\dfrac{\sigma^2}{d}\ln\dfrac{P_1}{P_2}$.

**Why two dimensions are enough.** The matched filter gives the coordinates of the received signal in the signal space. The noise outside that space tells you nothing about the symbol, so throwing it away loses nothing. This is the theorem of irrelevance.

**The price of density.** For square $M$-QAM

$$P_s = 1-\left[1-2\left(1-\tfrac1{\sqrt M}\right)Q\!\left(\sqrt{\tfrac{3}{M-1}\tfrac{E_s}{N_0}}\right)\right]^2 .$$

For large $M$, each extra bit per symbol costs about 3 dB.

**Gray labelling** gives neighbouring points labels that differ in one bit. Most errors go to a neighbour, so $P_b\approx P_s/\log_2M$.

**The price list of a radio.** Packing the dots closer carries more bits, but each needs less noise. Your phone moves along these curves many times a second.

[What does each extra bit cost?](#lab:lab-error-rate)

[4-QAM](#set@lab-error-rate:M=4;d=9.5) [64-QAM](#set@lab-error-rate:M=64;d=17.8) [256-QAM](#set@lab-error-rate:M=256;d=22.5)

## PhD refresher

- Union bound: $P_e\le\frac1M\sum_i\sum_{j\ne i}Q(d_{ij}/\sqrt{2N_0})$. At high SNR it is dominated by $\bar N_{min}Q(d_{min}/\sqrt{2N_0})$, with $\bar N_{min}$ the average number of nearest neighbours.
- Uncoded QAM at $P_s\approx10^{-6}$ is about 9 dB from capacity at high SNR. The gap separates into coding gain and shaping gain; shaping is worth at most $\pi e/6 = 1.53$ dB.
- Modern systems do not take hard decisions. The demapper passes bit log-likelihood ratios to an LDPC or polar decoder, and the right measure is then the bit-interleaved coded modulation capacity, not $P_s$.
- In Rayleigh fading the average error rate falls only as $1/\text{SNR}$, not exponentially: one deep fade is enough. Diversity of order $L$ gives $1/\text{SNR}^L$.
- This page counts errors by simulating 200,000 symbols, so a measured rate near $10^{-5}$ rests on about two events. Theory is the better guide there.

## Shortcuts

- **Only the nearest distance matters.** Error ≈ (number of nearest neighbours) × $Q(d/2\sigma)$.
- **Average energy of square M-QAM** with spacing $2a$: $\tfrac23(M-1)a^2$.
- **Two more bits per symbol ≈ 6 dB more signal** for the same spacing.
- **BPSK and QPSK have the same bit error rate** against $E_b/N_0$. QPSK is two BPSKs at right angles, sent free.
- **Gray coding:** bit errors ≈ symbol errors ÷ bits per symbol.

## Worked example

A link uses 16-QAM at $E_s/N_0=16$ dB. Find the symbol error rate and the approximate bit error rate with Gray labelling.

1. $E_s/N_0=10^{1.6}=39.8$.
2. The argument is $\sqrt{39.8/5}=2.82$, and $Q(2.82)=2.4\times10^{-3}$.
3. $P_s\approx3\times2.4\times10^{-3}=7.2\times10^{-3}$.
4. Four bits per symbol: $P_b\approx P_s/4=1.8\times10^{-3}$.

**About 7 symbols in 1000 are wrong.** That is fine if error correction follows, and useless without it.

[See it](#set:m=16;snr=16)

## Practice

A BPSK link has an acceptable error rate. You want twice the bit rate in the same bandwidth, at the same bit error rate. What do you change, and what happens to the transmitted power?

<details>
<summary>Show the answer</summary>

Switch to **QPSK**. The bit error rate depends on $E_b/N_0$ in the same way, so $E_b$ stays the same. Twice as many bits per second then needs **twice the power** (3 dB more). The bandwidth does not change.

</details>

## Where people slip

- **Mixing up $E_s$ and $E_b$.** For 16-QAM they are 6 dB apart. Check which one the question gives.
- **Comparing BPSK and QPSK at equal $E_s$**, and deciding that QPSK is worse. Compare them at equal $E_b$.
- **Forgetting that inner points have more neighbours.** A corner of 16-QAM can go wrong in two directions, an edge point in three and an inner point in four.
