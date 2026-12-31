---
title: Divergence and curl
section: 1
year: 1
goal: Maxwell's equations are written in these two words. Learn to see them and electromagnetics stops being a list of symbols.
needs: []
covers: ["Gradient, divergence and curl", "Gauss's theorem", "Stokes' theorem"]
drawing: Blue arrows fill space and show a vector field. An amber box measures how much flows out through its faces, and a paddle wheel inside it spins if the field has curl.
story:
  - say: "Arrows show a flow. Put a small box in it and count what leaves through the faces, minus what enters. That is the flux."
    set: { kind: "0", x: 1, y: 0.5, h: 0.8 }
    view: start
  - say: "Shrink the box. The flux shrinks too, but flux divided by volume settles on one number, 3. That number is the divergence at this point."
    set: { h: 0.2 }
  - say: "Now a whirl. As much enters the box as leaves, so the divergence is zero. But the paddle wheel spins. That spin is the curl."
    set: { kind: "1", h: 0.8 }
    view: top
  - say: "Curl does not need a visible whirl. Here every arrow is straight, but the flow is faster on one side of the wheel, so it still turns."
    set: { kind: "2", x: 0, y: 0.5 }
  - say: "The field of a point charge. Away from the charge, nothing is gained and nothing spins. Both are zero, though the field itself is not."
    set: { kind: "3", x: 1.5, y: 0.8, h: 0.6 }
    view: start
  - say: "Put the box round the charge and the flux jumps to 4π. Make the box any size: still 4π. All the divergence is at the charge. That is Gauss's law."
    set: { x: 0, y: 0, h: 1.4 }
gate:
  - year: 2024
    q: 16
    asks: "Two fields, A(y, x) and A(y, −x) with A positive. Which of them can be an electrostatic field?"
    solve: "An electrostatic field has zero curl. For the first, ∂(x)/∂x − ∂(y)/∂y = 1 − 1 = 0. For the second, ∂(−x)/∂x − ∂(y)/∂y = −2, which is not zero. Only the first can be."
    key: "B, only the first"
  - year: 2024
    q: 54
    asks: "The line integral of F between two points does not depend on the path. Which statements follow?"
    solve: "The integral round any closed path is zero, F is the gradient of some scalar, and the curl of F is zero. Zero divergence does not follow: the source field (x, y, z) has divergence 3 and is still a gradient."
    key: "A, B and D"
sources:
  - { kind: video, title: "Divergence and curl: the language of Maxwell's equations, fluid flow, and more", by: "Grant Sanderson, 3Blue1Brown", url: "https://www.3blue1brown.com/lessons/divergence-and-curl", use: "The fluid picture, animated." }
  - { kind: book, title: "Electromagnetics, Volume 1", by: "Steven W. Ellingson, Virginia Tech (free, CC BY-SA)", url: "https://doi.org/10.21061/electromagnetics-vol-1", use: "The vector analysis chapter: definitions, the two theorems and worked cases." }
  - { kind: book, title: "Electromagnetic Waves and Antennas", by: "Sophocles J. Orfanidis, Rutgers (free online)", url: "https://www.ece.rutgers.edu/~orfanidi/ewa", use: "Chapter 1, to see the same two operators inside Maxwell's equations." }
---

## The idea

Think of the arrows as moving water.

**Divergence** asks: is water being created here? Put a tiny box at the point. If more leaves than enters, the divergence is positive.

**Curl** asks: would a tiny paddle wheel spin here? If the water pushes harder on one side than the other, it turns, and the curl is not zero.

Divergence is a number at each point. Curl is an arrow at each point: it lies along the wheel's axle, and its length is twice the wheel's rate of turning.

## BTech level

In Cartesian coordinates, with $\mathbf F = (F_x, F_y, F_z)$:

$$\nabla\cdot\mathbf F = \frac{\partial F_x}{\partial x} + \frac{\partial F_y}{\partial y} + \frac{\partial F_z}{\partial z}$$

$$(\nabla\times\mathbf F)_z = \frac{\partial F_y}{\partial x} - \frac{\partial F_x}{\partial y}$$

The other two parts of the curl follow by moving the letters round: $x \to y \to z \to x$.

Both have a meaning that needs no coordinates. It is what the drawing measures:

$$\nabla\cdot\mathbf F = \lim_{V\to0}\frac{\text{flux out of } V}{V}, \qquad (\nabla\times\mathbf F)\cdot\hat{\mathbf n} = \lim_{S\to0}\frac{\text{circulation round } S}{S}.$$

Add up all the little boxes in a large volume. Every shared wall cancels, and only the outside is left. That is **Gauss's theorem**. Do the same with little loops on a surface and you get **Stokes' theorem**:

$$\int_V \nabla\cdot\mathbf F\,dv = \oint_S \mathbf F\cdot d\mathbf s, \qquad \int_S (\nabla\times\mathbf F)\cdot d\mathbf s = \oint_C \mathbf F\cdot d\boldsymbol\ell .$$

| Try this field | Divergence | Curl, z part |
|---|---|---|
| [Source, $(x, y, z)$](#set:kind=0;x=1;y=0.5;h=0.8;view=start) | 3 | 0 |
| [Whirl, $(-y, x, 0)$](#set:kind=1;x=1;y=0.5;h=0.8;view=top) | 0 | 2 |
| [Shear, $(y, 0, 0)$](#set:kind=2;x=0;y=0.5;h=0.8;view=top) | 0 | −1 |
| [Saddle, $(y, x, 0)$](#set:kind=5;x=1;y=0.5;h=0.8;view=top) | 0 | 0 |

**Gradient, the third of the family.** On a map of heights it points straight uphill and crosses every ring at a right angle. Voltage works the same way: field lines cross equipotentials at right angles, and point downhill.

[The gradient on a contour map](#lab:lab-gradient)

[Straight up](#set@lab-gradient:x=1.6;y=0.7;d=240) [Along the ring: no slope](#set@lab-gradient:x=1.6;y=0.7;d=330)

## Master's level

Two identities do most of the work in field theory:

$$\nabla\times(\nabla\phi) = \mathbf 0, \qquad \nabla\cdot(\nabla\times\mathbf A) = 0 .$$

So a curl-free field can be written as $-\nabla\phi$ (electrostatics), and a divergence-free field as $\nabla\times\mathbf A$ (magnetics).

The converse needs the region to be simply connected. The field of a long straight wire, $\mathbf F = \hat{\boldsymbol\phi}/\rho$, has zero curl everywhere except on the wire, but its circulation round the wire is $2\pi$. [Loop round the wire](#set:kind=4;x=0;y=0;h=1;view=top). [Loop beside it](#set:kind=4;x=1.5;y=0.5;h=0.8;view=top).

Taking the curl of a curl gives $\nabla\times\nabla\times\mathbf E = \nabla(\nabla\cdot\mathbf E) - \nabla^2\mathbf E$. With Maxwell's equations in empty space, that single line becomes the wave equation.

In cylindrical and spherical coordinates the scale factors sit inside the derivatives, for example $\nabla\cdot\mathbf F = \dfrac{1}{r^2}\dfrac{\partial (r^2F_r)}{\partial r} + \dots$ That $r^2$ is why a $1/r^2$ field has zero divergence away from the origin.

## PhD refresher

- In the language of forms, gradient, curl and divergence are one operator $d$ acting on 0-, 1- and 2-forms in $\mathbb R^3$. Both identities are $d^2 = 0$, and both theorems are $\int_{\partial M}\omega = \int_M d\omega$.
- Point sources need distributions: $\nabla\cdot(\hat{\mathbf r}/r^2) = 4\pi\,\delta^3(\mathbf r)$.
- Helmholtz: a sufficiently smooth field on $\mathbb R^3$ that decays fast enough splits into $-\nabla\phi + \nabla\times\mathbf A$, and is fixed by its divergence and curl. On a bounded domain you also need boundary data. If the domain has holes, there is a harmonic part as well.
- In computation, keep $d^2 = 0$ exactly in the discrete operators. Yee's grid and Nédélec edge elements do this. Schemes that don't can produce spurious modes and drifting charge.

## Shortcuts

- **Who eats what:** gradient takes a number field and gives arrows. Divergence takes arrows, gives numbers. Curl takes arrows, gives arrows.
- **Curl of a gradient is zero. Divergence of a curl is zero.** So $\nabla\times\mathbf E=0$ means a voltage exists, and $\nabla\cdot\mathbf B=0$ means no magnetic charge.
- **$\mathbf r$ itself:** divergence 3, curl 0.
- **$\hat{\mathbf r}/r^2$:** divergence 0 everywhere except at the centre. That is a point charge.
- **Stationary fluid test:** put in a tiny paddle wheel. If it turns, there is curl, even if every line is straight.

## Worked example

A field is $\mathbf F = (x^2,\; xy,\; 0)$. Find the flux out of the unit cube with corners at $(0,0,0)$ and $(1,1,1)$.

1. $\nabla\cdot\mathbf F = 2x + x = 3x$.
2. By Gauss's theorem the flux is $\int_0^1\!\int_0^1\!\int_0^1 3x\,dx\,dy\,dz = \tfrac32$.
3. Check on the faces: $x=1$ gives $1$, $y=1$ gives $\int_0^1 x\,dx = \tfrac12$, and the rest give 0. Total $\tfrac32$. ✓

**The flux is 1.5.** One integral replaced six.

## Practice

For $\mathbf F = (ay,\; 3x,\; 0)$, which value of $a$ makes the field conservative? Find a potential $f$ with $\nabla f = \mathbf F$.

<details>
<summary>Show the answer</summary>

The z part of the curl is $3 - a$, so $a = 3$. Then $f = 3xy$ works, plus any constant.

</details>

## Where people slip

- **"The arrows spread out, so the divergence is positive."** Not always. The point charge's arrows spread out, but they also get shorter at just the right rate. [Look](#set:kind=3;x=1.5;y=0.8;h=0.6)
- **"The arrows are straight, so there is no curl."** The shear has straight arrows and a curl of −1.
- **Using the Cartesian formula with $r$ and $\theta$ components.** In other coordinates the formulas have extra factors.
