# Contributing

## Fix a mistake

Lessons are plain text in `src/content/topics/`. Edit the file, run `npm test`, and open a pull request. If you change a printed answer, the test will ask you to change its calculation in `tests/lessons.test.mjs` too. That is on purpose.

Say where the right version comes from: a textbook page, a paper, or a calculation.

## Write a lesson

Every syllabus topic has a lesson, so first check whether an existing one should grow instead. A new lesson needs two files with the same name, one entry in `src/data/guesses.json` (right answer first), and at least one reason in `src/data/links.json`.

**1. The text, `src/content/topics/your-topic.md`.** Copy an existing lesson and keep its headings: The idea, BTech level, Master's level, PhD refresher, Shortcuts, Worked example, Practice, Where people slip.

- `goal` says in one line what the topic is *for*.
- `covers` lists the syllabus topics it teaches, spelt as in `src/data/syllabus.json`. List only what the lesson really explains.
- `story` is 3 to 6 steps. Each step shows one thing. `set` moves the controls, `view` moves the camera.
- `[Try it](#set:va=-5;na=1e17)` in the text makes a button that moves the drawing.
- `[Title](#lab:lab-name)` on a line of its own puts a small drawing, `src/viz/lab-name.js`, into the text.
- Maths goes between dollar signs: `$V_{bi}$`, or `$$...$$` on a line of its own.

**2. The drawing, `src/viz/your-topic.js`.** The top of `src/viz/lib/stage.js` explains the format. `sampling.js` is the shortest 2D example, and `antenna-array.js` a short 3D one.

- Use the colours in `src/viz/lib/colors.js` with their meanings: blue for electrons and inputs, red for holes and outputs, amber for "look here".
- Never let colour alone carry the meaning. Add a label.
- Use 3D only if the third dimension means something.

**3. The physics.** Put real formulas in `core/*.cpp`, not in the drawing, and test them in `tests/core.test.mjs` against something independent: a numerical integral, a simulation, an exact special case. Then run `npm run core`.

**4. The checks.** Add every answer you print to `CLAIMS` in `tests/lessons.test.mjs`. For a past GATE question, add its solution to `GATE`, and compare it with the official key.

## Sources

Link only to things that are free and legal: the author's own copy, a university, a publisher's open edition, or an official exam archive. Do not link to pirate libraries. Describe past exam questions in your own words, and link to the official paper.

## Style

Write for someone meeting the idea for the first time. Short sentences, ordinary words, and one idea in each paragraph. Say why a thing matters before you say what it is called.
