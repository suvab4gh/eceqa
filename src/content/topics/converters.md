---
title: Sample-and-hold, ADCs and DACs
section: 5
year: 3
goal: The world is smooth, a processor counts. Between them sits a converter, and every converter trades speed against the number of parts.
needs: [sampling, op-amps, number-codes]
covers: [Sample and hold, ADCs, DACs]
drawing: One of three analog-to-digital converters as blocks. Below, the voltage it tries at each clock against the input, and the error that remains for every input.
story:
  - say: "Flash: ask every question at once. One comparator for each level. The answer is there in a single clock, but each extra bit doubles the parts."
    set: { k: flash, v: 0.63, N: 4 }
  - say: "Counting ramp: go up one step at a time until you pass the input. One comparator, but up to 2 to the N clocks."
    set: { k: ramp, v: 0.63, N: 4 }
  - say: "Successive approximation: is it above half? Above three quarters? Each answer halves what is left. One comparator, N clocks."
    set: { k: sar, v: 0.63, N: 4 }
  - say: "More bits make the steps smaller, but some error always stays, up to one step. It behaves like added noise."
    set: { k: sar, v: 0.63, N: 8 }
sources:
  - { kind: book, title: "The Data Conversion Handbook", by: "Analog Devices, edited by Walt Kester (free online)", url: "https://www.analog.com/en/resources/technical-books/data-conversion-handbook.html", use: "The standard reference, free. Chapters 2 and 3 cover codes, errors and every architecture." }
  - { kind: book, title: "The Scientist and Engineer's Guide to Digital Signal Processing", by: "Steven W. Smith (free online)", url: "https://www.analog.com/en/content/scientist_engineers_guide/fca.html", use: "Chapter 3 is a friendly introduction to ADC, DAC and dither." }
---

## The idea

Guess a number between 1 and 16. You can ask fifteen friends at once, count up from 1, or ask "more than 8?" and halve each time. These are the three converters.

[Flash](#set:k=flash;v=0.63;N=4) [Ramp](#set:k=ramp;v=0.63;N=4) [Halving](#set:k=sar;v=0.63;N=4)

An ADC of the last two kinds *contains a DAC*. It makes a voltage, compares, and corrects. That is a feedback loop.

## BTech level

**DACs.** Output $=V_{ref}\left(\dfrac{b_{N-1}}2+\dfrac{b_{N-2}}4+\cdots+\dfrac{b_0}{2^N}\right)$.

*Weighted resistors* need values from $R$ to $2^{N-1}R$, impossible to match beyond a few bits. The **R–2R ladder** needs two values only. Each section halves whatever comes from its left.

[An R–2R ladder, node by node](#lab:lab-r2r)

[8: only the top bit](#set@lab-r2r:code=8) [4: half of that](#set@lab-r2r:code=4) [15: all](#set@lab-r2r:code=15)

**ADCs:**

| Type | Clocks | Comparators | Typical use |
|---|---|---|---|
| Flash | 1 | $2^N-1$ | 4–8 bits, GHz |
| Pipelined | 1 per sample, after a delay | a few per stage | 8–14 bits, tens of MHz and up |
| Successive approximation | $N$ | 1 | 8–18 bits, sensors, microcontrollers |
| Counting ramp | up to $2^N$ | 1 | simple |
| Dual slope | up to $2^{N+1}$ | 1 | voltmeters, rejects mains hum |
| Sigma–delta | many | 1 | 16–24 bits, audio, weighing |

**Quantisation.** Step $\Delta=\dfrac{V_{FS}}{2^N}$. With rounding, the error is spread evenly over $\pm\Delta/2$, so its mean square is $\Delta^2/12$. For a full-scale sine:

$$SNR=6.02N+1.76\text{ dB}.$$

## Master's level

**Why hold?** While a SAR converter works through $N$ questions the input must stay still. A switch and a capacitor see to it. The capacitor needs time to catch up, and a switch is never perfect.

[Follow, then hold](#lab:lab-hold)

[Good](#set@lab-hold:tau=0.1;leak=0;N=8) [Too slow a switch](#set@lab-hold:tau=0.5;leak=0;N=8) [It leaks](#set@lab-hold:tau=0.1;leak=0.2;N=8)

Settling to half a step takes $(N+1)\ln2$ time constants: about $0.7RC$ for each bit. It is the RC charging curve again.

**Shaking hands.** If the sampling moment is uncertain by $\sigma_t$, a sine of frequency $f$ moves meanwhile: $SNR=-20\log(2\pi f\sigma_t)$. For 12 bits at 100 MHz the clock must be steady to 0.3 ps.

**Dual slope:** charge for a fixed time from the input, discharge with the reference, and count. $R$ and $C$ cancel out. Charge for one mains period, and hum adds up to zero.

**Errors:** *offset* (shifted), *gain* (tilted), *INL* (bent), *DNL* (steps of different size). DNL below −1 step means a missing code.

## PhD refresher

**Sigma–delta:** a loop round a coarse quantiser pushes its noise to high frequency, where a filter removes it.

[Pushing noise out of the band](#lab:lab-sigma-delta)

[No loop, only oversampling](#set@lab-sigma-delta:L=0;o=6) [First order](#set@lab-sigma-delta:L=1;o=6) [Second order](#set@lab-sigma-delta:L=2;o=6)

- $SNR=6.02N+1.76+10\log\dfrac{2L+1}{\pi^{2L}}+(2L+1)10\log OSR$: each doubling of the rate adds $L+\tfrac12$ bits.
- One-bit loops of order above 2 are only conditionally stable. $\lVert NTF\rVert_\infty<1.5$ is Lee's rule of thumb.
- Thermal noise of a sampling capacitor is $kT/C$, whatever the switch. 1 pF gives 64 µV rms. Beyond about 12 bits this sets the size, and the power, of the converter.
- Figures of merit: Walden $P/(2^{ENOB}f_s)$, Schreier $SNDR+10\log(BW/P)$. The first suits low resolution, the second the noise-limited region.

## Shortcuts

- **6 dB per bit.** 10 bits ≈ 62 dB, 16 bits ≈ 98 dB.
- **SAR by hand:** halve the reference, compare, keep or drop. Write the bits as you go.
- **LSB is $V_{FS}/2^N$.** Full output of a DAC is one LSB *less* than the reference.
- **Clocks:** 1, $N$, $2^N$. Flash, halving, counting.
- **Oversample by 4 → one more bit,** without any loop.

## Worked example

An 8-bit SAR converter with a 1 V reference and a 1 MHz clock measures 0.63 V. Find the code, the error and the conversion time.

1. Step $=\dfrac1{256}=3.906$ mV.
2. $0.63\times256=161.28$, so the code is **161** $=10100001_2$.
3. That means 0.6289 V: an error of **1.09 mV**, under one step.
4. Eight clocks: **8 µs**, for any input. A ramp converter would need 162.

[Watch it](#set:k=sar;v=0.63;N=8)

## Practice

How many bits does an ideal converter need for an SNR of at least 70 dB with a full-scale sine?

<details>
<summary>Show the answer</summary>

$N\ge\dfrac{70-1.76}{6.02}=11.3$, so **12 bits**.

</details>

## Where people slip

- **Rounding or cutting?** The simple SAR and ramp always err on one side, from 0 to 1 step. Shift by half a step and it is ±½.
- **Comparators in a flash:** $2^N-1$, not $2^N$.
- **Resolution is not accuracy.** A 16-bit converter with a poor reference is a precise liar.
