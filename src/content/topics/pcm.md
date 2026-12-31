---
title: PCM, DPCM and delta modulation
section: 7
year: 3
goal: Turn a voice into numbers, and send as few of them as possible. The trick is always the same. Do not send what the other side could have guessed.
needs: [sampling, converters]
covers: [PCM and DPCM]
drawing: A voice-like signal and the staircase that the receiver rebuilds. Below it, the numbers that are actually sent, either each sample or only its distance from a prediction.
story:
  - say: "Sample, round, send the number. Three bits give eight levels, and you can see the steps. This is PCM, the language of the digital telephone."
    set: { kind: pcm, N: 3, r: 20 }
  - say: "Each extra bit halves the steps and buys 6 dB. But it also raises the bit rate, for ever."
    set: { kind: pcm, N: 6, r: 20 }
  - say: "Neighbouring samples are alike. So guess the next one from the last, and send only the difference. It is smaller, so the same bits give finer steps."
    set: { kind: dpcm, N: 3, r: 20 }
  - say: "Sample faster and neighbours become more alike still. The guess gets better, and the difference shrinks further."
    set: { kind: dpcm, N: 3, r: 50 }
sources:
  - { kind: course, title: "6.450 Principles of Digital Communications I", by: "Robert Gallager and Lizhong Zheng, MIT", url: "https://ocw.mit.edu/courses/6-450-principles-of-digital-communications-i-fall-2006", use: "Lectures and notes on quantisation and waveform coding." }
  - { kind: book, title: "The Data Conversion Handbook", by: "Analog Devices, edited by Walt Kester (free online)", url: "https://www.analog.com/en/resources/technical-books/data-conversion-handbook.html", use: "Chapter 2 on sampled data and quantisation noise." }
---

## The idea

A weather report that says "same as yesterday, one degree warmer" needs fewer words than the full story. It works because tomorrow is *correlated* with today.

[PCM, 3 bits](#set:kind=pcm;N=3;r=20) [DPCM, 3 bits](#set:kind=dpcm;N=3;r=20) [DPCM, faster](#set:kind=dpcm;N=3;r=50)

## BTech level

**PCM** = sampler, quantiser, encoder. With $N$ bits per sample at $f_s$:

$$R_b=Nf_s,\qquad B_{min}=\frac{R_b}2,\qquad SNR=6.02N+1.76\text{ dB (sine)}.$$

Telephone: 8 kHz × 8 bits = 64 kbit/s. With $M$ signals sharing a line and frame bits added, multiply and add.

**Quiet voices.** Even steps are too coarse for them. So squeeze first: fine steps near zero, coarse ones far out.

[Even steps or squeezed ones?](#lab:lab-companding)

[Whisper, even steps](#set@lab-companding:mu=0;db=-40) [Whisper, μ = 255](#set@lab-companding:mu=255;db=-40) [Shout, μ = 255](#set@lab-companding:mu=255;db=0)

$$y=\frac{\ln(1+\mu\lvert x\rvert)}{\ln(1+\mu)}$$

It keeps *relative* error constant. Floating point does the same thing, for the same reason.

**DPCM.** Send $e=x-\hat x$, with $\hat x$ predicted from *already decoded* samples, so both ends make the same guess. Prediction gain $G_p=\sigma_x^2/\sigma_e^2$ adds straight to the SNR.

**Delta modulation** is DPCM with one bit: up or down.

[One bit a sample](#lab:lab-delta-mod)

[Step too small](#set@lab-delta-mod:step=0.04;fs=64) [About right](#set@lab-delta-mod:step=0.11;fs=64) [Step too large](#set@lab-delta-mod:step=0.4;fs=64)

It must climb as fast as the signal: $\Delta\,f_s\ge\left\lvert\dfrac{dx}{dt}\right\rvert_{max}=2\pi fA$. Too small a step gives **slope overload**, too large **granular noise**.

## Master's level

**Best one-tap predictor:** $a=\rho_1=R(1)/R(0)$, and then $G_p=\dfrac1{1-\rho_1^2}$. For $\rho_1=0.9$ that is 5.26, or 7.2 dB: more than a bit saved. With more taps, solve the normal equations $\mathbf R\mathbf a=\mathbf r$. The matrix has equal diagonals, and Levinson's method uses that.

**Why predict from decoded samples?** If the sender used the true ones, the receiver's guesses would differ and errors would pile up. With the loop closed, the total error is just the rounding error of $e$.

**Adaptive** versions change the step and the predictor as they go: ADPCM halves the telephone rate to 32 kbit/s. Speech coders go further. Every 20 ms or so they send a *model* of the throat, about ten numbers, and what is left over.

## PhD refresher

- At high rate $D(R)=\sigma^2\gamma_x2^{-2R}$, with the spectral flatness $\gamma_x=\dfrac{\exp\int\ln S}{\int S}\le1$. $1/\gamma_x$ is the limit of prediction gain, and of transform coding gain alike.
- Uniform scalar quantising with entropy coding loses only $\tfrac12\log_2\dfrac{\pi e}6=0.254$ bit (1.53 dB) against the rate–distortion bound. Vector quantising recovers the rest.
- Panter–Dite: the best non-uniform point density is $\propto f^{1/3}$, with $D=\dfrac1{12L^2}\left(\int f^{1/3}\right)^3$.
- Noise-feedback coding shapes the rounding error to hide below the formants. Sigma–delta is the same loop, shaping in frequency.

## Shortcuts

- **6 dB per bit.** For PCM, DPCM and everything else.
- **Bit rate = samples/s × bits.** Multiplexed: × channels, + framing.
- **From level count:** $N=\lceil\log_2L\rceil$. Error at most ±p% of the full range: $L\ge\dfrac{100}{2p}$.
- **Delta modulation limit:** $\Delta f_s\ge2\pi f_mA$. One line answers most questions.
- **Doubling $f_s$ in delta modulation** gives up to 9 dB, in PCM only 3 dB.

## Worked example

Five signals, each limited to 4 kHz, are sampled at 1.25 times the Nyquist rate with 256 levels and sent one after another. Find the bit rate and the least bandwidth.

1. $f_s=1.25\times8=10$ kHz, $N=8$.
2. $R_b=5\times10\text{k}\times8=$ **400 kbit/s**.
3. $B_{min}=$ **200 kHz**.

## Practice

A 1 kHz sine of peak 2 V is delta modulated at 64 kHz. What is the smallest step without slope overload?

<details>
<summary>Show the answer</summary>

$\Delta\ge\dfrac{2\pi\times1000\times2}{64\,000}=$ **0.196 V**.

</details>

## Where people slip

- **SNR of 6.02N + 1.76** is for a *full-scale sine*. For a uniformly spread signal it is 6.02N. For speech, less.
- **Bandwidth $R_b$ or $R_b/2$?** Half is the Nyquist minimum. Rectangular pulses need about $R_b$ to the first zero.
- **Predicting from true samples.** Look for the quantiser *inside* the loop.
