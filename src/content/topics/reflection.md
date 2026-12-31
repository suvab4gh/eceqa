---
title: Reflection and refraction
section: 8
year: 3
goal: Why a straw looks broken in water, why glass sends back 4%, why sunglasses are polarised, and why a fibre leaks nothing. All from one demand, crests must meet at the surface.
needs: [plane-waves, transmission-line]
covers: [Reflection and refraction]
drawing: Crests of a wave meeting a boundary. Blue comes in, red goes back, green goes on. Below, how much power comes back at every angle.
story:
  - say: "Look at the boundary. Every blue crest there continues into a green one. They cannot tear apart. But in glass, crests are closer together. So the wave has to turn."
    set: { a: 40, n1: 1, n2: 1.5, pol: s }
  - say: "Go the other way, from glass into air. Now it bends away from the normal. Come in flatter, and it leaves flatter still."
    set: { a: 35, n1: 1.5, n2: 1, pol: s }
  - say: "Beyond 41.8° the crests on the surface are too close for any wave in air to match. Nothing can leave. All of it comes back."
    set: { a: 50, n1: 1.5, n2: 1, pol: s }
  - say: "At 56.3°, light polarised in the plane is not reflected at all. What does come back is purely the other kind. Sunglasses block exactly that."
    set: { a: 56, n1: 1, n2: 1.5, pol: p }
sources:
  - { kind: book, title: "Electromagnetics, Volume 2", by: "Steven W. Ellingson, Virginia Tech (free)", url: "https://doi.org/10.21061/electromagnetics-vol-2", use: "Chapter 5: normal and oblique incidence, Snell, Brewster, total reflection." }
  - { kind: book, title: "Electromagnetic Waves and Antennas", by: "Sophocles J. Orfanidis, Rutgers (free online)", url: "https://www.ece.rutgers.edu/~orfanidi/ewa", use: "Chapters 5 to 8: slabs, coatings and oblique incidence." }
---

## The idea

A row of soldiers marches from a road into mud, at a slant. Those who reach the mud first slow down first, and the whole row swings round. Nobody told it to turn. The row stays joined at the edge, and that is enough.

[Into glass](#set:a=40;n1=1;n2=1.5) [Out of glass](#set:a=35;n1=1.5;n2=1) [Trapped](#set:a=50;n1=1.5;n2=1) [No reflection](#set:a=56;n1=1;n2=1.5;pol=p)

## BTech level

**Crests must match along the surface,** so $k_x=\dfrac{2\pi n}\lambda\sin\theta$ is the same for all three waves:

$$\theta_r=\theta_i,\qquad\boxed{n_1\sin\theta_1=n_2\sin\theta_2}.$$

**How much comes back** then follows from the boundary conditions. At normal incidence:

$$\Gamma=\frac{\eta_2-\eta_1}{\eta_2+\eta_1}=\frac{n_1-n_2}{n_1+n_2},\qquad T=1+\Gamma,\qquad\text{power: }\lvert\Gamma\rvert^2.$$

It is the formula of a transmission line, letter for letter. Glass is a cable of 251 Ω joined to one of 377 Ω.

**At an angle** there are two cases:

$$\Gamma_s=\frac{n_1\cos\theta_1-n_2\cos\theta_2}{n_1\cos\theta_1+n_2\cos\theta_2},\qquad\Gamma_p=\frac{n_2\cos\theta_1-n_1\cos\theta_2}{n_2\cos\theta_1+n_1\cos\theta_2}.$$

- **Brewster:** $\Gamma_p=0$ at $\tan\theta_B=\dfrac{n_2}{n_1}$. Then reflected and refracted rays are at 90°. The electrons in the glass shake along the reflected ray, and nothing radiates off the end of a dipole.
- **Critical angle,** only from dense to thin: $\sin\theta_c=\dfrac{n_2}{n_1}$.

(Books differ in the sign of $\Gamma_p$. Here, a positive value means $H$ is not turned round.)

## Master's level

**Beyond the critical angle** the field does not stop at the surface. It fades within a fraction of a wavelength:

$$E\propto e^{-\alpha z},\qquad\alpha=\frac{2\pi}\lambda\sqrt{n_1^2\sin^2\theta_1-n_2^2}.$$

It carries no power away, *unless* a second glass comes near enough to catch it:

[Light through a gap it cannot enter](#lab:lab-evanescent)

[Touching](#set@lab-evanescent:a=50;n=1.5;g=0.05) [A third of a wavelength](#set@lab-evanescent:a=50;n=1.5;g=0.34) [One wavelength: gone](#set@lab-evanescent:a=50;n=1.5;g=1)

An electron crossing a thin oxide obeys the same equation. There it is called **tunnelling**.

**Coatings.** Put a film between. Two reflections now come back, one from each face. Make them equal and opposite:

[Choose a coating](#lab:lab-coating)

[Bare](#set@lab-coating:nf=1;d=0;ng=1.52) [Magnesium fluoride](#set@lab-coating:nf=1.38;d=100;ng=1.52) [Perfect index](#set@lab-coating:nf=1.23;d=112;ng=1.52) [Silicon cell](#set@lab-coating:nf=1.88;d=74;ng=3.5)

$$n_f=\sqrt{n_1n_2},\qquad d=\frac\lambda{4n_f}.$$

That is the **quarter-wave transformer**, $Z=\sqrt{Z_1Z_2}$, made of evaporated crystal. Many layers do the opposite: each adds a little reflection in step, and the stack becomes a mirror better than silver.

**Metal** has $\eta_2\approx0$, so $\Gamma\approx-1$. $E$ vanishes at the surface, $H$ doubles.

## PhD refresher

- $T_s=1+\Gamma_s$ is a ratio of fields. Power needs the change of beam width and index: $\dfrac{n_2\cos\theta_2}{n_1\cos\theta_1}\lvert T\rvert^2=1-\lvert\Gamma\rvert^2$.
- In total reflection $\Gamma=e^{j\phi(\theta)}$. The slope of φ shifts the beam along the surface (Goos–Hänchen), and the difference $\phi_p-\phi_s$ makes circular light in a Fresnel rhomb.
- Leontovich: on a good conductor $\mathbf E_t=Z_s\,\hat n\times\mathbf H$ with $Z_s=(1+j)/\sigma\delta$. There is no need to solve inside.
- A $p$-wave on a surface with $\epsilon_2<-\epsilon_1$ is bound to it: a surface plasmon, $k_{sp}=k_0\sqrt{\dfrac{\epsilon_1\epsilon_2}{\epsilon_1+\epsilon_2}}$. It is a pole of $\Gamma_p$, Brewster's angle a zero.
- Transfer matrices multiply layer by layer. A periodic stack has Bloch waves and a gap of relative width $\dfrac4\pi\arcsin\left\lvert\dfrac{n_1-n_2}{n_1+n_2}\right\rvert$.

## Shortcuts

- **Into denser: towards the normal.** Into thinner: away.
- **Air to glass: 4% back.** Air to silicon: 31%. In general $\left(\dfrac{n-1}{n+1}\right)^2$.
- **Brewster + refraction angle = 90°.**
- **Brewster from both sides:** the two angles add to 90°.
- **Critical is always larger than Brewster** on the same side.
- **$\sqrt{\epsilon_r}=n$** for ordinary, non-magnetic matter. $\epsilon_r=4$: $\Gamma=-\tfrac13$, 11% back.
- **Apparent depth** straight down = real depth ÷ n.

## Worked example

Light goes from glass ($n=1.5$) towards air. Find the critical angle, Brewster's angle and the reflection at normal incidence.

1. $\theta_c=\arcsin\dfrac1{1.5}=$ **41.8°**.
2. $\theta_B=\arctan\dfrac1{1.5}=$ **33.7°**.
3. $\left(\dfrac{0.5}{2.5}\right)^2=$ **4%**.

## Practice

A silicon solar cell ($n=3.5$) shall not reflect at 600 nm. How much does it reflect bare, and which film cures it?

<details>
<summary>Show the answer</summary>

Bare: $\left(\dfrac{2.5}{4.5}\right)^2=$ **30.9%**. Film: $n_f=\sqrt{3.5}=$ **1.87**, thickness $\dfrac{600}{4\times1.87}=$ **80 nm**. Silicon nitride comes close. That is why cells look blue: it fits red best and lets some blue go.

</details>

## Where people slip

- **Angles are measured from the normal,** not from the surface.
- **$T=1+\Gamma$ may exceed 1.** Field, not power. Into a thinner medium $E$ grows.
- **Total reflection from thin to dense** does not exist.
