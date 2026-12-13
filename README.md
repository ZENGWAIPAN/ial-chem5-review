# IAL Chemistry Unit 5 Review · Reaction Notes

An interactive course for Pearson Edexcel IAL Chemistry students moving from Unit 4 into WCH15/01 or revising for the exam.

**[↓ Download latest version](https://github.com/ZENGWAIPAN/ial-chem5-review/releases/latest/download/ial-chem5-review.zip)** &nbsp; · &nbsp; [Release notes](https://github.com/ZENGWAIPAN/ial-chem5-review/releases/latest) &nbsp; · &nbsp; English · Works offline

![A zinc and copper cell beside a prediction about electron flow](docs/cell.png)

## Start after downloading

1. Extract the entire `ial-chem5-review.zip` archive. Open **`START_HERE.html`** in a modern browser with JavaScript enabled. No server, installation, account or key is needed.
2. Predict which metal supplies the electrons. Try **Reverse leads**, then **Connect a load**. What changes when the reading changes sign?
3. Choose **Start with the cell** for the first lesson. In **Past papers**, search for **June 2024 14c** to try a two-step redox comparison.

Open `print/index.html` for five one-page reviews and two original 105-minute mock papers with separate marking guides. The [first paper](print/Mock-1-Candidate.pdf) is also available here.

## What you can practise

Work through 42 lessons, six core practicals and 19 interactive activities across redox equilibria, transition metals, arenes, organic nitrogen and synthesis. The 240 original questions are separate from the mock papers and the 41 guided past-paper tasks. Each past-paper task has a new problem to try afterwards.

![A selected proton NMR singlet highlights two possible structures in lesson S03](docs/spectrum.png)

*In S03, select a peak and decide which structure it supports. A single signal may leave both candidates in play.*

## Run from source

Clone the repository or extract GitHub’s source archive. Use [Node.js](https://nodejs.org/en/download) 20 or later in the project root. The build uses only Node’s standard library.

```sh
node scripts/build.mjs
```

Open the generated `START_HERE.html`. For static hosting, serve the three generated files in `dist/` together. The course data is in `src/content/`, the interaction code in `src/js/` and the styling in `src/style/`.

```sh
node tests/release.cjs
node tests/chem.cjs
node tests/calculation.cjs
```

To assemble the learner ZIP after building, run `python scripts/package.py` with Python 3.10 or later. The PDF files in `print/` are the reviewed editions for this release. Editing a lesson does not regenerate those files.

## Sources and limits

- This is an independent resource for the [Pearson Edexcel qualification](https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/chemistry-2018.html). The [paper index](src/content/paper-index.txt) and [edition register](src/content/editions.json) identify each sitting, question and official document. Internet access is required to open Pearson’s originals.
- Use the supplied criteria to mark drawings and extended responses. The simulations support supervised school chemistry. No grade is predicted.
- Progress stays in the current browser. Moving the file or clearing browser data may separate you from your record. Use **Progress & backup → Download progress** first.

[Attribution and use](NOTICE.md)
