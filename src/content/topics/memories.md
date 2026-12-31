---
title: ROM, SRAM and DRAM
section: 5
year: 3
goal: Three ways to keep a bit. In the wiring, in a ring of two inverters, or as a little charge that is always leaking away.
needs: [cmos-gates, flip-flops]
covers: [ROM, SRAM, DRAM]
drawing: One memory cell where a word line crosses a bit line. Below, what the bit line does during a read, and how long the cell keeps its voltage.
story:
  - say: "ROM: a transistor at a crossing pulls the bit line down. No transistor, and the line stays up. The data are in the wiring, for ever."
    set: { k: rom, b: false, cb: 200 }
  - say: "SRAM: two inverters hold each other. When the word line opens the access switches, one bit line begins to sink. An amplifier sees which."
    set: { k: sram, b: true, cb: 200 }
  - say: "DRAM: one transistor and one capacitor. Reading shares its charge with a line eight times larger, so the signal is only some tens of millivolts."
    set: { k: dram, b: true, t: 5, cb: 200 }
  - say: "And it leaks. After a while a 1 can no longer be told from a 0. So every row is read and written back, again and again: refresh."
    set: { k: dram, b: true, t: 110, cb: 200 }
sources:
  - { kind: course, title: "6.004 Computation Structures", by: "MIT", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/syllabus", use: "The lectures on ROMs, memory technologies and the memory hierarchy." }
  - { kind: book, title: "Modern Semiconductor Devices for Integrated Circuits", by: "Chenming Hu, UC Berkeley (free online)", url: "https://www.chu.berkeley.edu/modern-semiconductor-devices-for-integrated-circuits-chenming-calvin-hu-2010", use: "The MOSFET chapter also covers SRAM, DRAM and flash cells." }
---

## The idea

A memory is a grid. A **word line** picks a row. **Bit lines** carry the row's bits out. Only what sits at the crossing differs.

| | Kept as | Transistors | Speed | Without power | Used for |
|---|---|---|---|---|---|
| ROM | wiring | 0 or 1 | fast | stays | start-up code, tables |
| SRAM | two inverters | 6 | fastest | lost | cache, registers |
| DRAM | charge | 1 and a capacitor | slower | lost, and leaks | main memory |
| Flash | charge on a floating gate | 1 | slow to write | stays | storage |

[ROM](#set:k=rom;b=false) [SRAM](#set:k=sram;b=true) [DRAM, fresh](#set:k=dram;b=true;t=5) [DRAM, forgotten](#set:k=dram;b=true;t=110)

Six transistors against one: that ratio is why your computer has megabytes of the fast kind and gigabytes of the slow.

## BTech level

**Size.** $k$ address bits and words of $w$ bits: $2^k\times w$ bits. A 1K × 8 chip has 10 address pins and 8 data pins.

**Combining chips.** *Wider words:* same address to all, data side by side. *More words:* extra address bits go to a decoder that enables one chip.

$$\text{chips}=\frac{\text{words wanted}}{\text{words per chip}}\times\frac{\text{width wanted}}{\text{width per chip}}$$

**A ROM is a truth table.** Its inputs are the address, its outputs any functions you like. Inside: a decoder (AND) followed by ORs.

**Two decoders, not one.** Split the address into row and column. The array becomes square, the lines short, and the decoders tiny.

[Split the address](#lab:lab-array)

[One long column](#set@lab-array:k=10;r=10) [Square](#set@lab-array:k=10;r=5) [A megaword](#set@lab-array:k=20;r=10)

**DRAM read.** The bit line waits at half the supply. Opening the cell shares the charge:

$$\Delta V=\left(V_{cell}-\frac{V_{DD}}2\right)\frac{C_s}{C_s+C_{BL}}$$

The read *destroys* the bit. The sense amplifier, two inverters in a ring, tips to the right side and so writes it back in the same stroke.

## Master's level

**How firmly does an SRAM cell hold?** Draw one inverter's curve and the other's turned over. They cross three times: two resting points and a ridge between. The largest square that fits in an eye is the **static noise margin**.

[The butterfly](#lab:lab-butterfly)

[Quiet](#set@lab-butterfly:vn=0) [Disturbed](#set@lab-butterfly:vn=0.4) [Flipped](#set@lab-butterfly:vn=0.7)

**Two wishes at odds.** To *read* safely the access transistor must be weaker than the pull-down, or the 0 inside is lifted. To *write*, it must be stronger than the pull-up. So: pull-down > access > pull-up.

**Refresh** costs time: with 8192 rows in 64 ms, a row every 7.8 µs.

**Why bit lines are short.** $\Delta V$ falls with $C_{BL}$, and a wire's own delay grows with its *length squared*. Big memories are thousands of small arrays.

## PhD refresher

- Yield needs the worst of $10^8$ cells to work, so SRAM is designed for about $6\sigma$ of threshold mismatch ($\sigma\propto1/\sqrt{WL}$). This often sets the lowest supply of a whole processor. Eight-transistor cells separate the read path.
- DRAM retention is a tail distribution: a few cells in a million leak through traps at the junction and set the refresh time. Refreshing by row quality, or error correction, relaxes it.
- Sense time is $\tau\ln\dfrac{V_{DD}}{\Delta V}$, the same growth as in metastability. The offset of the pair sets the smallest usable $\Delta V$.
- Row hammer: opening one row very often disturbs its neighbours. In flash, writing is by Fowler–Nordheim tunnelling, and wear is charge trapped in the oxide.

## Shortcuts

- **Pins:** address $=\log_2$(words), data = width. DRAM sends the address in two halves, so half the pins.
- **K = 10 bits, M = 20, G = 30.** 64K × 16 has 16 address lines.
- **ROM for $n$ inputs and $m$ outputs:** $2^n\times m$ bits. A 4-bit by 4-bit multiplier: $2^8\times8=2048$ bits.
- **Address of a chip** in a map: which upper bits are fixed? Those go to the decoder.
- **Static = holds itself. Dynamic = must be refreshed.**

## Worked example

A DRAM cell of 25 fF is read onto a 200 fF line held at 0.5 V, with a 1 V supply. Find the signal for a fresh 1, and for a 1 that has leaked to 0.65 V.

1. Sharing factor: $\dfrac{25}{225}=0.111$.
2. Fresh: $0.5\times0.111=$ **55.6 mV**.
3. Leaked: $0.15\times0.111=$ **16.7 mV**. Still positive, but close to the offset of an amplifier.

## Practice

How many 4K × 4 chips make a 16K × 8 memory, and what decoder is needed?

<details>
<summary>Show the answer</summary>

$\dfrac{16}4\times\dfrac84=$ **8 chips**: four pairs. Two extra address bits pick the pair, through a **2-to-4 decoder**. The other 12 go to every chip.

</details>

## Where people slip

- **Counting K as 1000.** It is 1024 here.
- **"ROM is a kind of register."** It holds no state. It is pure combinational logic.
- **Forgetting that a DRAM read is also a write.** The cycle time is longer than the access time for this reason.
