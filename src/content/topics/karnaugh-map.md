---
title: Karnaugh maps
section: 5
year: 2
goal: Fewer gates means a smaller, faster, cheaper circuit. The map lets your eyes do the Boolean algebra.
needs: []
covers: [Minimisation by Karnaugh map]
drawing: A 4 by 4 sheet of numbered tiles, blue where the function is 1. The sheet can be rolled into a tube and bent into a ring, so that its opposite edges meet.
story:
  - say: "Sixteen tiles, one for each input to a four-variable function. Blue tiles are where the output is 1."
    set: { on: 62885, dc: 0, wrap: 0, group: 0 }
    view: start
  - say: "Neighbours differ in one input only. So when two neighbours are both 1, that input does not matter, and it drops out. Four together drop two inputs."
    set: { group: 3 }
  - say: "But look at the four corners: 0, 2, 8 and 10. They seem far apart. Are they neighbours?"
    set: { group: 2 }
  - say: "Row 00 and row 10 also differ in one input, so the top edge belongs next to the bottom edge. Roll the sheet so that they touch."
    set: { wrap: 0.5 }
    view: side
  - say: "The left and right edges meet in the same way. The map was a ring all along, and on the ring the four corners are one solid block: B′D′."
    set: { wrap: 1 }
    view: side
gate:
  - year: 2024
    q: 19
    asks: "F(A, B, C, D) = Σm(0, 2, 5, 7, 8, 10, 12, 13, 14, 15). Which prime implicants are essential?"
    solve: "The primes are BD, B′D′, AB and AD′. Only BD covers minterms 5 and 7, and only B′D′ covers 0 and 2, so those two are essential. AB and AD′ both cover 12 and 14; you need one of them, but neither is essential."
    key: "A, which is BD and B′D′"
  - year: 2025
    q: 23
    asks: "What is the Boolean expression of a three-input majority gate with inputs X, Y and Z?"
    solve: "The output is 1 when at least two inputs are 1. On the map, the four 1s form three overlapping pairs: XY + YZ + XZ."
    key: "A"
sources:
  - { kind: video, title: "Karnaugh maps (11 minutes)", by: "MIT 6.004 Computation Structures", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/resources/karnaugh-maps-10-57-", use: "Short and complete, including maps where the edges wrap." }
  - { kind: video, title: "Digital Design Series, part 5: Karnaugh maps", by: "Dave Jones, EEVblog", url: "https://eevblog.com/?p=72971", use: "Why the rows are in Gray-code order, and the grouping rules with examples." }
  - { kind: course, title: "Digital Electronics (K-maps are lectures 81 to 87)", by: "Neso Academy, on YouTube", url: "https://classcentral.com/course/youtube-digital-electronics-48205", use: "The full Indian-syllabus course, with solved GATE questions. This link is its contents list." }
  - { kind: notes, title: "Four-input K-maps, CSE 140", by: "CK Cheng, UC San Diego", url: "https://cseweb.ucsd.edu/classes/sp19/cse140-a/slides/lec4KMap2.pdf", use: "Careful definitions of implicant, prime and essential prime." }
---

## The idea

A truth table lists the answers but hides the pattern. A Karnaugh map is the same table, rearranged so that **tiles next to each other differ in exactly one input**.

That makes one rule visible: $XY + XY' = X$. If the output is 1 whether $Y$ is 0 or 1, then $Y$ does not matter. On the map, that is simply two 1s side by side.

Click the small map under the drawing to change tiles: 0, then 1, then × for "don't care".

## BTech level

**The row and column order is 00, 01, 11, 10**, not 00, 01, 10, 11. This is Gray code. Each step changes one bit.

**The method:**

1. Draw groups of 1s. Each must be a rectangle of 1, 2, 4, 8 or 16 tiles.
2. Make each group as large as it can be. Groups may overlap, and may wrap round the edges.
3. Take the groups you cannot do without. Then add as few others as you need to cover every 1.
4. For each group, keep the inputs that stay the same inside it, and drop those that change.

Doubling a group removes one letter from its term:

| Tiles in the group | Letters in the term (four inputs) |
|---|---|
| 1 | 4 |
| 2 | 3 |
| 4 | 2 |
| 8 | 1 |

**Three words the exam uses:**

- An **implicant** is any allowed group.
- A **prime implicant** cannot be made larger.
- An **essential prime implicant** covers some 1 that no other prime implicant covers. It must be in the answer.

**Don't-cares (×)** are inputs that never happen. Count one as a 1 if it makes a group bigger. Otherwise ignore it.

[Roll the map up](#set:wrap=1;view=side) [Lay it flat](#set:wrap=0;view=start)

**Every identity is a statement about areas.** If two expressions shade the same region, they are the same circuit. De Morgan is the pair to remember: break the bar, change the sign.

[Boolean algebra as areas](#lab:lab-venn)

[(A·B)′](#set@lab-venn:e=nand) [A′ + B′: the same](#set@lab-venn:e=notor) [A + A′B](#set@lab-venn:e=absorb) [A + B: the same](#set@lab-venn:e=or)

## Master's level

Four variables make a 4-dimensional cube with 16 corners. Neighbours on the map are corners joined by an edge, and a group is a face. Closing two pairs of edges turns the sheet into a torus, which is just a way of drawing that cube on a surface: $Q_4$ is the product of two 4-cycles, $C_4\times C_4$.

Beyond four or five variables the picture stops helping, and software takes over:

- **Quine–McCluskey** finds every prime implicant, then solves a covering problem. It is exact. The covering step is NP-hard, and a function of $n$ variables can have on the order of $3^n/n$ primes. This page's answers come from this method.
- **Espresso** expands, removes redundant terms and reduces, over and over. It is not guaranteed to be minimal, but it is fast and close.

The smallest sum of products is the best *two-level* circuit, not the best circuit. Factoring, sharing between outputs and XOR gates can all do better. For parity, $A\oplus B\oplus C\oplus D$, the map is a chessboard: no two 1s touch, so the map saves nothing at all, yet three XOR gates do the job. [See the chessboard](#set:on=27030;dc=0;wrap=0;group=0)

**Static hazards.** Where two groups touch but do not overlap, the output can glitch as the input crosses between them. Adding the redundant group that bridges them, the consensus term, removes the glitch.

## PhD refresher

- Two-level minimisation is $\Sigma_2^p$-complete when the input is a DNF formula (Umans, 1998). From a full truth table it is NP-complete.
- The unate covering problem reduces by essential columns and by row and column dominance to a cyclic core, which is then solved by branch and bound. Primes can be handled implicitly with zero-suppressed BDDs.
- Synthesis tools work on multi-level networks, today mostly and-inverter graphs, using rewriting, refactoring and SAT sweeping. Technology mapping follows. Two-level minimisation survives as an inner step.
- Don't-cares are richer than an input that never occurs. Satisfiability don't-cares and observability don't-cares come from the surrounding logic, and they carry much of the power of multi-level optimisation.

## Shortcuts

- **A group of $2^k$ cells drops $k$ letters.** Bigger groups first.
- **Corners touch. Edges touch.** The map is a doughnut.
- **Few zeros? Group the zeros** and invert at the end.
- **Absorb:** $A+AB=A$, $\;A+A'B=A+B$. **Consensus:** in $AB+A'C+BC$ the $BC$ is free.
- **XOR is a chessboard.** If the ones alternate, stop grouping and write XOR.
- **NAND–NAND = AND–OR.** Replace every gate of a sum of products by a NAND and nothing changes.

## Worked example

Minimise $F = \Sigma m(0,2,5,7,8,10,12,13,14,15)$.

1. **The four corners** 0, 2, 8, 10 form one group. $B=0$ and $D=0$ throughout: $B'D'$.
2. **The middle block** 5, 7, 13, 15 has $B=1$ and $D=1$: $BD$.
3. Tiles 12 and 14 are left. The row 12, 13, 15, 14 gives $AB$. The group 8, 10, 12, 14 gives $AD'$. Either will do.

$$F = BD + B'D' + AB \qquad\text{or}\qquad F = BD + B'D' + AD'$$

**Ten minterms of four letters each, 40 letters, become 6.**

[Show this function](#set:on=62885;dc=0;wrap=0;group=0)

## Practice

Minimise $F = \Sigma m(1,3,5,7,9)$ with don't-cares $d(11,13,15)$.

<details>
<summary>Show the answer</summary>

Counting all three don't-cares as 1s makes the eight tiles where $D=1$. So $F =$ **$D$**.

[See it](#set:on=682;dc=43008;wrap=0;group=1)

</details>

## Where people slip

- **Forgetting to wrap.** The four corners are the group people miss most.
- **Stopping at a smaller group.** A pair inside a possible group of four costs you an extra letter.
- **Including a group whose 1s are all covered already.** It is a prime implicant, but you do not need it.
- **Covering a × on its own.** Don't-cares may be used. They never have to be covered.
