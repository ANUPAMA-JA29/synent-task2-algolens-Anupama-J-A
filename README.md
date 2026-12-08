# AlgoLens

A friendly algorithm playground built with plain HTML, CSS and JavaScript.

The goal is simple: make algorithms easier to understand by letting people watch each step, try their own inputs, and follow a plain-language explanation.

## Run it locally

This project loads `data.json` with `fetch()`, so open it through a local server instead of double-clicking `index.html`.

1. Open this folder in Visual Studio Code.
2. Install the **Live Server** extension if you don't already have it.
3. Right-click `index.html`.
4. Choose **Open with Live Server**.

## What's included right now

- A light blue, friendly algorithm explorer.
- A working Bubble Sort visualizer.
- Custom number input (2–10 whole numbers).
- Shuffle, restart, play, pause, previous and next controls.
- Slow, normal and fast animation speeds.
- Animated comparison and swap states.
- Step-by-step explanations and operation counts.
- Responsive layout for mobile and desktop.

Searching, trees and graphs are shown as upcoming areas. Their actual visualizers will be added in later stages.

## Project structure

```text
algolens/
├── index.html
├── style.css
├── script.js
├── data.json
└── README.md
```

- `index.html` contains the page structure.
- `style.css` contains all layout, colors, responsive rules and animation styles.
- `script.js` contains the Bubble Sort logic and interface interactions.
- `data.json` contains category details, example inputs and algorithm information.

## Update content later

Edit `data.json` to change category names, descriptions, colors, preset examples and algorithm copy. Keep algorithm execution logic in `script.js`, rather than putting code inside JSON.

## Next features

1. Linear Search and Binary Search visualizers.
2. More detailed step history and pseudocode highlighting.
3. Tree insertion, traversal and AVL rotations.
4. Graph traversal and pathfinding.
