---
title: Entropy and source coding
section: 7
year: 3
goal: How much news is in a message? Not how long it is, but how hard it was to guess. That number is also the least number of bits it can be stored in.
needs: [binomial-poisson]
covers: [Entropy, Source coding]
drawing: Four letters with weights you choose, and the Huffman tree built from them, with the codeword of each. Below, the bits each letter deserves and the bits it gets.
story:
  - say: "All four equally likely: nothing to gain. Two bits each, as in any plain code. The tree is perfectly balanced."
    set: { a: 20, b: 20, c: 20, d: 20 }
  - say: "Make A common. It moves near the root and gets a short word. The rare ones get long words, but you seldom need them. The average falls."
    set: { a: 40, b: 15, c: 12, d: 8 }
  - say: "When the chances are powers of one half, every letter gets exactly the bits it deserves. The code meets the entropy and cannot be beaten."
    set: { a: 40, b: 20, c: 10, d: 10 }
  - say: "A nearly certain letter deserves far less than one bit, but no word is shorter than one. Here the code wastes. Coding letters in groups cures it."
    set: { a: 50, b: 2, c: 1, d: 1 }
sources:
  - { kind: book, title: "Information Theory, Inference, and Learning Algorithms", by: "David MacKay, Cambridge (free to read online)", url: "http://www.inference.phy.cam.ac.uk/mackay/itila/", use: "Chapters 2, 4 and 5: entropy, the source coding theorem and symbol codes." }
  - { kind: course, title: "6.02 Digital Communication Systems, slides and notes", by: "MIT", url: "https://ocw.mit.edu/courses/6-02-introduction-to-eecs-ii-digital-communication-systems-fall-2012/pages/lecture-slides/", use: "Lectures 1 and 2: information, entropy, Huffman and LZW." }
  - { kind: paper, title: "A Mathematical Theory of Communication", by: "C. E. Shannon, 1948", url: "https://people.csail.mit.edu/dmoshkov/courses/codes/shannon1948.pdf", use: "The 1948 paper itself. Sections 6 to 9 are very readable." }
---

## The idea

"The sun rose this morning" tells you nothing. "It snowed in Kolkata" tells you a lot. **News is surprise,** and surprise is measured by how unlikely it was:

$$I=\log_2\frac1p\ \text{bits}.$$

Why a logarithm? Two independent surprises should *add*, while their chances *multiply*.

[Even](#set:a=20;b=20;c=20;d=20) [½, ¼, ⅛, ⅛](#set:a=40;b=20;c=10;d=10) [Very lopsided](#set:a=50;b=2;c=1;d=1)

## BTech level

**Entropy** is average surprise:

$$H(X)=\sum_ip_i\log_2\frac1{p_i},\qquad0\le H\le\log_2M.$$

It is zero when the answer is certain and largest when all $M$ are equally likely.

[What is a yes or no worth?](#lab:lab-binary-entropy)

[Fair coin](#set@lab-binary-entropy:p=0.5) [One in ten](#set@lab-binary-entropy:p=0.1) [Nearly certain](#set@lab-binary-entropy:p=0.01)

**Source coding theorem.** No code that can be undone uses fewer than $H$ bits on average, and one exists with fewer than $H+1$:

$$H\le\bar L<H+1,\qquad\eta=\frac H{\bar L}.$$

**Huffman:** join the two least likely, write 0 and 1 on the branches, treat them as one, repeat. Read words from root to leaf.

**Prefix code:** no word begins another, so no commas are needed. Lengths are possible exactly if (Kraft)

$$\sum_i2^{-l_i}\le1.$$

**Information rate:** $R=rH$ bits/s for $r$ symbols a second.

## Master's level

**Coding in groups.** One letter cannot have half a bit, but a *pair* can share one. For blocks of $k$ letters, $H\le\bar L<H+\dfrac1k$.

[A lopsided coin, coded in groups](#lab:lab-block-code)

[One at a time: no gain](#set@lab-block-code:p=0.1;k=1) [In threes](#set@lab-block-code:p=0.1;k=3) [In sixes](#set@lab-block-code:p=0.1;k=6)

**Why is $H$ the limit?** The law of large numbers. In a long run of $n$ letters nearly all that ever happens is a *typical* sequence, with $p\approx2^{-nH}$ each. So there are about $2^{nH}$ of them. Number them, and $nH$ bits are enough.

**Arithmetic coding** gives the whole message one number, narrowing an interval letter by letter. It comes within 2 bits of ideal *for the whole message*, and takes any changing model. **Lempel–Ziv** (zip) needs no model: it points back to earlier copies, and still reaches $H$ in the limit.

**Joint and conditional:** $H(X,Y)=H(X)+H(Y\mid X)$. Knowing something never hurts on average: $H(Y\mid X)\le H(Y)$.

## PhD refresher

- $D(p\Vert q)=\sum p\log\dfrac pq\ge0$ is the price, in bits per symbol, of coding for $q$ when the truth is $p$. Cross-entropy in machine learning is $H(p)+D(p\Vert q)$, a code length.
- Entropy rate of a stationary source: $\lim H(X_n\mid X_1^{n-1})$. For a Markov chain $\sum_i\pi_iH(P_{i\cdot})$. Shannon put English at around one bit a letter.
- Differential entropy depends on units and can be negative. The Gaussian has the most for a given variance: $\tfrac12\log_22\pi e\sigma^2$.
- Rate–distortion for a Gaussian: $R(D)=\tfrac12\log_2\dfrac{\sigma^2}D$, which is 6.02 dB per bit. The rule of PCM is a law of nature.
- Asymmetric numeral systems do arithmetic coding's job at Huffman's speed. They sit inside modern compressors.

## Shortcuts

- **Equally likely → $\log_2M$.** Do not sum.
- **Powers of ½ → Huffman meets $H$ exactly.** Lengths are $\log_2\dfrac1p$.
- **Average length of a Huffman code** = sum of all the inside nodes of the tree. No need to write the words.
- **$H(0.1)=0.469$, $H(0.11)=0.5$, $H(0.25)=0.811$.** Worth knowing.
- **Kraft first:** lengths 1, 2, 2, 2? $\tfrac12+\tfrac34>1$: impossible.
- **$k$ letters independent:** entropy is $k$ times larger.

## Worked example

Letters have chances 0.4, 0.2, 0.2, 0.1, 0.1. Find the entropy, the average Huffman length and the efficiency.

1. $H=0.4\log_22.5+2\times0.2\log_25+2\times0.1\log_210=$ **2.122 bits**.
2. Joining: 0.1+0.1 = 0.2; 0.2+0.2 = 0.4; 0.2+0.4 = 0.6; 0.6+0.4 = 1. The inside nodes add up to $0.2+0.4+0.6+1=$ **2.2 bits**.
3. $\eta=\dfrac{2.122}{2.2}=$ **96.5%**.

## Practice

A source sends 1000 symbols a second, with chances ½, ¼, ⅛, ⅛. What is the least bit rate it needs?

<details>
<summary>Show the answer</summary>

$H=\tfrac12+\tfrac24+\tfrac38+\tfrac38=1.75$ bits, so **1750 bit/s**. Huffman reaches it exactly.

</details>

## Where people slip

- **Different Huffman trees, same average.** Ties can go either way. Lengths may differ, $\bar L$ does not.
- **$\log_{10}$ on the calculator.** Multiply by 3.322.
- **"Compress it again."** The output of a good code looks like fair coin tosses. There is nothing left to squeeze.
