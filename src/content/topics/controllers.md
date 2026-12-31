---
title: PID control and compensators
section: 6
year: 3
goal: Three simple reactions, to the error now, to the error that stays and to where it is heading, control most of the machines in the world.
needs: [feedback, stability]
covers: [Compensators, PID control]
drawing: A PID controller and a plant with three lags in a loop. Below, the output after the target changes, the output after a load arrives, and the closed-loop poles.
story:
  - say: "P alone: push in proportion to the error. But to keep pushing it needs an error, so it always stops a little short."
    set: { kp: 4, ki: 0, kd: 0 }
  - say: "More P: closer, faster, and more restless. The poles run towards the axis."
    set: { kp: 10, ki: 0, kd: 0 }
  - say: "Add I. It keeps adding up as long as any error is left, and rests only when there is none. The last bit of error goes. The swing grows."
    set: { kp: 4, ki: 3, kd: 0 }
  - say: "Add D. It sees the error shrinking fast and brakes early. The swing calms down, and all three together are quick and exact."
    set: { kp: 4, ki: 3, kd: 1.5 }
sources:
  - { kind: book, title: "Feedback Systems, second edition", by: "Karl J. Åström and Richard M. Murray (free online)", url: "https://fbsbook.org", use: "Chapter 11 is all about PID, with tuning and windup. Chapter 12 designs by loop shaping." }
  - { kind: book, title: "Operational Amplifiers: Theory and Practice", by: "James K. Roberge, MIT (free online)", url: "https://ocw.mit.edu/courses/res-6-010-electronic-feedback-systems-spring-2013/pages/open-textbook", use: "Chapter 5: lead and lag compensation in amplifiers." }
---

## The idea

Filling a glass at a tap:

- **P:** far from full, open wide. Nearly full, close down.
- **I:** still not full after a while? Open a little more, and keep doing so.
- **D:** it is rising fast. Start closing *before* it is full.

[P only](#set:kp=4;ki=0;kd=0) [Too much P](#set:kp=12;ki=0;kd=0) [PI](#set:kp=4;ki=3;kd=0) [PID](#set:kp=4;ki=3;kd=1.5)

Present, past, future.

## BTech level

$$u=K_pe+K_i\int e\,dt+K_d\frac{de}{dt},\qquad C(s)=K_p+\frac{K_i}s+K_ds$$

| More of | Rise | Overshoot | Settling | Final error |
|---|---|---|---|---|
| $K_p$ | faster | more | little change | less |
| $K_i$ | faster | more | longer | **zero** |
| $K_d$ | little change | **less** | shorter | no change |

**How exact in the end?** Count the integrators in the loop. That number is its **type**.

| Target | Type 0 | Type 1 | Type 2 |
|---|---|---|---|
| step | $\dfrac1{1+K_p}$ | 0 | 0 |
| ramp | ∞ | $\dfrac1{K_v}$ | 0 |
| parabola | ∞ | ∞ | $\dfrac1{K_a}$ |

with $K_p=L(0)$, $K_v=\lim sL$, $K_a=\lim s^2L$.

[Chase a moving target](#lab:lab-tracking)

[One integrator, step](#set@lab-tracking:type=1;u=0) [One, ramp: stays behind](#set@lab-tracking:type=1;u=1) [Two, ramp: catches up](#set@lab-tracking:type=2;u=1) [None, ramp: hopeless](#set@lab-tracking:type=0;u=1)

An integrator's output moves as long as its input is not zero. So if everything has come to rest, its input *must* be zero. That is the whole proof.

**Lead and lag.** $C(s)=K\dfrac{1+s/z}{1+s/p}$.

[Lead or lag? Move the zero and the pole](#lab:lab-lead-lag)

[Lead](#set@lab-lead-lag:z=1;p=10) [Lag](#set@lab-lead-lag:z=10;p=1) [Stronger lead](#set@lab-lead-lag:z=1;p=50)

- **Lead** ($z<p$) adds phase at the crossover. It is a practical PD: *speed and calm*.
- **Lag** ($z>p$) lifts gain at low frequency only. It is a practical PI: *accuracy*.

$$\phi_{max}=\sin^{-1}\frac{\alpha-1}{\alpha+1}\quad\text{at}\quad\omega=\sqrt{zp},\qquad\alpha=\frac pz.$$

## Master's level

**Design a lead in four steps.** (1) Set the gain for the wanted accuracy. (2) Read the phase margin. (3) Choose α for what is missing, plus 5–10°. (4) Put $\sqrt{zp}$ where the uncompensated gain is $1/\sqrt\alpha$, since the lead raises it by $\sqrt\alpha$ there.

**Windup.** A real actuator has a limit. While it is full, the error stays, the integral keeps growing, and later it must be *un*-grown by an error of the other sign.

[A full actuator, and an integrator that does not know](#lab:lab-windup)

[Unguarded](#set@lab-windup:lim=0.3;guard=false) [Guarded](#set@lab-windup:lim=0.3;guard=true)

**Ziegler–Nichols.** Raise P alone until it swings steadily, at gain $K_u$ with period $T_u$. Then $K_p=0.6K_u$, $T_i=T_u/2$, $T_d=T_u/8$. A quick start, usually too lively. For this plant, Routh gives $K_u=12.6$ and $T_u=1.52$ s.

**Real D parts** are filtered, $\dfrac{K_ds}{1+T_fs}$, since a pure derivative multiplies noise by its frequency. And D acts on the *measurement*, not the error, so that a jump in the target gives no kick.

## PhD refresher

- Lambda or IMC tuning for $\dfrac{Ke^{-Ls}}{1+Ts}$: $K_p=\dfrac T{K(\lambda+L)}$, $T_i=T$. SIMC takes $\lambda=L$ and $T_i=\min(T,8L)$ for good load rejection.
- The Smith predictor removes a known delay from the loop, but not from the response, and is fragile to error in $L$.
- LQR gives at least 60° and a gain margin from ½ to ∞ at the plant input. LQG gives no guarantee at all (Doyle, 1978, whose abstract is three words long).
- $H_\infty$ mixed sensitivity shapes $S$, $T$ and $CS$ at once. PID is often within a few per cent of it for plants dominated by one lag and a delay.

## Shortcuts

- **Error that stays → I. Swinging → D or lead. Slow → P.**
- **Final error in one look:** set $s\to0$ in the loop. An integrator in it → zero for a step.
- **Lead: zero nearer the origin. Lag: pole nearer.** "Lead, the zero leads."
- **φ to α:** 30° needs 3, 45° needs 5.8, 60° needs 14. For more, use two leads.
- **PI = lag with its pole at 0. PD = lead with its pole at infinity.**
- **Tune in the order P, D, I.**

## Worked example

A lead compensator must add 45° at 20 rad/s. Find its zero, its pole, and the gain it adds at that frequency.

1. $\alpha=\dfrac{1+\sin45°}{1-\sin45°}=$ **5.83**.
2. $z=\dfrac{20}{\sqrt{5.83}}=$ **8.28 rad/s** and $p=20\sqrt{5.83}=$ **48.3 rad/s**.
3. Gain at 20 rad/s is $\sqrt\alpha=2.41$, which is **7.66 dB**.

## Practice

$L(s)=\dfrac{10}{s(1+0.2s)}$ with unity feedback. What error is left for a step and for a ramp of slope 1? And for a ramp of slope 3?

<details>
<summary>Show the answer</summary>

Type 1: step error **0**. $K_v=10$, so ramp error is **0.1**. Slope 3 gives **0.3**, since the loop is linear.

</details>

## Where people slip

- **Final value of an unstable loop.** The formula gives a number, and it means nothing. Check stability first.
- **Counting integrators of the closed loop.** Type belongs to $L$.
- **Using a lag for phase.** Its phase is negative. Hide it a decade below the crossover.
