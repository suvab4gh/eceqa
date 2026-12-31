---
title: Counting, binomial and Poisson
section: 1
year: 2
goal: How many bits in a packet will be wrong? How many calls arrive this minute? Both are questions about counting successes.
needs: []
covers: [Combinatorial probability, Binomial distribution, Poisson distribution]
drawing: Bars for the chance of each number of successes, with red dots for the Poisson approximation. Below, the chance of getting that many or fewer.
story:
  - say: "Toss a coin 10 times. The bars show how likely each number of heads is. Five is the most likely, but it happens only about a quarter of the time."
    set: { n: 10, p: 0.5, k: 5 }
  - say: "Make success rarer and the bars lean to the left. The red dots are Poisson's formula, which knows only the mean. It is a poor match here."
    set: { n: 10, p: 0.3, k: 3 }
  - say: "Many tries, each very unlikely: 200 tries at 2%. Now the red dots sit on the bars."
    set: { n: 200, p: 0.02, k: 4 }
  - say: "Many tries, not rare: the bars turn into the bell curve."
    set: { n: 100, p: 0.4, k: 40 }
sources:
  - { kind: notes, title: "18.05 Introduction to Probability and Statistics, class readings", by: "Jeremy Orloff and Jennifer French Kamrin, MIT", url: "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/pages/classes-reading-and-in-class-materials", use: "Class 1 for counting, class 4 for discrete random variables." }
  - { kind: course, title: "6.041SC Probabilistic Systems Analysis and Applied Probability", by: "John Tsitsiklis, MIT", url: "https://ocw.mit.edu/courses/mathematics/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/", use: "Counting early on, and later the Bernoulli and Poisson processes." }
---

## The idea

Repeat something that either works or doesn't. The chance of getting exactly $k$ successes is

*(the number of ways to place them)* × *(the chance of any one such arrangement)*.

If successes are rare and tries are many, you no longer need to know either number. The average alone is enough. That is Poisson.

[Ten coins](#set:n=10;p=0.5;k=5) [Rare events](#set:n=200;p=0.02;k=4)

## BTech level

**Counting.** Ways to arrange $r$ things out of $n$: $\dfrac{n!}{(n-r)!}$. If order does not matter, divide by $r!$ as well: $\dbinom nr=\dfrac{n!}{r!(n-r)!}$. When all outcomes are equally likely, a probability is *outcomes you want ÷ all outcomes*.

**Binomial.** $n$ independent tries, each with chance $p$:

$$P(X=k)=\binom nkp^k(1-p)^{n-k},\qquad \text{mean }np,\qquad \text{variance }np(1-p).$$

**Poisson.** Events that happen at an average of $\lambda$ in the interval, independently:

$$P(X=k)=\frac{\lambda^ke^{-\lambda}}{k!},\qquad \text{mean}=\text{variance}=\lambda.$$

It is the limit of the binomial as $n$ grows and $p$ shrinks with $np=\lambda$ fixed. A common rule is to use it for $n\ge20$ and $p\le0.05$.

**"At least one"** is nearly always easier backwards: $1-P(\text{none})$.

**Where $\binom nk$ comes from.** Each path is a string of lefts and rights. The number of paths to a place is the number of ways to arrange $k$ rights among $n$ turns.

[Count the paths through the pegs](#lab:lab-galton)

[6 rows, 2 rights](#set@lab-galton:n=6;k=2) [The middle is busiest](#set@lab-galton:n=8;k=4)

## Master's level

**The Poisson process.** If events arrive at rate $\lambda$ per second, then the number in $t$ seconds is Poisson with mean $\lambda t$, and the gaps between them are [exponential](../distributions/) with mean $1/\lambda$. Merge two such streams and the rates add. Keep each event with chance $p$ and the rate becomes $p\lambda$.

**Shot noise** is this process in a wire. Electrons cross a junction independently, so the count has variance equal to its mean, and the current noise density is $2qI$. It is Poisson statistics seen with an ammeter.

**Bit errors.** With bit error rate $p$, a packet of $n$ bits survives with chance $(1-p)^n\approx e^{-np}$. A code that corrects $t$ errors fails with chance $P(X>t)$, which is a binomial tail.

## PhD refresher

- Le Cam: the total distance between the binomial and its Poisson partner is at most $\sum p_i^2$. For equal $p$ that is $np^2$, so what must be small is $p$ and $\lambda p$, not $1/n$.
- Generating functions: $(1-p+pz)^n\to e^{\lambda(z-1)}$. Sums become products.
- Entropy fixes the tail: $P(X\ge nq)\le 2^{-nD(q\|p)}$ for $q>p$. This is the start of the method of types.
- Birthday problem: in $N$ boxes a collision becomes likely after about $1.18\sqrt N$ throws. This sets the length of a hash.

## Shortcuts

- **“At least one” → 1 − none.** Always.
- **Poisson when rare and many.** You need only the mean, $np$.
- **Poisson’s variance equals its mean.** If data show more spread than that, events come in bursts.
- **Sum of Poissons is Poisson.** Rates just add.
- **Largest term of a binomial** is at about $np$.

## Worked example

A link has a bit error rate of $10^{-3}$. What is the chance that a 1000-bit packet has no errors, and that it has two or more?

1. Mean number of errors: $np=1$.
2. Exact: $P(0)=0.999^{1000}=0.3677$. Poisson: $e^{-1}=0.3679$.
3. $P(1)=1000\times0.001\times0.999^{999}=0.3681$.
4. Two or more: $1-0.3677-0.3681=$ **0.264**.

A code that fixes one error per packet cuts the loss from 63% to 26%.

## Practice

Two cards are dealt from a full pack of 52. What is the chance that both are aces?

<details>
<summary>Show the answer</summary>

$\dbinom42=6$ good pairs out of $\dbinom{52}2=1326$. The chance is $6/1326=1/221=$ **0.0045**.

Or one card at a time: $\dfrac4{52}\times\dfrac3{51}$, the same.

</details>

## Where people slip

- **Forgetting the number of arrangements.** The chance of one particular order is not the chance of the count.
- **Using binomial when tries are not independent.** Cards without replacement are not. Errors that come in bursts are not either.
- **Scaling the rate wrongly.** At 3 calls a minute, the mean for 20 seconds is 1, not 3.
