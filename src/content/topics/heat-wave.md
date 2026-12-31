---
title: Heat, waves and separation of variables
section: 1
year: 2
goal: Heat in a chip, carriers in a base and waves on a line obey partial differential equations. This page shows how to break them into simple shapes that each behave on their own.
needs: [odes, fourier-series]
covers: [Partial differential equations, Separation of variables, Initial and boundary value problems]
drawing: A sheet showing height against place and time at once, with the present moment drawn as a thick red line across it. Beside it, the shape at that moment and how much of each mode is left.
story:
  - say: "A string is pulled up in the middle and let go. Left to right is place. Front to back is time. The red line is now."
    set: { eq: wave, t: 0, n: 15 }
  - say: "The triangle is a sum of sine shapes. Each one swings up and down at its own rate and never disturbs the others."
    set: { eq: wave, t: 0.3, n: 15 }
  - say: "After one full swing every mode is back where it started, so the triangle returns. Nothing has been lost."
    set: { eq: wave, t: 2, n: 15 }
  - say: "Same starting shape, different equation. Now it is a warm rod with cold ends. Each mode only fades."
    set: { eq: heat, t: 0.05, n: 15 }
  - say: "Fine detail fades first: mode 3 dies nine times as fast as mode 1. Soon only one smooth hump is left."
    set: { eq: heat, t: 0.4, n: 15 }
sources:
  - { kind: video, title: "But what is a Fourier series? From heat flow to circle drawings", by: "Grant Sanderson, 3Blue1Brown", url: "https://3blue1brown.com/lessons/fourier-series", use: "Starts from the heat equation, which is where Fourier started too." }
  - { kind: course, title: "18.03SC Differential Equations", by: "Arthur Mattuck, MIT", url: "https://ocw.mit.edu/courses/mathematics/18-03sc-differential-equations-fall-2011/", use: "The ordinary equations that separation leaves you with." }
---

## The idea

A partial differential equation links how something changes in time with how it bends in space. Most shapes change in a complicated way. A few special ones, the **modes**, keep their shape and only change size. Write the starting shape as a sum of modes, let each do its simple thing, and add them up again.

[A wave](#set:eq=wave;t=0.3;n=15) [Heat](#set:eq=heat;t=0.05;n=15) [Mode 1 alone](#set:eq=wave;t=0.3;n=1)

## BTech level

The three equations to recognise:

$$\frac{\partial u}{\partial t}=\alpha\frac{\partial^2u}{\partial x^2}\ \text{(heat)},\qquad \frac{\partial^2u}{\partial t^2}=c^2\frac{\partial^2u}{\partial x^2}\ \text{(wave)},\qquad \nabla^2u=0\ \text{(Laplace)}$$

**Separation of variables.** Try $u(x,t)=X(x)\,T(t)$. For the heat equation, put it in and divide by $\alpha XT$:

$$\frac{T'}{\alpha T}=\frac{X''}{X}=-k^2.$$

The left side depends only on $t$ and the right side only on $x$, so both must be a constant. One hard equation has become two easy ones.

**Boundary values pick the modes.** With $u=0$ at $x=0$ and $x=L$, only $X=\sin(n\pi x/L)$ fits. So

$$\text{heat: } u=\sum_n b_n\sin\frac{n\pi x}L\,e^{-\alpha(n\pi/L)^2t},\qquad \text{wave: } u=\sum_n b_n\sin\frac{n\pi x}L\cos\frac{n\pi ct}L.$$

**Initial values pick the amounts.** The $b_n$ are the Fourier sine coefficients of the shape at $t=0$. The wave solution above is for a string let go from rest.

An **initial value problem** gives everything at one moment. A **boundary value problem** gives conditions at both ends, and may have one solution, none or many.

## Master's level

The heat and wave equations differ by one time derivative, and it changes everything.

| | Heat | Wave |
|---|---|---|
| Mode $n$ does this | fades at rate $\propto n^2$ | swings at rate $\propto n$ |
| Sharp corners | vanish at once | survive for ever |
| Run it backwards | tiny errors explode | works perfectly |

Carrier diffusion in a semiconductor is the heat equation with a loss term, $\dfrac{\partial\delta p}{\partial t}=D\dfrac{\partial^2\delta p}{\partial x^2}-\dfrac{\delta p}\tau$. The lossless transmission line is the wave equation with $c=1/\sqrt{LC}$.

**d'Alembert:** on an endless line every solution of the wave equation is $f(x-ct)+g(x+ct)$, two shapes sliding in opposite directions.

**d’Alembert, seen.** A tied end must stay at zero, so nature sends back an upside-down copy that cancels there. A free end sends it back the right way up, and doubles for a moment. A shorted and an open cable do exactly the same.

[A pulse meets the end of the string](#lab:lab-dalembert)

[Tied end, at the wall](#set@lab-dalembert:e=fixed;t=0.7) [Free end, at the wall](#set@lab-dalembert:e=free;t=0.7) [On its way back](#set@lab-dalembert:e=fixed;t=1.1)

## PhD refresher

- $au_{xx}+2bu_{xy}+cu_{yy}$: $b^2-ac<0$ is elliptic, $=0$ parabolic, $>0$ hyperbolic. The type decides which data make the problem well posed.
- Separation works when the operator is self-adjoint under the boundary conditions. The spectral theorem then gives a complete orthogonal set.
- The heat kernel $\dfrac1{\sqrt{4\pi\alpha t}}e^{-x^2/4\alpha t}$ is a Gaussian of variance $2\alpha t$: diffusion as a random walk.
- Explicit finite differences need $\alpha\,\Delta t/\Delta x^2\le\tfrac12$ for heat, and $c\,\Delta t/\Delta x\le1$ (the Courant condition) for waves, FDTD included.

## Shortcuts

- **Name it by its time derivative.** $u_t$ → heat, spreads. $u_{tt}$ → wave, travels. None → Laplace, settled.
- **Classify $Au_{xx}+Bu_{xy}+Cu_{yy}$ by $B^2-4AC$:** negative elliptic, zero parabolic, positive hyperbolic. The same test as for conics.
- **Ends at zero → sines. Ends insulated → cosines.** Boundary first, always.
- **If the starting shape is already one sine,** no integral is needed. Attach its own time factor and stop.
- **Diffusion time goes as length squared.** Half the size, a quarter of the time.

## Worked example

A copper bar is 10 cm long with both ends held cold. Copper has $\alpha\approx1.1\times10^{-4}$ m²/s. How long does the main hump take to fall to 37%?

1. Mode 1 fades as $e^{-t/\tau}$ with $\tau=\dfrac{L^2}{\pi^2\alpha}$.
2. $\tau=\dfrac{0.1^2}{9.87\times1.1\times10^{-4}}=$ **9.2 s**.

Because of the $L^2$, a 100 µm die is a million times quicker for the same material. That is why hot spots on a chip appear in microseconds.

## Practice

A guitar string is 0.65 m long and waves travel along it at 143 m/s. What are its first and third mode frequencies?

<details>
<summary>Show the answer</summary>

$f_n=\dfrac{nc}{2L}$. For $n=1$: $\dfrac{143}{1.3}=$ **110 Hz**. For $n=3$: **330 Hz**.

</details>

## Where people slip

- **Choosing the sign of the constant at random.** A positive constant gives exponentials in $x$, which cannot be zero at both ends.
- **Using the starting shape to choose the modes.** The boundaries choose the modes. The start only sets how much of each.
- **Forgetting the second starting condition for waves.** You need both the shape and the speed at $t=0$.
