---
title: Taylor series and convergence
section: 1
year: 1
goal: Small-signal models, calculators and simulators all replace a hard function by a few powers of x. This page shows how good that is, and where it stops working.
needs: [integrals]
covers: [Taylor series, Sequences and series, Convergence tests]
drawing: A function in blue and its Taylor polynomial in red. Add powers and the red curve hugs the blue one over a wider stretch, or refuses to beyond a shaded band. Below, the error at one chosen point.
story:
  - say: "Near x = 0, sin x is almost the straight line x. That one term is the whole idea of a small-signal model."
    set: { fn: sin, n: 1, x: 1.5 }
  - say: "Add the x³ term, then x⁵. Each one fixes the bend that the last one missed, and the two curves stay together for longer."
    set: { fn: sin, n: 5, x: 1.5 }
  - say: "For sin x you can go on for ever. Any x works if you take enough terms. The error chart shows it falling away."
    set: { fn: sin, n: 15, x: 3 }
  - say: "This bell curve is just as smooth. Inside the green band the series works."
    set: { fn: bell, n: 20, x: 0.8 }
  - say: "Step past x = 1 and more terms make it worse. The cause cannot be seen on this line: the function blows up at x = ±j."
    set: { fn: bell, n: 20, x: 1.2 }
sources:
  - { kind: video, title: "Calculus, the chapter on Taylor series", by: "Grant Sanderson, 3Blue1Brown", url: "https://3blue1brown.com/topics/analysis", use: "Where the factorials come from, drawn." }
  - { kind: course, title: "18.01SC Single Variable Calculus", by: "David Jerison, MIT", url: "https://ocw.mit.edu/courses/mathematics/18-01sc-single-variable-calculus-fall-2010/", use: "The last unit covers series and convergence tests." }
---

## The idea

Copy a function's height, slope, bend and so on at a single point, and you can rebuild it nearby from powers of $x$. The more you copy, the further the copy holds.

[One term](#set:fn=sin;n=1;x=1.5) [Three terms](#set:fn=sin;n=5;x=1.5) [Eight terms](#set:fn=sin;n=15;x=1.5)

## BTech level

$$f(x)=f(a)+f'(a)(x-a)+\frac{f''(a)}{2!}(x-a)^2+\frac{f'''(a)}{3!}(x-a)^3+\cdots$$

About $a=0$ it is also called a Maclaurin series. The ones to know:

$$e^x=1+x+\frac{x^2}{2!}+\cdots,\quad \sin x = x-\frac{x^3}{3!}+\cdots,\quad \cos x=1-\frac{x^2}{2!}+\cdots$$

$$\frac1{1-x}=1+x+x^2+\cdots,\quad \ln(1+x)=x-\frac{x^2}2+\frac{x^3}3-\cdots\qquad(\lvert x\rvert<1)$$

**Does an endless sum settle?** Tests for $\sum a_n$:

| Test | What to look at | Result |
|---|---|---|
| First look | $\lim a_n$ | not zero: diverges |
| Ratio | $L=\lim\lvert a_{n+1}/a_n\rvert$ | $L<1$ converges, $L>1$ diverges, $L=1$ says nothing |
| Root | $L=\lim\lvert a_n\rvert^{1/n}$ | the same |
| $p$-series | $\sum 1/n^p$ | converges only for $p>1$ |
| Alternating | signs swap, size falls to zero | converges |

For a power series $\sum c_nx^n$ the ratio test gives a **radius of convergence** $R=\lim\lvert c_n/c_{n+1}\rvert$: it converges for $\lvert x\rvert<R$ and diverges for $\lvert x\rvert>R$. Test the two end points separately.

## Master's level

**How big is the error?** After the power $n$ it is

$$R_n=\frac{f^{(n+1)}(c)}{(n+1)!}(x-a)^{n+1}\quad\text{for some } c \text{ between } a \text{ and } x.$$

This turns "small signal" into a number, as in the worked example.

**Why $R=1$ for $1/(1+x^2)$?** The radius reaches to the nearest point in the *complex* plane where the function breaks, here $\pm j$. The real line hides it. The z-transform behaves the same way: its region of convergence stops at a pole.

**Absolute or conditional.** If $\sum|a_n|$ converges, the terms can be added in any order. If only $\sum a_n$ converges, a different order can give a different total.

**Terms that vanish are not enough.** Compare $1/n$ with $1/n^2$. Both ratios go to 1, which is why the ratio test is silent about them.

[Add up the terms and watch the total](#lab:lab-sums)

[1/n](#set@lab-sums:s=harmonic;n=100) [1/n²](#set@lab-sums:s=square;n=100) [Signs swapping](#set@lab-sums:s=alt;n=40)

## PhD refresher

- Pointwise is not uniform. A power series converges uniformly on every closed disc inside $R$, so there you may differentiate and integrate term by term. Weierstrass's M-test is the usual tool.
- Smooth is not analytic: $e^{-1/x^2}$ has every derivative zero at 0, so its Taylor series is 0.
- Asymptotic series can diverge and still be excellent if you stop at the smallest term. The series for $Q(x)$ is one.
- Abel's theorem: if $\sum c_n$ converges, then $\sum c_nx^n\to\sum c_n$ as $x\to1^-$. So $1-\tfrac12+\tfrac13-\cdots=\ln2$.

## Shortcuts

- **Small-number toolkit:** $(1+x)^n\approx1+nx$, $\;e^x\approx1+x$, $\;\ln(1+x)\approx x$, $\;\sin x\approx x$, $\;\cos x\approx1-x^2/2$. Most engineering estimates are one of these.
- **Even functions have only even powers,** odd ones only odd powers.
- **Never differentiate if you can substitute.** The series of $e^{-x^2}$ is the series of $e^u$ with $u=-x^2$.
- **Factorials beat powers, powers beat logs.** So $\sum x^n/n!$ converges for every $x$.
- **A limit 0/0?** Replace each part by its first term.

## Worked example

A diode's current goes as $e^{v/V_T}$. The small-signal model keeps only $1+v/V_T$. How wrong is it for a 5 mV signal at 300 K, where $V_T=25.85$ mV?

1. $u=v/V_T=5/25.85=0.1934$.
2. Model: $1+u=1.1934$. True: $e^{u}=1.2134$.
3. The current is off by $1.2134-1.1934=0.020$, which is **1.6%** of the total.

The first missing term, $u^2/2=0.0187$, predicts almost all of that. This is why textbooks ask for $v\ll V_T$.

## Practice

Find the radius of convergence of $\displaystyle\sum_{n=1}^\infty \frac{n\,x^n}{3^n}$.

<details>
<summary>Show the answer</summary>

$c_n=n/3^n$, so $\left\lvert\dfrac{c_n}{c_{n+1}}\right\rvert=\dfrac{3n}{n+1}\to$ **3**. The factor $n$ makes no difference to the radius.

</details>

## Where people slip

- **"The terms go to zero, so it converges."** $\sum1/n$ has terms that go to zero, and it diverges.
- **Trusting the ratio test at $L=1$.** $\sum1/n$ and $\sum1/n^2$ both give 1. One diverges, the other doesn't.
- **Using a series outside its radius.** More terms then make the answer worse. [Watch it](#set:fn=log;n=25;x=1.3)
