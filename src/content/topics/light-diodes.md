---
title: Zener, LED, photodiode and solar cell
section: 3
year: 2
goal: One junction, four jobs. It can hold a voltage steady, make light, measure light, or turn light into power, depending on where on its curve you use it.
needs: [pn-junction, energy-bands]
covers: [Zener diode, LED, Photodiode, Solar cell]
drawing: The current–voltage curve of a junction with the present working point on it. Choose one of four devices. The second plot shows what you get out of it, such as power, colour or a steady voltage.
story:
  - say: "Light on a junction makes pairs of carriers, and the junction's field pulls them apart. The whole curve slides down by the light's current."
    set: { dev: solar, sun: 40, r: 16 }
  - say: "In the green corner, voltage is positive and current is negative: the device gives power instead of taking it. That is a solar cell."
    set: { dev: solar, sun: 100, r: 16 }
  - say: "Use the same junction with reverse bias and it becomes a light meter. The current follows the light and hardly cares about the voltage."
    set: { dev: photo, sun: 60, vr: 5 }
  - say: "Push current forward and it works backwards: carriers fall across the gap and give light. The gap sets the colour."
    set: { dev: led, eg: 1.97 }
  - say: "Drive it far into reverse and it breaks down, at a very steady voltage and without damage. A Zener uses that to hold a supply still."
    set: { dev: zener, vs: 12, rl: 500 }
sources:
  - { kind: book, title: "Modern Semiconductor Devices for Integrated Circuits", by: "Chenming Hu, UC Berkeley (free online)", url: "https://www.chu.berkeley.edu/modern-semiconductor-devices-for-integrated-circuits-chenming-calvin-hu-2010", use: "Chapter 4 covers breakdown, solar cells, LEDs, lasers and photodiodes." }
  - { kind: book, title: "Principles of Semiconductor Devices", by: "Bart Van Zeghbroeck, University of Colorado (free online)", url: "https://truenano.com/PSD20/contents/table%20of%20contents.pdf", use: "More on optoelectronic devices and breakdown." }
---

## The idea

Every p-n junction can swap light and carriers in both directions. What you call it depends only on which part of its curve you sit on.

| Corner of the curve | Name | Energy goes |
|---|---|---|
| forward voltage, forward current | LED | electrical → light |
| forward voltage, reverse current | solar cell | light → electrical |
| reverse voltage, light present | photodiode | light → signal |
| far reverse voltage | Zener | held at breakdown |

[Solar](#set:dev=solar;sun=100;r=16) [Photodiode](#set:dev=photo;sun=60;vr=5) [LED](#set:dev=led;eg=1.97) [Zener](#set:dev=zener;vs=12;rl=500)

## BTech level

**With light,** $I=I_0\left(e^{V/V_T}-1\right)-I_L$.

**Solar cell.** Short circuit gives $I_{sc}=I_L$. Open circuit gives

$$V_{oc}=V_T\ln\left(\frac{I_L}{I_0}+1\right),\qquad FF=\frac{P_{max}}{V_{oc}I_{sc}},\qquad\eta=\frac{FF\,V_{oc}I_{sc}}{P_{light}}.$$

**Photodiode.** Responsivity is amps per watt of light:

$$R=\frac{\eta q\lambda}{hc}=\eta\,\frac{\lambda(\mu\text{m})}{1.24}.$$

It rises with wavelength, because each longer photon carries less energy, so a watt holds more of them. At the gap it drops to nothing. Reverse bias widens the depletion region: more light caught, less capacitance, more speed.

**LED.** Colour $\lambda=\dfrac{1240}{E_g}$ nm. It needs a direct gap. Always add a series resistor, $R=\dfrac{V_{supply}-V_F}{I}$.

**Zener.** Below about 5 V the cause is tunnelling through a very thin barrier, and $V_Z$ falls with temperature. Above about 6 V it is avalanche, and $V_Z$ rises. Near 5.6 V the two cancel. As a regulator with series resistor $R_S$:

$$I_Z=\frac{V_S-V_Z}{R_S}-\frac{V_Z}{R_L}.$$

It regulates only while $I_Z$ stays positive.

## Master's level

**Why open-circuit voltage hardly moves with light.** It goes as the logarithm. Ten times less light costs only 60 mV, while the current falls tenfold. So a cloudy day hurts current, not voltage.

**Choosing the gap.** A small gap catches more photons, but each gives few volts. A large gap gives more volts to fewer photons. Somewhere between is a best value.

[Which band gap makes the best solar cell?](#lab:lab-best-gap)

[Germanium](#set@lab-best-gap:g=0.66) [Silicon](#set@lab-best-gap:g=1.12) [GaAs](#set@lab-best-gap:g=1.42) [Too wide](#set@lab-best-gap:g=2.3)

The red area is why stacked cells exist. Put a wide-gap cell on top, let it take the blue photons at a high voltage, and pass the rest to a narrow-gap cell below.

**Avalanche photodiode.** Near breakdown each carrier knocks others loose, multiplying the signal by $M$, and the noise by a little more.

**Speed of a photodiode** is limited by $RC$ and by the time to cross the depletion region. Making the region wide lowers $C$ but lengthens the trip, so there is a best width. A PIN diode sets it with an undoped layer.

## PhD refresher

- Shockley–Queisser: the best single-junction efficiency follows from detailed balance alone. A perfect absorber must also emit, and that emission sets $I_0$. The lab above uses it, with a 5778 K black body as the sun. The real solar spectrum gives nearly 34% near 1.34 eV.
- So a good solar cell must be a good LED: $V_{oc}=V_{oc}^{ideal}+V_T\ln(\text{external luminescence yield})$.
- LED droop: recombination goes as $An+Bn^2+Cn^3$. The Auger term $C$ wins at high current, so efficiency falls.
- Excess noise of an avalanche diode: $F=kM+(1-k)(2-1/M)$, with $k$ the ratio of ionisation rates. Silicon's small $k$ makes it quiet.

## Shortcuts

- **1240.** Gap in eV times wavelength in nm. Keep this one number and every colour question is one division.
- **Fourth quadrant means it gives power.** If $V$ and $I$ have opposite signs, energy comes out.
- **Fill factor** of a good silicon cell is about 0.8. If your answer is above 0.9 or below 0.6, check it.
- **LED forward voltage** is roughly the gap in volts: red about 1.9 V, blue about 3 V. Same reason as the colour.
- **Best solar load** is about $V_{oc}/I_{sc}$, a little less.

## Worked example

A solar cell has $I_L=35$ mA and $I_0=10^{-12}$ A at 300 K. Find $V_{oc}$ and the largest power.

1. $V_{oc}=0.02585\ln\left(\dfrac{0.035}{10^{-12}}\right)=$ **0.628 V**.
2. Setting $\dfrac{d(VI)}{dV}=0$ gives $V_m\approx0.548$ V, where the current is 33.4 mA.
3. $P_{max}=$ **18.3 mW**, and $FF=\dfrac{18.3}{0.628\times35}=$ **0.833**.

[See the best point](#set:dev=solar;sun=100;r=16)

## Practice

A silicon photodiode turns 80% of 850 nm photons into carriers. What current does 10 µW of light give?

<details>
<summary>Show the answer</summary>

$R=0.8\times\dfrac{0.85}{1.24}=0.548$ A/W, so the current is **5.48 µA**.

</details>

## Where people slip

- **Drawing the solar current as positive.** With the usual diode directions it is negative. That minus sign is the power coming out.
- **Expecting silicon LEDs.** Its gap is indirect. Silicon detects light well and emits it badly.
- **Checking a Zener circuit only at full load.** The Zener gets hottest when the load is *removed*, because it then takes all the current.
