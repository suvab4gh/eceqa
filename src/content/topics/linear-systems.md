---
title: Linear systems, rank and basis
section: 1
year: 1
goal: Every circuit you solve by hand or in a simulator becomes a set of linear equations. Rank tells you, before you solve anything, whether an answer exists and whether it is the only one.
needs: []
covers: [Vector space and basis, Linear dependence and independence, Matrix algebra, Rank, Solutions of linear equations]
drawing: Three flat sheets in space, one for each equation. Two of them stay fixed and cross along a line. The third turns and shifts as you change its numbers, and the solution is the point where all three meet.
story:
  - say: "One equation in x, y and z is a flat sheet: every point on it obeys the equation. Three equations are three sheets. The solution is the point on all of them."
    set: { l: 1, m: 4 }
  - say: "The first two sheets cross along the black line. The third sheet only has to pick one point on that line."
    set: { l: 1, m: 2 }
  - say: "Turn the third sheet with λ. As λ gets close to 3 the sheet becomes parallel to the black line, and the crossing point runs away."
    set: { l: 2.5, m: 4 }
  - say: "At λ = 3 it is exactly parallel. The rank has dropped to 2, and with µ = 4 the sheet misses the line. There is no solution at all."
    set: { l: 3, m: 4 }
    view: along
  - say: "Keep λ = 3 and slide the sheet to µ = 6. Now it contains the whole line, so every point on the line is a solution."
    set: { l: 3, m: 6 }
    view: along
sources:
  - { kind: video, title: "Essence of linear algebra", by: "Grant Sanderson, 3Blue1Brown", url: "https://3blue1brown.com/topics/linear-algebra", use: "Span, basis, matrix multiplication, rank and null space, all animated. Watch chapters 1 to 8." }
  - { kind: course, title: "18.06 Linear Algebra", by: "Gilbert Strang, MIT", url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/", use: "The four fundamental subspaces, elimination and rank, on video with problem sets." }
---

## The idea

A set of linear equations asks one question: which mix of these columns makes that right-hand side?

**Rank** is the number of columns that really add a new direction. If the columns point in enough different directions, every right-hand side can be reached in exactly one way. If one column is only a mix of the others, some right-hand sides are out of reach, and the rest can be reached in endless ways.

[One solution](#set:l=1;m=4;view=start) [None](#set:l=3;m=4;view=along) [Endless](#set:l=3;m=6;view=along)

## BTech level

**Independent vectors.** Vectors are linearly independent if the only way to add multiples of them to get zero is to take zero of each. A **basis** of a space is an independent set that reaches every point of it. All bases of a space have the same number of vectors, and that number is its **dimension**.

**Rank** is the number of independent columns. It always equals the number of independent rows. Find it by elimination: subtract multiples of rows until you have a staircase, then count the rows that are not all zero.

For $Ax = b$ with $n$ unknowns, compare the rank of $A$ with the rank of $A$ with $b$ added as an extra column, $[A\,|\,b]$:

| Ranks | Solutions |
|---|---|
| $\operatorname{rank} A < \operatorname{rank}[A\,\vert\,b]$ | none |
| equal, and equal to $n$ | exactly one |
| equal, but less than $n$ | infinitely many, with $n - \operatorname{rank} A$ free choices |

For $Ax=0$ there is always the zero solution. Another one exists only if $\operatorname{rank} A < n$. For a square matrix that means $\det A = 0$.

**Matrix rules worth keeping:** $AB \neq BA$ in general, $(AB)^T = B^TA^T$, $(AB)^{-1} = B^{-1}A^{-1}$, $\det(AB)=\det A\det B$, and $\det(kA) = k^n\det A$ for an $n\times n$ matrix.

**See a basis at work.** Any point is reached by so many steps along $\mathbf a$ and so many along $\mathbf b$. Turn them until they line up, and the grid folds flat into a line.

[Independent or not? Turn the two vectors](#lab:lab-basis)

[A good basis](#set@lab-basis:a=15;b=80) [Lined up: dependent](#set@lab-basis:a=40;b=40)

## Master's level

Every $m\times n$ matrix of rank $r$ comes with four subspaces: the column space (dimension $r$), the null space ($n-r$), the row space ($r$) and the left null space ($m-r$). The row space and the null space are perpendicular. The statement

$$\operatorname{rank}A + \dim N(A) = n$$

is the rank–nullity theorem.

The complete solution is one particular solution plus anything in the null space: $x = x_p + x_n$. You will meet the same shape in differential equations.

**In circuits**, nodal analysis gives $Gv = i$. If you forget to ground a node, the columns of $G$ add to zero, its rank is one short, and the simulator reports a "singular matrix". The physics agrees: only voltage differences matter, so without a reference there are endless answers.

When there are more equations than unknowns and no exact solution, the best fit solves $A^TA\,\hat x = A^Tb$.

**A matrix is a movement.** Multiplying matrices means doing one movement after the other, the right-hand one first. Order matters, just as with socks and shoes.

[Why AB and BA differ](#lab:lab-matrix-order)

[Turn 90°](#set@lab-matrix-order:t=90;s=2) [Turn 180°: now they agree](#set@lab-matrix-order:t=180;s=2)

## PhD refresher

- Numerically, rank is a judgement. Use singular values: $\operatorname{rank} A$ is the number of $\sigma_i$ above a tolerance, usually about $\max(m,n)\,\epsilon\,\sigma_1$.
- The relative error in $x$ is bounded by $\kappa(A)=\sigma_1/\sigma_n$ times the relative error in the data. Forming $A^TA$ squares $\kappa$, so least squares is solved by QR or SVD.
- $\operatorname{rank}(AB)\ge\operatorname{rank}A+\operatorname{rank}B-n$ (Sylvester).
- The rank-one update $(A+uv^T)^{-1}=A^{-1}-\dfrac{A^{-1}uv^TA^{-1}}{1+v^TA^{-1}u}$ is what makes recursive least squares cheap.

## Shortcuts

- **Unknowns − rank = free choices.** This one line answers most rank questions.
- **Rank is never more than the smaller side.** A 3×5 matrix has rank 3 at most, so $Ax=0$ with 5 unknowns always has endless solutions.
- **Spot dependence by eye:** a zero row, two equal rows, or one row that is the sum of two others.
- **2×2 inverse:** swap the diagonal, change the signs of the other two, divide by the determinant.
- **Determinant of a triangular matrix:** multiply the diagonal. Nothing else counts.

## Worked example

Solve $x+y+z=3$, $\;x+2y+3z=6$, $\;x+2y+\lambda z=\mu$ for every $\lambda$ and $\mu$.

1. Subtract the second equation from the third: $(\lambda-3)z=\mu-6$.
2. If $\lambda\ne3$, then $z=\dfrac{\mu-6}{\lambda-3}$. Subtract the first equation from the second: $y=3-2z$. Then $x=z$. **One solution.**
3. If $\lambda=3$ and $\mu\ne6$, step 1 says $0=$ something that is not zero. **No solution.**
4. If $\lambda=3$ and $\mu=6$, step 1 says $0=0$. $z$ is free. **Infinitely many.**

With $\lambda=2$ and $\mu=4$ the answer is $(2, -1, 2)$. [Check it](#set:l=2;m=4;view=start)

## Practice

For which $k$ are $(1,1,0)$, $(0,1,1)$ and $(1,0,k)$ linearly dependent?

<details>
<summary>Show the answer</summary>

Put them in the rows of a matrix. The determinant is $1(k-0)-1(0-1)=k+1$. It is zero at $k=$ **−1**.

Check: $(1,1,0)-(0,1,1)=(1,0,-1)$, which is the third vector.

</details>

## Where people slip

- **Counting equations instead of rank.** Three equations in three unknowns can still have no solution or endless ones.
- **"det A = 0 means no solution."** It means *not exactly one*. Check the right-hand side to see which case you have.
- **Mixing row and column steps.** Row steps keep the solutions of $Ax=b$. Column steps change the unknowns.
