---
title: Random signals and noise
section: 7
year: 3
goal: You cannot say what noise will do next. You can say exactly how strong it is, how quickly it forgets itself, and what a filter will make of it.
needs: [correlation, fourier-transform, frequency-response]
covers: [Autocorrelation and power spectral density, White noise, Filtering random signals]
drawing: Four seconds of noise after a filter of your choice. Below, how much the signal resembles itself after a shift, measured and in theory, and how its power is spread over frequency.
story:
  - say: "White noise. Each instant knows nothing of the one before. Shift it by the smallest amount and nothing matches. Its power is spread evenly over all frequencies."
    set: { kind: white, seed: 1 }
  - say: "Pass it through an RC. The capacitor cannot jump, so neighbouring moments become alike. Autocorrelation is now a decaying exponential."
    set: { kind: low, b: 2, seed: 1 }
  - say: "Make the filter narrower. The signal grows slow and weak, and it remembers longer. Narrow in frequency, wide in time."
    set: { kind: low, b: 0.4, seed: 1 }
  - say: "Let through only a band. The noise becomes a sine whose height and phase wander. This is what a radio receiver hears between stations."
    set: { kind: band, b: 1.5, seed: 1 }
gate:
  - year: 2024
    q: 20
    asks: "White noise with two-sided density N₀/2 passes through an RC low-pass filter. What is the variance of the output?"
    solve: "Output density is (N₀/2)/(1 + (2πfRC)²). Its area is (N₀/2) × π × 1/(2πRC) = N₀/(4RC)."
    key: "A, N₀/(4RC)"
sources:
  - { kind: course, title: "6.02 Digital Communication Systems, slides and notes", by: "MIT", url: "https://ocw.mit.edu/courses/6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/pages/lecture-slides/", use: "Lecture 8 on noise, with real measurements." }
  - { kind: course, title: "6.450 Principles of Digital Communications I", by: "Robert Gallager and Lizhong Zheng, MIT", url: "https://ocw.mit.edu/courses/6-450-principles-of-digital-communications-i-fall-2006", use: "Random processes and white noise, carefully done." }
---

## The idea

Ask two questions of any random signal. *How strong is it?* That is its power. *How fast does it change its mind?* That is its autocorrelation, or, seen from the other side, its spectrum.

[White](#set:kind=white) [Smoothed](#set:kind=low;b=2) [Very smooth](#set:kind=low;b=0.4) [Band](#set:kind=band;b=1.5)

Press *another piece of the same noise*. The wave is all new, the two lower plots hardly move. Those are the facts you can rely on.

## BTech level

$$R_X(\tau)=\mathrm E[X(t)X(t+\tau)]$$

[Slide a signal over itself](#lab:lab-shift)

[Bits, less than one bit apart](#set@lab-shift:k=bits;s=0.4) [Bits, further](#set@lab-shift:k=bits;s=1.5) [Sine: comes back](#set@lab-shift:k=sine;s=2.5)

- $R(0)$ = total power, and nothing is larger.
- Even: $R(-\tau)=R(\tau)$.
- For $\tau\to\infty$ it goes to (mean)², unless something repeats.

**Wide-sense stationary:** the mean is constant and $R$ depends only on $\tau$.

**Wiener–Khinchin:** the **power spectral density** is its Fourier transform:

$$S_X(f)\ \longleftrightarrow\ R_X(\tau),\qquad P=R(0)=\int_{-\infty}^\infty S_X(f)\,df.$$

**White noise:** $S=N_0/2$ at every frequency, $R=\dfrac{N_0}2\delta(\tau)$. For a resistor, $N_0=kT=4.1\times10^{-21}$ W/Hz at room temperature, which is −174 dBm/Hz.

**Through a filter:**

$$\boxed{S_Y(f)=\lvert H(f)\rvert^2S_X(f)},\qquad m_Y=H(0)\,m_X.$$

Gaussian in, Gaussian out.

## Master's level

**Noise bandwidth.** Replace the filter by a box with the same peak and the same area under $\lvert H\rvert^2$. Then $P=N_0B_N\lvert H_0\rvert^2$, and no more integrals.

[The same area in a box](#lab:lab-noise-box)

[One RC: π/2](#set@lab-noise-box:N=1) [Second order](#set@lab-noise-box:N=2) [Fifth order](#set@lab-noise-box:N=5)

**The famous one.** Resistor noise on a capacitor: $4kTR\times\dfrac1{4RC}=\dfrac{kT}C$. The resistance has *cancelled*. More of it makes more noise in less bandwidth.

**Narrowband noise** is $n_c(t)\cos\omega_0t-n_s(t)\sin\omega_0t$, with $n_c$ and $n_s$ slow, independent and each as strong as $n$. The envelope is Rayleigh distributed, with a sine added Ricean.

**Noise figure.** $F=\dfrac{SNR_{in}}{SNR_{out}}$, and in a chain (Friis) $F=F_1+\dfrac{F_2-1}{G_1}+\dfrac{F_3-1}{G_1G_2}+\cdots$. The first stage decides. So the amplifier sits *at the dish*, before the cable.

## PhD refresher

- White noise is not a function but a generalised process. Its integral is Brownian motion, with variance growing as $t$. Itô and Stratonovich differ in where the integrand is taken.
- A process is ergodic in the mean if $\dfrac1T\int_0^TC(\tau)\,d\tau\to0$. Without that, one long record is not enough.
- Any regular spectrum factors as $\lvert H\rvert^2$ with $H$ minimum phase (Paley–Wiener: $\int\dfrac{\ln S}{1+f^2}df>-\infty$). The whitening filter $1/H$ gives the innovations, on which Wiener and Kalman filters rest.
- The raw periodogram never converges: its standard deviation equals its mean at every length. Average over segments (Welch) or tapers (Thomson).

## Shortcuts

- **RC filter:** output power $\dfrac{N_0}{4RC}$. Know it by heart.
- **$R$ to density:** $e^{-a\lvert\tau\rvert}\leftrightarrow\dfrac{2a}{a^2+\omega^2}$. Triangle ↔ sinc².
- **Read off from $R$:** power $=R(0)$, mean² $=R(\infty)$, variance = the difference.
- **Is it a legal $R$?** Even, largest at 0, and its transform nowhere negative. A box fails, a triangle passes.
- **Independent sources add in power,** not in volts.
- **Integrate white noise for time $T$:** variance $\dfrac{N_0T}2$.

## Worked example

$R_X(\tau)=25+4e^{-2\lvert\tau\rvert}$. Find the mean, the variance and the power.

1. Power $=R(0)=$ **29**.
2. Mean² $=R(\infty)=25$, so the mean is **±5**.
3. Variance $=29-25=$ **4**.

## Practice

White noise with $N_0/2=10^{-8}$ W/Hz passes an RC filter with a 3 dB corner at 10 kHz and gain 1. Find the output power.

<details>
<summary>Show the answer</summary>

$P=N_0B_N=2\times10^{-8}\times1.571\times10^4=$ **0.314 mW**. Using 10 kHz instead of the noise bandwidth would give 0.2 mW, a third too little.

</details>

## Where people slip

- **$N_0$ or $N_0/2$?** Two-sided density is $N_0/2$. Then integrate over negative frequencies too.
- **$\lvert H\rvert$ instead of $\lvert H\rvert^2$.** Power goes with the square.
- **"Uncorrelated means independent."** Only if jointly Gaussian.
