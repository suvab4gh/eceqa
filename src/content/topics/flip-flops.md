---
title: Flip-flops, counters and state machines
section: 5
year: 2
goal: Logic alone cannot remember. Feed two gates into each other and they can. Add a clock, and you get counters, shift registers and every machine with a next step.
needs: [cmos-gates]
covers: [Latches and flip-flops, Counters, Shift registers, Finite state machines]
drawing: Either a latch and a flip-flop fed with the same input, or four flip-flops connected as a counter or shift register. Below, their waves in time.
story:
  - say: "A latch is a door. While the clock is high it stands open and Q copies D, glitches included. When it closes, Q keeps the last value."
    set: { k: latch, t: 1.3 }
  - say: "A flip-flop is a camera. It looks at D only at the rising edge and holds that picture for the whole period."
    set: { k: latch, t: 5.6 }
  - say: "Give four flip-flops a rule for the next state, such as 'one more'. At each clock edge the rule is applied once. A counter."
    set: { k: count, m: 10, c: 7 }
  - say: "Or let each simply take its neighbour's bit. A shift register. Feed the last bit back upside down and it steps through 8 clean states."
    set: { k: johnson, c: 5 }
  - say: "Feed back the XOR of two bits. It now visits all 15 states except zero, in an order that looks random. Scramblers and testers use this."
    set: { k: lfsr, c: 6 }
sources:
  - { kind: course, title: "6.004, unit 5: Sequential logic", by: "MIT", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c5/c5s1/", use: "Latches, registers and sequential timing." }
  - { kind: course, title: "6.004 Computation Structures", by: "MIT", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/syllabus", use: "The unit on finite-state machines, with worked examples." }
---

## The idea

Put two inverters in a ring. Each holds the other in place. The ring has two resting states and will sit in either for ever. That is one bit of memory. Everything else on this page is a way of *writing* to it at the right moment.

[Latch open](#set:k=latch;t=1.3) [Flip-flop](#set:k=latch;t=5.6) [Counter](#set:k=count;m=10;c=7) [Ring](#set:k=ring;c=2) [Johnson](#set:k=johnson;c=5) [LFSR](#set:k=lfsr;c=6)

## BTech level

**SR latch:** the same ring, with gates in place of inverters so that you can push it.

[Set, reset, and remember](#lab:lab-sr-latch)

[Set](#set@lab-sr-latch:S=true;R=false) [Let go: it remembers](#set@lab-sr-latch:S=false;R=false;old=true) [Both at once](#set@lab-sr-latch:S=true;R=true)

| Type | Next state | Put in to go 0→1 | 1→0 |
|---|---|---|---|
| D | $Q^+=D$ | 1 | 0 |
| T | $Q^+=T\oplus Q$ | 1 | 1 |
| JK | $Q^+=J\bar Q+\bar KQ$ | J=1, K=any | J=any, K=1 |
| SR | $Q^+=S+\bar RQ$, $SR=0$ | S=1, R=0 | S=0, R=1 |

**One into another:** write the wanted next state, then find the input that gives it. D into T: $D=T\oplus Q$. JK into D: $J=D,\ K=\bar D$. JK into T: $J=K=T$.

**Counters.** *Ripple:* each flip-flop clocks the next. Simple, but the delays add. *Synchronous:* one clock for all, so $T_{min}$ does not grow with every bit.

**Mod of a counter:** how many different states before it repeats. $n$ flip-flops give up to $2^n$. A ring gives $n$, a Johnson $2n$, an LFSR $2^n-1$. Counters in a chain multiply: mod 10 then mod 6 is mod 60.

**Finite state machine:** *state register* plus *next-state logic* plus *output logic*. Every counter is one, without an input.

[A machine that spots 101](#lab:lab-fsm)

[Mealy, just before it fires](#set@lab-fsm:kind=mealy;k=3) [Moore, one clock later](#set@lab-fsm:kind=moore;k=4) [Overlap counts too](#set@lab-fsm:kind=mealy;k=5)

- **Mealy:** output depends on state *and* input. Fewer states, reacts at once.
- **Moore:** output depends on state only. One clock later, no glitches.

To detect a pattern of $n$ bits you need at most $n$ states (Mealy) or $n+1$ (Moore). Each state means *how much of the pattern I have seen so far*.

## Master's level

**Why edges?** With latches, data can run through several stages while the clock is high. Two latches in a row, open in turn, let only one step through per period. That pair *is* a flip-flop.

**Fewest states.** Two states are the same if no future input can tell them apart. Split states by output, then split again by where they go, until nothing changes. The method always ends at the unique smallest machine.

**Encoding.** Binary needs $\lceil\log_2N\rceil$ flip-flops. One-hot uses $N$, but its next-state logic is a gate or two, so it is faster and suits FPGAs. Gray code changes one bit per step, so it is safe to read from another clock domain.

## PhD refresher

- An LFSR is multiplication by $x$ in $GF(2)[x]/p(x)$. It visits all $2^n-1$ non-zero states exactly if $p$ is primitive. CRC and scramblers use the same register with data added.
- The regular languages are exactly what a finite state machine recognises. Matching brackets is not among them: no finite memory can count without limit.
- A Johnson counter with odd $n$ or a ring that starts in a wrong state never gets back by itself. Self-correcting versions add one gate: $D_0=\overline{Q_0+Q_1+\dots}$ for a ring.
- Retiming (Leiserson–Saxe) moves registers across logic without changing function. The minimum period is found in polynomial time.

## Shortcuts

- **Read a state table by following it.** For "which mod?" questions, start at 0 and write the states until one repeats. It takes a minute and never fails.
- **JK = 11 toggles, T = 1 toggles, D = Q̄ toggles.** Any of these halves the clock.
- **Mod-$N$ needs** $\lceil\log_2N\rceil$ flip-flops.
- **Ripple counter:** $f_{max}=\dfrac1{n\,t_{pd}}$. **Synchronous:** $\dfrac1{t_{pd}+t_{logic}}$.
- **Async clear at $N$** gives mod $N$ with a glitch. **Sync load at $N-1$** gives mod $N$ without one.
- **States of a detector** = prefixes of the pattern.

## Worked example

Two D flip-flops have $D_1=Q_0$ and $D_0=\bar Q_1$. They start at $Q_1Q_0=00$. Find the sequence and the mod.

1. 00: $D_1=0$, $D_0=1$ → 01.
2. 01: $D_1=1$, $D_0=1$ → 11.
3. 11: $D_1=1$, $D_0=0$ → 10. Then 10: $D_1=0$, $D_0=0$ → 00.
4. **00, 01, 11, 10**: mod **4**, in Gray order. It is a Johnson counter of length 2.

## Practice

A 4-bit ripple counter has 20 ns per flip-flop, a synchronous one 20 ns per flip-flop and 10 ns of logic. Compare the fastest clocks.

<details>
<summary>Show the answer</summary>

Ripple: $\dfrac1{4\times20}=$ **12.5 MHz**. Synchronous: $\dfrac1{20+10}=$ **33.3 MHz**. With 8 bits the first halves, and the second hardly moves.

</details>

## Where people slip

- **Reading a latch as a flip-flop.** Look for the small triangle at the clock input.
- **Using the new Q instead of the old** in a synchronous circuit. All of them change at the same instant, from the *old* values.
- **Forgetting the unused states.** If noise puts the machine there, does it come back?
