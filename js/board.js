/**
 * Phase 2: Chemistry Game Board Design
 * Renders the chemistry-themed background, matching areas, and element cards.
 */

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function drawChemistryBackground(ctx, width, height) {
  // Deep lab gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "#0b1120");
  grad.addColorStop(1, "#111c33");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle lab bench grid
  const gridSize = 40;
  ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
  ctx.lineWidth = 1;

  for (let x = 0; x <= width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 0; y <= height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Subtle molecular watermark in background
  ctx.save();
  ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
  ctx.lineWidth = 2;
  const cx = width * 0.85;
  const cy = height * 0.22;
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    const x1 = cx + Math.cos(angle) * 42;
    const y1 = cy + Math.sin(angle) * 42;
    const nextAngle = (Math.PI / 3) * ((i + 1) % 6);
    const x2 = cx + Math.cos(nextAngle) * 42;
    const y2 = cy + Math.sin(nextAngle) * 42;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawMatchingAreas(ctx, slots) {
  // Section label
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 14px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("MATCHING & REACTION BENCH", 48, 46);

  for (const slot of slots) {
    drawRoundedRect(ctx, slot.x, slot.y, slot.width, slot.height, 12);

    if (slot.matched) {
      ctx.fillStyle = "rgba(16, 185, 129, 0.18)";
      ctx.fill();
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (slot.feedback === "incorrect") {
      ctx.fillStyle = "rgba(239, 68, 68, 0.18)";
      ctx.fill();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.fillStyle = "rgba(30, 41, 59, 0.65)";
      ctx.fill();
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(slot.label, slot.x + slot.width / 2, slot.y + slot.height / 2 - 12);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(slot.hint, slot.x + slot.width / 2, slot.y + slot.height / 2 + 10);

    if (slot.matched) {
      ctx.fillStyle = "#34d399";
      ctx.font = "600 13px system-ui, sans-serif";
      ctx.fillText(`✓ Matched (${slot.targetSymbol})`, slot.x + slot.width / 2, slot.y + slot.height / 2 + 34);
    } else if (slot.feedback === "incorrect") {
      ctx.fillStyle = "#f87171";
      ctx.font = "600 13px system-ui, sans-serif";
      ctx.fillText("✗ Incorrect — Try Again", slot.x + slot.width / 2, slot.y + slot.height / 2 + 34);
    }
  }
}

export function drawElementCard(ctx, card, isSelected = false) {
  const { x, y, width, height, element } = card;
  const drawY = isSelected ? y - 8 : y;

  // Card shadow
  ctx.save();
  ctx.shadowColor = isSelected ? element.color : "rgba(0, 0, 0, 0.4)";
  ctx.shadowBlur = isSelected ? 18 : 10;
  ctx.shadowOffsetY = isSelected ? 6 : 4;

  drawRoundedRect(ctx, x, drawY, width, height, 10);
  ctx.fillStyle = isSelected ? "#263449" : "#1e293b";
  ctx.fill();
  ctx.restore();

  // Colored top accent bar
  drawRoundedRect(ctx, x, drawY, width, 6, 3);
  ctx.fillStyle = element.color;
  ctx.fill();

  // Card border
  drawRoundedRect(ctx, x, drawY, width, height, 10);
  ctx.strokeStyle = isSelected ? "#f8fafc" : element.color;
  ctx.lineWidth = isSelected ? 2.5 : 1.5;
  ctx.stroke();

  // Atomic number
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(String(element.number), x + 10, drawY + 24);

  // Atomic mass
  if (element.atomicMass !== undefined) {
    ctx.textAlign = "right";
    ctx.fillText(String(element.atomicMass), x + width - 10, drawY + 24);
  }

  // Element symbol
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 28px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(element.symbol, x + width / 2, drawY + height / 2 + 6);

  // Element name
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "500 12px system-ui, sans-serif";
  ctx.fillText(element.name, x + width / 2, drawY + height - 14);
}

export function drawElementTray(ctx, cards, selectedSymbol = null) {
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 14px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("ELEMENT CARDS", 48, 250);

  for (const card of cards) {
    const isSelected = card.element.symbol === selectedSymbol;
    drawElementCard(ctx, card, isSelected);
  }
}
