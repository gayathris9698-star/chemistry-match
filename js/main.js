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
  { x: 48, y: 66, width: 260, height: 150, label: "Water (H2O)", hint: "Drop H + O here" },
  { x: 350, y: 66, width: 260, height: 150, label: "Table Salt (NaCl)", hint: "Drop Na + Cl here" },
  { x: 652, y: 66, width: 260, height: 150, label: "Ammonia (NH3)", hint: "Drop N + H here" },
];

const elementCards = ELEMENTS.map((element, index) => ({
  x: 48 + index * 148,
  y: 384,
  width: 124,
  height: 150,
  element,
}));

let lastTime = 0;

function setupInput() {
  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = GAME_WIDTH / rect.width;
    const scaleY = GAME_HEIGHT / rect.height;
    input.mouseX = (event.clientX - rect.left) * scaleX;
    input.mouseY = (event.clientY - rect.top) * scaleY;
  });

  canvas.addEventListener("mousedown", () => {
    input.isMouseDown = true;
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
  drawElementTray(ctx, elementCards);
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
  if (statusText) {
    statusText.textContent = "Game Board Ready";
  }
  requestAnimationFrame(gameLoop);
}

init();
