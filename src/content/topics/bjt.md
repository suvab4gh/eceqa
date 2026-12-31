---
title: The bipolar transistor
section: 3
year: 2
goal: A tiny base current steers a large collector current. This page shows where the gain comes from, and why a thin base is the whole secret.
needs: [pn-junction, carrier-transport]
covers: [BJT]
drawing: A cut through an npn transistor, showing how many electrons there are across the base and how few holes go the other way. Below, the collector current against collector voltage, with a dot at the present point.
story:
  - say: "The emitter pours electrons into the thin base. The blue line shows them: many at the emitter side, none at the collector side."
    set: { vbe: 0.7, vce: 3, w: 0.5 }
  - say: "Electrons slide down that slope. A steeper slope means more current. At the bottom the collector's field sweeps them away."
    set: { vbe: 0.72, vce: 3, w: 0.5 }
  - say: "Make the base thinner. Same height, shorter distance, steeper slope: more collector current for the same base current."
    set: { vbe: 0.7, vce: 3, w: 0.25 }
  - say: "Raise the collector voltage. The grey strip eats into the base and the slope gets a little steeper. The flat curves tilt: this is the Early effect."
    set: { vbe: 0.7, vce: 10, w: 0.5 }
  - say: "Drop the collector voltage below about 0.2 V. Now the collector injects electrons as well, the slope flattens and the current collapses. Saturation."
    set: { vbe: 0.7, vce: 0.05, w: 0.5 }
sources:
  - { kind: book, title: "Modern Semiconductor Devices for Integrated Circuits", by: "Chenming Hu, UC Berkeley (free online)", url: "https://www.chu.berkeley.edu/modern-semiconductor-devices-for-integrated-circuits-chenming-calvin-hu-2010", use: "Chapter 8 is all about the bipolar transistor." }
  - { kind: notes, title: "6.012 lecture notes", by: "MIT", url: "https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/pages/lecture-notes", use: "Lectures 15 to 18: operation, regions and the small-signal model." }
---

## The idea

Two junctions share one very thin middle layer, the **base**. Forward bias the first junction and electrons flood into the base. The base is so thin that nearly all of them reach the far side before they find a hole. There the second junction, reverse biased, sweeps them into the collector.

The base needs only a small current, to replace the few holes that are lost. That small current controls the big one.

[Normal](#set:vbe=0.7;vce=3;w=0.5) [Thinner base](#set:vbe=0.7;vce=3;w=0.25) [Saturated](#set:vbe=0.7;vce=0.05;w=0.5)

## BTech level

$$I_C=I_S\,e^{V_{BE}/V_T},\qquad I_B=\frac{I_C}\beta,\qquad I_E=I_C+I_B,\qquad\alpha=\frac{I_C}{I_E}=\frac\beta{\beta+1}$$

| Mode | Base–emitter | Base–collector | Use |
|---|---|---|---|
| Cut-off | reverse | reverse | switch off |
| Active | forward | reverse | amplifier |
| Saturation | forward | forward | switch on, $V_{CE}\approx0.2$ V |
| Reverse active | reverse | forward | rarely used |

**Bias a circuit in three steps:** guess *active* with $V_{BE}=0.7$ V, find $I_B$, $I_C=\beta I_B$ and $V_{CE}$. If $V_{CE}$ comes out below 0.2 V, the guess was wrong: it is saturated, so set $V_{CE}=0.2$ V and start again.

**Small signals** at a collector current $I_C$:

$$g_m=\frac{I_C}{V_T},\qquad r_\pi=\frac\beta{g_m},\qquad r_o=\frac{V_A}{I_C}.$$

## Master's level

The collector current is electron diffusion across the neutral base of width $W_B$:

$$I_C=\frac{qA\,D_n\,n_i^2}{N_BW_B}\,e^{V_{BE}/V_T}.$$

The base current is mostly holes injected backwards into the emitter. Their ratio is

$$\beta=\frac{D_n}{D_p}\cdot\frac{N_E}{N_B}\cdot\frac{W_E}{W_B}.$$

So dope the emitter heavily, and keep the base light and thin. (Recombination in the base adds a term $W_B^2/2L_n^2$ to $1/\beta$. In modern devices it is small.)

**Early effect.** A larger $V_{CB}$ widens the depletion region, $W_B$ shrinks and $I_C$ rises. Extended backwards, all the curves meet near $-V_A$.

**Speed.** $f_T=\dfrac{g_m}{2\pi(C_\pi+C_\mu)}$. At high current it is limited by the base transit time $\tau_B=\dfrac{W_B^2}{2D_n}$.

**BJT or MOSFET?** For the same current a BJT gives far more $g_m$: $I_C/V_T$ against $2I_D/V_{ov}$. A MOSFET needs no steady gate current and packs tighter.

**Two transistors from one bag can differ threefold in β.** A bias that depends on β is a lottery. An emitter resistor senses the current and corrects it.

[Why nobody biases with one base resistor](#lab:lab-bias)

[One resistor, β = 100](#set@lab-bias:m=one;b=100) [β = 250: saturated](#set@lab-bias:m=one;b=250) [Emitter resistor, β = 250](#set@lab-bias:m=four;b=250)

## PhD refresher

- Moll–Ross: $J_C=\dfrac{qn_i^2e^{V_{BE}/V_T}}{\int_0^{W_B}\frac{N_B}{D_n}dx}$. Only the Gummel number, the integrated base doping, matters.
- A SiGe base narrows the gap by $\Delta E_g$ and multiplies $\beta$ by about $e^{\Delta E_g/kT}$. Designers spend that on a more heavily doped base, for low base resistance and high $f_{max}$.
- Kirk effect: at high current density the collector's space charge is cancelled and the base pushes out. $f_T$ and $\beta$ fall.
- $V_{BE}$ falls by about 2 mV/K at constant current, while $\Delta V_{BE}=V_T\ln m$ rises. Adding them in the right proportion gives the 1.2 V bandgap reference.

## Shortcuts

- **gm = 40 × IC.** 1 mA gives about 40 mS. Nothing about the transistor itself matters.
- **re = 25 mV ÷ IC** is the resistance looking into the emitter. **From the base,** everything in the emitter looks β+1 times larger. **From the emitter,** everything in the base looks β+1 times smaller.
- **CE:** gain −gmR. **CC:** gain 1, low output resistance. **CB:** gain +gmR, low input resistance.
- **Quick saturation test:** if β·IB is more than the collector circuit can supply, it is saturated.
- **Emitter resistor:** gain is about RC ÷ RE.

## Worked example

In the drawing $D_n/D_p=5$, $N_E/N_B=100$, $W_E=0.25$ µm and $W_B=0.5$ µm. Find $\beta$. Then find the small-signal values at $I_C=1$ mA for a transistor with $\beta=100$ and $V_A=50$ V.

1. $\beta=5\times100\times\dfrac{0.25}{0.5}=$ **250**.
2. $g_m=\dfrac{1\text{ mA}}{25.85\text{ mV}}=$ **38.7 mS**.
3. $r_\pi=\dfrac{100}{0.0387}=$ **2.59 kΩ** (using $V_T=25.85$ mV), and $r_o=\dfrac{50}{1\text{ mA}}=50$ kΩ.
4. The most voltage gain one transistor can give is $g_mr_o=\dfrac{V_A}{V_T}=$ **1934**, whatever the current.

## Practice

$V_{CC}=10$ V. The base is fed from it through 930 kΩ, and the collector through 5 kΩ. The emitter is grounded and $\beta=100$. Find $I_C$ and $V_{CE}$. What happens if $\beta$ is 250?

<details>
<summary>Show the answer</summary>

$I_B=\dfrac{10-0.7}{930\text{ k}}=10$ µA, $I_C=1$ mA, $V_{CE}=10-5=$ **5 V**. Active, as guessed.

With $\beta=250$, $I_C$ would be 2.5 mA and $V_{CE}=-2.5$ V, which cannot be. The transistor is **saturated**, with $V_{CE}\approx0.2$ V and $I_C\approx1.96$ mA. This is why nobody biases with a single base resistor.

</details>

## Where people slip

- **Saturation means the opposite in a MOSFET.** A saturated BJT is a closed switch. A saturated MOSFET is an amplifier.
- **Using $I_C=\beta I_B$ in saturation.** There $I_C<\beta I_B$.
- **"Two diodes back to back make a transistor."** Without a shared thin base nothing gets across.
