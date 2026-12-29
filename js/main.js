/**
 * Phase 2: Chemistry Game Board Integration
 */
import { ELEMENTS } from "./elements.js";
import {
  drawChemistryBackground,
  drawMatchingAreas,
  drawPropertyChips,
  drawElementTray,
} from "./board.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("status-text");

const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;

const input = {
  mouseX: GAME_WIDTH / 2,
  mouseY: GAME_HEIGHT / 2,
  isMouseDown: false,
};

const matchingSlots = [
  {
    x: 48,
    y: 56,
    width: 260,
    height: 132,
    label: "Hydrogen",
    targetSymbol: "H",
    targetProperty: "Gas • Valence 1",
    symbolMatched: false,
    propertyMatched: false,
    feedback: null,
  },
  {
    x: 350,
    y: 56,
    width: 260,
    height: 132,
    label: "Oxygen",
    targetSymbol: "O",
    targetProperty: "Gas • Valence 2",
    symbolMatched: false,
    propertyMatched: false,
    feedback: null,
  },
  {
    x: 652,
    y: 56,
    width: 260,
    height: 132,
    label: "Iron",
    targetSymbol: "Fe",
    targetProperty: "Solid • Valence 3",
    symbolMatched: false,
    propertyMatched: false,
    feedback: null,
  },
];

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const PROPERTY_LABELS = [
  "Solid • Valence 3",
  "Gas • Valence 1",
  "Gas • Valence 2",
];

let propertyChips = [];
let elementCards = [];

function initLevel() {
  const shuffledProperties = shuffleArray(PROPERTY_LABELS);
  propertyChips = shuffledProperties.map((label, index) => ({
    id: `p${index + 1}`,
    x: 150 + index * 190,
    y: 194,
    width: 170,
    height: 32,
    label,
  }));

  const shuffledElements = shuffleArray(ELEMENTS);
  elementCards = shuffledElements.map((element, index) => {
    const col = index % 5;
    const row = Math.floor(index / 5);
    return {
      x: 48 + col * 176,
      y: 268 + row * 156,
      width: 156,
      height: 138,
      element,
    };
  });
}

let selectedSymbol = null;
let selectedProperty = null;
let lastTime = 0;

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

    let clickedElement = null;
    for (const card of elementCards) {
      if (isPointInRect(pos.x, pos.y, card)) {
        clickedElement = card.element;
        break;
      }
    }

    if (clickedElement) {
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
              if (statusText) {
                statusText.textContent = `Correct! Matched ${slot.label} symbol (${slot.targetSymbol})`;
              }
              selectedSymbol = null;
            } else {
              slot.feedback = "incorrect";
              if (statusText) {
                statusText.textContent = `Incorrect! ${selectedSymbol} is not ${slot.label}`;
              }
            }
          } else if (selectedProperty && !slot.propertyMatched) {
            if (selectedProperty.label === slot.targetProperty) {
              slot.propertyMatched = true;
              slot.feedback = "correct";
              if (statusText) {
                statusText.textContent = `Correct! Matched ${slot.label} property`;
              }
              selectedProperty = null;
            } else {
              slot.feedback = "incorrect";
              if (statusText) {
                statusText.textContent = `Incorrect property for ${slot.label}`;
              }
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

function update(_dt) {
  // Game state updates will be added in Phase 3
}

function render() {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  drawChemistryBackground(ctx, GAME_WIDTH, GAME_HEIGHT);
  drawMatchingAreas(ctx, matchingSlots);
  drawPropertyChips(ctx, propertyChips, selectedProperty?.id || null);
  drawElementTray(ctx, elementCards, selectedSymbol);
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
  initLevel();
  setupInput();
  updateStatusText(null);
  requestAnimationFrame(gameLoop);
}

init();
