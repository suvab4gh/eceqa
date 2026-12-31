---
title: Inside a processor
section: 5
year: 3
goal: Fetch, decode, compute, store, next. See how instructions name their data, how one circuit does all the arithmetic, and how five instructions can be in progress at once.
needs: [arithmetic-blocks, flip-flops, memories, timing]
covers: [Instructions and addressing modes, ALU, Data path and control unit, Instruction pipelining]
drawing: Five instructions as rows and clock periods as columns. Coloured boxes show which stage each instruction is in. Below, how many are finished compared with doing them one after another.
story:
  - say: "Five steps for each instruction, five workers. As soon as one step is free the next instruction moves in. After the start, one finishes every clock."
    set: { k: none, t: 5 }
  - say: "The second instruction needs r1, which the first has not written yet. It must wait. Two clocks are lost."
    set: { k: alu, fwd: false, t: 8 }
  - say: "But the sum already exists at the end of EX. Pass it straight across, without waiting for the register. No clock is lost. This is forwarding."
    set: { k: alu, fwd: true, t: 8 }
  - say: "A loaded value exists only after MEM. Even with forwarding one clock is lost. Compilers try to put something useful there."
    set: { k: load, fwd: true, t: 8 }
  - say: "A branch: by the time it is decided, two wrong instructions are inside. They are thrown away. So processors guess, and mostly guess right."
    set: { k: branch, t: 9 }
sources:
  - { kind: course, title: "6.004 Computation Structures", by: "MIT", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/syllabus", use: "From instruction sets to a complete pipelined processor, with video." }
  - { kind: course, title: "6.004, unit 7: Performance measures", by: "MIT", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c7/c7s1", use: "Latency and throughput, with the laundry example." }
---

## The idea

A processor is a finite state machine with a very simple loop: **fetch** an instruction, **decode** it, **execute**, use **memory**, **write back**. A pipeline is a laundry. You do not wait for the first load to dry before you start washing the second.

[No waiting](#set:k=none;t=9) [Needs the last result](#set:k=alu;fwd=false;t=9) [Forwarded](#set:k=alu;fwd=true;t=9) [Branch](#set:k=branch;t=10)

Each instruction still takes five steps. *Latency* does not improve. *Throughput* does.

## BTech level

**Where is the operand?**

[Six addressing modes on the same small memory](#lab:lab-addressing)

[Immediate](#set@lab-addressing:m=imm) [Direct](#set@lab-addressing:m=dir) [Indirect](#set@lab-addressing:m=ind) [Register indirect](#set@lab-addressing:m=rin) [Indexed](#set@lab-addressing:m=idx)

| Mode | Operand | In C |
|---|---|---|
| Immediate | field | `x = 5` |
| Direct | M[field] | `x = g` |
| Indirect | M[M[field]] | `x = *p`, p in memory |
| Register | R | `x = y` |
| Register indirect | M[R] | `x = *p` |
| Indexed or displaced | M[R + field] | `x = a[3]` |
| PC-relative | target = PC + field | `goto`, `if` |

**ALU.** All units work all the time. A multiplexer picks one result.

[One ALU, six operations, four flags](#lab:lab-alu)

[5 − 7](#set@lab-alu:op=sub;A=5;B=7) [7 + 1: overflow](#set@lab-alu:op=add;A=7;B=1) [Is 5 < 7?](#set@lab-alu:op=slt;A=5;B=7)

Comparison is subtraction with the answer thrown away: signed $A<B$ is $N\oplus V$, unsigned is *no carry*.

**Data path and control.** The data path is registers, ALU, memory and the multiplexers between them. The control unit sets the multiplexers. *Hardwired* control is logic or a state machine: fast. *Microprogrammed* control is a ROM read step by step: easy to change.

**Pipeline arithmetic.** With $k$ stages and $n$ instructions:

$$\text{clocks}=k+n-1+\text{stalls},\qquad\text{speedup}=\frac{nk}{k+n-1}\to k.$$

Clock period = slowest stage + register delay.

## Master's level

**Three kinds of hazard.**

- *Structural:* two instructions want the same unit. Cure: more units, such as separate instruction and data memory.
- *Data:* read before write. Cure: forwarding, and one stall after a load.
- *Control:* a branch. Cure: predict.

$$CPI=1+(\text{load stalls})+(\text{branches}\times\text{misses}\times\text{penalty})+(\text{cache misses}\times\text{penalty})$$

**Why not a hundred stages?** Registers cost time in every stage, and each wrong guess empties a longer pipe.

[How many stages are best?](#lab:lab-speedup)

[5 stages](#set@lab-speedup:k=5;o=0.03;h=0.15) [20](#set@lab-speedup:k=20;o=0.03;h=0.15) [Perfect programs](#set@lab-speedup:k=20;o=0.03;h=0) [Bad guessing](#set@lab-speedup:k=20;o=0.03;h=0.4)

The curve has a top, as so often: one cost falls as $1/k$, another grows with $k$. Same shape as the best number of inverters in a chain.

## PhD refresher

- Best depth: $k_{opt}=\sqrt{\dfrac{T(1-\beta)}{o\,\beta}}$ for logic delay $T$, overhead $o$ and hazard cost $\beta$ per stage. With power counted the optimum is far shallower, near 6–8 gate delays of 4 each per stage.
- Out-of-order execution renames registers, so only true dependences remain, and commits in order to keep exceptions exact. The window and wake-up logic grow roughly with the square of issue width.
- Amdahl: $S=\dfrac1{(1-p)+p/s}$. Little's law: instructions in flight = throughput × latency. It sizes reorder buffers, and queues everywhere.
- Speculation leaves traces in caches even when undone. Spectre reads them.

## Shortcuts

- **Clocks = stages + instructions − 1 + stalls.**
- **Stalls, five stages:** ALU → use: 2 without forwarding, 0 with. Load → use: 2 without, 1 with. Taken branch decided in EX: 2.
- **Memory trips for the operand:** immediate 0, register 0, direct 1, register indirect 1, indexed 1, indirect 2.
- **Speedup for many instructions** = (time without pipeline) ÷ (slowest stage + register), then divide by CPI.
- **$n$ bits of opcode → at most $2^n$ instructions.** Subtract the address and register fields from the word length first.

## Worked example

Stages take 5, 4, 6, 5 and 4 ns, and each register adds 1 ns. A program has 100 instructions and no hazards. Find the clock, the total time and the speedup.

1. Clock $=6+1=$ **7 ns**.
2. Clocks $=5+100-1=104$, so **728 ns**.
3. Without a pipeline each takes $5+4+6+5+4=24$ ns: 2400 ns. Speedup **3.3**, not 5.

Uneven stages and register delay ate the rest.

## Practice

20% of instructions are branches and 10% of these are guessed wrong, at 3 clocks each. 30% are loads, and half of them are followed by a use, at 1 clock. Find the CPI.

<details>
<summary>Show the answer</summary>

$1+0.2\times0.1\times3+0.3\times0.5\times1=1+0.06+0.15=$ **1.21**.

</details>

## Where people slip

- **"A pipeline makes each instruction faster."** It makes it slightly *slower*. More of them finish.
- **Forgetting the last $k-1$ clocks** while the pipe empties.
- **Reading "indirect" as "register indirect".** One trip more to memory.
