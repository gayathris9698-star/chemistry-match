/**
 * Phase 2: Chemistry Game Board Integration
 */
import { ELEMENTS } from "./elements.js";
import {
  drawChemistryBackground,
  drawMatchingAreas,
  drawPropertyChips,
  drawElementTray,
  drawLevelCompleteOverlay,
  drawTimeUpOverlay,
  drawBlockers,
} from "./board.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("status-text");
const scoreText = document.getElementById("score-text");
const timerText = document.getElementById("timer-text");
const restartBtn = document.getElementById("restart-btn");

const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;

const input = {
  mouseX: GAME_WIDTH / 2,
  mouseY: GAME_HEIGHT / 2,
  isMouseDown: false,
};

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const LEVEL_CONFIGS = {
  2: {
    targets: [
      { label: "Hydrogen", targetSymbol: "H", targetProperty: "Gas • Valence 1" },
      { label: "Oxygen", targetSymbol: "O", targetProperty: "Gas • Valence 2" },
      { label: "Iron", targetSymbol: "Fe", targetProperty: "Solid • Valence 3" },
    ],
    extraProperties: [],
  },
  3: {
    targets: [
      {
        label: "Carbon",
        targetSymbol: "C",
        targetProperty: "Solid • Mass 12.011",
      },
      {
        label: "Chlorine",
        targetSymbol: "Cl",
        targetProperty: "Gas • Mass 35.45",
      },
      {
        label: "Calcium",
        targetSymbol: "Ca",
        targetProperty: "Solid • Mass 40.078",
      },
    ],
    extraProperties: ["Solid • Mass 22.99"],
  },
  4: {
    targets: [
      { label: "Nitrogen", targetSymbol: "N", targetProperty: "Gas • Valence 3" },
      { label: "Sodium", targetSymbol: "Na", targetProperty: "Solid • Mass 22.99" },
      { label: "Magnesium", targetSymbol: "Mg", targetProperty: "Solid • Valence 2" },
      { label: "Gold", targetSymbol: "Au", targetProperty: "Solid • Mass 196.97" },
    ],
    extraProperties: [],
    timeLimit: 60,
  },
};

const nextLevelButton = { x: 380, y: 330, width: 200, height: 48 };

const blockers = [
  {
    x: 120,
    y: 234,
    baseY: 234,
    width: 110,
    height: 24,
    vx: 140,
    amplitude: 10,
    frequency: 3.2,
    phase: 0,
    label: "HAZARD",
    minLevel: 2,
  },
  {
    x: 640,
    y: 562,
    baseY: 562,
    width: 110,
    height: 24,
    vx: -170,
    amplitude: 8,
    frequency: 4.0,
    phase: Math.PI / 2,
    label: "BIO-BARRIER",
    minLevel: 2,
  },
  {
    x: 380,
    y: 340,
    baseY: 340,
    width: 124,
    height: 26,
    vx: 210,
    amplitude: 34,
    frequency: 2.6,
    phase: Math.PI,
    label: "ACID-SWEEP",
    minLevel: 3,
    pattern: "wave",
  },
  {
    x: 480,
    y: 380,
    baseY: 380,
    centerX: 480,
    centerY: 380,
    radiusX: 260,
    radiusY: 95,
    angularSpeed: 1.4,
    width: 120,
    height: 26,
    vx: 0,
    amplitude: 0,
    frequency: 0,
    phase: 0,
    label: "PLASMA-ORBIT",
    minLevel: 4,
    pattern: "orbit",
  },
];

function getActiveBlockers() {
  return blockers.filter((b) => currentLevel >= (b.minLevel || 2));
}

let currentLevel = 2;
let isLevelComplete = false;
let isTimeUp = false;
let timeRemaining = 0;
let level3Unlocked = false;
let matchingSlots = [];
let propertyChips = [];
let elementCards = [];

let lastDisplayedSecond = -1;

function updateTimerDisplay() {
  if (!timerText) return;
  if (LEVEL_CONFIGS[currentLevel]?.timeLimit) {
    const secs = Math.ceil(timeRemaining);
    if (secs === lastDisplayedSecond) return;
    lastDisplayedSecond = secs;
    timerText.textContent = `Time: ${secs}s`;
    timerText.style.color = secs <= 10 ? "#f87171" : "#fbbf24";
  } else {
    lastDisplayedSecond = -1;
    timerText.textContent = "";
  }
}

function initLevel(level = 2) {
  currentLevel = level;
  isLevelComplete = false;
  isTimeUp = false;
  levelMistakes = 0;
  accurateStreak = 0;
  selectedSymbol = null;
  selectedProperty = null;

  const config = LEVEL_CONFIGS[level] || LEVEL_CONFIGS[2];
  timeRemaining = config.timeLimit || 0;
  updateTimerDisplay();
  const targets = config.targets;
  const slotWidth = targets.length >= 4 ? 202 : 260;
  const slotGap = targets.length >= 4 ? 18 : 42;
  matchingSlots = targets.map((t, index) => ({
    x: 48 + index * (slotWidth + slotGap),
    y: 56,
    width: slotWidth,
    height: 132,
    label: t.label,
    targetSymbol: t.targetSymbol,
    targetProperty: t.targetProperty,
    symbolMatched: false,
    propertyMatched: false,
    feedback: null,
  }));

  const allProperties = [
    ...targets.map((t) => t.targetProperty),
    ...(config.extraProperties || []),
  ];
  const shuffledProperties = shuffleArray(allProperties);
  const chipWidth = allProperties.length > 3 ? 168 : 170;
  const chipGap = allProperties.length > 3 ? 12 : 20;
  propertyChips = shuffledProperties.map((label, index) => ({
    id: `p${index + 1}`,
    x: 150 + index * (chipWidth + chipGap),
    y: 194,
    width: chipWidth,
    height: 32,
    label,
  }));

  const targetSymbols = new Set(targets.map((t) => t.targetSymbol));
  const requiredElements = ELEMENTS.filter((el) => targetSymbols.has(el.symbol));
  const otherElements = shuffleArray(
    ELEMENTS.filter((el) => !targetSymbols.has(el.symbol))
  ).slice(0, 10 - requiredElements.length);
  const shuffledElements = shuffleArray([...requiredElements, ...otherElements]);
  elementCards = shuffledElements.map((element, index) => {
    const col = index % 5;
    const row = Math.floor(index / 5);
    const staggerX = level >= 3 && row === 1 ? 24 : 0;
    const staggerY = level >= 4 ? (index % 2 === 0 ? -6 : 6) : 0;
    return {
      x: 48 + col * 176 + staggerX,
      y: 268 + row * 156 + staggerY,
      width: 156,
      height: 138,
      element,
    };
  });

  updateScoreDisplay();
  if (statusText) {
    statusText.textContent = `Level ${currentLevel} — Match Name, Symbol & Property`;
  }
}

let selectedSymbol = null;
let selectedProperty = null;
let score = 0;
let incorrectAttempts = 0;
let levelMistakes = 0;
let accurateStreak = 0;
let elapsedTime = 0;
let lastTime = 0;

function updateScoreDisplay() {
  if (!scoreText) return;
  const completed = matchingSlots.filter(
    (s) => s.symbolMatched && s.propertyMatched
  ).length;
  scoreText.textContent = `Matches: ${completed}/${matchingSlots.length} | Mistakes: ${incorrectAttempts} | Score: ${score}`;
}

function getCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = GAME_WIDTH / rect.width;
  const scaleY = GAME_HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function isPointInRect(px, py, rect) {
  return (
    px >= rect.x &&
    px <= rect.x + rect.width &&
    py >= rect.y &&
    py <= rect.y + rect.height
  );
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function isCoveredByBlocker(rect) {
  return getActiveBlockers().some((blocker) => rectsOverlap(rect, blocker));
}

function updateStatusText(element) {
  if (!statusText) return;
  if (element) {
    statusText.textContent = `Selected: ${element.name} (${element.symbol}) — ${element.state}, Valence ${element.valence}`;
  } else {
    statusText.textContent = "Click an element card to select";
  }
}

function setupInput() {
  canvas.addEventListener("mousemove", (event) => {
    const pos = getCanvasCoords(event);
    input.mouseX = pos.x;
    input.mouseY = pos.y;
  });

  canvas.addEventListener("mousedown", (event) => {
    input.isMouseDown = true;
    const pos = getCanvasCoords(event);

    if (isTimeUp) {
      if (isPointInRect(pos.x, pos.y, nextLevelButton)) {
        initLevel(currentLevel);
      }
      return;
    }

    if (isLevelComplete) {
      if (isPointInRect(pos.x, pos.y, nextLevelButton)) {
        if (currentLevel >= 4) {
          score = 0;
          incorrectAttempts = 0;
          initLevel(2);
        } else {
          initLevel(currentLevel + 1);
        }
      }
      return;
    }

    let clickedCard = null;
    for (const card of elementCards) {
      if (isPointInRect(pos.x, pos.y, card)) {
        clickedCard = card;
        break;
      }
    }

    if (clickedCard) {
      if (isCoveredByBlocker(clickedCard)) {
        if (statusText) {
          statusText.textContent = "Blocked! Wait for the hazard to pass.";
        }
        return;
      }
      const clickedElement = clickedCard.element;
      selectedSymbol =
        selectedSymbol === clickedElement.symbol ? null : clickedElement.symbol;
      selectedProperty = null;
      updateStatusText(
        selectedSymbol ? clickedElement : null
      );
      return;
    }

    // Check if a property chip was clicked
    for (const chip of propertyChips) {
      if (isPointInRect(pos.x, pos.y, chip)) {
        if (isCoveredByBlocker(chip)) {
          if (statusText) {
            statusText.textContent = "Blocked! Wait for the hazard to pass.";
          }
          return;
        }
        selectedProperty =
          selectedProperty?.id === chip.id ? null : chip;
        selectedSymbol = null;
        if (statusText) {
          statusText.textContent = selectedProperty
            ? `Selected Property: ${selectedProperty.label}`
            : "Click a symbol or property to match";
        }
        return;
      }
    }

    // Check if a matching slot was clicked while a symbol or property is selected
    if (selectedSymbol || selectedProperty) {
      for (const slot of matchingSlots) {
        if (isPointInRect(pos.x, pos.y, slot)) {
          if (selectedSymbol && !slot.symbolMatched) {
            if (selectedSymbol === slot.targetSymbol) {
              slot.symbolMatched = true;
              slot.feedback = "correct";
              accurateStreak += 1;
              const streakBonus = accurateStreak >= 2 ? accurateStreak * 5 : 0;
              score += 10 + streakBonus;
              if (slot.propertyMatched) score += 20;
              if (statusText) {
                statusText.textContent =
                  streakBonus > 0
                    ? `Correct! +${10 + streakBonus} pts (${accurateStreak}x streak)`
                    : `Correct! Matched ${slot.label} symbol (${slot.targetSymbol})`;
              }
              selectedSymbol = null;
              updateScoreDisplay();
            } else {
              slot.feedback = "incorrect";
              incorrectAttempts += 1;
              levelMistakes += 1;
              accurateStreak = 0;
              score = Math.max(0, score - 2);
              if (statusText) {
                statusText.textContent = `Incorrect! ${selectedSymbol} is not ${slot.label}`;
              }
              updateScoreDisplay();
            }
          } else if (selectedProperty && !slot.propertyMatched) {
            if (selectedProperty.label === slot.targetProperty) {
              slot.propertyMatched = true;
              slot.feedback = "correct";
              accurateStreak += 1;
              const streakBonus = accurateStreak >= 2 ? accurateStreak * 5 : 0;
              score += 10 + streakBonus;
              if (slot.symbolMatched) score += 20;
              if (statusText) {
                statusText.textContent =
                  streakBonus > 0
                    ? `Correct! +${10 + streakBonus} pts (${accurateStreak}x streak)`
                    : `Correct! Matched ${slot.label} property`;
              }
              selectedProperty = null;
              updateScoreDisplay();
            } else {
              slot.feedback = "incorrect";
              incorrectAttempts += 1;
              levelMistakes += 1;
              accurateStreak = 0;
              score = Math.max(0, score - 2);
              if (statusText) {
                statusText.textContent = `Incorrect property for ${slot.label}`;
              }
              updateScoreDisplay();
            }
          }
          const allDone = matchingSlots.every(
            (s) => s.symbolMatched && s.propertyMatched
          );
          if (allDone) {
            isLevelComplete = true;
            if (levelMistakes === 0) {
              score += 50;
            }
            if (LEVEL_CONFIGS[currentLevel]?.timeLimit && timeRemaining > 0) {
              score += Math.ceil(timeRemaining) * 2;
            }
            updateScoreDisplay();
            if (currentLevel === 2) {
              level3Unlocked = true;
            }
          }
          break;
        }
      }
    }
  });

  window.addEventListener("mouseup", () => {
    input.isMouseDown = false;
  });
}

function update(dt) {
  elapsedTime += dt;

  if (LEVEL_CONFIGS[currentLevel]?.timeLimit && !isLevelComplete && !isTimeUp) {
    timeRemaining = Math.max(0, timeRemaining - dt);
    updateTimerDisplay();
    if (timeRemaining <= 0) {
      isTimeUp = true;
    }
  }

  const speedMultiplier = currentLevel >= 4 ? 1.35 : currentLevel === 3 ? 1.15 : 1;
  for (const blocker of getActiveBlockers()) {
    if (blocker.pattern === "orbit") {
      const angle = elapsedTime * blocker.angularSpeed + blocker.phase;
      blocker.x =
        blocker.centerX + Math.cos(angle) * blocker.radiusX - blocker.width / 2;
      blocker.y =
        blocker.centerY + Math.sin(angle) * blocker.radiusY - blocker.height / 2;
      continue;
    }

    blocker.x += blocker.vx * speedMultiplier * dt;
    blocker.y =
      blocker.baseY +
      Math.sin(elapsedTime * blocker.frequency + blocker.phase) *
        blocker.amplitude;

    if (blocker.x <= 24) {
      blocker.x = 24;
      blocker.vx = Math.abs(blocker.vx);
    } else if (blocker.x + blocker.width >= GAME_WIDTH - 24) {
      blocker.x = GAME_WIDTH - 24 - blocker.width;
      blocker.vx = -Math.abs(blocker.vx);
    }
  }
}

function render() {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  drawChemistryBackground(ctx, GAME_WIDTH, GAME_HEIGHT);
  drawMatchingAreas(ctx, matchingSlots);
  drawPropertyChips(ctx, propertyChips, selectedProperty?.id || null);
  drawElementTray(ctx, elementCards, selectedSymbol);
  drawBlockers(ctx, getActiveBlockers());

  if (isTimeUp) {
    drawTimeUpOverlay(
      ctx,
      GAME_WIDTH,
      GAME_HEIGHT,
      currentLevel,
      score,
      nextLevelButton
    );
  } else if (isLevelComplete) {
    const completed = matchingSlots.filter(
      (s) => s.symbolMatched && s.propertyMatched
    ).length;
    drawLevelCompleteOverlay(
      ctx,
      GAME_WIDTH,
      GAME_HEIGHT,
      currentLevel,
      score,
      incorrectAttempts,
      nextLevelButton,
      {
        completed,
        remaining: matchingSlots.length - completed,
        timeRemaining,
      }
    );
  }
}

function gameLoop(timestamp) {
  if (!lastTime) {
    lastTime = timestamp;
  }
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

function init() {
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      score = 0;
      incorrectAttempts = 0;
      initLevel(2);
    });
  }
  initLevel(2);
  setupInput();
  requestAnimationFrame(gameLoop);
}

init();
