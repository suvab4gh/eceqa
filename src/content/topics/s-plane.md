---
title: Poles and the s-plane
section: 6
year: 3
goal: A few points on a map tell you whether a system is stable, how fast it is and how much it rings, before you simulate anything.
needs: [eigenvectors]
covers: [Transient and steady-state analysis, Frequency response of LTI systems, Root locus, Poles and zeros, Transfer function]
drawing: A landscape showing the size of a system's transfer function over the complex s-plane, with tall peaks at the poles. It is cut along the imaginary axis, and the red edge of the cut is the frequency response.
story:
  - say: "The floor is the s-plane. The height is how strongly the system responds at each s. At two points it shoots up without limit. Those are the poles."
    set: { sys: "second", zeta: 0.3, wn: 3, cut: true }
    view: start
  - say: "Real sine waves live on the jω axis, where the surface is cut. So the red edge of the cut is the frequency response you would measure."
    view: cut
  - say: "Move the poles closer to the axis, and the red edge rises into a sharp peak. That is resonance: a mountain near the road."
    set: { zeta: 0.1 }
  - say: "In time, the same thing is ringing. Distance to the left sets how fast it dies. Height sets how fast it rings. More damping calms both views."
    set: { zeta: 0.7 }
    view: start
  - say: "Now a loop with three poles. Turn the gain up. Two poles bend towards the axis, and at K = 60 they reach it. The system oscillates for ever."
    set: { sys: "loop", k: 60 }
  - say: "Past the axis, every wobble grows. Feedback that was meant to correct errors now feeds them."
    set: { k: 85, cut: false }
gate:
  - year: 2024
    q: 37
    asks: "Unity negative feedback round G(s) = K/((s+1)(s+2)(s+3)). For which range of K does the closed-loop impulse response decay faster than e^(−t)?"
    solve: "Every closed-loop pole must lie to the left of −1. Put s = p − 1: the equation becomes p(p+1)(p+2) + K = p³ + 3p² + 2p + K. Routh's test needs K > 0 and 3 × 2 > K, so 0 < K < 6. Only the range 1 to 5 fits inside."
    key: "A, 1 ≤ K ≤ 5"
  - year: 2024
    q: 38
    asks: "The plant 1/s² has a compensator K(s+α)/(s+4) and unity negative feedback. Find α if two closed-loop poles are at −1 ± j√3."
    solve: "The closed-loop equation is s³ + 4s² + Ks + Kα = 0. The given pair is s² + 2s + 4, and the s² term makes the third factor (s + 2). The product is s³ + 4s² + 8s + 8, so K = 8 and α = 1."
    key: "B, α = 1"
  - year: 2025
    q: 36
    asks: "G(s) = 1/(10s²) in a feedback loop. True or false: (i) no integral controller KI/s stabilises it; (ii) some PD controller KP + sKD with positive gains does."
    solve: "Integral: 10s³ + KI = 0 has no s² or s term, so it can never be stable. PD: 10s² + KDs + KP = 0 has all its coefficients positive, so it is stable. Both statements are true."
    key: "D"
sources:
  - { kind: book, title: "Feedback Systems, second edition", by: "Karl J. Åström and Richard M. Murray (free online)", url: "https://fbsbook.org", use: "Transfer functions, frequency response and loop design, from first principles to practice." }
  - { kind: video, title: "Lecture 20: The Laplace transform", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/resources/lecture-20-the-laplace-transform/", use: "Where the s-plane comes from, and the region of convergence." }
  - { kind: notes, title: "Notes for lectures 21 and 25: second-order systems, feedback", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/pages/lecture-notes", use: "Reading resonance and damping from pole positions." }
---

## The idea

Hit a bell and it rings at its own pitch and dies away at its own rate. Neither depends much on how you hit it. Every linear system has such natural responses, and each has the form $e^{st}$ for some complex number $s$. Those numbers are the **poles**.

Mark them on a plane and you can read off the behaviour:

- **left half:** dies away. **Right half:** grows.
- **further left:** dies away faster.
- **further from the real axis:** rings faster.

Drag a pole on the small map and watch the step response follow.

## BTech level

A transfer function is a ratio of polynomials, $H(s)=N(s)/D(s)$. **Poles** are the roots of $D$. **Zeros** are the roots of $N$. A causal system is stable if every pole is strictly in the left half-plane.

The standard second-order system is

$$H(s)=\frac{\omega_n^2}{s^2+2\zeta\omega_ns+\omega_n^2}, \qquad s = -\zeta\omega_n \pm j\omega_n\sqrt{1-\zeta^2}\quad(\zeta<1).$$

- Distance from the origin is $\omega_n$.
- The angle $\theta$ from the negative real axis gives the damping: $\zeta=\cos\theta$.

| You want | Formula |
|---|---|
| Peak time | $t_p=\pi/\omega_d$, with $\omega_d=\omega_n\sqrt{1-\zeta^2}$ |
| Overshoot | $M_p=e^{-\pi\zeta/\sqrt{1-\zeta^2}}$ |
| Settling time (2%) | $t_s\approx4/\zeta\omega_n$ |

[Lightly damped, 0.1](#set:sys=second;zeta=0.1;wn=3) [A common choice, 0.7](#set:sys=second;zeta=0.7;wn=3) [Critically damped, 1](#set:sys=second;zeta=1;wn=3) [Unstable](#set:sys=second;zeta=-0.1;wn=3;cut=false)

**Frequency response.** Put $s=j\omega$. The height of the surface along the imaginary axis is $|H(j\omega)|$. Being near a pole makes it large.

## Master's level

**Feedback moves poles.** With loop gain $KG(s)$ the closed-loop poles solve $1+KG(s)=0$. As $K$ goes from 0 to ∞, they trace the **root locus** from the open-loop poles to the open-loop zeros, or to infinity.

For $G=\dfrac{1}{(s+1)(s+2)(s+3)}$ the equation is $s^3+6s^2+11s+(6+K)=0$. Routh's test needs $6\times11>6+K$, so the loop is stable for $K<60$. At $K=60$ two poles sit at $\pm j\sqrt{11}$. [K = 10](#set:sys=loop;k=10;cut=true) [K = 60](#set:sys=loop;k=60;cut=true)

**Reading the same thing from the open loop:** at $K=60$ the open-loop phase is −180° just where the gain is 1. Phase margin and gain margin measure how far you are from that.

**Dominant poles.** If the other poles are about five times further left, and no zero is close by, the system behaves like its slowest pair. The table above then works for a system of any order.

**Zeros matter too.** They do not affect stability, but they set how much of each mode appears. A zero in the right half-plane makes the step response start the wrong way, and limits how fast any controller can be.

**State space.** The poles are the eigenvalues of $A$ in $\dot{\mathbf x}=A\mathbf x+Bu$, except for any mode that is uncontrollable or unobservable. Those cancel in $H(s)$ and can hide an instability.

**Poles choose the shapes, zeros choose the mix.** A zero in the right half plane makes the output start the wrong way. A boost converter does this, and so does a bicycle when you steer.

[Add one zero to the same poles](#lab:lab-zero)

[Far left: hardly matters](#set@lab-zero:z=-6) [Close: more overshoot](#set@lab-zero:z=-0.6) [Right side: wrong way first](#set@lab-zero:z=0.8)

## PhD refresher

- $H$ is analytic in $\operatorname{Re}s>0$ for a stable causal system, so by the maximum modulus principle $\lVert H\rVert_\infty=\sup_\omega|H(j\omega)|$. That is what lets a boundary measurement bound the whole half-plane.
- Bode's sensitivity integral: for loop gain with relative degree of at least 2, $\int_0^\infty\ln|S(j\omega)|\,d\omega=\pi\sum\operatorname{Re}p_k$ over the unstable open-loop poles. Push sensitivity down here and it comes up there.
- A right-half-plane zero at $z$ forces $S(z)=1$, so the achievable bandwidth is roughly below $z/2$. An unstable pole at $p$ needs a bandwidth of roughly more than $2p$.
- Pole positions alone do not bound transients when $A$ is far from normal, and they say little about robustness. Use $\lVert S\rVert_\infty$ or the distance from the Nyquist curve to −1.
- For systems with delay or distributed parameters, $D(s)$ is not a polynomial and there are infinitely many poles. Use Nyquist, not Routh.

## Shortcuts

- **Distance from the vertical axis = speed of decay. Height = ringing frequency. Distance from the origin = ω₀. Angle = damping.**
- **Settling time ≈ 4 ÷ (distance from the axis).**
- **The pole nearest the axis rules.** Ignore poles five times further left.
- **Final value:** put $s=0$ in $sX(s)$, but only if it is stable.
- **Overshoot by heart:** ζ = 0.4 → 25%, 0.5 → 16%, 0.6 → 9.5%, 0.7 → 4.6%.

## Worked example

A position servo has $\omega_n=3$ rad/s and $\zeta=0.3$. Find its poles, its overshoot, and the time it takes to settle within 2%.

1. Real part: $-\zeta\omega_n=-0.9$. Imaginary part: $3\sqrt{1-0.09}=2.86$. The poles are $-0.9\pm j2.86$.
2. Overshoot: $e^{-\pi\times0.3/0.954}=0.372$, or 37.2%.
3. Peak time: $\pi/2.86=1.10$ s. Settling time: $4/0.9=4.44$ s.

**Poles at −0.9 ± j2.86, 37.2% overshoot, settled in about 4.4 s.** That is too much ringing for a servo. Raising $\zeta$ to 0.7 cuts the overshoot to 4.6%.

[See it](#set:sys=second;zeta=0.3;wn=3;cut=true)

## Practice

A second-order system must settle (2%) in under 1 s with less than 5% overshoot. Describe the region of the s-plane where its poles may lie.

<details>
<summary>Show the answer</summary>

Settling: $4/\zeta\omega_n<1$, so the real part must be **left of −4**. Overshoot below 5% needs $\zeta>0.69$, so the poles must lie **within about 46° of the negative real axis**. The allowed region is a wedge with its tip cut off at −4.

</details>

## Where people slip

- **Reading frequency from the wrong place.** The step response rings at $\omega_d$, the pole's height. The frequency response peaks at $\omega_n\sqrt{1-2\zeta^2}$, a little lower, and has no peak at all for $\zeta>0.707$.
- **Calling poles on the axis stable.** A simple pair on the axis rings for ever. That is marginal, not stable.
- **Cancelling an unstable pole with a zero.** On paper it vanishes. In hardware it is still there, and still growing.
