---
title: Vectors, line integrals and Green's theorem
section: 1
year: 1
goal: Voltage is a line integral, flux is a surface integral, and Maxwell's equations are written in both. This page shows what they add up, and when the path you take matters.
needs: [surfaces, div-curl]
covers: [Vectors in plane and space, Vector operations, "Line, surface and volume integrals", "Green's theorem"]
drawing: A field of arrows with two paths from A to B, one straight and one an arch. The area between them is shaded. A second plot adds up the work done along each path.
story:
  - say: "The arrows push you as you walk from A to B. The work done is the push along your path, added up step by step."
    set: { field: whirl, h: 1.2 }
  - say: "Two ways to go, two different totals. In this field the work depends on the road you take."
    set: { field: whirl, h: 1.6 }
  - say: "The gap between the totals is the curl times the shaded area. That is Green's theorem. Flatten the arch and the gap closes."
    set: { field: whirl, h: 0.4 }
  - say: "This field has no curl. Every road from A to B now gives the same total, so each point can be given a height, or a voltage."
    set: { field: slope, h: 1.2 }
sources:
  - { kind: course, title: "18.02SC Multivariable Calculus", by: "Denis Auroux, MIT", url: "https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/pages/lecture-videos", use: "Vectors in the first unit. Line integrals, Green, Gauss and Stokes in the last two." }
  - { kind: book, title: "Electromagnetics, Volume 1", by: "Steven W. Ellingson, Virginia Tech (free, CC BY-SA)", url: "https://doi.org/10.21061/electromagnetics-vol-1", use: "The vector analysis chapter does the same integrals with fields you will meet." }
---

## The idea

A **line integral** adds up how much a field helps you along a path. If the field is a force, the total is work. If it is an electric field, the total is a voltage.

Go out by one road and home by another. If the total is not zero, the field must be whirling somewhere inside the loop. Green's theorem says exactly how much.

[A whirling field](#set:field=whirl;h=1.2) [One with no whirl](#set:field=slope;h=1.2)

## BTech level

**Vector products.**

- Dot: $\mathbf a\cdot\mathbf b=\lvert a\rvert\lvert b\rvert\cos\theta$. Zero when they are perpendicular.
- Cross: $\mathbf a\times\mathbf b$ is perpendicular to both, with size $\lvert a\rvert\lvert b\rvert\sin\theta$, the area of the parallelogram. Zero when they are parallel.
- Triple: $\mathbf a\cdot(\mathbf b\times\mathbf c)$ is the volume of the box they make. Zero when they lie in one plane.

**Integrals over shapes.**

$$\text{work}=\int_C\mathbf F\cdot d\mathbf l,\qquad \text{flux}=\iint_S\mathbf F\cdot d\mathbf S,\qquad \text{total}=\iiint_V\rho\,dV$$

For a line integral, write the path as $x(t),y(t)$ and put everything in terms of $t$.

**Green's theorem**, for a loop $C$ walked anticlockwise round a region $R$:

$$\oint_C P\,dx+Q\,dy=\iint_R\left(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\right)dA.$$

The bracket is the curl. Its two big relatives are

$$\oint_C\mathbf F\cdot d\mathbf l=\iint_S(\nabla\times\mathbf F)\cdot d\mathbf S\ \text{ (Stokes)},\qquad \oiint_S\mathbf F\cdot d\mathbf S=\iiint_V\nabla\cdot\mathbf F\,dV\ \text{ (Gauss)}.$$

**Two ways to multiply arrows.** The dot product is the amber shadow of $\mathbf b$ on $\mathbf a$, times the length of $\mathbf a$: *how much do they agree?* The cross product is the red tile’s area, pointing out of it: *how much do they differ, and about which axis?*

[Dot, cross and triple product, in space](#lab:lab-vectors)

[Side by side](#set@lab-vectors:t=0) [Right angle](#set@lab-vectors:t=90) [Opposite](#set@lab-vectors:t=180) [Past 180°: the cross product flips](#set@lab-vectors:t=250)

## Master's level

In a region with no holes, these four statements say the same thing:

1. $\nabla\times\mathbf F=0$.
2. The line integral round every closed loop is zero.
3. The line integral from A to B does not depend on the path.
4. $\mathbf F=\nabla\varphi$ for some potential $\varphi$, and the integral is $\varphi(B)-\varphi(A)$.

Kirchhoff's voltage law is number 2 for the electric field. It fails when a changing magnetic flux passes through the loop, because then $\nabla\times\mathbf E=-\partial\mathbf B/\partial t$ is not zero.

A neat use: with $P=-y/2$ and $Q=x/2$ the bracket is 1, so $\text{area}=\tfrac12\oint x\,dy-y\,dx$. Planimeters and layout tools find areas this way.

**A surface integral counts field lines.** Turn a window and it catches fewer. Turn a closed box and nothing changes: whatever enters must leave, unless there is charge inside. That is Gauss’s law.

[Flux through a window and through a closed box](#lab:lab-flux)

[Window facing the field](#set@lab-flux:w=loop;t=0) [Edge on](#set@lab-flux:w=loop;t=90) [Empty box](#set@lab-flux:w=box;q=0) [Charge inside](#set@lab-flux:w=box;q=0.8)

## PhD refresher

- All of these are one theorem: $\int_{\partial M}\omega=\int_M d\omega$.
- Curl-free implies a potential only if loops can shrink to a point. $\left(\dfrac{-y}{r^2},\dfrac{x}{r^2}\right)$ has no curl away from the origin, yet it gives $2\pi$ round it. The magnetic field of a wire is this field.
- Helmholtz: a smooth field that dies away fast enough splits uniquely into a gradient and a curl.
- $\nabla\times(\nabla\varphi)=0$ and $\nabla\cdot(\nabla\times\mathbf A)=0$ are both $d^2=0$.

## Shortcuts

- **Dot is a number, cross is an arrow.** Dot zero → perpendicular. Cross zero → parallel. Triple zero → all in one plane.
- **$(\mathbf a\cdot\mathbf b)^2+\lvert\mathbf a\times\mathbf b\rvert^2=\lvert\mathbf a\rvert^2\lvert\mathbf b\rvert^2$.** Know one and you have the other. It is $\cos^2+\sin^2=1$.
- **Before any line integral, take the curl.** If it is zero, forget the path and use the end points.
- **Closed curve → Green or Stokes. Closed surface → Gauss.** The direct route is nearly always longer.
- **Constant divergence?** Flux = divergence × volume, whatever the shape.

## Worked example

Find the work done by $\mathbf F=(-y,x)$ once anticlockwise round a circle of radius 2.

**Directly:** $x=2\cos t$, $y=2\sin t$. Then $-y\,dx+x\,dy=(4\sin^2t+4\cos^2t)\,dt=4\,dt$. From 0 to $2\pi$ that is $8\pi$.

**By Green:** the curl is $1-(-1)=2$ and the area is $4\pi$. The product is $8\pi=$ **25.13**.

In the drawing, the arch of height 1.2 encloses an area of 2.292 with the straight path, so the two totals differ by $2\times2.292=4.584$. [Check it](#set:field=whirl;h=1.2)

## Practice

What is the flux of $\mathbf F=(x,y,z)$ out of a sphere of radius 1?

<details>
<summary>Show the answer</summary>

By Gauss: $\nabla\cdot\mathbf F=3$ everywhere, and the volume is $\tfrac43\pi$. The flux is $4\pi=$ **12.57**.

Check: on the sphere $\mathbf F$ points straight out with size 1, and the area is $4\pi$.

</details>

## Where people slip

- **Direction.** Clockwise loops change the sign in Green's theorem.
- **Using Gauss on an open surface.** Close it first with a lid, then subtract the flux through the lid.
- **Ignoring a point where the field blows up inside the loop.** The theorem needs a smooth field everywhere inside.
