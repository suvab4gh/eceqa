---
title: DTFT and DFT
section: 2
year: 3
goal: Every spectrum on a screen, from an oscilloscope to a phone's OFDM receiver, is a DFT. This page shows what it measures and the false peaks it can show.
needs: [fourier-transform, sampling]
covers: [DTFT, DFT]
drawing: Samples of a tone at the bottom. On top, their full spectrum as a smooth blue curve, and the red stems where the DFT looks at it.
story:
  - say: "Samples of a tone. The blue curve is their true spectrum, the DTFT. The red stems are the only places the DFT looks."
    set: { f: 0.25, n: 12, pad: "1", win: rect }
  - say: "This tone fits exactly 4 cycles into 16 samples. Every other stem lands on a zero, so you see one clean peak and its mirror."
    set: { f: 0.25, n: 16, pad: "1", win: rect }
  - say: "Shift the tone by half a bin. The stems now land on the side lobes, and one tone looks like many. This is leakage."
    set: { f: 0.28, n: 16, pad: "1", win: rect }
  - say: "Add zeros to the end. You get more stems on the same blue curve: a smoother picture, but no sharper."
    set: { f: 0.28, n: 16, pad: "4", win: rect }
  - say: "Take more real samples. Now the blue peak itself gets narrower. Only a longer look gives better resolution."
    set: { f: 0.28, n: 48, pad: "1", win: rect }
  - say: "A Hann window fades the record at both ends. The side lobes almost vanish, and the price is a wider main peak."
    set: { f: 0.28, n: 48, pad: "1", win: hann }
sources:
  - { kind: course, title: "Signals and Systems, lecture notes", by: "Alan V. Oppenheim, MIT", url: "https://ocw.mit.edu/courses/res-6-007-signals-and-systems-spring-2011/pages/lecture-notes", use: "The lectures on the discrete-time Fourier transform." }
  - { kind: book, title: "The Scientist and Engineer's Guide to Digital Signal Processing", by: "Steven W. Smith (free online)", url: "https://www.analog.com/en/content/scientist_engineers_guide/fca.html", use: "Chapters 8 to 12: the DFT, its uses and the FFT, almost without formulas." }
---

## The idea

The **DTFT** of a list of samples is a smooth curve: the answer at every frequency. A computer cannot store a curve, so the **DFT** works out $N$ evenly spaced points on it. Most surprises with FFT screens come from forgetting the curve between the points.

[A tone on a bin](#set:f=0.25;n=16;pad=1;win=rect) [Between bins](#set:f=0.28;n=16;pad=1;win=rect)

## BTech level

$$\text{DTFT: } X(e^{j\omega})=\sum_nx[n]e^{-j\omega n}\qquad\text{DFT: } X[k]=\sum_{n=0}^{N-1}x[n]\,e^{-j2\pi kn/N}$$

$$x[n]=\frac1N\sum_{k=0}^{N-1}X[k]\,e^{j2\pi kn/N}$$

- The DTFT repeats every $2\pi$. The DFT is the DTFT at $\omega=2\pi k/N$.
- Bin $k$ stands for the frequency $\dfrac{k f_s}N$. Bins above $N/2$ are the negative frequencies.
- For real $x$, $X[N-k]=X^*[k]$.
- $X[0]=\sum x[n]$. Parseval: $\sum\lvert x\rvert^2=\dfrac1N\sum\lvert X\rvert^2$.
- Applying the DFT twice gives $N\,x[-n]$: the signal backwards, $N$ times as large.

**Multiplying DFTs is circular convolution**: what runs off the end comes back at the start. To get the ordinary one from lengths $L$ and $M$, add zeros until $N\ge L+M-1$.

**Leakage.** A record is a slice of a longer signal. Slicing smears each tone into a $\dfrac{\sin(\omega N/2)}{\sin(\omega/2)}$ shape. If a whole number of cycles fits, the bins miss the side lobes. Otherwise they don't.

**Circular convolution, seen.** Work out the ordinary convolution, then wrap it onto a circle of N places. Red is what lands on top of the start.

[When does the tail wrap round?](#lab:lab-circular)

[N = 4](#set@lab-circular:n=4) [N = 6: enough room](#set@lab-circular:n=6)

## Master's level

**Resolution or just more points?** Two tones can be told apart when they are about $f_s/N$ apart, where $N$ counts *real* samples. Zero padding only draws the same curve more finely.

**Windows** trade width for side lobes:

| Window | Main lobe | Highest side lobe |
|---|---|---|
| none | $4\pi/N$ | −13 dB |
| Hann | $8\pi/N$ | −31 dB |
| Hamming | $8\pi/N$ | −43 dB |
| Blackman | $12\pi/N$ | −57 dB |

**FFT.** Split the sum into even and odd samples, $X[k]=E[k]+W_N^kO[k]$, and use each half twice. Repeating this takes about $\tfrac N2\log_2N$ multiplications instead of $N^2$.

**OFDM** sends one symbol per bin. A cyclic prefix makes the channel's convolution circular, so each bin is simply multiplied by one number.

## PhD refresher

- $\mathbf F/\sqrt N$ is unitary, with eigenvalues in $\{1,-1,j,-j\}$. It diagonalises every circulant matrix, which is the circular convolution theorem.
- A periodogram does not settle as $N$ grows: its variance stays near the square of the spectrum. Average segments (Welch) or use multitapers.
- Between bins, the best frequency estimate of a single tone comes from the peak of the zero-padded periodogram. It is the maximum likelihood estimate, with error variance near the Cramér–Rao bound $\propto1/N^3$.
- Lengths with no small factors still take $O(N\log N)$, by Bluestein or Rader.

## Shortcuts

- **Bin spacing = sampling rate ÷ N = 1 ÷ record time.** So only a longer recording separates close tones.
- **$X[0]$ is the sum. $X[N/2]$ is the sum with alternating signs.**
- **4-point by hand:** the twiddles are 1, −j, −1, j. No sines needed.
- **DFT of the DFT:** the signal backwards, times N.
- **Radix-2 count:** $\tfrac N2\log_2N$ multiplications, $N\log_2N$ additions.

## Worked example

A signal is sampled at 8 kHz and you take 256 samples. How far apart are the bins, and where does a 1 kHz tone show?

1. Spacing: $\dfrac{8000}{256}=$ **31.25 Hz**.
2. Bin: $\dfrac{1000}{31.25}=$ **32**, a whole number, so there is no leakage. Its mirror is at $256-32=224$.
3. To separate two tones 10 Hz apart you need about $\dfrac{8000}{10}=$ **800** samples, which is 0.1 s of signal.

For $N=1024$, the FFT needs about 5120 multiplications. The direct sum needs over a million.

## Practice

Find the 4-point DFT of $[1,2,3,4]$.

<details>
<summary>Show the answer</summary>

The factors are powers of $-j$.

- $X[0]=1+2+3+4=$ **10**
- $X[1]=1-2j-3+4j=$ **−2 + 2j**
- $X[2]=1-2+3-4=$ **−2**
- $X[3]=X^*[1]=$ **−2 − 2j**

Check: $\sum\lvert x\rvert^2=30$ and $\tfrac14(100+8+4+8)=30$.

</details>

## Where people slip

- **Zero padding for resolution.** It smooths the picture. It does not separate close tones.
- **Reading the upper half as high frequencies.** Those bins are the mirror image.
- **Circular convolution by accident.** Without enough zeros the tail wraps round and spoils the start.
