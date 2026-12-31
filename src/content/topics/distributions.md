---
title: Normal and exponential distributions
section: 1
year: 2
goal: Noise voltages follow a normal curve and waiting times follow an exponential one. With these two you can say how often a receiver will be wrong and how long a part will last.
needs: [integrals]
covers: ["Mean, median, mode and standard deviation", Exponential distribution, Normal distribution]
drawing: A probability curve with the area between two limits shaded, and marks for the mean and the median. Below, the chance of falling under each value.
story:
  - say: "The height of this curve is not a probability. The area is. The amber part is the chance of landing between the two limits."
    set: { kind: normal, mu: 5, sd: 1.5, a: 3.5, b: 6.5 }
  - say: "One standard deviation each side holds 68% of the area. Make the curve wider and it gets lower, because the whole area must stay 1."
    set: { kind: normal, mu: 5, sd: 2.5, a: 2.5, b: 7.5 }
  - say: "Go out to two standard deviations each side and you have 95%."
    set: { kind: normal, mu: 5, sd: 1.5, a: 2, b: 8 }
  - say: "Waiting times look different. Short waits are common, long ones are rare, and the mean sits to the right of the median."
    set: { kind: exp, mu: 5, a: 0, b: 5 }
sources:
  - { kind: notes, title: "18.05 Introduction to Probability and Statistics, class readings", by: "Jeremy Orloff and Jennifer French Kamrin, MIT", url: "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/pages/classes-reading-and-in-class-materials", use: "Short, careful readings. Classes 4 to 6 cover this page." }
  - { kind: course, title: "6.041SC Probabilistic Systems Analysis and Applied Probability", by: "John Tsitsiklis, MIT", url: "https://ocw.mit.edu/courses/mathematics/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/", use: "The full video course, with solved problems at every level." }
---

## The idea

When a quantity can take any value on a line, no single value has a chance worth naming. Instead you draw a curve, and **area under the curve is probability**. Two shapes cover most of electronics. Add up many small random effects and you get the bell. Wait for something that can happen at any moment and you get the falling curve.

[The bell](#set:kind=normal;mu=5;sd=1.5;a=3.5;b=6.5) [The wait](#set:kind=exp;mu=5;a=0;b=5)

## BTech level

For a density $f(x)$, with total area 1:

- **Mean** $\mu=\int x f\,dx$, the balance point.
- **Median**: half the area on each side.
- **Mode**: where the curve is highest.
- **Variance** $\sigma^2=\int(x-\mu)^2f\,dx=\mathrm E[X^2]-\mu^2$. Its square root $\sigma$ is the **standard deviation**, in the same units as $x$.

**Normal:** $f(x)=\dfrac1{\sigma\sqrt{2\pi}}e^{-(x-\mu)^2/2\sigma^2}$. Mean, median and mode are all $\mu$.

To find a chance, measure in standard deviations, $z=(x-\mu)/\sigma$, and use a table. $Q(z)$ is the area above $z$. Within $\pm1\sigma$ there is 68.3%, within $\pm2\sigma$ 95.4%, within $\pm3\sigma$ 99.7%.

**Exponential:** $f(x)=\lambda e^{-\lambda x}$ for $x\ge0$.

- Mean $1/\lambda$, standard deviation also $1/\lambda$, median $\ln2/\lambda$, mode 0.
- $P(X>x)=e^{-\lambda x}$.
- **No memory:** $P(X>s+t\mid X>s)=P(X>t)$. Having waited already tells you nothing.

**Three middles.** For a lopsided curve they separate, in the order mode, median, mean, towards the long tail. Incomes and delays look like this, which is why their “average” misleads.

[Mean, median and mode pull apart](#lab:lab-skew)

[Nearly even](#set@lab-skew:s=0.1) [Lopsided](#set@lab-skew:s=0.9)

## Master's level

**Why the bell is everywhere.** Add $n$ independent effects of similar size and the total tends to a normal curve, whatever the shape of each. This is the central limit theorem. Thermal noise adds the motion of countless electrons.

**Sums.** Independent means add and variances add. Standard deviations do not. Two noise sources of 3 mV and 4 mV rms give 5 mV.

**Straight line changes.** If $Y=aX+b$, then $\mu_Y=a\mu_X+b$ and $\sigma_Y=\lvert a\rvert\sigma_X$. A normal stays normal. For any other $Y=g(X)$, use $f_Y(y)=\sum f_X(x)/\lvert g'(x)\rvert$ over every $x$ that gives $y$.

**Rayleigh and Rice.** The envelope of two independent zero-mean normals of equal variance is Rayleigh. With a steady component added it is Rician. These are the two standard fading models.

## PhD refresher

- Among densities with a given variance, the normal has the largest entropy, $\tfrac12\log_2(2\pi e\sigma^2)$. Among positive variables with a given mean, the exponential does. This is why Gaussian noise is the worst case for capacity.
- $Q(x)\le\tfrac12e^{-x^2/2}$ for $x\ge0$, and $Q(x)\approx\dfrac{e^{-x^2/2}}{x\sqrt{2\pi}}$ for large $x$.
- Berry–Esseen: the central limit error is of order $\rho/(\sigma^3\sqrt n)$ at the centre. Do not trust it far in the tails. Use Chernoff bounds there.
- The exponential is the only continuous distribution with no memory. Constant hazard rate is the flat part of the bathtub curve.

## Shortcuts

- **68, 95, 99.7.** Inside one, two and three σ.
- **$\mathrm{Var}=\mathrm E[X^2]-(\mathrm E X)^2$.** Mean of the square minus square of the mean. In circuits: AC power = total power − DC power.
- **Uniform from $a$ to $b$:** mean $(a+b)/2$, variance $(b-a)^2/12$. That 12 returns in quantisation noise.
- **Exponential:** mean = σ. Chance of outliving the mean 37%, twice the mean 13.5%.
- **Q-table in your head:** $Q(1)=0.16$, $Q(2)=0.023$, $Q(3)=0.0013$, $Q(4.26)=10^{-5}$.

## Worked example

A receiver decides "1" if the voltage is above 0.5 V. When a 0 is sent the voltage is only noise, normal with mean 0 and $\sigma=0.2$ V. How often is a 0 read as a 1?

1. Distance to the threshold: $z=\dfrac{0.5-0}{0.2}=2.5$ standard deviations.
2. The chance is $Q(2.5)=$ **0.0062**, about 1 in 161.

Halve the noise and $z$ becomes 5: the chance falls to about 3 in ten million.

## Practice

The time between failures is exponential with a mean of 4 years. A unit has already run 2 years. What is the chance it lasts at least 4 years more?

<details>
<summary>Show the answer</summary>

No memory: the 2 years do not matter. $P=e^{-4/4}=$ **0.368**.

[See it for one mean](#set:kind=exp;mu=4;a=4;b=12) The drawing stops at 12, so its area is a little less.

</details>

## Where people slip

- **Reading the height as a probability.** A density can be larger than 1. Only area is a chance.
- **Adding standard deviations.** Add variances, then take the root.
- **Mixing $\sigma$ and $\sigma^2$.** $N(0,4)$ usually means variance 4, so $\sigma=2$.
