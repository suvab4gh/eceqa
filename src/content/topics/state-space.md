---
title: State variables and the state equation
section: 6
year: 3
goal: Collect everything a system remembers into one list of numbers. Its whole future is then an arrow moving through a space, driven by one matrix.
needs: [eigenvectors, odes, feedback]
covers: [State variable model, Solution of the state equation]
drawing: The plane of two state variables with small arrows showing where each point moves. A path starts at the blue dot. Straight lines are the eigenvectors. Below, both variables against time.
story:
  - say: "Two numbers say everything about this system now. The arrows say where it goes next. Follow them and you have the future."
    set: { a: 0, b: 1, c: -2, d: -0.6, th: 0, t: 3 }
  - say: "Complex eigenvalues: the path turns as it shrinks. The real part says how fast it shrinks, the imaginary part how fast it turns."
    set: { a: 0, b: 1, c: -4, d: -0.6, th: 0, t: 8 }
  - say: "Real eigenvalues: two straight lines appear. On them the state only shrinks. Any other path slides onto the slower line, the amber one."
    set: { a: 0, b: 1, c: -2, d: -3, th: 200, t: 3 }
  - say: "One eigenvalue positive: a saddle. In along one line, out along the other. Only a perfect start would ever come to rest."
    set: { a: 0, b: 1, c: 2, d: 0, th: 120, t: 1.6 }
sources:
  - { kind: book, title: "Feedback Systems, second edition", by: "Karl J. Åström and Richard M. Murray (free online)", url: "https://fbsbook.org", use: "Chapters 3, 6 and 7: state models, linear systems, and state feedback." }
  - { kind: notes, title: "Notes for lectures 21 and 25: second-order systems, feedback", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/pages/lecture-notes", use: "For the transfer function side of the same systems." }
---

## The idea

**State** = everything you must know *now* so that the past no longer matters. A ball: position and velocity. A circuit: capacitor voltages and coil currents. A processor: its registers.

$$\dot{\mathbf x}=A\mathbf x+B\mathbf u,\qquad\mathbf y=C\mathbf x+D\mathbf u$$

[Spiral in](#set:a=0;b=1;c=-4;d=-0.6;t=8) [Two lines](#set:a=0;b=1;c=-2;d=-3;th=200) [Saddle](#set:a=0;b=1;c=2;d=0;th=120;t=1.6) [For ever](#set:a=0;b=1;c=-1;d=0;t=10)

One vector equation of first order replaces one scalar equation of order $n$. Everything you know about $\dot x=ax$ carries over, with a matrix for $a$.

## BTech level

**Choosing states:** capacitor voltages and inductor currents. Write $C\dot v=i$ and $L\dot i=v$, and express the right sides by states and inputs.

**From a transfer function,** $\dfrac{b_1s+b_0}{s^2+a_1s+a_0}$: one integrator per order, each output a state.

$$A=\begin{bmatrix}0&1\\-a_0&-a_1\end{bmatrix},\quad B=\begin{bmatrix}0\\1\end{bmatrix},\quad C=\begin{bmatrix}b_0&b_1\end{bmatrix}$$

[Wire it up from integrators](#lab:lab-realise)

[Plain second order](#set@lab-realise:a1=1;a0=2;b1=0;b0=2) [With a zero](#set@lab-realise:a1=1;a0=2;b1=2;b0=2) [No damping](#set@lab-realise:a1=0;a0=2;b1=0;b0=2)

**And back:** $G(s)=C(sI-A)^{-1}B+D$. The bottom is $\det(sI-A)$. So **poles are eigenvalues of A**.

**Solution.** For $\dot x=ax$ it is $e^{at}x_0$. Here

$$\mathbf x(t)=e^{At}\mathbf x_0+\int_0^te^{A(t-\tau)}B\mathbf u(\tau)\,d\tau.$$

First what the start leaves behind, then the convolution of the input. $e^{At}$ is the **state transition matrix**. Three ways to find it:

1. $\mathcal L^{-1}\{(sI-A)^{-1}\}$, best by hand for 2×2.
2. $Pe^{\Lambda t}P^{-1}$ with eigenvectors in $P$.
3. $e^{At}=\alpha_0I+\alpha_1A$, with $e^{\lambda_it}=\alpha_0+\alpha_1\lambda_i$ (Cayley–Hamilton).

## Master's level

**Can the input reach everything?** *Controllable* if $[B\ \ AB\ \cdots\ A^{n-1}B]$ has rank $n$. *Observable* if $C,CA,\dots,CA^{n-1}$ stacked have rank $n$.

The meaning is geometric. If the push lies exactly along one eigenvector, the other mode never feels it.

[Aim the input](#lab:lab-reach)

[Good angle](#set@lab-reach:th=40;p=2) [Along the growing mode only](#set@lab-reach:th=0;p=2) [Almost useless: huge effort](#set@lab-reach:th=85;p=2) [Blind to what grows](#set@lab-reach:th=90;p=2)

**State feedback** $u=-K\mathbf x$ turns $A$ into $A-BK$. If controllable, you can put the poles *anywhere*. In the form above it is one line: $K$ simply adds to $a_0$ and $a_1$.

**Observer.** States you cannot measure you can run in a copy, corrected by the output: $\dot{\hat{\mathbf x}}=A\hat{\mathbf x}+Bu+L(y-C\hat{\mathbf x})$. Its poles are those of $A-LC$. The two designs do not disturb each other.

**A pole that cancels** in $C(sI-A)^{-1}B$ is one you cannot reach or cannot see. The transfer function hides it. The system does not.

## PhD refresher

- Rank is yes or no. The Gramian $W_c=\int_0^Te^{At}BB^Te^{A^Tt}dt$ says how much: the least energy to reach $\mathbf x$ is $\mathbf x^TW_c^{-1}\mathbf x$. Balanced truncation drops states with small $\sqrt{\lambda_i(W_cW_o)}$, with error at most twice their sum.
- Popov–Belevitch–Hautus: controllable iff rank $[\lambda I-A\ \ B]=n$ for every eigenvalue. It names the lost mode.
- $\lVert e^{At}\rVert$ can grow a lot before it decays if $A$ is far from normal. Eigenvalues alone mislead there; look at the pseudospectrum.
- LQR: $K=R^{-1}B^TP$, with $A^TP+PA-PBR^{-1}B^TP+Q=0$. The Kalman filter is its dual, $A\to A^T$, $B\to C^T$.

## Shortcuts

- **2×2 inverse of $sI-A$:** swap the diagonal, change the other two signs, divide by $s^2-(\text{trace})s+\det$.
- **Check $e^{At}$ in two seconds:** at $t=0$ it must be $I$, and its derivative there must be $A$.
- **Properties:** $e^{A(t+s)}=e^{At}e^{As}$ and the inverse is $e^{-At}$. But $e^{A+B}\ne e^Ae^B$ unless $AB=BA$.
- **Trace and determinant tell all in 2×2:** stable iff trace < 0 and det > 0. Spiral iff trace² < 4 det.
- **Number of states** = number of independent energy stores.
- **Companion matrix:** last row holds the coefficients with a minus sign, lowest first.

## Worked example

$A=\begin{bmatrix}0&1\\-2&-3\end{bmatrix}$. Find $e^{At}$, and $x_1(1)$ from the start $[1,0]$.

1. $\det(sI-A)=s^2+3s+2=(s+1)(s+2)$.
2. $(sI-A)^{-1}=\dfrac1{(s+1)(s+2)}\begin{bmatrix}s+3&1\\-2&s\end{bmatrix}$.
3. $e^{At}=\begin{bmatrix}2e^{-t}-e^{-2t}&e^{-t}-e^{-2t}\\-2e^{-t}+2e^{-2t}&-e^{-t}+2e^{-2t}\end{bmatrix}$. At $t=0$ it is $I$. Good.
4. $x_1(1)=2e^{-1}-e^{-2}=$ **0.600**.

## Practice

A system has $A=\begin{bmatrix}1&0\\0&-2\end{bmatrix}$ and $B=\begin{bmatrix}0\\1\end{bmatrix}$. Is it controllable? Can feedback make it stable?

<details>
<summary>Show the answer</summary>

$[B\ \ AB]=\begin{bmatrix}0&0\\1&-2\end{bmatrix}$ has rank **1**: not controllable. The first state grows as $e^t$ and never feels the input, so **no** feedback can help.

</details>

## Where people slip

- **$e^{At}$ is not the matrix of $e^{a_{ij}t}$.** Only for a diagonal $A$.
- **Different states, same system.** $T^{-1}AT$ has the same poles and the same transfer function. There is no single right answer for $A$.
- **Reading stability off the diagonal.** Only for triangular matrices. Otherwise find the eigenvalues.
