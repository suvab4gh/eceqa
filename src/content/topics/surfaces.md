---
title: Functions of two variables
section: 1
year: 1
goal: Yield depends on both width and length, and error depends on every setting at once. This page shows slopes, peaks and volumes when there is more than one input.
needs: [integrals, series]
covers: [Partial derivatives, Maxima and minima, Multiple integrals]
drawing: A curved sheet above a floor, with a point on it. Two cuts through the point, one along x and one along y, show the two partial slopes. An amber tile lies flat against the sheet, and a red line on the floor runs uphill.
story:
  - say: "The height of this sheet depends on two numbers, x and y. To find a slope you first have to say which way you are walking."
    set: { shape: hill, x: 1, y: 0.6 }
  - say: "Walk along x with y held still: that is the blue cut, and its slope is ∂f/∂x. The green cut does the same for y."
    set: { shape: hill, x: 1, y: 0 }
  - say: "The amber tile touches the sheet with both slopes at once. The red line on the floor, the gradient, runs from the point the steepest way up."
    set: { shape: bowl, x: 1.2, y: 0.8 }
  - say: "At the bottom both slopes are zero and the tile is level. The sheet bends up in every direction, so this is a minimum."
    set: { shape: bowl, x: 0, y: 0 }
  - say: "Level is not enough. Here one cut bends up and the other bends down. It is a saddle: neither a top nor a bottom."
    set: { shape: saddle, x: 0, y: 0 }
sources:
  - { kind: course, title: "18.02SC Multivariable Calculus", by: "Denis Auroux, MIT", url: "https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/pages/lecture-videos", use: "Partial derivatives in the second unit, double and triple integrals in the third." }
  - { kind: book, title: "Calculus", by: "Gilbert Strang, MIT (free online)", url: "https://ocw.mit.edu/courses/res-18-001-calculus-fall-2023/pages/about/", use: "The chapters on partial derivatives and multiple integrals, with many small examples." }
---

## The idea

With one input, a slope is one number. With two inputs there is a slope for every direction, but two of them are enough to know all the rest. At a peak or a dip they are both zero.

[A hill](#set:shape=hill;x=1;y=0.6) [A bowl](#set:shape=bowl;x=1.2;y=0.8) [A saddle](#set:shape=saddle;x=0.8;y=0.8)

## BTech level

**Partial derivative.** $\partial f/\partial x$ is the ordinary derivative with $y$ treated as a constant.

**Chain rule.** If $x$ and $y$ both depend on $t$: $\dfrac{df}{dt}=\dfrac{\partial f}{\partial x}\dfrac{dx}{dt}+\dfrac{\partial f}{\partial y}\dfrac{dy}{dt}$.

**Gradient.** $\nabla f=(f_x,f_y)$ points the steepest way up. The slope in a unit direction $\hat u$ is $\nabla f\cdot\hat u$.

**Peaks and dips.** Set $f_x=f_y=0$. At each point found, work out $D=f_{xx}f_{yy}-f_{xy}^2$:

| $D$ | $f_{xx}$ | The point is |
|---|---|---|
| positive | positive | a minimum |
| positive | negative | a maximum |
| negative | either | a saddle |
| zero | | the test says nothing |

**Double integrals** add up height over an area, to give a volume. Do the inner integral first, with the other variable held still. In polar coordinates the small area is $r\,dr\,d\theta$, not $dr\,d\theta$.

**A double integral is a sum of strips.** Upright or level, the total is the same, but one order can be far easier. The limits change with the order, so draw the region.

[Do y first or x first?](#lab:lab-double)

[Upright strips](#set@lab-double:o=y;p=0.6) [Level strips](#set@lab-double:o=x;p=0.6)

## Master's level

The same test in any number of variables: at a stationary point look at the matrix of second derivatives, the **Hessian**. All eigenvalues positive means a minimum, all negative a maximum, mixed signs a saddle. [Eigenvalues are explained here](../eigenvectors/).

**With a constraint** $g(x,y)=c$, the best point is where $\nabla f=\lambda\nabla g$. The multiplier $\lambda$ is the price of the constraint: how much the best value changes when $c$ grows by one. Water-filling over parallel channels is this calculation.

**Changing variables** multiplies by the Jacobian: $dx\,dy=\left\lvert\dfrac{\partial(x,y)}{\partial(u,v)}\right\rvert du\,dv$. It turns the bell-curve integral into an easy one:

$$\left(\int_{-\infty}^\infty e^{-x^2}dx\right)^2=\int_0^{2\pi}\!\!\int_0^\infty e^{-r^2}r\,dr\,d\theta=\pi.$$

## PhD refresher

- Partial derivatives can exist without differentiability. $xy/(x^2+y^2)$ with value 0 at the origin has both partials there, yet it is not even continuous. Continuous partials are enough.
- $f_{xy}=f_{yx}$ if both are continuous (Schwarz).
- Convexity makes any local minimum global. With constraints, the KKT conditions extend Lagrange's: $\mu_i\ge0$ and $\mu_ig_i=0$.
- In high dimensions saddles far outnumber minima among the stationary points of a random function, because all the eigenvalues must agree in sign.

## Shortcuts

- **Level point test in one breath:** $D<0$ saddle. $D>0$ and $f_{xx}>0$ a dip. $D>0$ and $f_{xx}<0$ a top.
- **Circle in the question → polar.** And never forget the extra $r$.
- **Separable:** if $f=g(x)h(y)$ on a rectangle, the double integral is two single ones, multiplied.
- **Best box, best triangle, best split:** with a symmetric problem the answer is nearly always the symmetric one. Check it, but try it first.

## Worked example

Find and classify the stationary points of $f=x^3+y^3-3xy$.

1. $f_x=3x^2-3y=0$ gives $y=x^2$. $f_y=3y^2-3x=0$ gives $x=y^2$.
2. Together, $x=x^4$, so $x=0$ or $x=1$. The points are $(0,0)$ and $(1,1)$.
3. $D=(6x)(6y)-(-3)^2=36xy-9$.
4. At $(0,0)$: $D=-9$, a **saddle**. At $(1,1)$: $D=27$ and $f_{xx}=6$, a **minimum** with $f=-1$.

## Practice

Find $\iint xy\,dA$ over the triangle $0\le y\le x\le1$.

<details>
<summary>Show the answer</summary>

Inside first: $\displaystyle\int_0^x xy\,dy=\frac{x^3}2$. Then $\displaystyle\int_0^1\frac{x^3}2\,dx=\frac18=$ **0.125**.

</details>

## Where people slip

- **Stopping at "both slopes are zero".** That finds saddles too. Work out $D$.
- **Forgetting the extra $r$** in polar coordinates.
- **Changing the order of integration without redrawing the region.** For the triangle above, $\int_0^1\!\int_0^x dy\,dx$ becomes $\int_0^1\!\int_y^1 dx\,dy$. The limits change.
- **Looking only at stationary points.** On a closed region the largest value may be on the edge.
