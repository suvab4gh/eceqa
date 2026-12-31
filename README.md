# eceqa

Interactive drawings for electronics and communication engineering, from first year to PhD. It follows the official [GATE 2027 EC syllabus](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/EC_GATE2027_Syllabus.pdf).

**70 lessons cover all 185 syllabus topics.** Each one has:

- a question to guess before you read,
- a main drawing you can move, with a guided story, and smaller ones inside the text,
- text at three levels: BTech, Master's and a PhD refresher,
- shortcuts, a worked example, practice, and the usual mistakes,
- links to related topics, each with the reason,
- free sources. Some also have past GATE questions.

The home page sends a sound through a whole signal chain that you can spoil and hear. The Connections page shows 14 ideas that return under different names. Progress stays in the reader's browser: no accounts, no tracking.

## Run it

You need [Node.js](https://nodejs.org) 22.23.4 or newer.

```
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:4321.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site on your computer and updates it as you edit |
| `npm test` | Recomputes the printed answers and checks the lessons |
| `npm run build` | Makes the finished site in `dist/` |
| `npm run links` | Checks that every outside link still works |
| `npm run core` | Rebuilds the C++ core. Needs [LLVM](https://releases.llvm.org) (clang and wasm-ld), and only after you change a `.cpp` file |

`npm install` may report security warnings in `svgo` and the packages it uses. Astro uses that tool only while building the site; it is not part of what visitors download. Do not run `npm audit fix --force`: it would replace Astro with a much older version.

## What is where

```
core/                  the physics and maths, in C++
src/core/              the same, compiled to WebAssembly, and its loader
src/content/topics/    the lessons, one Markdown file each
src/viz/               the drawings, one JavaScript file each (three.js)
src/viz/lib/           shared parts: controls, story player, plots, 3D setup
src/data/              the syllabus, GATE paper links, guesses, and the links between topics
src/home/              the signal chain on the home page
src/study.js           the reader's progress and when questions come back
src/pages/             the pages
tests/                 the checks
```

A lesson and its drawing have the same name: `mosfet.md` and `mosfet.js`.

## Put it online

**GitHub.** Create an empty repository, put its address in `src/site.js` (this turns on the "report a mistake" and "edit this page" links), then run in this folder:

```
git init -b main
git add .
git commit -m "First version"
git remote add origin https://github.com/YOUR-NAME/eceqa.git
git push -u origin main
```

**Vercel.** Choose Add New, then Project, import the repository and press Deploy. `vercel.json` already holds the settings. Every push to `main` then tests, builds and publishes the site. If a test fails, the old version stays online.

Any other static host works too: run `npm run build` and serve `dist/`.

## Help

Corrections are the most useful thing you can give. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

Code: [MIT](LICENSE). Lessons, in `src/content/`: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Not connected with GATE or any IIT.
