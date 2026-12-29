/**
 * Phase 2: Chemistry Game Board Integration
 */
import { ELEMENTS } from "./elements.js";
import {
  drawChemistryBackground,
  drawMatchingAreas,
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
    y: 66,
    width: 260,
    height: 150,
    label: "Hydrogen",
    hint: "Gas • Valence 1 • Mass 1.008",
    targetSymbol: "H",
    matched: false,
    feedback: null,
  },
  {
    x: 350,
    y: 66,
    width: 260,
    height: 150,
    label: "Oxygen",
    hint: "Gas • Valence 2 • Mass 15.999",
    targetSymbol: "O",
    matched: false,
    feedback: null,
  },
  {
    x: 652,
    y: 66,
    width: 260,
    height: 150,
    label: "Sodium",
    hint: "Solid • Valence 1 • Mass 22.99",
    targetSymbol: "Na",
    matched: false,
    feedback: null,
  },
];

const elementCards = ELEMENTS.map((element, index) => {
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

let selectedSymbol = null;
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
      updateStatusText(
        selectedSymbol ? clickedElement : null
      );
      return;
    }

    // Check if a matching slot was clicked while an element is selected
    if (selectedSymbol) {
      for (const slot of matchingSlots) {
        if (!slot.matched && isPointInRect(pos.x, pos.y, slot)) {
          if (selectedSymbol === slot.targetSymbol) {
            slot.matched = true;
            slot.feedback = "correct";
            if (statusText) {
              statusText.textContent = `Correct! Matched ${slot.label} (${slot.targetSymbol})`;
            }
            selectedSymbol = null;
          } else {
            slot.feedback = "incorrect";
            if (statusText) {
              statusText.textContent = `Incorrect! ${selectedSymbol} does not match ${slot.label}`;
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
  setupInput();
  updateStatusText(null);
  requestAnimationFrame(gameLoop);
}

init();
