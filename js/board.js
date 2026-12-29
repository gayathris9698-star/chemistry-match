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
  ctx.fillText("THREE-WAY MATCHING BENCH (NAME + SYMBOL + PROPERTY)", 48, 42);

  for (const slot of slots) {
    const isComplete = slot.symbolMatched && slot.propertyMatched;

    drawRoundedRect(ctx, slot.x, slot.y, slot.width, slot.height, 12);
    if (isComplete) {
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

    // Element Name header
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 16px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(slot.label, slot.x + slot.width / 2, slot.y + 28);

    // Symbol sub-box
    const symColor = slot.symbolMatched ? "#34d399" : "#64748b";
    ctx.fillStyle = slot.symbolMatched ? "rgba(16, 185, 129, 0.2)" : "rgba(15, 23, 42, 0.6)";
    drawRoundedRect(ctx, slot.x + 14, slot.y + 42, slot.width - 28, 34, 8);
    ctx.fill();
    ctx.strokeStyle = symColor;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = slot.symbolMatched ? "#34d399" : "#94a3b8";
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.fillText(
      slot.symbolMatched ? `✓ Symbol: ${slot.targetSymbol}` : "Click here with Symbol",
      slot.x + slot.width / 2,
      slot.y + 64
    );

    // Property sub-box
    const propColor = slot.propertyMatched ? "#34d399" : "#64748b";
    ctx.fillStyle = slot.propertyMatched ? "rgba(16, 185, 129, 0.2)" : "rgba(15, 23, 42, 0.6)";
    drawRoundedRect(ctx, slot.x + 14, slot.y + 84, slot.width - 28, 34, 8);
    ctx.fill();
    ctx.strokeStyle = propColor;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = slot.propertyMatched ? "#34d399" : "#94a3b8";
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText(
      slot.propertyMatched ? `✓ ${slot.targetProperty}` : "Click here with Property",
      slot.x + slot.width / 2,
      slot.y + 106
    );
  }
}

export function drawPropertyChips(ctx, chips, selectedPropertyId = null) {
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("PROPERTIES", 48, 212);

  for (const chip of chips) {
    const isSelected = chip.id === selectedPropertyId;
    drawRoundedRect(ctx, chip.x, chip.y, chip.width, chip.height, 8);
    ctx.fillStyle = isSelected ? "#0284c7" : "#1e293b";
    ctx.fill();
    ctx.strokeStyle = isSelected ? "#f8fafc" : "#38bdf8";
    ctx.lineWidth = isSelected ? 2 : 1.2;
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(chip.label, chip.x + chip.width / 2, chip.y + 21);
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

export function drawLevelCompleteOverlay(
  ctx,
  width,
  height,
  level,
  score,
  mistakes,
  buttonRect,
  stats = {}
) {
  ctx.save();
  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.fillRect(0, 0, width, height);

  const boxW = 440;
  const boxH = 280;
  const boxX = (width - boxW) / 2;
  const boxY = (height - boxH) / 2 - 20;

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 16);
  ctx.fillStyle = "#1e293b";
  ctx.fill();
  ctx.strokeStyle = "#10b981";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#34d399";
  ctx.font = "700 26px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`Level ${level} Complete!`, width / 2, boxY + 48);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 15px system-ui, sans-serif";
  ctx.fillText(`Final Score: ${score}   |   Mistakes: ${mistakes}`, width / 2, boxY + 88);

  const completed = stats.completed ?? 0;
  const remaining = stats.remaining ?? 0;
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "500 14px system-ui, sans-serif";
  ctx.fillText(
    `Completed: ${completed}   |   Remaining Objectives: ${remaining}`,
    width / 2,
    boxY + 116
  );

  if (stats.timeRemaining > 0) {
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(
      `Time Remaining: ${Math.ceil(stats.timeRemaining)}s`,
      width / 2,
      boxY + 142
    );
  }

  ctx.fillStyle = "#38bdf8";
  ctx.font = "600 15px system-ui, sans-serif";
  ctx.fillText(
    level >= 4 ? "All Levels Complete! Master Chemist!" : `Level ${level + 1} Unlocked!`,
    width / 2,
    boxY + 174
  );

  drawRoundedRect(ctx, buttonRect.x, buttonRect.y, buttonRect.width, buttonRect.height, 10);
  ctx.fillStyle = "#10b981";
  ctx.fill();

  ctx.fillStyle = "#0f172a";
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillText(
    level >= 4 ? "Play Again" : `Start Level ${level + 1}`,
    buttonRect.x + buttonRect.width / 2,
    buttonRect.y + 30
  );
  ctx.restore();
}

export function drawTimeUpOverlay(ctx, width, height, level, score, buttonRect) {
  ctx.save();
  ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
  ctx.fillRect(0, 0, width, height);

  const boxW = 400;
  const boxH = 220;
  const boxX = (width - boxW) / 2;
  const boxY = (height - boxH) / 2 - 20;

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 16);
  ctx.fillStyle = "#1e293b";
  ctx.fill();
  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#f87171";
  ctx.font = "700 26px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Time's Up!", width / 2, boxY + 48);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "500 13px system-ui, sans-serif";
  ctx.fillText("Challenge Failed — Time Expired", width / 2, boxY + 74);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.fillText(`Level ${level}   |   Score: ${score}`, width / 2, boxY + 106);

  drawRoundedRect(ctx, buttonRect.x, buttonRect.y, buttonRect.width, buttonRect.height, 10);
  ctx.fillStyle = "#ef4444";
  ctx.fill();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillText(
    `Retry Level ${level}`,
    buttonRect.x + buttonRect.width / 2,
    buttonRect.y + 30
  );
  ctx.restore();
}

export function drawBlockers(ctx, blockers) {
  for (const blocker of blockers) {
    ctx.save();
    ctx.shadowColor = "rgba(245, 158, 11, 0.45)";
    ctx.shadowBlur = 12;

    drawRoundedRect(ctx, blocker.x, blocker.y, blocker.width, blocker.height, 10);
    ctx.fillStyle = "rgba(180, 83, 9, 0.85)";
    ctx.fill();
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#fef3c7";
    ctx.font = "700 11px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      blocker.label,
      blocker.x + blocker.width / 2,
      blocker.y + blocker.height / 2 + 4
    );
    ctx.restore();
  }
}
