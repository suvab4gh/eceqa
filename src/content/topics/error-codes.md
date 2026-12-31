---
title: Hamming codes and CRC
section: 7
year: 4
goal: Add a few well-chosen bits and the receiver can notice an error, or even repair it. The art is to keep the allowed words far apart.
needs: [channel-capacity, flip-flops]
covers: [Error correction and Hamming codes, CRC]
drawing: The seven bits of a Hamming code placed in three overlapping circles. A circle with an odd number of ones turns red. Red bits were flipped by noise. The amber ring marks the bit the decoder will repair.
story:
  - say: "Four data bits sit where circles overlap. Three check bits are chosen so that every circle holds an even number of ones. Now nothing is wrong."
    set: { d: 11, f: 0, g: 0 }
  - say: "Noise flips bit 5. Exactly the circles that contain it turn odd: circle 1 and circle 4. And 1 + 4 = 5. The checks spell out the address."
    set: { d: 11, f: 5, g: 0 }
  - say: "Bit 7 lies in all three circles, so all three complain. 1 + 2 + 4 = 7. Every position has its own pattern, because seven patterns are possible."
    set: { d: 11, f: 7, g: 0 }
  - say: "Two flips at once. The circles again point to one position, but an innocent one. The decoder makes a third error. This code repairs one, not two."
    set: { d: 11, f: 5, g: 6 }
sources:
  - { kind: course, title: "6.02 Digital Communication Systems, slides and notes", by: "MIT", url: "https://ocw.mit.edu/courses/6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/pages/lecture-slides/", use: "Lectures 4 and 5: linear block codes and syndrome decoding." }
  - { kind: book, title: "Information Theory, Inference, and Learning Algorithms", by: "David MacKay, Cambridge (free to read online)", url: "http://www.inference.phy.cam.ac.uk/mackay/itila/", use: "Chapter 1 introduces the Hamming code with these three circles." }
---

## The idea

If every word is allowed, any error turns one valid word into another, and nobody can tell. So allow only *some* words, spread far apart. An error then lands in the empty space between them, and the nearest valid word is probably the right one.

[Clean](#set:d=11;f=0;g=0) [One error](#set:d=11;f=5;g=0) [Another](#set:d=11;f=7;g=0) [Two errors](#set:d=11;f=5;g=6)

## BTech level

**Hamming distance** = number of places in which two words differ. The smallest one in the code, $d_{min}$, decides everything:

$$\text{detects }d_{min}-1,\qquad\text{corrects }\left\lfloor\frac{d_{min}-1}2\right\rfloor.$$

[Codes as corners of a cube](#lab:lab-code-cube)

[Repeat three times](#set@lab-code-cube:k=rep;r=2) [Parity: sees, cannot repair](#set@lab-code-cube:k=par;r=1) [No protection](#set@lab-code-cube:k=all;r=2)

**Hamming code** with $r$ check bits: $n=2^r-1$, $k=n-r$, $d_{min}=3$. The rule $2^r\ge k+r+1$ says each single error, and no error, needs a pattern of its own.

*Build it:* check bits at positions 1, 2, 4, 8… Check bit $2^i$ covers every position whose binary number contains $2^i$. *Decode it:* write failed checks as 1. That number **is** the position.

**Linear codes in matrices:** $\mathbf c=\mathbf d\,G$ with $G=[I\,\vert\,P]$, $H=[P^T\,\vert\,I]$, $GH^T=0$. The **syndrome** $\mathbf s=\mathbf rH^T$ depends only on the error, never on the data. For a single error it is the column of $H$ at that place.

**CRC.** Treat the bits as a polynomial. Append $r$ zeros, divide by the generator with XOR for minus, and send the remainder. The receiver divides again and hopes for zero.

[Division by a shift register](#lab:lab-crc)

[Start](#set@lab-crc:rx=tx;k=0) [Check bits ready](#set@lab-crc:rx=tx;k=7) [Received clean](#set@lab-crc:rx=rx;k=7;e=0) [Received damaged](#set@lab-crc:rx=rx;k=7;e=3)

The register is a few flip-flops and XORs, and works as fast as the bits arrive. It is an LFSR with an input.

## Master's level

**What a CRC catches,** with generator $g(x)$ of degree $r$:

- every burst up to $r$ bits long,
- every odd number of errors, if $(x+1)$ divides $g$,
- every double error closer than the period of $g$,
- all but $2^{-r}$ of the rest.

**Cyclic codes** are the multiples of $g(x)$. Hamming codes are cyclic too: the register above, with $x^3+x+1$, makes exactly the (7,4) code. *BCH* and *Reed–Solomon* choose $g$ by its roots. RS over bytes corrects bursts, on disks and in QR codes.

**Perfect codes.** Hamming balls of radius 1 round the codewords fill the whole space without gaps: $2^4\times(1+7)=2^7$. Only Hamming, repetition of odd length and Golay's codes manage this in binary.

**When does it pay?** Coding spends energy on check bits, so each bit sent gets less. Below some SNR the code makes things worse. Above it, the *coding gain* is about $10\log(R\,d_{min})$ dB with soft decisions.

## PhD refresher

- Gilbert–Varshamov: random linear codes reach $R=1-H(\delta)$. No explicit binary family is known to beat it. The Hamming and MRRW bounds lie above.
- Berlekamp–Massey solves the key equation of BCH/RS by finding the shortest LFSR that makes the syndromes. Guruswami–Sudan lists all words out to $1-\sqrt R$.
- LDPC: sparse $H$, belief propagation on the Tanner graph, exact on trees. Density evolution gives the threshold. Error floors come from trapping sets.
- Quantum codes use pairs with $C_2^\perp\subseteq C_1$. The Steane code is the Hamming code of this page, used twice.

## Shortcuts

- **Detect $d-1$, correct half of that.** Both at once: detect $e$ and correct $t$ needs $d\ge t+e+1$.
- **Check bits needed:** 4 data → 3, 11 → 4, 26 → 5, 57 → 6.
- **$d_{min}$ of a linear code** = smallest number of ones in any non-zero word = fewest columns of $H$ that add to zero.
- **CRC by hand:** line up the leading 1s, XOR, bring down. $r$ zeros first for the sender.
- **An extra overall parity bit** takes $d$ from 3 to 4: correct one *and* notice two. Server memory does this.

## Worked example

Encode 1011 with the (7,4) Hamming code, then decode it after bit 5 flips.

1. Data go to positions 3, 5, 6, 7: $d_3=1$, $d_5=0$, $d_6=1$, $d_7=1$.
2. $p_1=d_3\oplus d_5\oplus d_7=0$, $p_2=d_3\oplus d_6\oplus d_7=1$, $p_4=d_5\oplus d_6\oplus d_7=0$. Sent: **0110011**.
3. Received 0110111. Check 1 sees 0,1,1,1: odd. Check 2 sees 1,1,1,1: even. Check 4 sees 0,1,1,1: odd.
4. Position $4+0+1=$ **5**. Flip it back.

[See it](#set:d=11;f=5;g=0)

## Practice

Find the CRC of 1101 with generator 1011.

<details>
<summary>Show the answer</summary>

Divide 1101000 by 1011. 1101⊕1011 = 0110, bring down: 1100⊕1011 = 0111, bring down: 1110⊕1011 = 0101, bring down: 1010⊕1011 = 0001. The remainder is **001**, so 1101001 is sent.

</details>

## Where people slip

- **A code that corrects one error, given two,** does not merely fail. It usually adds a third.
- **Counting positions from 0.** Hamming positions start at 1. Zero means "no error".
- **CRC protects against accidents, not enemies.** Anyone can compute it again.
