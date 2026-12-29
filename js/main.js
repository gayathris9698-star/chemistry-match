/**
 * Phase 1: Canvas Game Environment Initialization
 */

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

let lastTime = 0;
let elapsedTime = 0;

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

function drawGrid() {
  const gridSize = 40;
  ctx.strokeStyle = "rgba(51, 65, 85, 0.35)";
  ctx.lineWidth = 1;

  for (let x = 0; x <= GAME_WIDTH; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GAME_HEIGHT);
    ctx.stroke();
  }

  for (let y = 0; y <= GAME_HEIGHT; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_WIDTH, y);
    ctx.stroke();
  }
}

function drawSampleAtom(cx, cy, time) {
  // Nucleus
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fillStyle = "#38bdf8";
  ctx.fill();

  // Electron orbit
  ctx.beginPath();
  ctx.arc(cx, cy, 55, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Orbiting electron
  const ex = cx + Math.cos(time * 2) * 55;
  const ey = cy + Math.sin(time * 2) * 55;
  ctx.beginPath();
  ctx.arc(ex, ey, 7, 0, Math.PI * 2);
  ctx.fillStyle = "#facc15";
  ctx.fill();
}

function update(dt) {
  elapsedTime += dt;
}

function render() {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  drawGrid();
  drawSampleAtom(GAME_WIDTH / 2, GAME_HEIGHT / 2, elapsedTime);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Phase 1: Canvas Environment Initialized", GAME_WIDTH / 2, GAME_HEIGHT - 32);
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
    statusText.textContent = "Canvas Active (960×600)";
  }
  requestAnimationFrame(gameLoop);
}

init();
