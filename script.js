// AlgoLens: the interface is kept separate from the algorithm steps.
// Change the examples and category details in data.json.

const state = {
  original: [5, 2, 8, 1, 4],
  steps: [],
  currentStep: 0,
  timer: null,
  isPlaying: false,
  data: null,
  currentAlgorithm: null
};

const elements = {
  categoryGrid: document.querySelector("#categoryGrid"),
  algorithmSelect: document.querySelector("#algorithmSelect"),
  workspaceTitle: document.querySelector("#workspaceTitle"),
  workspaceSubtitle: document.querySelector("#workspaceSubtitle"),
  complexityStat: document.querySelector(".stats-row .stat-card:last-child strong"),
  codeFilename: document.querySelector("#codeFilename"),
  algorithmCode: document.querySelector("#algorithmCode"), 
  codeCurrentLine: document.querySelector("#codeCurrentLine"),
  codeExplanationTitle: document.querySelector("#codeExplanationTitle"),
  codeExplanationText: document.querySelector("#codeExplanationText"),
  arrayArea: document.querySelector("#arrayArea"),
  customInput: document.querySelector("#customInput"),
  presetSelect: document.querySelector("#presetSelect"),
  stageMessage: document.querySelector("#stageMessage"),
  stepCount: document.querySelector("#stepCount"),
  explanationNumber: document.querySelector("#explanationNumber"),
  explanationTitle: document.querySelector("#explanationTitle"),
  explanationText: document.querySelector("#explanationText"),
  stepList: document.querySelector("#stepList"),
  journeyProgress: document.querySelector("#journeyProgress"),
  comparisonStat: document.querySelector("#comparisonStat"),
  swapStat: document.querySelector("#swapStat"),
  lengthStat: document.querySelector("#lengthStat"),
  progressFill: document.querySelector("#progressFill"),
  playButton: document.querySelector("#playButton"),
  playIcon: document.querySelector("#playIcon"),
  playLabel: document.querySelector("#playLabel"),
  previousButton: document.querySelector("#previousButton"),
  nextButton: document.querySelector("#nextButton"),
  speedSelect: document.querySelector("#speedSelect")
};


async function loadAppData() {
  try {
    const response = await fetch("./data.json");

    if (!response.ok) {
      throw new Error("Could not load data.json");
    }

    state.data = await response.json();

    // Load category cards from JSON
    renderCategories(state.data.categories);
    renderPresets(state.data.presets);
    // Select the first algorithm from JSON
    state.currentAlgorithm = state.data.algorithms?.[0];
    
    if (!state.currentAlgorithm) {
      throw new Error("No algorithms found in data.json");
    }
   renderAlgorithmOptions(state.data.algorithms);
    // Update the workspace information
    renderAlgorithmInfo(state.currentAlgorithm);
    
renderAlgorithmCode(state.currentAlgorithm);   

    // Start with the default array
    startNewArray(state.original);

  } catch (error) {
    elements.categoryGrid.innerHTML =
      "<p class='load-error'>Couldn't load the app data. Please run this project with Live Server.</p>";

    console.error(error);
  }
}

function renderAlgorithmCode(algorithm) {
  elements.codeFilename.textContent = algorithm.code.filename;
  elements.algorithmCode.innerHTML = "";

  algorithm.code.lines.forEach((line) => {
    const lineElement = document.createElement("span");

    lineElement.className = "code-line";
    lineElement.dataset.line = line.number;

    const lineNumber = document.createElement("span");
    lineNumber.className = "line-number";
    lineNumber.textContent = line.number;

    const codeText = document.createElement("span");
    codeText.className = "code-text";

    // Highlight JavaScript keywords and booleans
    const parts = line.text.split(
      /(\bfunction\b|\bconst\b|\blet\b|\bfor\b|\bif\b|\breturn\b|\bbreak\b|\bfalse\b|\btrue\b)/
    );

    parts.forEach((part) => {
      const span = document.createElement("span");

      if (["function", "const", "let", "for", "if", "return", "break"].includes(part)) {
        span.className = "code-keyword";
      } else if (["true", "false"].includes(part)) {
        span.className = "code-boolean";
      }

      span.textContent = part;
      codeText.appendChild(span);
    });

    lineElement.appendChild(lineNumber);
    lineElement.appendChild(codeText);

    elements.algorithmCode.appendChild(lineElement);
  });
}


function renderCodeProgress(lineNumber) {
  // Find the corresponding line in data.json
  const codeLine = state.currentAlgorithm.code.lines.find(
    (line) => line.number === lineNumber
  );

  if (!codeLine) return;

  // Remove the previous highlight
  document.querySelectorAll(".code-line").forEach((line) => {
    line.classList.remove("active");
  });

  // Highlight the current source-code line
  const activeLine = elements.algorithmCode.querySelector(
    `[data-line="${lineNumber}"]`
  );

  if (activeLine) {
    activeLine.classList.add("active");
  }

  // Update the explanation panel
  elements.codeCurrentLine.textContent = `LINE ${lineNumber}`;
  elements.codeExplanationTitle.textContent = `Line ${lineNumber}`;
  elements.codeExplanationText.textContent = codeLine.explanation;
}

function renderAlgorithmInfo(algorithm) {
  elements.workspaceTitle.textContent =
    `${algorithm.name} playground`;

  elements.workspaceSubtitle.textContent =
    algorithm.description;

  elements.complexityStat.textContent =
    algorithm.complexity.worst;

  const quickFact = document.querySelector(".quick-fact p");

  quickFact.innerHTML =
    `<strong>Algorithm note</strong><br>${algorithm.description}`;
}


function handleAlgorithmChange() {
  const selectedId = elements.algorithmSelect.value;

  const selectedAlgorithm = state.data.algorithms.find(
    (algorithm) => algorithm.id === selectedId
  );

  if (!selectedAlgorithm || selectedAlgorithm.type !== "bubble-sort") {
    return;
  }

  stopPlaying();

  state.currentAlgorithm = selectedAlgorithm;

  renderAlgorithmInfo(selectedAlgorithm);
  renderAlgorithmCode(selectedAlgorithm);

  const example = selectedAlgorithm.examples?.[0] || state.original;

  startNewArray(example);
}


function renderCategories(categories) {
  elements.categoryGrid.innerHTML = categories.map((category) => {
    const isReady = category.status === "available";
    return `
      <button class="category-card ${isReady ? "" : "disabled"}" type="button"
        ${isReady ? 'data-target="workspace"' : 'disabled aria-disabled="true"'}>
        ${isReady ? "" : '<span class="coming-soon">COMING SOON</span>'}
        <span class="category-icon ${category.color}">${category.icon}</span>
        <h3>${category.title}</h3>
        <p>${category.description}</p>
        <span class="category-arrow">${isReady ? "↗" : "·"}</span>
      </button>
    `;
  }).join("");

  document.querySelectorAll(".category-card[data-target]").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelector("#workspace").scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll(".category-icon").forEach((icon) => {
    const colors = {
      blue: ["#e4f3ff", "#3c8fc9"],
      mint: ["#e2f6ed", "#4c9b79"],
      lavender: ["#eeeaff", "#8879c5"],
      peach: ["#fff0df", "#c58a4b"]
    };
    const card = icon.closest(".category-card");
    const category = categories.find((item) => item.title === card.querySelector("h3").textContent);
    if (category && colors[category.color]) {
      icon.style.background = colors[category.color][0];
      icon.style.color = colors[category.color][1];
    }
  });
}

function renderPresets(presets) {
  elements.presetSelect.innerHTML =
    '<option value="">Choose an example</option>';

  presets.forEach((preset, index) => {
    const option = document.createElement("option");

    option.value = index;
    option.textContent = preset.label;

    elements.presetSelect.appendChild(option);
  });
}

function renderAlgorithmOptions(algorithms) {
  elements.algorithmSelect.innerHTML = "";

  algorithms.forEach((algorithm) => {
    const option = document.createElement("option");

    option.value = algorithm.id;
    option.textContent = algorithm.name;

    // Only enable algorithms with an implemented visualizer
    if (algorithm.type !== "bubble-sort") {
      option.disabled = true;
      option.textContent += " (Coming soon)";
    }

    elements.algorithmSelect.appendChild(option);
  });
}

// Build a complete history first. Each step stores a snapshot of the array.
function createBubbleSortSteps(values) {
  const array = [...values];
  const steps = [{
    array: [...array],
     codeLine: 1,
    comparing: [],
    sorted: [],
    comparisons: 0,
    swaps: 0,
    title: "Ready to begin?",
    explanation: "We'll look at two neighbouring numbers. If the left number is bigger, they need to switch places.",
    message: "Your numbers are ready!"
  }];

  let comparisons = 0;
  let swaps = 0;
  let sortedFrom = array.length;

  for (let pass = 0; pass < array.length - 1; pass++) {
    let didSwap = false;

    for (let index = 0; index < array.length - pass - 1; index++) {
      comparisons++;
      const left = array[index];
      const right = array[index + 1];

      steps.push({
        array: [...array],
        codeLine: 6,
        comparing: [index, index + 1],
        sorted: Array.from({ length: pass }, (_, i) => array.length - 1 - i),
        comparisons,
        swaps,
        title: `Compare ${left} and ${right}`,
        explanation: left > right
          ? `${left} is bigger than ${right}. They are in the wrong order, so we'll swap their places.`
          : `${left} is already smaller than ${right}. These two are in the right order, so we can move on.`,
        message: left > right ? "These neighbours need to swap!" : "These neighbours are already in order."
      });

      if (left > right) {
        array[index] = right;
        array[index + 1] = left;
        swaps++;
        didSwap = true;

        steps.push({
          array: [...array],
          codeLine: 7,
          comparing: [index, index + 1],
          sorted: Array.from({ length: pass }, (_, i) => array.length - 1 - i),
          comparisons,
          swaps,
          title: "Look at them switch!",
          explanation: `${right} moves to the left and ${left} moves to the right. The bigger number is one step closer to the end.`,
          message: "Swap complete!"
        });
      } else {
        steps.push({
          array: [...array],
          comparing: [index, index + 1],
          codeLine: 6,
          sorted: Array.from({ length: pass }, (_, i) => array.length - 1 - i),
          comparisons,
          swaps,
          title: "No swap needed",
          explanation: "Nice! These values are already in the correct order. Let's check the next pair.",
          message: "Moving to the next pair..."
        });
      }
    }

    sortedFrom = array.length - pass - 1;
    if (!didSwap) break;
  }

  steps.push({
    array: [...array],
    codeLine: 13,
    comparing: [],
    sorted: Array.from({ length: array.length }, (_, i) => i),
    comparisons,
    swaps,
    title: "All sorted!",
    explanation: "Every number is in the right place. The biggest values have bubbled to the end, and the whole array is now sorted.",
    message: "You did it — the array is sorted!"
  });

  return steps;
}

function startNewArray(values) {
  stopPlaying();
  state.original = [...values];
  state.steps = createBubbleSortSteps(values);
  state.currentStep = 0;
  elements.customInput.value = values.join(", ");
  elements.lengthStat.textContent = values.length;
  renderCurrentStep();
}

function renderCurrentStep() {
  const step = state.steps[state.currentStep];
  if (!step) return;
    // Synchronize source-code highlighting with the current step
  renderCodeProgress(step.codeLine);
  elements.arrayArea.innerHTML = step.array.map((value, index) => {
    const isComparing = step.comparing.includes(index);
    const isSorted = step.sorted.includes(index);
    const height = 43 + (value / Math.max(...state.original)) * 68;
    const classes = [
      "array-item",
      isComparing ? "comparing" : "",
      isSorted ? "sorted" : ""
    ].filter(Boolean).join(" ");

    return `
      <div class="${classes}">
        <div class="array-tile" style="height:${height}px">${value}</div>
        <span class="array-index">index ${index}</span>
      </div>
    `;
  }).join("");

  elements.stageMessage.textContent = step.message;
  elements.stepCount.textContent = `Step ${state.currentStep} / ${state.steps.length - 1}`;
  elements.explanationNumber.textContent = String(state.currentStep + 1).padStart(2, "0");
  elements.explanationTitle.textContent = step.title;
  elements.explanationText.textContent = step.explanation;
  elements.comparisonStat.textContent = step.comparisons;
  elements.swapStat.textContent = step.swaps;
  elements.journeyProgress.textContent = `${state.currentStep} completed`;
  elements.progressFill.style.width = `${(state.currentStep / (state.steps.length - 1)) * 100}%`;

  renderStepList();
  updateControls();
}

function renderStepList() {
  const step = state.steps[state.currentStep];
  const listItems = [
    { title: "Look at neighbouring numbers", detail: "Compare a pair" },
    { title: "Swap if they're out of order", detail: "Put them in the right places" },
    { title: "Move along the array", detail: "Check the next pair" },
    { title: "Repeat until sorted", detail: "The biggest values bubble right" }
  ];

  let activeIndex = 0;
  if (step.title === "All sorted!") activeIndex = 3;
  else if (step.title === "Look at them switch!" || step.title === "No swap needed") activeIndex = 1;
  else if (step.comparisons > 1) activeIndex = 2;

  elements.stepList.innerHTML = listItems.map((item, index) => {
    const status = index < activeIndex ? "done" : index === activeIndex ? "active" : "";
    const marker = status === "done" ? "✓" : index + 1;
    return `<li class="${status}"><span class="step-bullet">${marker}</span><span>${item.title}</span></li>`;
  }).join("");
}

function updateControls() {
  elements.previousButton.disabled = state.currentStep === 0;
  elements.nextButton.disabled = state.currentStep === state.steps.length - 1;
  elements.playButton.disabled = state.currentStep === state.steps.length - 1 && !state.isPlaying;
  elements.playIcon.textContent = state.isPlaying ? "Ⅱ" : "▶";
  elements.playLabel.textContent = state.isPlaying ? "Pause" : "Play animation";
}

function nextStep() {
  if (state.currentStep < state.steps.length - 1) {
    state.currentStep++;
    renderCurrentStep();
  } else {
    stopPlaying();
  }
}

function previousStep() {
  stopPlaying();
  if (state.currentStep > 0) {
    state.currentStep--;
    renderCurrentStep();
  }
}

function stopPlaying() {
  if (state.timer) clearInterval(state.timer);
  state.timer = null;
  state.isPlaying = false;
  updateControls();
}

function togglePlay() {
  if (state.isPlaying) {
    stopPlaying();
    return;
  }

  if (state.currentStep === state.steps.length - 1) {
    state.currentStep = 0;
    renderCurrentStep();
  }

  state.isPlaying = true;
  updateControls();
  state.timer = setInterval(() => {
    if (state.currentStep >= state.steps.length - 1) {
      stopPlaying();
      return;
    }
    state.currentStep++;
    renderCurrentStep();
    state.isPlaying = true;
    updateControls();
  }, Number(elements.speedSelect.value));
}

function readCustomInput() {
  const rawValues = elements.customInput.value.split(",").map((value) => value.trim());
  const values = rawValues.map(Number);

  if (rawValues.some((value) => value === "") ||
      values.some((value) => !Number.isFinite(value) || !Number.isInteger(value))) {
    alert("Please enter whole numbers separated by commas.");
    return;
  }

  if (values.length < 2 || values.length > 10) {
    alert("Please enter between 2 and 10 numbers.");
    return;
  }

  startNewArray(values);
}

function shuffleArray() {
  const shuffled = [...state.original];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[i]];
  }
  startNewArray(shuffled);
}

document.querySelector("#applyInputButton").addEventListener("click", readCustomInput);
document.querySelector("#shuffleButton").addEventListener("click", shuffleArray);
document.querySelector("#resetButton").addEventListener("click", () => startNewArray(state.original));
elements.playButton.addEventListener("click", togglePlay);
elements.nextButton.addEventListener("click", nextStep);
elements.previousButton.addEventListener("click", previousStep);
elements.presetSelect.addEventListener("change", () => {
  const selectedIndex = elements.presetSelect.value;

  if (selectedIndex === "") return;

  const selectedPreset = state.data.presets[selectedIndex];

  startNewArray(selectedPreset.values);
});
elements.algorithmSelect.addEventListener(
  "change",
  handleAlgorithmChange
);
loadAppData();
