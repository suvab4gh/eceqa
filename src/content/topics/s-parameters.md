---
title: S-parameters
section: 8
year: 4
goal: At high frequency you cannot measure voltage and current well. You can measure waves. Send one in, see what comes back and what goes through.
needs: [transmission-line, two-ports]
covers: [S-parameters]
drawing: A box with one wave going in. The width of the arrows shows how much comes back and how much goes through. Below, both against frequency, and the reflection on the Smith chart.
story:
  - say: "A filter, well below its corner. Nearly everything goes through, very little comes back. S₂₁ is close to 1, S₁₁ close to 0."
    set: { dev: low, f: 0.3 }
  - say: "At the corner, half goes on. Where is the other half? Nothing in the box can burn power. So it must come back."
    set: { dev: low, f: 1 }
  - say: "Far above the corner nearly all of it comes back. A lossless filter does not absorb what it stops. It refuses it."
    set: { dev: low, f: 2.5 }
  - say: "A pad is different. It is matched, nothing comes back, and three quarters of the power turn into heat."
    set: { dev: pad, f: 1 }
  - say: "An amplifier sends out more than came in. The extra comes from its supply. And it works one way only: S₁₂ is nearly zero."
    set: { dev: amp, f: 0.4 }
sources:
  - { kind: book, title: "Electromagnetic Waves and Antennas", by: "Sophocles J. Orfanidis, Rutgers (free online)", url: "https://www.ece.rutgers.edu/~orfanidi/ewa", use: "The chapter on S-parameters: gains, stability circles and matching." }
  - { kind: book, title: "Electromagnetics, Volume 2", by: "Steven W. Ellingson, Virginia Tech (free)", url: "https://doi.org/10.21061/electromagnetics-vol-2", use: "Background on transmission lines and waves." }
---

## The idea

$Z$, $Y$ and $h$ parameters ask for a perfect open or short circuit. At 10 GHz an open end radiates, a short has inductance, and an amplifier with a short on it may start to oscillate. A matched load is easy, though. So describe the box by **waves**, with every port ending in $Z_0$.

[Filter](#set:dev=low;f=1) [Wrong line](#set:dev=line;f=1) [Pad](#set:dev=pad;f=1) [Amplifier](#set:dev=amp;f=0.4)

## BTech level

$a$ goes in, $b$ comes out. Both are scaled so that $\lvert a\rvert^2$ is power:

$$\begin{bmatrix}b_1\\b_2\end{bmatrix}=\begin{bmatrix}S_{11}&S_{12}\\S_{21}&S_{22}\end{bmatrix}\begin{bmatrix}a_1\\a_2\end{bmatrix},\qquad a=\frac{V+Z_0I}{2\sqrt{Z_0}},\quad b=\frac{V-Z_0I}{2\sqrt{Z_0}}.$$

Read the numbers as **S(to, from)**. $S_{21}$: *to* 2, *from* 1.

| | Meaning | In dB |
|---|---|---|
| $S_{11}$ | what comes back at the input | return loss $=-20\log\lvert S_{11}\rvert$ |
| $S_{21}$ | what goes through | gain, or insertion loss |
| $S_{12}$ | what leaks backwards | isolation |
| $S_{22}$ | what comes back at the output | output match |

**Three tests to do by eye:**

- *Reciprocal* (no transistor, no magnetised ferrite): $S_{12}=S_{21}$.
- *Lossless:* each column has $\sum\lvert S\rvert^2=1$, and two different columns are at right angles: $S^\dagger S=I$.
- *Matched:* $S_{11}=S_{22}=0$.

**One mismatch, many names:**

[All the names for one Γ](#lab:lab-vswr)

[1/3: VSWR 2](#set@lab-vswr:g=0.33;p=0) [0.1: good](#set@lab-vswr:g=0.1;p=0) [0.7: bad](#set@lab-vswr:g=0.7;p=0)

**Not matched at port 2?** Then the output reflection finds its way back:

$$\Gamma_{in}=S_{11}+\frac{S_{12}S_{21}\Gamma_L}{1-S_{22}\Gamma_L}.$$

It is a loop, exactly as in Mason's rule.

## Master's level

**Two small mismatches and a cable between them.** The echoes run to and fro, and now add, now cancel.

[Ripple from two bad ends](#lab:lab-ripple)

[Short cable: slow ripple](#set@lab-ripple:a=0.3;b=0.3;L=0.3) [Long cable: fast ripple](#set@lab-ripple:a=0.3;b=0.3;L=4)

The spacing of the ripples gives the distance between the faults. A Fourier transform of $S_{11}$ shows them as echoes in time: that is time-domain reflectometry.

**Will my amplifier oscillate?** It does if $\lvert\Gamma_{in}\rvert>1$ for a load you may meet:

[Loads that are dangerous](#lab:lab-stability-circle)

[Little leak: safe](#set@lab-stability-circle:a=0.03;b=3.5) [More leak: a forbidden corner](#set@lab-stability-circle:a=0.12;b=3.5)

$$K=\frac{1-\lvert S_{11}\rvert^2-\lvert S_{22}\rvert^2+\lvert\Delta\rvert^2}{2\lvert S_{12}S_{21}\rvert}>1,\quad\lvert\Delta\rvert<1:\ \text{safe with every passive load}.$$

Then the most you can get is $G_{max}=\left\lvert\dfrac{S_{21}}{S_{12}}\right\rvert\left(K-\sqrt{K^2-1}\right)$.

**Cascades.** S-matrices do not multiply. Turn them into T or ABCD, multiply, turn back.

**No perfect T.** A three-port cannot be lossless, reciprocal *and* matched at all ports. So a power divider must give something up. The Wilkinson gives up losslessness, but its resistor is only used by reflections. A circulator gives up reciprocity.

## PhD refresher

- Kurokawa power waves $a=\dfrac{V+Z_RI}{2\sqrt{\operatorname{Re}Z_R}}$, $b=\dfrac{V-Z_R^*I}{2\sqrt{\operatorname{Re}Z_R}}$ make $\lvert a\rvert^2-\lvert b\rvert^2$ the real power for complex reference impedance. Travelling waves do not, on lossy lines.
- Passivity: $I-S^\dagger S\succeq0$ for all $\operatorname{Re}s>0$ (bounded real). Fitted models often break it and make transient simulations explode.
- $\mu=\dfrac{1-\lvert S_{11}\rvert^2}{\lvert S_{22}-\Delta S_{11}^*\rvert+\lvert S_{12}S_{21}\rvert}>1$ alone is necessary and sufficient, and is the distance from the centre of the chart to the nearest dangerous load.
- A network analyser is corrected by a 12-term error model. TRL needs only a through, an unknown reflect and a line, whose impedance becomes the reference.
- X-parameters extend the idea to large signals, linear in small tones round a large one.

## Shortcuts

- **Read S₂₁ backwards:** to 2, from 1.
- **−3 dB half, −10 dB a tenth, −20 dB a hundredth** of the *power*.
- **Return loss 20 dB ↔ Γ 0.1 ↔ VSWR 1.22.** 10 dB ↔ 0.32 ↔ 1.92.
- **VSWR 2 ↔ Γ 1/3 ↔ 9.5 dB:** 11% comes back.
- **Lossless two-port:** $\lvert S_{11}\rvert=\lvert S_{22}\rvert$. Know one, know all.
- **Move the reference plane by $l$:** $S_{11}$ turns by $-2\beta l$, $S_{21}$ by $-\beta l$ for each side moved.
- **Series $Z$:** $S_{11}=\dfrac Z{Z+2Z_0}$, $S_{21}=\dfrac{2Z_0}{Z+2Z_0}$. **Shunt $Y$:** $S_{11}=\dfrac{-YZ_0}{2+YZ_0}$.

## Worked example

A 75 Ω load sits on a 50 Ω line. Find Γ, VSWR, the return loss and the mismatch loss.

1. $\Gamma=\dfrac{25}{125}=$ **0.2**.
2. $VSWR=\dfrac{1.2}{0.8}=$ **1.5**.
3. Return loss $=-20\log0.2=$ **14 dB**.
4. Mismatch loss $=-10\log(1-0.04)=$ **0.18 dB**.

A bad-looking VSWR costs very little power. What hurts is the ripple.

## Practice

A 50 Ω resistor is put *in series* in a 50 Ω line. Find $S_{11}$, $S_{21}$ and the share of power turned into heat.

<details>
<summary>Show the answer</summary>

$S_{11}=\dfrac{50}{150}=$ **1/3**, $S_{21}=\dfrac{100}{150}=$ **2/3**. Heat: $1-\tfrac19-\tfrac49=$ **44.4%**.

</details>

## Where people slip

- **S₁₁ is not the input reflection** unless port 2 is matched.
- **Return loss is positive,** $S_{11}$ in dB is negative. A *large* return loss is good.
- **10 log or 20 log?** S are waves: 20 log. Powers: 10 log. The dB come out the same.
