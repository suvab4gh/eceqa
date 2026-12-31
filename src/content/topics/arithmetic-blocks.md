---
title: Adders, multiplexers, decoders and code converters
section: 5
year: 2
goal: Four building blocks do nearly all the work between registers. One adds, one chooses, one points, one translates.
needs: [number-codes, cmos-gates, karnaugh-map]
covers: [Arithmetic circuits, Code converters, Multiplexers, Decoders]
drawing: A 4-bit adder made of four full adders. The carry runs from right to left, and the plot below shows when each output is final for the present numbers.
story:
  - say: "Each block adds two bits and the carry from its right-hand neighbour, exactly as you do on paper. It passes a carry on to the left."
    set: { A: 6, B: 3, sub: false }
  - say: "15 + 1 is the worst case. Every block has to wait for the one before it. The carry ripples all the way."
    set: { A: 15, B: 1, sub: false }
  - say: "10 + 10 looks harder but is quick. Where both bits are equal, the carry out is known at once, without waiting."
    set: { A: 10, B: 10, sub: false }
  - say: "To subtract, turn B over and feed a 1 into the first carry. The same adder now gives A − B. Two's complement was invented for this."
    set: { A: 9, B: 4, sub: true }
sources:
  - { kind: course, title: "6.004, unit 8: Design tradeoffs", by: "MIT", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c8/c8s1", use: "Faster adders and multipliers, and what they cost." }
  - { kind: course, title: "6.004 Computation Structures", by: "MIT", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/syllabus", use: "Combinational logic, synthesis with multiplexers and ROMs." }
---

## The idea

- **Adder:** weights line up, carries move left.
- **Multiplexer:** a rotary switch. The select lines say which input goes out.
- **Decoder:** the reverse. The number goes in, one wire lights up.
- **Code converter:** same information, different spelling.

[6 + 3](#set:A=6;B=3;sub=false) [15 + 1: worst](#set:A=15;B=1;sub=false) [9 − 4](#set:A=9;B=4;sub=true)

## BTech level

**Full adder:**

$$S=A\oplus B\oplus C_{in},\qquad C_{out}=AB+C_{in}(A\oplus B).$$

The sum says *odd number of ones?* The carry says *at least two?*

**Adder and subtractor in one:** XOR every bit of $B$ with a control line and send the same line to $C_{in}$.

**Multiplexer** with $n$ select lines has $2^n$ inputs, and makes *any* function of $n$ variables: wire the truth table to its inputs. With one variable kept for the inputs, it makes any function of $n+1$ variables.

[Any function of three variables from one 4-to-1 multiplexer](#lab:lab-mux)

[Majority](#set@lab-mux:f=maj;A=true;B=false;C=true) [Three-way XOR](#set@lab-mux:f=xor;A=true;B=true;C=true) [A·B + C](#set@lab-mux:f=mix;A=false;B=true;C=true)

**Decoder,** $n$ to $2^n$: output $k$ is minterm $k$. Add an OR gate and you have any function too. A multiplexer *is* a decoder whose outputs gate the data, followed by an OR.

**Code converters.** Binary to Gray: $G_i=B_{i+1}\oplus B_i$. Back: $B_i=B_{i+1}\oplus G_i$, from the left. BCD to excess-3: add 3.

[Why Gray code exists](#lab:lab-gray)

[7 → 8](#set@lab-gray:k=8) [3 → 4](#set@lab-gray:k=4) [8 → 9](#set@lab-gray:k=9)

A shaft sensor read half way between 7 and 8 could see any binary number at all. In Gray only one bit is in doubt, and either answer is right. The same trick labels the edges of a Karnaugh map, and the points of a QAM signal.

## Master's level

**Breaking the carry chain.** For each bit define

$$\text{generate }G=AB,\qquad\text{propagate }P=A\oplus B,\qquad C_{i+1}=G_i+P_iC_i.$$

Two neighbouring blocks merge into one: $G=G_2+P_2G_1$, $P=P_2P_1$. This merging is **associative**, so it can be done as a tree, and depth falls from $n$ to $\log_2n$.

[Ripple, select or tree?](#lab:lab-adders)

[4 bits](#set@lab-adders:b=2) [32 bits](#set@lab-adders:b=5) [128 bits](#set@lab-adders:b=7)

**Multiplication** is adding shifted copies. An array has depth about $2n$. A Wallace tree uses full adders as *3-to-2 compressors*, taking three numbers to two without any carry running, and reaches $O(\log n)$. Booth recoding halves the number of copies.

## PhD refresher

- Prefix adders trade logic depth, fan-out and wires: Kogge–Stone (least depth and fan-out, most wires), Brent–Kung (fewest cells, $2\log_2n-1$ deep), Sklansky (large fan-out). Knowles' family lies between.
- Average longest carry chain for random inputs is about $\log_2n$. Self-timed adders and speculative ones use this.
- Multiplier area and time obey $AT^2=\Omega(n^2)$, from the information that must cross the middle of the chip.
- Every function of $n$ variables by multiplexers alone is a binary decision diagram in hardware. With a fixed variable order the reduced diagram is unique, which is how equivalence of circuits is proved.

## Shortcuts

- **Mux sizing:** a 16-to-1 from 4-to-1s takes 4 + 1 = 5. In general $\dfrac{2^n-1}{k-1}$ for $k$-to-1s.
- **Decoder sizing:** 4-to-16 from 2-to-4s takes 1 + 4 = 5.
- **Function by mux:** pair the truth table rows. Each pair is 0, 1, $C$ or $\bar C$.
- **Full adder = 2 half adders + OR.** 9 NAND gates.
- **Ripple delay** is that of $n-1$ carries plus one sum.
- **Gray of $k$** is $k\oplus\lfloor k/2\rfloor$.

## Worked example

Build $F=AB+\bar BC$ with a 4-to-1 multiplexer, $A$ and $B$ as select lines.

1. $AB=00$: $F=C$. $AB=01$: $F=0$.
2. $AB=10$: $F=C$. $AB=11$: $F=1$.
3. Wire the inputs to **C, 0, C, 1**.

## Practice

A 16-bit ripple adder has a carry delay of 2 ns and a sum delay of 3 ns for each full adder. How long until the last sum bit is right?

<details>
<summary>Show the answer</summary>

15 carries, then one sum: $15\times2+3=$ **33 ns**.

</details>

## Where people slip

- **Using all 16 carries** for the last *sum* bit. It waits for 15.
- **Mixing up the most significant select line.** Swapping A and B swaps inputs 1 and 2.
- **Forgetting the enable** when joining decoders. It is the extra address bit.
