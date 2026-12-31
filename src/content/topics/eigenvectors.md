---
title: Eigenvalues and eigenvectors
section: 1
year: 1
goal: They tell you how a circuit or control system behaves when you leave it alone, and whether it settles down or runs away.
needs: []
covers: [Eigenvalues and eigenvectors]
drawing: A flat grid that a 2 by 2 matrix stretches and turns. A blue arrow v can be dragged round; a red arrow shows where the matrix sends it. Amber lines mark the directions that do not turn.
story:
  - say: "A matrix moves every point of the plane. Watch the grid: straight lines stay straight, and the green circle becomes an ellipse."
    set: { a: 2, b: 1, c: 1, d: 2, t: 0, dir: 15 }
  - say: "Here is the matrix applied. Take one arrow, v. The matrix sends it to Av, which is longer and has turned."
    set: { t: 1 }
  - say: "Turn v slowly. The angle between v and Av shrinks, and at 45° it vanishes. This direction survives. It is an eigenvector."
    set: { dir: 45 }
  - say: "On that line the matrix only stretches, here by 3. That stretch is the eigenvalue. The other line, at 135°, has eigenvalue 1: it does not change at all."
    set: { dir: 135 }
  - say: "Some matrices turn everything. No real direction survives, and the eigenvalues become complex. In a circuit, that is what ringing is."
    set: { a: 0, b: -1, c: 1, d: 0, dir: 30 }
gate:
  - year: 2024
    q: 55
    asks: "Which vectors are eigenvectors of the matrix with rows (1, k) and (2, 1), where k is positive?"
    solve: "The trace is 2 and the determinant is 1 − 2k, so λ = 1 ± √(2k). The first row gives (1 − λ)x + ky = 0, so y/x = ±√(2k)/k = ±√(2/k). Both (1, √(2/k)) and (1, −√(2/k)) are eigenvectors."
    key: "A and B"
sources:
  - { kind: video, title: "Eigenvectors and eigenvalues, chapter 14 of Essence of linear algebra", by: "Grant Sanderson, 3Blue1Brown", url: "https://3blue1brown.com/lessons/eigenvalues", use: "The best first look. Watch it before any algebra." }
  - { kind: video, title: "Lecture 21: Eigenvalues and eigenvectors", by: "Gilbert Strang, MIT 18.06", url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-21-eigenvalues-and-eigenvectors/index.html", use: "How to compute them by hand, and quick checks with the trace and determinant." }
  - { kind: video, title: "Lecture 22: Diagonalization and powers of A", by: "Gilbert Strang, MIT 18.06", url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/lecture-22-diagonalization-and-powers-of-a/index.html", use: "Why eigenvectors make repeated multiplication easy." }
---

## The idea

A matrix takes an arrow and gives you another arrow. Usually it changes both the length and the direction. A few special directions are not turned. An arrow along one of those is an **eigenvector**. The amount it is stretched by is its **eigenvalue**.

Why care? Along those directions, a complicated system behaves like a simple one-variable system. Find them, and a tangle of coupled equations falls apart into separate, easy ones.

Drag the blue arrow round the drawing until the red one lines up with it.

## BTech level

The definition says "the matrix only stretches this arrow":

$$A\mathbf v = \lambda \mathbf v, \qquad \mathbf v \neq \mathbf 0 .$$

Move everything to one side: $(A - \lambda I)\mathbf v = \mathbf 0$. A non-zero $\mathbf v$ is possible only if $A - \lambda I$ squashes some direction flat, so

$$\det(A - \lambda I) = 0 .$$

For a 2×2 matrix this is a quadratic you can write down at once:

$$\lambda^2 - (\text{trace})\,\lambda + \det A = 0 .$$

**Two checks that catch most mistakes:** the eigenvalues add up to the trace, and multiply to the determinant.

What the drawing can show you:

- [Two directions](#set:a=2;b=1;c=1;d=2;t=1;dir=45): the matrix is symmetric, so they are at right angles.
- [Only one direction](#set:a=1;b=1;c=0;d=1;t=1;dir=0): a shear. The eigenvalue 1 repeats, but there is a single eigenvector line.
- [None that are real](#set:a=0;b=-1;c=1;d=0;t=1;dir=30): a rotation. The eigenvalues are $\pm j$.
- [One flips](#set:a=1;b=2;c=2;d=1;t=1;dir=135): the eigenvalue is −1, so the arrow reverses but stays on its line.

## Master's level

If $A$ has $n$ independent eigenvectors, put them in the columns of $V$ and

$$A = V \Lambda V^{-1}, \qquad A^k = V\Lambda^k V^{-1}, \qquad e^{At} = V e^{\Lambda t} V^{-1}.$$

The last one solves the state equation $\dot{\mathbf x} = A\mathbf x$. Each mode evolves as $e^{\lambda_i t}$:

- $\operatorname{Re}\lambda_i < 0$ for every $i$: the system is asymptotically stable.
- $\operatorname{Im}\lambda_i \neq 0$: that mode rings at $\operatorname{Im}\lambda_i$ rad/s.

So the eigenvalues of the state matrix are the poles of the system, before any pole–zero cancellation. See [poles and the s-plane](../s-plane/).

A symmetric (or Hermitian) $A$ always has real eigenvalues and a full orthogonal set of eigenvectors. For a covariance matrix those are the principal axes of the data.

If an eigenvalue repeats without enough eigenvectors, $A$ is **defective**. The Jordan form replaces $\Lambda$, and terms such as $t e^{\lambda t}$ appear. Critical damping is exactly this case.

## PhD refresher

- $\sigma(A) = \{\lambda : A-\lambda I \text{ is singular}\}$. Geometric multiplicity ≤ algebraic multiplicity, with equality for every eigenvalue if and only if $A$ is diagonalisable.
- $A$ is normal ($AA^* = A^*A$) if and only if it is unitarily diagonalisable. For non-normal $A$, eigenvalues alone can mislead: $\lVert e^{At}\rVert$ can grow a great deal before it decays. Use pseudospectra or the numerical range.
- Sensitivity of a simple eigenvalue: $|\delta\lambda| \lesssim \lVert\delta A\rVert / |\mathbf y^*\mathbf x|$, with unit left and right eigenvectors $\mathbf y, \mathbf x$. Near a defective matrix the change goes as $\lVert\delta A\rVert^{1/m}$ for a Jordan block of size $m$.
- Never find eigenvalues from the characteristic polynomial numerically. Reduce to Hessenberg form and use QR, or Lanczos/Arnoldi for large sparse problems.

**Power iteration.** Each multiplication stretches the top eigenvector’s share more than the rest, so any start turns towards it. The error shrinks by $\lvert\lambda_2/\lambda_1\rvert$ each time. This is how a web search ranks billions of pages.

[Find the top eigenvector by multiplying again and again](#lab:lab-power)

[Quick: 0.2](#set@lab-power:r=0.2;k=3) [Slow: 0.95](#set@lab-power:r=0.95;k=12)

## Shortcuts

- **Check any answer in two lines:** the eigenvalues add up to the trace and multiply to the determinant.
- **2×2 without a determinant:** $\lambda=m\pm\sqrt{m^2-p}$, with $m$ half the trace and $p$ the determinant.
- **Free eigenvalues:** triangular matrix → read the diagonal. $A^2$ → squares. $A^{-1}$ → reciprocals. $A+kI$ → add $k$. The eigenvectors stay the same in the last three.
- **If every row adds to the same number $s$,** then $s$ is an eigenvalue, with eigenvector $(1,1,\dots,1)$.
- **Symmetric matrix:** real eigenvalues, eigenvectors at right angles. If yours are not, look for the mistake.

## Worked example

A series circuit has the state matrix $A = \begin{bmatrix} 0 & 1 \\ -2 & -3 \end{bmatrix}$. Is it stable, and does it ring?

1. Trace $= -3$, determinant $= 0\times(-3) - 1\times(-2) = 2$.
2. $\lambda^2 + 3\lambda + 2 = 0$, so $\lambda = -1$ and $\lambda = -2$.
3. Check: they add to −3 and multiply to 2. ✓
4. For $\lambda = -1$: $(A + I)\mathbf v = 0$ gives $v_2 = -v_1$, so $\mathbf v = (1, -1)$. For $\lambda = -2$: $\mathbf v = (1, -2)$.

Both are real and negative. **The circuit is stable and does not ring.** It settles as a mix of $e^{-t}$ and $e^{-2t}$.

[Put this matrix on the drawing](#set:a=0;b=1;c=-2;d=-3;t=1;dir=135)

## Practice

A 2×2 matrix has trace 4 and determinant 5. Find its eigenvalues. If it is the state matrix of a circuit, what happens when the circuit is left alone?

<details>
<summary>Show the answer</summary>

$\lambda^2 - 4\lambda + 5 = 0$ gives $\lambda = 2 \pm j1$. The real part is positive, so the response **grows** as $e^{2t}$ while it oscillates at 1 rad/s. The circuit is unstable.

</details>

## Where people slip

- **Calling the zero vector an eigenvector.** It never is. The eigen*value* may be zero, and that means the matrix is singular.
- **Thinking there is one eigenvector.** Any non-zero multiple works just as well. The *line* is what matters.
- **Row-reducing first.** Row operations change eigenvalues. Work on the original matrix.
