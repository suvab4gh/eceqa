---
title: LTI systems and convolution
section: 2
year: 2
goal: Tap a system once and record what comes out. From that single recording you can predict its answer to any input at all.
needs: [integrals]
covers: [Definition and properties, Causality and stability, Impulse response and convolution]
drawing: An input signal and a flipped copy of the impulse response that slides over it. Where the two overlap, their product is shaded, and the shaded area is the output at that moment. Below, the output being traced.
story:
  - say: "Blue is the input. Green is the system's answer to one tap, flipped left to right. Amber is where they overlap."
    set: { x: pulse, h: decay, t: 0.3 }
  - say: "Slide the green shape to the right. The amber area is the output at that moment. It grows as the overlap grows."
    set: { x: pulse, h: decay, t: 1.6 }
  - say: "Past t = 2 the input has ended. The overlap shrinks, and the output fades the way one tap does."
    set: { x: pulse, h: decay, t: 3.4 }
  - say: "Two short taps give two copies of the answer, one after the other. That is all convolution is: many copies, shifted and added."
    set: { x: two, h: decay, t: 4 }
  - say: "This response starts before t = 0, so the output begins before the input does. No real-time system can do that."
    set: { x: pulse, h: early, t: 0 }
sources:
  - { kind: video, title: "But what is a convolution?", by: "Grant Sanderson, 3Blue1Brown", url: "https://www.3blue1brown.com/lessons/convolutions", use: "The same sliding picture, starting from dice and image blur." }
  - { kind: course, title: "Signals and Systems, lecture notes", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/pages/lecture-notes", use: "Early lectures on LTI systems, convolution and system properties, with worked problems." }
---

## The idea

Any input is a row of tiny taps, each with its own strength. If the system treats every tap the same way, and the answers simply add, then the output is a heap of shifted, scaled copies of one shape: the answer to a single tap, called the **impulse response** $h(t)$.

[Overlap growing](#set:x=pulse;h=decay;t=1.2) [Overlap shrinking](#set:x=pulse;h=decay;t=3) [Two taps](#set:x=two;h=decay;t=4)

## BTech level

A system is **linear** if scaling and adding inputs scales and adds outputs. It is **time-invariant** if a delayed input gives the same output, delayed. With both (LTI):

$$y(t)=\int_{-\infty}^{\infty}x(\tau)\,h(t-\tau)\,d\tau,\qquad y[n]=\sum_kx[k]\,h[n-k].$$

**How to do one by hand:** flip $h$, shift it by $t$, multiply by $x$, take the area. Then repeat for each stretch of $t$ where the overlap has a different shape.

| Property | Test on $h$ |
|---|---|
| Causal: no answer before the cause | $h(t)=0$ for $t<0$ |
| Stable: bounded in, bounded out | $\int\lvert h\rvert\,dt$ is finite |
| Memoryless | $h(t)=k\,\delta(t)$ |

Useful facts: order does not matter ($x*h=h*x$), systems in a row convolve, systems side by side add. The output lasts as long as both added together. The **step response** is the running integral of $h$.

**Two tests, one method.** Do the change before the system, then after it. If both orders agree, it passes.

[Is it linear? Is it time-invariant?](#lab:lab-lti)

[Average: passes](#set@lab-lti:s=avg;q=shift) [x(2t): fails the delay test](#set@lab-lti:s=fast;q=shift) [x²: fails the scaling test](#set@lab-lti:s=sq;q=scale)

## Master's level

**Why sine waves are special.** Put in $e^{st}$ and the output is $H(s)e^{st}$ with $H(s)=\int h(\tau)e^{-s\tau}d\tau$. The shape is untouched, only scaled. So $e^{st}$ is an eigenfunction of every LTI system, and [the transfer function](../s-plane/) is its eigenvalue. Convolution in time becomes multiplication in frequency.

**Testing a system from its formula.** $y=x^2$ is not linear. $y=t\,x(t)$ is linear but not time-invariant. $y=x(2t)$ is not time-invariant. $y=x(t)+3$ is not linear, because zero in does not give zero out.

**Causal and stable together** means every pole is in the left half plane (or inside the unit circle).

## PhD refresher

- Young: $\lVert x*h\rVert_\infty\le\lVert x\rVert_\infty\lVert h\rVert_1$. That is the BIBO bound, and it is tight.
- An integrator $h=u(t)$ is not in $L^1$, so it is not BIBO stable, though it is marginally stable.
- Fast convolution through the FFT costs $O(N\log N)$. Overlap-add and overlap-save extend it to endless signals.
- With noise present, recovering $x$ from $y$ means dividing by $H$, which explodes where $H\approx0$. Regularise, or use a Wiener filter.

## Shortcuts

- **Lengths add.** A 2 s input and a 3 s response give a 5 s output, starting at the sum of the two starts.
- **Areas multiply.** Quick check of any answer.
- **Two equal boxes make a triangle, two unequal ones a trapezium.**
- **Convolve with $\delta(t-a)$:** just a shift. **With $u(t)$:** running integral.
- **Differentiate one, integrate the other:** $x*h=x'*\int h$. If $x$ is made of steps, $x'$ is spikes, and the job is done.

## Worked example

$x(t)$ is 1 from 0 to 2 s, and $h(t)=e^{-t}$ for $t\ge0$. Find the output at 2 s and at 3 s.

1. For $0\le t\le2$ the overlap runs from 0 to $t$: $y=\displaystyle\int_0^te^{-(t-\tau)}d\tau=1-e^{-t}$.
2. At $t=2$: $1-e^{-2}=$ **0.865**.
3. For $t>2$ the overlap runs from 0 to 2: $y=e^{-t}(e^2-1)$.
4. At $t=3$: **0.318**.

[See t = 2](#set:x=pulse;h=decay;t=2) [See t = 3](#set:x=pulse;h=decay;t=3)

## Practice

Convolve $[1,2,3]$ with $[1,1]$.

<details>
<summary>Show the answer</summary>

Add the list to a copy of itself, moved one place: $[1,2,3,0]+[0,1,2,3]=$ **[1, 3, 5, 3]**.

Check: the sums multiply, $6\times2=12$, and $1+3+5+3=12$.

</details>

## Where people slip

- **Forgetting to flip.** Sliding $h$ without flipping gives correlation, not convolution.
- **Wrong limits.** Draw the overlap for each stretch of $t$ before writing an integral.
- **"The impulse response dies away, so it is stable."** $1/t$ dies away, but its area is endless.
