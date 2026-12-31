---
title: Complex integration and residues
section: 1
year: 2
goal: Inverse Laplace and z-transforms, Nyquist's test and many hard integrals all come down to counting poles inside a loop.
needs: [line-integrals, series]
covers: [Analytic functions, "Cauchy's integral theorem", "Cauchy's integral formula", Taylor and Laurent series, Residue theorem]
drawing: A plane of complex numbers with two poles marked by crosses and a circular loop you can move. Beside it, the integral grows step by step as you go round the loop, and shows where it ends.
story:
  - say: "f(z) = −1/z + 3/(z − 1). It breaks at two points, the red crosses. The loop has neither inside, and the running total comes back to zero."
    set: { x: -1.2, y: 0.8, r: 0.7, go: 1 }
  - say: "Halfway round it is not zero. It is only the complete trip that cancels. This is Cauchy's theorem."
    set: { x: -1.2, y: 0.8, r: 0.7, go: 0.5 }
  - say: "Now put the loop round z = 1. The total no longer closes. It ends at 2πj × 3."
    set: { x: 1, y: 0, r: 0.6, go: 1 }
  - say: "Stretch and shift the loop without crossing the other pole. The path changes, the end point does not move."
    set: { x: 1.5, y: 0.3, r: 1.2, go: 1 }
  - say: "Take in both poles and their residues add: −1 + 3 = 2, so the integral is 2πj × 2."
    set: { x: 0.5, y: 0, r: 1.5, go: 1 }
sources:
  - { kind: notes, title: "18.04 Complex Variables with Applications, lecture notes", by: "Jeremy Orloff, MIT", url: "https://ocw.mit.edu/courses/18-04-complex-variables-with-applications-spring-2018/pages/lecture-notes", use: "Written to be read on your own. Cauchy's theorem, Laurent series, residues and their uses." }
  - { kind: video, title: "Lecture 20: The Laplace transform", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/resources/lecture-20-the-laplace-transform/", use: "Where engineers meet poles for the first time." }
---

## The idea

Walk once round a loop and add up $f(z)\,dz$. If $f$ is smooth everywhere inside, the total is exactly zero, whatever the shape of the loop. If there are poles inside, each adds a fixed amount called its **residue**, times $2\pi j$. Nothing else counts.

[No pole](#set:x=-1.2;y=0.8;r=0.7;go=1) [One pole](#set:x=1;y=0;r=0.6;go=1) [Both](#set:x=0.5;y=0;r=1.5;go=1)

## BTech level

**Analytic** means the derivative exists and is the same from every direction. For $f=u+jv$ that needs the **Cauchy–Riemann equations**:

$$\frac{\partial u}{\partial x}=\frac{\partial v}{\partial y},\qquad \frac{\partial u}{\partial y}=-\frac{\partial v}{\partial x}.$$

**Cauchy's theorem:** if $f$ is analytic on and inside $C$, then $\displaystyle\oint_Cf\,dz=0$.

**Cauchy's formula:** the values on the loop fix every value inside:

$$f(a)=\frac1{2\pi j}\oint_C\frac{f(z)}{z-a}\,dz,\qquad f^{(n)}(a)=\frac{n!}{2\pi j}\oint_C\frac{f(z)}{(z-a)^{n+1}}\,dz.$$

**Laurent series** allows negative powers: $f(z)=\cdots+\dfrac{c_{-1}}{z-a}+c_0+c_1(z-a)+\cdots$. The number $c_{-1}$ is the **residue**. It survives because $\oint(z-a)^n\,dz$ is zero for every $n$ except $-1$, where it is $2\pi j$.

**Residue theorem**, for a loop walked anticlockwise:

$$\oint_Cf\,dz=2\pi j\sum(\text{residues inside}).$$

To find one:

- simple pole: $\displaystyle\lim_{z\to a}(z-a)f(z)$
- pole of order $m$: $\displaystyle\frac1{(m-1)!}\lim_{z\to a}\frac{d^{m-1}}{dz^{m-1}}\left[(z-a)^mf(z)\right]$

**Analytic, in one picture.** Up close, an analytic function only turns and scales. Tiny squares stay squares. The Cauchy–Riemann equations say exactly that, in symbols.

[What an analytic function does to a grid](#lab:lab-conformal)

[z²](#set@lab-conformal:f=sq;s=1) [Mirror image: not analytic](#set@lab-conformal:f=conj;s=1) [Stretched one way: not analytic](#set@lab-conformal:f=real;s=1)

## Master's level

**Real integrals.** Close the real line with a large half circle. If $f$ falls off faster than $1/|z|$, the half circle adds nothing, and the integral is $2\pi j$ times the residues in the upper half plane.

**Inverse transforms.** $x[n]=\dfrac1{2\pi j}\displaystyle\oint X(z)z^{n-1}dz$ round a loop inside the region of convergence. Partial fractions is this sum done by algebra. The same $X(z)$ with a different region encloses different poles and gives a different signal. In the drawing's function, $\lvert z\rvert<1$ and $\lvert z\rvert>1$ give two different Laurent series.

**Counting.** $\dfrac1{2\pi j}\displaystyle\oint\frac{f'}f\,dz=Z-P$, the zeros minus the poles inside. This is the argument principle, and Nyquist's criterion is built on it.

## PhD refresher

- Morera is the converse: if every loop integral of a continuous $f$ vanishes, $f$ is analytic.
- Liouville: bounded and entire means constant. The maximum of $|f|$ lies on the boundary.
- Real and imaginary parts of a causal response are Hilbert transform pairs (Kramers–Kronig), because the response is analytic in a half plane.
- Jordan's lemma lets $e^{jaz}$ with $a>0$ close in the upper half plane when $f$ only tends to zero.
- $\operatorname{Res}_\infty f=-\sum$ of all finite residues. This is often the short way.

## Shortcuts

- **Simple pole of $P/Q$:** the residue is $P(a)/Q'(a)$. No limits, no partial fractions.
- **First question for any loop:** which poles are inside? Often the answer is none, and the integral is 0.
- **All residues, infinity included, add to zero.** If the inside has five poles and the outside one, use the outside.
- **$\int_{-\infty}^\infty\frac{dx}{x^2+a^2}=\frac\pi a$.** Most real integrals in exams are dressed-up versions.
- **Harmonic partner:** given $u$, use $v_y=u_x$, then fix the rest with $v_x=-u_y$.

## Worked example

Find $\displaystyle\oint\frac{2z+1}{z(z-1)}\,dz$ round $\lvert z\rvert=2$, anticlockwise.

1. Poles at 0 and 1. Both are inside.
2. At 0: $\dfrac{2(0)+1}{0-1}=-1$. At 1: $\dfrac{2(1)+1}{1}=3$.
3. The sum is 2, so the integral is $4\pi j=$ **j12.57**.

[See both poles inside](#set:x=0;y=0;r=2;go=1) [Only z = 1](#set:x=1;y=0;r=0.6;go=1)

## Practice

Find $\displaystyle\oint\frac{e^z}{z^3}\,dz$ round $\lvert z\rvert=1$.

<details>
<summary>Show the answer</summary>

$e^z/z^3=\dfrac1{z^3}+\dfrac1{z^2}+\dfrac1{2z}+\cdots$. The residue is $\tfrac12$, so the integral is $\pi j=$ **j3.14**.

</details>

## Where people slip

- **Adding every residue.** Only the poles inside the loop count. Draw it.
- **Direction.** Clockwise changes the sign.
- **"The integral is zero, so f is analytic."** $1/z^2$ gives zero round the origin and has a pole there. Its residue is zero.
- **A pole on the loop.** Then the integral does not exist as it stands.
