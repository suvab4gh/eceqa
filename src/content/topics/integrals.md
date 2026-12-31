---
title: Integrals, averages and mean values
section: 1
year: 1
goal: Average power, total charge and signal energy are all integrals. This page is about what an integral adds up, and when an endless sum still has a finite total.
needs: []
covers: [Mean value theorems, Theorems of integral calculus, Definite and improper integrals]
drawing: A curve with the area under it shaded, and a flat line at the average height. Beside it, the area gathered so far. A second mode shows the tail of one over x to a power, added up as far as you like.
story:
  - say: "The shaded area is the integral from 0 to b. The amber line is the average height: a rectangle that tall has the same area."
    set: { what: mean, b: 2.4 }
  - say: "The curve must cross its own average somewhere. Those crossings are the points c that the mean value theorem promises."
    set: { what: mean, b: 3 }
  - say: "On the right is the area gathered so far. Its slope at any x is the height of the curve there. That is the fundamental theorem of calculus."
    set: { what: mean, b: 1.5 }
  - say: "Now a tail that never ends: 1/x². Go as far as you like, the area never passes 1."
    set: { what: tail, p: 2, end: 1000 }
  - say: "Change the power to 1. The curve looks almost the same, but now the total grows for ever. It has no limit."
    set: { what: tail, p: 1, end: 1000 }
sources:
  - { kind: video, title: "Calculus", by: "Grant Sanderson, 3Blue1Brown", url: "https://3blue1brown.com/topics/analysis", use: "Why the area and the slope undo each other, animated." }
  - { kind: course, title: "18.01SC Single Variable Calculus", by: "David Jerison, MIT", url: "https://ocw.mit.edu/courses/mathematics/18-01sc-single-variable-calculus-fall-2010/", use: "Full lectures with solved problems, including improper integrals." }
  - { kind: book, title: "Calculus", by: "Gilbert Strang, MIT (free online)", url: "https://ocw.mit.edu/courses/res-18-001-calculus-fall-2023/pages/about/", use: "A friendly textbook for anything here that feels shaky." }
---

## The idea

An integral adds up a quantity that keeps changing. Current changes from moment to moment, so the charge that has passed is the integral of current over time. The average is that total shared out evenly.

[See the average](#set:what=mean;b=2.4)

## BTech level

**Fundamental theorem.** If $F' = f$, then

$$\int_a^b f(x)\,dx = F(b)-F(a), \qquad \frac{d}{dx}\int_a^x f(t)\,dt = f(x).$$

If the limits move too, use Leibniz's rule: $\dfrac{d}{dx}\displaystyle\int_{a(x)}^{b(x)} f(t)\,dt = f(b)\,b' - f(a)\,a'$.

**Mean value theorems.** Each says that a smooth curve must somewhere match its own average.

- *Rolle:* if $f(a)=f(b)$, the slope is zero somewhere between.
- *Lagrange:* somewhere the slope equals the average slope, $f'(c)=\dfrac{f(b)-f(a)}{b-a}$.
- *Cauchy:* the same for two functions, $\dfrac{f'(c)}{g'(c)}=\dfrac{f(b)-f(a)}{g(b)-g(a)}$.
- *For integrals:* a continuous $f$ takes its average value, $f(c)=\dfrac1{b-a}\displaystyle\int_a^b f\,dx$.

They need $f$ continuous on $[a,b]$ and, for the first three, differentiable inside.

**Improper integrals** run to infinity, or up to a point where $f$ blows up. Integrate up to a finite point, then take the limit. The one to know:

$$\int_1^\infty \frac{dx}{x^p} = \frac1{p-1}\ \text{ if } p>1,\ \text{ and diverges if } p\le1.$$

Close to zero it is the other way round: $\int_0^1 x^{-p}\,dx$ exists only for $p<1$.

[p = 2 settles](#set:what=tail;p=2;end=1000) [p = 1 does not](#set:what=tail;p=1;end=1000)

**What the ∫ sign means:** a long S, for sum. Cut the area into thin slices, add them, and make them thinner.

[Cut the area into slices](#lab:lab-riemann)

[6 slices](#set@lab-riemann:r=left;n=6) [60 slices](#set@lab-riemann:r=left;n=60) [6 slices with sloping tops](#set@lab-riemann:r=trap;n=6)

## Master's level

**Comparison** settles most cases without integrating: if $0\le f\le g$ and $\int g$ converges, so does $\int f$. If $f/g$ tends to a finite number that is not zero, both do the same thing.

Convergence decides what a signal is. $\int|x|^2dt$ finite makes it an energy signal. $\int|h|\,dt$ finite makes a filter stable. The function $\sin t/t$ sits on the edge: its integral is $\pi$ over the whole line, but the integral of its absolute value diverges. That is why the ideal low-pass filter is not stable.

Two results you will use all the time:

$$\int_{-\infty}^{\infty}e^{-x^2}dx=\sqrt\pi, \qquad \Gamma(n+1)=\int_0^\infty x^ne^{-x}dx=n!$$

## PhD refresher

- Swapping a limit and an integral needs a reason. Dominated convergence: if $f_n\to f$ and $|f_n|\le g$ with $\int g<\infty$, then $\int f_n\to\int f$.
- Fubini needs $\iint|f|<\infty$ before you may change the order. Tonelli needs only $f\ge0$.
- The Cauchy principal value, $\lim_{\epsilon\to0}\left(\int_{-\infty}^{-\epsilon}+\int_\epsilon^\infty\right)$, exists for some divergent integrals. The Hilbert transform is one.
- Jensen: for convex $\varphi$, $\varphi(\mathrm E X)\le \mathrm E\,\varphi(X)$. It sits under most information inequalities.

## Shortcuts

- **Odd over a symmetric range is zero.** $\int_{-a}^{a}$ of $x^3$, $\sin x$ or $x\cos x$ needs no work.
- **Turn it round:** $\int_0^af(x)\,dx=\int_0^af(a-x)\,dx$. Add the two versions and many hard ones collapse. $\int_0^{\pi/2}\frac{\sin x}{\sin x+\cos x}dx=\frac\pi4$.
- **Averages to know:** $\sin$ over a half cycle $2/\pi$, $\sin^2$ over any whole cycle ½.
- **Gamma:** $\int_0^\infty x^ne^{-ax}dx=\dfrac{n!}{a^{n+1}}$.
- **To infinity you need a power beyond 1,** near zero you need one below 1.

## Worked example

A full-wave rectifier gives $v = V_m\lvert\sin\theta\rvert$. What does a DC meter read?

1. A DC meter reads the average. One hump, $0$ to $\pi$, is enough, because the rest repeat it.
2. $\displaystyle\int_0^\pi \sin\theta\,d\theta = [-\cos\theta]_0^\pi = 2$.
3. Average $=\dfrac{2V_m}{\pi}=0.637\,V_m$.

For a 10 V peak the meter reads **6.37 V**.

## Practice

Find $\displaystyle\int_1^\infty x^{-1.5}\,dx$, or say that it diverges.

<details>
<summary>Show the answer</summary>

$p=1.5>1$, so it converges, to $\dfrac1{1.5-1}=$ **2**.

It settles slowly: up to $x=1000$ the area is only 1.937. [Check it](#set:what=tail;p=1.5;end=1000)

</details>

## Where people slip

- **Integrating straight across a hole.** $\int_{-1}^{1}x^{-2}dx$ is not $-2$. The function blows up at 0, and the integral diverges.
- **"The function goes to zero, so the area is finite."** $1/x$ goes to zero and its area does not stop.
- **Using a mean value theorem at a corner.** $|x|$ on $[-1,1]$ has equal ends, but its slope is never zero.
