---
title: Routh, Nyquist and Bode
section: 6
year: 3
goal: Will the loop settle or swing itself to pieces? Three tests ask the same question. One counts signs, one watches a curve go round a point, one reads two plots.
needs: [feedback, frequency-response, s-plane]
covers: [Routh-Hurwitz criterion, Nyquist criterion, Bode plots]
drawing: The same loop seen four ways at once. A large Nyquist curve with the point −1, its Bode plots of size and phase, and the poles of the closed loop.
story:
  - say: "At each frequency the loop returns an arrow: a size and an angle. Its tip draws the curve. The point −1 means: comes back full size, upside down."
    set: { k: lag, K: 2 }
  - say: "Raise the gain. The curve grows, its shape stays. It comes nearer to −1, and the poles move towards the axis at the same time."
    set: { k: lag, K: 6 }
  - say: "At 8 it passes through −1. The error returns as its own correction, exactly. The loop swings for ever, with nothing pushing it."
    set: { k: lag, K: 8 }
  - say: "Beyond 8 the curve goes round −1. Two poles have crossed. On the Bode plots: the gain is still above 1 where the phase is −180 degrees."
    set: { k: lag, K: 13 }
  - say: "A plant that is unstable by itself is the reverse: too little gain fails. The curve must go round −1 once, the other way."
    set: { k: bad, K: 3 }
gate:
  - year: 2025
    q: 37
    asks: "Where do the five roots of s⁵ + 7s⁴ + 3s³ − 33s² + 2s − 40 lie?"
    solve: "Not all signs are equal, so it is not stable. Try s = j: the even terms give 7 + 33 − 40 = 0 and the odd ones 1 − 3 + 2 = 0, so ±j are roots. Divide by s² + 1: s³ + 7s² + 2s − 40 = (s − 2)(s + 4)(s + 5). One root is on the right, two are on the axis and two are on the left."
    key: "A"
sources:
  - { kind: book, title: "Feedback Systems, second edition", by: "Karl J. Åström and Richard M. Murray (free online)", url: "https://fbsbook.org", use: "Chapter 10: loop analysis, Nyquist and margins." }
  - { kind: book, title: "Operational Amplifiers: Theory and Practice", by: "James K. Roberge, MIT (free online)", url: "https://ocw.mit.edu/courses/res-6-010-electronic-feedback-systems-spring-2013/pages/open-textbook", use: "Chapter 4: stability, with the Nyquist and Routh tests for amplifiers." }
  - { kind: notes, title: "Notes for lectures 21 and 25: second-order systems, feedback", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/pages/lecture-notes", use: "The notes on Bode plots and feedback." }
---

## The idea

A loop feeds an error back to correct it. If the correction arrives **upside down twice**, once by the minus sign and once by delay, it *adds* to the error. If it is also **at least as large**, the error grows.

So everything turns on one question: *how large is the loop gain when its phase is −180°?*

[Calm](#set:k=lag;K=2) [Close](#set:k=lag;K=6) [On the edge](#set:k=lag;K=8) [Unstable](#set:k=lag;K=13)

## BTech level

**Routh–Hurwitz: count signs.** Write the characteristic polynomial in rows, and build each next row from the two above. *Sign changes in the first column = roots on the right.*

[Slide the coefficients of a cubic](#lab:lab-routh)

[Stable](#set@lab-routh:a=3;b=4;c=6) [ab = c: on the axis](#set@lab-routh:a=3;b=4;c=12) [Unstable](#set@lab-routh:a=3;b=4;c=20)

- *Second order:* stable if all coefficients have the same sign.
- *Third order* $s^3+as^2+bs+c$: all positive **and** $ab>c$. At $ab=c$ it swings at $\omega=\sqrt b$.
- *A zero in the first column:* put a small ε there and take its limit.
- *A whole row of zeros:* roots placed symmetrically about the origin, often on the axis. Use the row above as an *auxiliary polynomial*, differentiate it, go on.

**Bode plots by straight lines.** On log scales, multiplying becomes adding. Each factor is a flat line with one bend.

[Draw it with a ruler](#lab:lab-bode-lines)

[Two poles](#set@lab-bode-lines:K=10;p1=1;p2=100;zero=false) [A zero cancels one slope](#set@lab-bode-lines:K=10;p1=1;p2=100;z=10;zero=true)

| Factor | Slope change | Phase, in the end | Error at the corner |
|---|---|---|---|
| pole | −20 dB/dec | −90° | −3 dB |
| zero, left | +20 | +90° | +3 dB |
| zero, right | +20 | −90° | +3 dB |
| integrator | −20 everywhere | −90° | – |

**Margins.** *Gain margin:* at phase −180°, how far is the gain below 1? *Phase margin:* at gain 1, how far is the phase from −180°?

## Master's level

**Nyquist.** Let $s$ walk up the whole imaginary axis and round a huge half circle on the right. The loop $L(s)$ draws a closed curve. Then

$$Z=P-N$$

with $P$ poles of $L$ on the right, $N$ turns of the curve round −1 *against* the clock, $Z$ closed-loop poles on the right. You want $Z=0$, so $N=P$.

It is the argument principle of complex analysis: a function's angle turns once for every zero inside.

[An unstable plant, held up by gain](#set:k=bad;K=3) [The same with too little](#set:k=bad;K=0.6)

**Why not always Routh?** Because Nyquist needs no formula. A *measured* curve is enough. It says how near trouble is, and it handles delay, which has no polynomial.

[A pure delay in the loop](#lab:lab-delay-loop)

[Short delay](#set@lab-delay-loop:T=0.2;K=3) [Longer: unstable at the same gain](#set@lab-delay-loop:T=1;K=3)

A delay never makes the arrow shorter. It only turns it, by $\omega T$. The curve becomes a spiral that is bound to meet the negative axis.

## PhD refresher

- Closed-loop peak: $M_S=\max\lvert S\rvert=1/(\text{distance from }-1)$. It bounds both margins at once: $GM\ge\dfrac{M_S}{M_S-1}$, $PM\ge2\sin^{-1}\dfrac1{2M_S}$. Good margins alone do not bound $M_S$.
- Small gain: the loop is stable for every perturbation with $\lVert\Delta\rVert_\infty<1/\lVert M\rVert_\infty$. For several loops use $\det(I+L)$ round the origin, or $\mu$ for structured uncertainty.
- Bode's gain–phase relation for minimum phase: $\angle L(j\omega_0)\approx90°\times\dfrac{d\ln\lvert L\rvert}{d\ln\omega}$ near $\omega_0$. Slope −1 at crossover, over a decade, *is* phase margin.
- Circle and Popov criteria extend Nyquist to a memoryless nonlinearity: replace the point −1 by a disc.
- The Routh array is a continued fraction of (even part ÷ odd part), and equals the Hurwitz determinants divided in turn. It also realises an LC ladder.

## Shortcuts

- **Any coefficient missing or negative → not stable.** Look before you calculate.
- **Cubic:** inner product > outer product. $a\cdot b>1\cdot c$.
- **Shift the axis** to demand speed: put $s\to s-\sigma$, then Routh. All poles are then left of $-\sigma$.
- **dB:** 2× is 6, 10× is 20, $\sqrt2$ is 3. Slope −20 dB/dec = −6 dB/octave.
- **Type from the plot:** starting slope −20 per integrator, starting phase −90° each.
- **Phase margin of an all-pole second-order loop** is never negative. Third order, or a delay, is where trouble starts.
- **Both margins positive → stable,** if the plant is stable and crosses only once.

## Worked example

$L(s)=\dfrac K{(s+1)^3}$ with unity feedback. For which $K>0$ is it stable? Find it twice.

1. *Routh:* $s^3+3s^2+3s+1+K$. Needs $3\times3>1+K$, so $K<$ **8**.
2. *Nyquist:* each pole turns by 60° at −180°, so $\omega=\tan60°=\sqrt3$ and each has size 2. Loop gain is $\dfrac K{2^3}$, below 1 for $K<8$.
3. At $K=8$ it swings at $\sqrt3$ = **1.732 rad/s**.

At $K=3$ the gain margin is $\dfrac83=$ **2.67** (8.5 dB) and the phase margin 41°.

## Practice

$L(s)=\dfrac K{s(s+1)(s+2)}$. Find the largest $K$, and the frequency at which it would swing.

<details>
<summary>Show the answer</summary>

$s^3+3s^2+2s+K$: $3\times2>K$, so $K<$ **6**. Then $\omega=\sqrt2=$ **1.414 rad/s**.

</details>

## Where people slip

- **Using Routh on the open loop.** It wants the *closed-loop* polynomial, $1+L=0$ multiplied out.
- **Counting turns round the origin.** The point is −1.
- **Reading phase margin where the phase is −180°.** That is where gain margin is read.
