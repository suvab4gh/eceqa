---
title: Binary, two’s complement and floating point
section: 5
year: 1
goal: The same eight bits can be 200, −56, −3.5 or −4. Nothing in the bits says which. You choose the meaning, and the meaning decides what can go wrong.
needs: []
covers: [Binary and integer, Floating point]
drawing: Eight bits as boxes with the weight of each written below. Under them, the value of all 256 patterns, and a number line showing which values exist near zero.
story:
  - say: "Each place is worth twice the one to its right, just as decimal places are worth ten times. Add the weights of the ones."
    set: { kind: uns, b: 77 }
  - say: "Give the first place a negative weight, −128. Now half the patterns are negative, and adding still works with the same hardware."
    set: { kind: two, b: 200 }
  - say: "Put a point between the bits. All values shrink by 16 and the steps with them. Nothing in the circuit changes. That is fixed point."
    set: { kind: fix, b: 200 }
  - say: "Let some bits move the point. Near zero the steps are tiny, far out they are coarse. The same share of error everywhere: floating point."
    set: { kind: float, b: 60 }
sources:
  - { kind: course, title: "6.004 Computation Structures", by: "MIT", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/syllabus", use: "The first lectures: information, encodings and two's complement." }
  - { kind: book, title: "The Data Conversion Handbook", by: "Analog Devices, edited by Walt Kester (free online)", url: "https://www.analog.com/en/resources/technical-books/data-conversion-handbook.html", use: "Chapter 2 covers the codes that converters use, with their endpoints." }
---

## The idea

Bits have no meaning of their own. A code is an agreement about weights.

[77](#set:kind=uns;b=77) [−56, same bits as 200](#set:kind=two;b=200) [Fixed point](#set:kind=fix;b=200) [Float](#set:kind=float;b=60)

Look at the two plots as you change the code. Unsigned is one ramp. Two's complement is the same ramp, cut and half of it moved down. Floating point is many ramps, each twice as steep as the last.

## BTech level

**Unsigned,** $n$ bits: 0 to $2^n-1$.

**Two's complement:** the top bit weighs $-2^{n-1}$, so the range is $-2^{n-1}$ to $2^{n-1}-1$. To change the sign, *invert every bit and add 1*.

It works because the patterns form a circle. Subtracting is walking the other way, and the hardware only ever walks.

[Addition as a walk round a circle](#lab:lab-wheel)

[5 + 4: overflow](#set@lab-wheel:a=5;b=4) [5 − 3: carry, but no overflow](#set@lab-wheel:a=5;b=-3) [−6 − 5: overflow](#set@lab-wheel:a=-6;b=-5)

- **Carry** means you passed zero. It matters for unsigned numbers.
- **Overflow** means you crossed the seam between $+7$ and $-8$. It matters for signed ones. It can happen only when both numbers have the same sign.

**To widen** a signed number, copy its top bit into the new places.

**IEEE 754 single:** 1 sign bit, 8 exponent bits with bias 127, 23 fraction bits.

$$(-1)^s\times1.f\times2^{\,e-127}$$

| $e$ | $f$ | Meaning |
|---|---|---|
| 0 | 0 | zero (two of them) |
| 0 | not 0 | $0.f\times2^{-126}$, tiny numbers without the leading 1 |
| 1 to 254 | any | ordinary |
| 255 | 0 | infinity |
| 255 | not 0 | not a number |

## Master's level

**Floating point keeps relative error, not absolute error.** The gap between neighbours doubles at every power of two.

[How far away is the next number?](#lab:lab-float-steps)

[Around 1](#set@lab-float-steps:e=0) [2²³: gap 1](#set@lab-float-steps:e=23) [2²⁴: adding 1 does nothing](#set@lab-float-steps:e=24) [2³⁰](#set@lab-float-steps:e=30)

Three results follow.

- $x+1=x$ for large $x$. Add small numbers first, or keep a running correction (Kahan).
- $0.1$ is not exact in binary, so $0.1+0.2\ne0.3$. Never test floats with equals.
- Subtracting nearly equal numbers throws the good digits away.

**Fixed point** $Qm.n$: just integers with a point you remember. Multiplying $Qm.n$ by $Qm.n$ gives $2n$ fraction bits, so shift back by $n$. Signal processors and most neural-network chips use it, since its hardware is far smaller.

## PhD refresher

- Unit round-off is $u=2^{-24}$ for single, $2^{-53}$ for double. Round to nearest, ties to even, removes the drift that always rounding up would cause.
- $fl(a\circ b)=(a\circ b)(1+\delta)$, $\lvert\delta\rvert\le u$. Summing $n$ terms has error up to $(n-1)u\sum\lvert x_i\rvert$, Kahan's about $2u$.
- Sterbenz: if $y/2\le x\le2y$, then $x-y$ is exact. Cancellation only reveals earlier errors.
- bfloat16 keeps the 8-bit exponent and cuts the fraction to 7 bits: range matters more than precision in training networks. Logarithmic and posit formats trade the same way.

## Shortcuts

- **Negate without adding 1:** from the right, copy up to and including the first 1, then flip the rest.
- **$2^{10}\approx10^3$.** So 32 bits is about 4 thousand million, and 24 bits of precision is about 7 decimal digits.
- **Hex and back:** four bits per digit. Never go through decimal.
- **All ones is −1** in two's complement, at any width.
- **Float by hand:** write $1.f\times2^E$, then exponent field = $E+127$.
- **Overflow in one gate:** XOR of the last two carries.

## Worked example

Write −6.25 as an IEEE single, in hex.

1. $6.25=110.01_2=1.1001_2\times2^2$.
2. Sign 1. Exponent field $2+127=129=10000001_2$. Fraction 1001 and then zeros.
3. The bits: 1 10000001 1001 000… → **C0C80000**.

## Practice

In 8-bit two's complement, what is 10110100? And what does adding it to 01100100 give?

<details>
<summary>Show the answer</summary>

$-128+32+16+4=$ **−76**. The other is 100. The sum is **24**, pattern 00011000. There is a carry out of 1, which you ignore, and no overflow, since the signs differ.

</details>

## Where people slip

- **Treating carry as overflow.** 5 − 3 gives a carry in every machine, and nothing is wrong.
- **Forgetting the hidden 1** in a float, or adding it where the exponent field is 0.
- **Expecting $-(-128)$ to work.** In 8 bits it gives −128 again. The range is not symmetric.
