---
title: Linear differential equations
section: 1
year: 1
goal: Capacitors and inductors make every circuit a differential equation. This page shows why each answer has two parts, one that belongs to the circuit and one that belongs to the source.
needs: [series]
covers: [Linear equations, Euler-Cauchy equation, Non-homogeneous equations, Variation of parameters, Complementary function and particular integral]
drawing: The response of a spring-like system to a steady push, split into its own dying wobble in amber, the forced wobble in blue and their total in red. Below, the size of the forced part for every push frequency.
story:
  - say: "Push a system that starts at rest. The red curve is what it does. It looks messy at first, then settles into a steady rhythm."
    set: { a: 0.3, w: 1 }
  - say: "The mess is two simple things added. Blue is the forced response, at the frequency of the push. Amber is the system's own wobble, which dies away."
    set: { a: 0.15, w: 1 }
  - say: "At t = 0 the two cancel exactly. That is the job of the constants in the solution: they make the start come out right."
    set: { a: 0.3, w: 3 }
  - say: "Push at the system's own rate, ω = 2, and the steady part grows large. This is resonance."
    set: { a: 0.15, w: 2 }
  - say: "Add damping. The wobble dies sooner, and the resonance peak flattens."
    set: { a: 1.2, w: 2 }
sources:
  - { kind: course, title: "18.03SC Differential Equations", by: "Arthur Mattuck, MIT", url: "https://ocw.mit.edu/courses/mathematics/18-03sc-differential-equations-fall-2011/", use: "Clear lectures on exactly these methods, with notes on every topic." }
  - { kind: notes, title: "18.03 supplementary notes", by: "Haynes Miller, MIT", url: "https://www.ocw.mit.edu/courses/18-03-differential-equations-spring-2010/pages/readings/supp_notes", use: "The engineer's view: transients, gain and resonance." }
---

## The idea

A linear system answers a push in two parts. One is its **own response**, the shape it would make if you left it alone. The other is the **forced response**, which copies the push. Add them, and choose the amount of the first part so that the start is right.

[See the two parts](#set:a=0.3;w=1)

## BTech level

**First order.** $y'+p(x)\,y=q(x)$. Multiply by $\mu=e^{\int p\,dx}$ and the left side becomes one derivative: $(\mu y)'=\mu q$.

**Second order, constant coefficients.** For $y''+by'+cy=r(t)$:

1. **Complementary function (CF).** Solve $m^2+bm+c=0$.

| Roots | CF |
|---|---|
| real, different | $C_1e^{m_1t}+C_2e^{m_2t}$ |
| equal | $(C_1+C_2t)e^{mt}$ |
| $-\alpha\pm j\beta$ | $e^{-\alpha t}(C_1\cos\beta t+C_2\sin\beta t)$ |

2. **Particular integral (PI).** Try something shaped like $r(t)$. For $e^{kt}$ the PI is $\dfrac{e^{kt}}{k^2+bk+c}$. If $k$ is a root, multiply the guess by $t$, and by $t$ again if it is a double root.
3. Add them, and *then* use the starting values to find $C_1$ and $C_2$.

**Euler–Cauchy.** $x^2y''+axy'+by=0$. Try $y=x^m$, which gives $m(m-1)+am+b=0$. If the roots are equal, the second solution has an extra $\ln x$.

**The roots tell you the shape before you solve anything.** Left means it dies, right means it grows, and off the axis means it swings. Euler–Cauchy is the same picture with $\ln x$ in place of $t$.

[Move the coefficients, watch the roots and the shape](#lab:lab-char-roots)

[Swings and dies](#set@lab-char-roots:k=const;b=0.6;c=4) [Two decays](#set@lab-char-roots:k=const;b=4;c=2) [Grows](#set@lab-char-roots:k=const;b=1;c=-1) [Euler–Cauchy](#set@lab-char-roots:k=euler;b=0.6;c=4)

## Master's level

**Variation of parameters** works for any $r$, even when no guess does. With CF solutions $y_1,y_2$ and $W=y_1y_2'-y_2y_1'$ (the Wronskian),

$$y_p=-y_1\int\frac{y_2\,r}{W}\,dt+y_2\int\frac{y_1\,r}{W}\,dt.$$

For constant coefficients this is a convolution, $y_p=\int_0^t h(t-\tau)\,r(\tau)\,d\tau$, where $h$ is the impulse response. So the same idea appears in mathematics as variation of parameters and in signals as convolution.

The roots $m$ are the **poles** of the circuit. [Drag them on the s-plane page](../s-plane/).

Euler–Cauchy is a constant-coefficient equation in disguise: put $x=e^t$. It turns up when a field equation is written in polar coordinates.

**Where that formula comes from.** Chop the push into short kicks. Each one leaves its own after-effect. Add them all up.

[Variation of parameters, as a pile of kicks](#lab:lab-kicks)

[6 kicks](#set@lab-kicks:n=6;t=10) [40 kicks](#set@lab-kicks:n=40;t=10)

## PhD refresher

- Existence and uniqueness: $y'=f(t,y)$ has one local solution if $f$ is Lipschitz in $y$ (Picard–Lindelöf). $y'=\sqrt{\lvert y\rvert}$, $y(0)=0$ is the usual failure.
- Abel: $W(t)=W(t_0)\,e^{-\int p\,dt}$. It is never zero or always zero.
- Sturm–Liouville form $(py')'+(q+\lambda w)y=0$ gives orthogonal eigenfunctions with weight $w$. Fourier, Bessel and Legendre all come from it.
- Stiff systems, with time constants far apart, need implicit solvers. SPICE uses trapezoidal and Gear methods for this reason.

## Shortcuts

- **PI by substitution:** for $e^{kt}$ put $D=k$. For $\sin\omega t$ or $\cos\omega t$ put $D^2=-\omega^2$. If the bottom becomes zero, multiply by $t$ and differentiate the bottom.
- **Euler–Cauchy in your head:** $x^2y''\to m(m-1)$, $\;xy'\to m$, $\;y\to1$.
- **First order, linear:** multiply by $e^{\int p}$. Always. Do not hunt for another method first.
- **Exact?** $M\,dx+N\,dy=0$ is exact if $M_y=N_x$: the field has no curl, so a potential exists.
- **Steady part of a stable circuit:** ignore the CF completely.

## Worked example

Solve $y''+3y'+2y=e^{-3t}$ with $y(0)=0$ and $y'(0)=0$.

1. $m^2+3m+2=0$ gives $m=-1,-2$. CF: $C_1e^{-t}+C_2e^{-2t}$.
2. $k=-3$: $9-9+2=2$, so the PI is $\tfrac12e^{-3t}$.
3. $y(0)=0$: $C_1+C_2+\tfrac12=0$. $y'(0)=0$: $-C_1-2C_2-\tfrac32=0$.
4. So $C_2=-1$ and $C_1=\tfrac12$.

$$y=\tfrac12e^{-t}-e^{-2t}+\tfrac12e^{-3t}$$

At $t=1$ this is **0.0735**.

## Practice

Solve $x^2y''-2xy'+2y=0$ with $y(1)=1$ and $y'(1)=3$. What is $y(2)$?

<details>
<summary>Show the answer</summary>

$m(m-1)-2m+2=m^2-3m+2=0$, so $m=1,2$ and $y=C_1x+C_2x^2$.

$C_1+C_2=1$ and $C_1+2C_2=3$ give $C_2=2$, $C_1=-1$. So $y=2x^2-x$ and $y(2)=$ **6**.

</details>

## Where people slip

- **Using the starting values on the CF alone.** They belong to the whole solution. Add the PI first.
- **A guess that is already in the CF.** It gives zero on the left. Multiply it by $t$.
- **Variation of parameters without dividing by the leading coefficient.** The formula needs $y''$ to stand alone.
