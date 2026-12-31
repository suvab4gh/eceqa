---
title: Joint probability, Bayes and correlation
section: 1
year: 2
goal: A receiver sees one thing and must guess another. This page shows how much one quantity tells you about a second one, and how to make the best guess.
needs: [distributions, surfaces]
covers: [Joint and conditional probability, Correlation and regression]
drawing: A bell-shaped hill over two quantities X and Y. A red wall cuts it at the value of X you have learned, and the edge of the cut is the new curve for Y. Beside it, a cloud of points with the best line through them.
story:
  - say: "The height shows how likely each pair (X, Y) is. With correlation 0.7 the hill is stretched along a diagonal: large X tends to come with large Y."
    set: { r: 0.7, x: 1 }
  - say: "You learn that X = 2. Everything off the red wall is ruled out. The cut edge, scaled to area 1, is what you now believe about Y."
    set: { r: 0.7, x: 2 }
  - say: "The best guess for Y moves, and the curve gets narrower. Learning X has removed some of the doubt."
    set: { r: 0.9, x: 1 }
  - say: "With no correlation the hill is round. Whatever X you learn, the curve for Y stays the same."
    set: { r: 0, x: 1 }
    view: top
  - say: "Negative correlation tilts the hill the other way: a large X now suggests a small Y."
    set: { r: -0.8, x: 1 }
sources:
  - { kind: notes, title: "18.05 Introduction to Probability and Statistics, class readings", by: "Jeremy Orloff and Jennifer French Kamrin, MIT", url: "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/pages/classes-reading-and-in-class-materials", use: "Class 3 for Bayes, class 7 for joint distributions, covariance and correlation, class 25 for regression." }
  - { kind: course, title: "6.041SC Probabilistic Systems Analysis and Applied Probability", by: "John Tsitsiklis, MIT", url: "https://ocw.mit.edu/courses/mathematics/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/", use: "Conditioning is the thread that runs through the whole course." }
---

## The idea

Learning one thing changes what you believe about another. Cross out everything that no longer fits, then rescale what is left so that it adds up to 1. That is all **conditional probability** is, and a receiver does it for every bit.

[Learn X](#set:r=0.7;x=1) [No link at all](#set:r=0;x=1)

## BTech level

**Conditional:** $P(A\mid B)=\dfrac{P(A\cap B)}{P(B)}$. The events are **independent** if $P(A\cap B)=P(A)P(B)$.

**Total probability:** $P(B)=\sum_iP(B\mid A_i)P(A_i)$, over cases $A_i$ that do not overlap and cover everything.

**Bayes** turns the condition round:

$$P(A\mid B)=\frac{P(B\mid A)\,P(A)}{P(B)}.$$

**Joint densities.** $f_X(x)=\int f(x,y)\,dy$ and $f(y\mid x)=\dfrac{f(x,y)}{f_X(x)}$. Independent means $f(x,y)=f_X(x)f_Y(y)$ everywhere.

**Covariance and correlation:**

$$\operatorname{Cov}(X,Y)=\mathrm E[XY]-\mathrm E[X]\,\mathrm E[Y],\qquad \rho=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\sigma_Y},\quad-1\le\rho\le1.$$

**Regression line** of $y$ on $x$, the one with the smallest squared vertical error:

$$y-\bar y=b\,(x-\bar x),\qquad b=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{\sum(x_i-\bar x)^2}=\rho\,\frac{\sigma_y}{\sigma_x}.$$

**Bayes without a formula.** The width says how often each symbol is sent. The solid part says how often it arrives as a 1. Once you have received a 1, only the solid parts are left. What share of them is blue?

[Bayes as areas in a square](#lab:lab-bayes)

[A fair channel](#set@lab-bayes:p=0.6;h=0.9;f=0.1) [Rare event, good test](#set@lab-bayes:p=0.01;h=0.99;f=0.05)

## Master's level

For two jointly normal variables, learning $X=x$ gives another normal with

$$\mathrm E[Y\mid x]=\mu_Y+\rho\frac{\sigma_Y}{\sigma_X}(x-\mu_X),\qquad \operatorname{Var}(Y\mid x)=\sigma_Y^2(1-\rho^2).$$

The best guess is a straight line, and the doubt left does not depend on $x$. In general $\mathrm E[Y\mid X]$ is the guess with the smallest mean squared error, straight or not.

**Uncorrelated is weaker than independent.** Let $X$ be symmetric about 0 and $Y=X^2$. Then $\rho=0$, yet $X$ fixes $Y$ completely. For *jointly* normal variables the two do mean the same.

**Decisions.** The rule that makes the fewest errors picks the largest $P(\text{sent}\mid\text{received})$ (MAP). When all symbols are equally likely it is the same as picking the largest $P(\text{received}\mid\text{sent})$ (maximum likelihood).

## PhD refresher

- Conditional expectation is orthogonal projection: $Y-\mathrm E[Y\mid X]$ is orthogonal to every function of $X$. The linear version is the Wiener filter, and the recursive one is Kalman's.
- $\operatorname{Var}Y=\mathrm E[\operatorname{Var}(Y\mid X)]+\operatorname{Var}(\mathrm E[Y\mid X])$.
- For jointly normal variables $I(X;Y)=-\tfrac12\log_2(1-\rho^2)$ bits. At $\rho=0.7$ that is 0.486 bit.
- A covariance matrix is always positive semidefinite. Its eigenvectors are the principal components.

## Shortcuts

- **Bayes with counts:** imagine 1000 cases and count. It is faster and safer than the formula.
- **A rare event stays unlikely even after a good test,** because false alarms come from the huge other group.
- **Both regression lines pass through the means,** and $\rho^2$ is the product of their two slopes.
- **$\mathrm{Var}(X+Y)=\sigma_X^2+\sigma_Y^2+2\rho\sigma_X\sigma_Y$.** The cosine rule, with $\rho$ as the cosine.
- **Independent → uncorrelated.** The reverse needs jointly normal variables.

## Worked example

A transmitter sends 1 with probability 0.6. The channel flips any bit with probability 0.1. You receive a 1. What is the chance that a 1 was sent?

1. A 1 sent and received: $0.6\times0.9=0.54$.
2. A 0 sent and received as 1: $0.4\times0.1=0.04$.
3. Total chance of receiving a 1: $0.58$.
4. By Bayes: $0.54/0.58=$ **0.931**.

## Practice

Fit a line to $(1,2)$, $(2,3)$ and $(3,5)$, and find the correlation.

<details>
<summary>Show the answer</summary>

$\bar x=2$, $\bar y=10/3$. $\sum(x-\bar x)(y-\bar y)=3$, $\sum(x-\bar x)^2=2$, $\sum(y-\bar y)^2=14/3$.

Slope $=3/2=$ **1.5**, and the line is $y=1.5x+0.333$. Correlation $=\dfrac3{\sqrt{2\times14/3}}=$ **0.982**.

</details>

## Where people slip

- **Swapping the condition.** $P(\text{received 1}\mid\text{sent 1})$ is 0.9. $P(\text{sent 1}\mid\text{received 1})$ is 0.931. They are different questions.
- **"No correlation, so independent."** Only safe for jointly normal variables.
- **Reading $\rho$ as a slope.** It says how tight the cloud is, not how steep the line is.
- **Treating correlation as cause.** Two outputs can move together because one supply feeds both.
