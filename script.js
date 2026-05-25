const levelDefinitions = [
  {
    name: "Reactor Bay",
    shortName: "Equivalent Fractions",
    tagline: "Repair fuel valves by matching and simplifying equivalent fractions.",
    chip: "Level 1",
    sceneImage: "assets/ship-repair-scene.png",
    sceneAlt: "Cartoon crewmates repairing a spaceship while a shadowy impostor watches from a corridor.",
    sceneCaption: "The crew is repairing damaged ship systems while quietly watching for suspicious behaviour.",
    builder: buildEquivalentLevel
  },
  {
    name: "Vent Navigation",
    shortName: "Compare and Order",
    tagline: "Use the vent map to compare fractions and place them in order.",
    chip: "Level 2",
    sceneImage: "assets/ship-repair-scene.png",
    sceneAlt: "Cartoon crewmates repairing a spaceship while a shadowy impostor watches from a corridor.",
    sceneCaption: "Repairs continue as the crew tracks strange movement through the vents.",
    builder: buildComparisonLevel
  },
  {
    name: "Cafeteria Stores",
    shortName: "Add and Subtract",
    tagline: "Balance food supplies with accurate fraction operations.",
    chip: "Level 3",
    sceneImage: "assets/ship-repair-scene.png",
    sceneAlt: "Cartoon crewmates repairing a spaceship while a shadowy impostor watches from a corridor.",
    sceneCaption: "Supplies are being counted fast while the crew keeps one eye out for the saboteur.",
    builder: buildAdditionLevel
  },
  {
    name: "Escape Pods",
    shortName: "Multiply, Divide, Solve",
    tagline: "Complete the final emergency calculations and expose the impostor.",
    chip: "Level 4",
    sceneImage: "assets/impostor-reveal-scene.png",
    sceneAlt: "Cartoon crewmates gathered around a scan table revealing the impostor in red.",
    sceneCaption: "The scanner is online and the crew is closing in on the impostor.",
    builder: buildAdvancedLevel
  }
];

const gameState = {
  levels: [],
  currentLevelIndex: 0,
  currentQuestionIndex: 0,
  score: 0,
  lives: 3,
  streak: 0,
  power: 100,
  scan: 0,
  started: false,
  gameOver: false,
  inputLocked: false,
  studentName: "Crewmate"
};

const els = {
  startBtn: document.getElementById("start-btn"),
  howBtn: document.getElementById("how-btn"),
  studentNameInput: document.getElementById("student-name-input"),
  gameBoard: document.getElementById("game-board"),
  heroPanel: document.querySelector(".hero-panel"),
  levelName: document.getElementById("level-name"),
  levelTagline: document.getElementById("level-tagline"),
  scoreValue: document.getElementById("score-value"),
  livesValue: document.getElementById("lives-value"),
  streakValue: document.getElementById("streak-value"),
  taskCount: document.getElementById("task-count"),
  powerText: document.getElementById("power-text"),
  powerBar: document.getElementById("power-bar"),
  scanText: document.getElementById("scan-text"),
  scanBar: document.getElementById("scan-bar"),
  levelList: document.getElementById("level-list"),
  difficultyChip: document.getElementById("difficulty-chip"),
  questionTitle: document.getElementById("question-title"),
  questionPrompt: document.getElementById("question-prompt"),
  visualArea: document.getElementById("visual-area"),
  questionCard: document.querySelector(".question-card"),
  answerForm: document.getElementById("answer-form"),
  answerInput: document.getElementById("answer-input"),
  answerHint: document.getElementById("answer-hint"),
  choiceGrid: document.getElementById("choice-grid"),
  feedbackCard: document.querySelector(".feedback-card"),
  feedbackMessage: document.getElementById("feedback-message"),
  sceneImage: document.getElementById("scene-image"),
  skipBtn: document.getElementById("skip-btn"),
  restartBtn: document.getElementById("restart-btn"),
  overlay: document.getElementById("overlay"),
  overlayEyebrow: document.getElementById("overlay-eyebrow"),
  overlayTitle: document.getElementById("overlay-title"),
  overlayBody: document.getElementById("overlay-body"),
  overlayBtn: document.getElementById("overlay-btn"),
  overlaySecondaryBtn: document.getElementById("overlay-secondary-btn")
};

els.startBtn.addEventListener("click", startGame);
els.howBtn.addEventListener("click", showHowToPlay);
els.answerForm.addEventListener("submit", handleSubmit);
els.skipBtn.addEventListener("click", useHintShield);
els.restartBtn.addEventListener("click", startGame);

renderMissionList();
if (window.location.hash === "#autostart") {
  startGame();
} else {
  showHowToPlay();
}

function startGame() {
  gameState.studentName = sanitiseStudentName(els.studentNameInput.value) || "Crewmate";
  resetGame();
  gameState.started = true;
  els.heroPanel.classList.add("hidden");
  els.gameBoard.classList.remove("hidden");
  renderMissionList();
  renderCurrentQuestion();
  updateStatus();
}

function resetGame() {
  gameState.levels = levelDefinitions.map((level) => ({
    ...level,
    ...level.builder()
  }));
  gameState.currentLevelIndex = 0;
  gameState.currentQuestionIndex = 0;
  gameState.score = 0;
  gameState.lives = 5;
  gameState.streak = 0;
  gameState.power = 100;
  gameState.scan = 0;
  gameState.started = false;
  gameState.gameOver = false;
  gameState.inputLocked = false;
  els.feedbackMessage.textContent = "Mission reset. Your crew is waiting for instructions.";
  renderMissionList();
  updateStatus();
}

function renderMissionList() {
  els.levelList.innerHTML = "";

  levelDefinitions.forEach((level, index) => {
    const li = document.createElement("li");
    const isActive = index === gameState.currentLevelIndex && gameState.started && !gameState.gameOver;
    const isCleared = gameState.levels[index]?.completed;
    li.className = `level-item${isActive ? " active" : ""}${isCleared ? " cleared" : ""}`;
    li.innerHTML = `
      <span class="room-name">${level.name}</span>
      <span class="room-note">${level.shortName}</span>
    `;
    els.levelList.appendChild(li);
  });
}

function renderCurrentQuestion() {
  const level = gameState.levels[gameState.currentLevelIndex];
  const question = level.questions[gameState.currentQuestionIndex];

  els.levelName.textContent = level.name;
  els.levelTagline.textContent = level.tagline;
  els.difficultyChip.textContent = level.chip;
  els.questionTitle.textContent = question.title;
  els.questionPrompt.textContent = question.prompt;
  els.taskCount.textContent = `${gameState.currentQuestionIndex + 1} / ${level.questions.length}`;
  els.answerInput.value = "";
  els.answerInput.placeholder = question.placeholder || "Enter your answer";
  els.answerHint.textContent = question.hint;
  clearResultAnimation();
  updateScene(level);

  renderVisual(question);
  renderChoices(question);
  toggleAnswerMode(question.inputMode);
  updateStatus();
  renderMissionList();
}

function updateScene(level) {
  els.sceneImage.src = level.sceneImage;
  els.sceneImage.alt = level.sceneAlt;
}

function renderVisual(question) {
  els.visualArea.innerHTML = "";

  if (question.visual?.type === "fractionTiles") {
    const wrap = document.createElement("div");
    wrap.className = "fraction-tiles";
    question.visual.items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "fraction-card";
      card.innerHTML = `
        <span class="fraction-big">${item.value}</span>
        <span class="room-note">${item.label}</span>
      `;
      wrap.appendChild(card);
    });
    els.visualArea.appendChild(wrap);
  }

  if (question.visual?.type === "fractionStrip") {
    const strip = document.createElement("div");
    strip.className = "fraction-strip";
    question.visual.items.forEach((item) => {
      const pill = document.createElement("div");
      pill.className = "fraction-pill";
      pill.textContent = item;
      strip.appendChild(pill);
    });
    els.visualArea.appendChild(strip);
  }

  if (question.visual?.type === "numberLine") {
    const line = document.createElement("div");
    line.className = "number-line";

    [0, 0.25, 0.5, 0.75, 1].forEach((tick, index) => {
      const tickEl = document.createElement("div");
      tickEl.className = "tick";
      tickEl.style.left = `${7 + tick * 86}%`;
      tickEl.innerHTML = `<span>${index / 4}</span>`;
      line.appendChild(tickEl);
    });

    if (question.visual.markerValue !== undefined) {
      const marker = document.createElement("div");
      marker.className = "marker";
      marker.style.left = `${6 + question.visual.markerValue * 86}%`;
      line.appendChild(marker);
    }

    els.visualArea.appendChild(line);
  }
}

function renderChoices(question) {
  els.choiceGrid.innerHTML = "";
  if (!question.choices) {
    els.choiceGrid.classList.add("hidden");
    return;
  }

  question.choices.forEach((choice) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.innerHTML = `<strong>${choice.label}</strong><span>${choice.caption || ""}</span>`;
    btn.addEventListener("click", () => evaluateAnswer(choice.value));
    els.choiceGrid.appendChild(btn);
  });

  els.choiceGrid.classList.remove("hidden");
}

function toggleAnswerMode(inputMode) {
  const useChoices = inputMode === "choices";
  els.answerForm.classList.toggle("hidden", useChoices);
}

function handleSubmit(event) {
  event.preventDefault();
  if (gameState.gameOver || gameState.inputLocked) {
    return;
  }

  const rawValue = els.answerInput.value.trim();
  if (!rawValue) {
    setFeedback("Enter an answer before submitting so the crew can act on it.", false);
    return;
  }

  evaluateAnswer(rawValue);
}

function evaluateAnswer(submittedValue) {
  if (gameState.inputLocked) {
    return;
  }

  const level = gameState.levels[gameState.currentLevelIndex];
  const question = level.questions[gameState.currentQuestionIndex];
  const isCorrect = question.check(submittedValue);

  if (isCorrect) {
    gameState.inputLocked = true;
    gameState.score += 120 + gameState.streak * 15;
    gameState.streak += 1;
    gameState.scan = Math.min(100, gameState.scan + Math.round(100 / totalQuestionCount()));
    setFeedback(`Correct. ${question.success}`, true);
    flashPanel(true);
    window.setTimeout(() => {
      advanceQuestion();
      gameState.inputLocked = false;
    }, 850);
    return;
  }

  gameState.inputLocked = true;
  gameState.lives -= 1;
  gameState.streak = 0;
  gameState.power = Math.max(0, gameState.power - 12);
  setFeedback(`Not quite. ${question.explanation}`, false);
  flashPanel(false);

  if (gameState.lives <= 0 || gameState.power <= 0) {
    endGame(false);
    return;
  }

  updateStatus();
  window.setTimeout(() => {
    gameState.inputLocked = false;
  }, 700);
}

function advanceQuestion() {
  const level = gameState.levels[gameState.currentLevelIndex];
  const lastQuestionInLevel = gameState.currentQuestionIndex === level.questions.length - 1;

  if (!lastQuestionInLevel) {
    gameState.currentQuestionIndex += 1;
    renderCurrentQuestion();
    return;
  }

  level.completed = true;
  const finishedFinalLevel = gameState.currentLevelIndex === gameState.levels.length - 1;

  if (finishedFinalLevel) {
    endGame(true);
    return;
  }

  gameState.currentLevelIndex += 1;
  gameState.currentQuestionIndex = 0;
  gameState.power = Math.min(100, gameState.power + 8);
  setFeedback(`Room cleared. ${gameState.levels[gameState.currentLevelIndex].name} is now unlocked.`, true);
  renderCurrentQuestion();
}

function useHintShield() {
  if (gameState.gameOver || !gameState.started || gameState.inputLocked) {
    return;
  }

  if (gameState.lives <= 1) {
    setFeedback("You need at least 2 shields to spend one on a hint.", false);
    return;
  }

  const level = gameState.levels[gameState.currentLevelIndex];
  const question = level.questions[gameState.currentQuestionIndex];
  gameState.lives -= 1;
  setFeedback(`Hint deployed: ${question.hintReveal}`, true);
  updateStatus();
}

function endGame(won) {
  gameState.gameOver = true;
  renderMissionList();

  const accuracyBand = won ? "Outstanding detective work." : "The impostor escaped this round.";
  const summary = `
    <p>${accuracyBand}</p>
    <p><strong>Cadet:</strong> ${escapeHtml(gameState.studentName)}</p>
    <p><strong>Final score:</strong> ${gameState.score}</p>
    <p><strong>Rooms cleared:</strong> ${gameState.levels.filter((level) => level.completed).length} / ${gameState.levels.length}</p>
    <p><strong>Tasks completed:</strong> ${won ? totalQuestionCount() : completedTaskCount()} / ${totalQuestionCount()}</p>
    <p><strong>Fraction scan:</strong> ${gameState.scan}%</p>
    <p>${won
      ? "You restored the ship, exposed the sabotage, and completed a full Year 9 fractions mission. Your certificate is ready to download."
      : "Restart the mission and use the feedback log to improve your next run."}</p>
  `;

  showOverlay(
    won ? "Mission Complete" : "Mission Failed",
    won ? "Ship Saved" : "Systems Down",
    summary,
    "Play Again",
    () => startGame(),
    won
      ? {
          secondaryText: "Download Certificate",
          onSecondary: downloadCertificate
        }
      : {}
  );
}

function showHowToPlay() {
  showOverlay(
    "Mission Briefing",
    "How To Play",
    `
      <p>Each room has 10 fraction tasks inspired by a spaceship sabotage mystery.</p>
      <ul>
        <li>Level 1: repair systems using equivalent fractions and simplest form.</li>
        <li>Level 2: track the impostor by comparing fractions and placing them in order.</li>
        <li>Level 3: rebalance supplies with addition and subtraction of fractions.</li>
        <li>Level 4: finish the mission with multiplication, division, and applied fraction problems.</li>
      </ul>
      <p>You have 5 shields. Wrong answers lower ship power. A hint costs 1 shield.</p>
      <p>Enter answers like <strong>3/4</strong>, or use the choice buttons when they appear.</p>
      <p>Finish all 40 tasks to unlock a downloadable certificate at the end.</p>
    `,
    gameState.started ? "Back To Mission" : "Ready",
    hideOverlay
  );
}

function showOverlay(eyebrow, title, bodyHtml, buttonText, onClose, options = {}) {
  els.overlayEyebrow.textContent = eyebrow;
  els.overlayTitle.textContent = title;
  els.overlayBody.innerHTML = bodyHtml;
  els.overlayBtn.textContent = buttonText;
  els.overlaySecondaryBtn.classList.add("hidden");
  els.overlaySecondaryBtn.onclick = null;
  if (options.secondaryText && typeof options.onSecondary === "function") {
    els.overlaySecondaryBtn.textContent = options.secondaryText;
    els.overlaySecondaryBtn.classList.remove("hidden");
    els.overlaySecondaryBtn.onclick = options.onSecondary;
  }
  els.overlay.classList.remove("hidden");
  els.overlayBtn.onclick = () => {
    els.overlay.classList.add("hidden");
    onClose();
  };
}

function hideOverlay() {
  els.overlay.classList.add("hidden");
}

function setFeedback(message, positive) {
  els.feedbackMessage.textContent = message;
  els.feedbackMessage.style.color = positive ? "var(--accent)" : "#ffd1d5";
  els.feedbackCard.classList.toggle("log-good", positive);
  els.feedbackCard.classList.toggle("log-bad", !positive);
}

function flashPanel(success) {
  const className = success ? "success-flash" : "danger-flash";
  const label = success ? "ACCESS GRANTED" : "SYSTEM ALERT";
  const burst = document.createElement("div");
  burst.className = `result-burst ${success ? "good" : "bad"}`;
  burst.innerHTML = `
    <span class="result-ring"></span>
    <span class="result-stamp">${label}</span>
    <span class="result-spark spark-a"></span>
    <span class="result-spark spark-b"></span>
    <span class="result-spark spark-c"></span>
    <span class="result-spark spark-d"></span>
  `;

  clearResultAnimation();
  els.questionCard.classList.remove("success-flash", "danger-flash");
  void els.questionCard.offsetWidth;
  els.questionCard.classList.add(className);
  els.questionCard.appendChild(burst);
}

function clearResultAnimation() {
  els.questionCard.querySelectorAll(".result-burst").forEach((node) => node.remove());
  els.questionCard.classList.remove("success-flash", "danger-flash");
}

function updateStatus() {
  els.scoreValue.textContent = gameState.score;
  els.livesValue.textContent = gameState.lives;
  els.streakValue.textContent = gameState.streak;
  els.powerText.textContent = `${gameState.power}%`;
  els.powerBar.style.width = `${gameState.power}%`;
  els.scanText.textContent = `${gameState.scan}%`;
  els.scanBar.style.width = `${gameState.scan}%`;
}

function totalQuestionCount() {
  return gameState.levels.reduce((sum, level) => sum + level.questions.length, 0);
}

function completedTaskCount() {
  return gameState.levels.reduce((sum, level, index) => {
    if (level.completed) {
      return sum + level.questions.length;
    }

    if (index === gameState.currentLevelIndex) {
      return sum + gameState.currentQuestionIndex;
    }

    return sum;
  }, 0);
}

function sanitiseStudentName(value) {
  return String(value || "").trim().replace(/\s+/g, " ").slice(0, 40);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatCertificateDate() {
  return new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date());
}

function slugifyFilePart(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "crewmate";
}

function wrapCanvasText(ctx, text, x, startY, maxWidth, lineHeight) {
  const words = text.split(" ");
  const lines = [];
  let current = "";

  words.forEach((word) => {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = trial;
    }
  });

  if (current) {
    lines.push(current);
  }

  lines.forEach((line, index) => {
    ctx.fillText(line, x, startY + index * lineHeight);
  });
}

function downloadCertificate() {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1130;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return;
  }

  const studentName = gameState.studentName || "Crewmate";
  const totalTasks = totalQuestionCount();
  const completionDate = formatCertificateDate();

  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, "#f8f1db");
  bg.addColorStop(1, "#efe2b4");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#0f3557";
  ctx.lineWidth = 14;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);
  ctx.strokeStyle = "#c89d2f";
  ctx.lineWidth = 4;
  ctx.strokeRect(58, 58, canvas.width - 116, canvas.height - 116);

  ctx.fillStyle = "#0f3557";
  ctx.font = "700 28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Victorian Year 9 Fractions Mission", canvas.width / 2, 150);

  ctx.font = "700 74px Georgia, serif";
  ctx.fillText("Certificate of Completion", canvas.width / 2, 250);

  ctx.font = "400 28px Trebuchet MS, Verdana, sans-serif";
  ctx.fillStyle = "#425d73";
  ctx.fillText("Presented to", canvas.width / 2, 330);

  ctx.font = "700 64px Georgia, serif";
  ctx.fillStyle = "#102542";
  ctx.fillText(studentName, canvas.width / 2, 430);

  ctx.beginPath();
  ctx.moveTo(330, 460);
  ctx.lineTo(1270, 460);
  ctx.strokeStyle = "#c89d2f";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.font = "400 30px Trebuchet MS, Verdana, sans-serif";
  ctx.fillStyle = "#173852";
  wrapCanvasText(
    ctx,
    "for successfully completing all four spaceship mission rooms, solving 40 fraction tasks, and identifying the impostor through accurate mathematical reasoning.",
    canvas.width / 2,
    540,
    980,
    44
  );

  ctx.font = "700 26px Trebuchet MS, Verdana, sans-serif";
  ctx.fillStyle = "#0f3557";
  ctx.fillText(`Final Score: ${gameState.score}`, 450, 760);
  ctx.fillText(`Tasks Completed: ${totalTasks}`, 800, 760);
  ctx.fillText(`Mission Scan: ${gameState.scan}%`, 1150, 760);

  ctx.strokeStyle = "#d2b671";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, 840);
  ctx.lineTo(620, 840);
  ctx.moveTo(980, 840);
  ctx.lineTo(1380, 840);
  ctx.stroke();

  ctx.font = "700 24px Trebuchet MS, Verdana, sans-serif";
  ctx.fillStyle = "#173852";
  ctx.fillText("Mission Command", 420, 885);
  ctx.fillText(completionDate, 1180, 885);

  ctx.font = "400 22px Trebuchet MS, Verdana, sans-serif";
  ctx.fillStyle = "#4d6780";
  ctx.fillText("Authorised Signature", 420, 920);
  ctx.fillText("Date Awarded", 1180, 920);

  ctx.fillStyle = "rgba(15, 53, 87, 0.08)";
  for (let i = 0; i < 30; i += 1) {
    ctx.beginPath();
    ctx.arc(120 + i * 48, 88 + (i % 3) * 18, 3 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `fraction-impostor-certificate-${slugifyFilePart(studentName)}.png`;
  link.click();

  setFeedback(`Certificate downloaded for ${studentName}.`, true);
}

function createEquivalentQuestion(item) {
  return {
    title: item.title,
    prompt: item.prompt,
    hint: "Simplify by dividing the numerator and denominator by the same factor.",
    hintReveal: `Both numerator and denominator can be divided by ${item.multiplier}.`,
    placeholder: "Example: 1/2",
    success: `Yes. ${item.equivalent} simplifies to ${item.simplest}.`,
    explanation: `${item.equivalent} can be simplified by dividing numerator and denominator by ${item.multiplier}.`,
    inputMode: "text",
    visual: {
      type: "fractionTiles",
      items: [
        { value: item.equivalent, label: item.label }
      ]
    },
    check: (value) => compareFractions(value, item.simplest)
  };
}

function createOperationQuestion(task) {
  return {
    title: task.title,
    prompt: task.prompt,
    hint: task.hint || "Find a common denominator before combining the fractions.",
    hintReveal: task.hintReveal || `A helpful common denominator is ${lcmFromFractions(task.a, task.b)}.`,
    placeholder: task.placeholder || "Example: 7/6",
    success: task.success || "Balanced correctly. The mission system has been updated.",
    explanation: task.explanation || `The correct answer is ${task.answer}.`,
    inputMode: "text",
    visual: {
      type: "fractionTiles",
      items: [
        { value: task.a, label: task.labelA },
        { value: task.b, label: task.labelB }
      ]
    },
    check: (value) => compareFractions(value, task.answer)
  };
}

function buildEquivalentLevel() {
  const prompts = [
    {
      equivalent: "4/8",
      simplest: "1/2",
      multiplier: 4,
      title: "Coolant Pipe Check",
      prompt: "A repair drone reports that 4/8 of the coolant loop is blocked by ice. Write the blocked amount in simplest form so the engineering team can log it clearly.",
      label: "Blocked section"
    },
    {
      equivalent: "9/15",
      simplest: "3/5",
      multiplier: 3,
      title: "Solar Panel Audit",
      prompt: "During a power scan, 9/15 of the solar panels are still online after the sabotage. Record this fraction in simplest form for mission control.",
      label: "Panels online"
    },
    {
      equivalent: "10/15",
      simplest: "2/3",
      multiplier: 5,
      title: "Oxygen Garden Report",
      prompt: "The hydroponics crew says 10/15 of the oxygen plants survived the blackout. Simplify the fraction before sending the report.",
      label: "Plants surviving"
    },
    {
      equivalent: "15/18",
      simplest: "5/6",
      multiplier: 3,
      title: "Navigation Grid Recovery",
      prompt: "After rebooting the map room, 15/18 of the navigation grid lights come back on. What is that fraction in simplest form?",
      label: "Grid lights restored"
    },
    {
      equivalent: "12/16",
      simplest: "3/4",
      multiplier: 4,
      title: "Emergency Door Override",
      prompt: "The security chief says 12/16 of the emergency doors can now be opened remotely. Simplify the fraction for the final safety check.",
      label: "Doors responding"
    },
    {
      equivalent: "14/21",
      simplest: "2/3",
      multiplier: 7,
      title: "Med Bay Lights",
      prompt: "Only 14/21 of the Med Bay ceiling lights are working after the power surge. Simplify the working fraction for the electrician's log.",
      label: "Lights working"
    },
    {
      equivalent: "18/24",
      simplest: "3/4",
      multiplier: 6,
      title: "Repair Bot Battery",
      prompt: "A maintenance bot still has 18/24 of its battery left. Enter the simplest form before sending the recharge request.",
      label: "Battery remaining"
    },
    {
      equivalent: "16/20",
      simplest: "4/5",
      multiplier: 4,
      title: "Cargo Clamp Status",
      prompt: "The cargo officer reports that 16/20 clamp locks are secure again. Simplify that fraction for the ship manifest.",
      label: "Locks secure"
    },
    {
      equivalent: "21/28",
      simplest: "3/4",
      multiplier: 7,
      title: "Hull Seal Inspection",
      prompt: "Scanning shows that 21/28 hull seals have resealed properly. What is this fraction in simplest form?",
      label: "Seals restored"
    },
    {
      equivalent: "24/36",
      simplest: "2/3",
      multiplier: 12,
      title: "Engine Coil Recovery",
      prompt: "Engine control reports 24/36 coils are active again. Simplify the fraction before the chief engineer signs off.",
      label: "Coils active"
    }
  ];

  return {
    completed: false,
    questions: prompts.map(createEquivalentQuestion)
  };
}

function buildComparisonLevel() {
  return {
    completed: false,
    questions: [
      {
        title: "Vent Route Check",
        prompt: "Two possible vent routes are open. Route Alpha clears 3/5 of the smoke, while Route Beta clears 11/20. Choose the route that clears the larger fraction of smoke so the crew can move safely.",
        hint: "Use a common denominator or convert to decimals mentally.",
        hintReveal: "Try turning both fractions into twentieths.",
        success: "Correct choice. That route covers more of the map.",
        explanation: "Compare each fraction using a common denominator before choosing.",
        inputMode: "choices",
        visual: {
          type: "fractionStrip",
          items: ["3/5", "11/20"]
        },
        choices: [
          { label: "3/5", caption: "Route Alpha", value: "3/5" },
          { label: "11/20", caption: "Route Beta", value: "11/20" }
        ],
        check: (value) => compareFractions(value, "3/5")
      },
      {
        title: "Security Camera Sort",
        prompt: "Security recovered three video files. File A shows 2/3 of the hallway, File B shows 3/8, and File C shows 5/6. Enter the fractions from smallest to largest, separated by commas, to rebuild the timeline.",
        hint: "Use equivalent fractions with denominator 24.",
        hintReveal: "They become 16/24, 9/24, and 20/24.",
        placeholder: "Example: 1/4, 1/2, 3/4",
        success: "Sorted correctly. The camera feed is back online.",
        explanation: "The correct ascending order is 3/8, 2/3, 5/6.",
        inputMode: "text",
        visual: {
          type: "fractionStrip",
          items: ["2/3", "3/8", "5/6"]
        },
        check: (value) => normaliseList(value) === "3/8,2/3,5/6"
      },
      {
        title: "Docking Number Line",
        prompt: "The docking computer places the shuttle exactly halfway between 1/4 and 1/2 of the landing path. Enter the fraction shown by the marker.",
        hint: "Halfway between 0.25 and 0.5 is 0.375.",
        hintReveal: "0.375 is the same as 3/8.",
        placeholder: "Example: 3/8",
        success: "Correct. The docking line is stable.",
        explanation: "The point is 3/8 on the number line.",
        inputMode: "text",
        visual: {
          type: "numberLine",
          markerValue: 0.375
        },
        check: (value) => compareFractions(value, "3/8")
      },
      {
        title: "Suspicion Scanner",
        prompt: "The suspicion scanner can only use the most complete evidence file. Choose the fraction that is closest to 1 so the scanner has the fullest report.",
        hint: "Turn the fractions into decimals or think about what each one is missing to make 1.",
        hintReveal: "7/8 is only 1/8 away from 1.",
        success: "Exactly. That file is almost complete.",
        explanation: "7/8 is closest to 1 because it is only 0.125 away.",
        inputMode: "choices",
        visual: {
          type: "fractionStrip",
          items: ["5/6", "7/8", "4/5"]
        },
        choices: [
          { label: "5/6", caption: "File A", value: "5/6" },
          { label: "7/8", caption: "File B", value: "7/8" },
          { label: "4/5", caption: "File C", value: "4/5" }
        ],
        check: (value) => compareFractions(value, "7/8")
      },
      {
        title: "Vent Escape Pattern",
        prompt: "The impostor moved through vents in a repeating pattern of equal jumps: 1/6, 1/3, __, 2/3, 5/6. Enter the missing fraction to complete the patrol prediction.",
        hint: "The fractions increase by the same amount each time.",
        hintReveal: "Add 1/6 each step.",
        placeholder: "Example: 1/2",
        success: "Pattern restored. Vent access is secure.",
        explanation: "The sequence increases by 1/6, so the missing fraction is 1/2.",
        inputMode: "text",
        visual: {
          type: "fractionStrip",
          items: ["1/6", "1/3", "__", "2/3", "5/6"]
        },
        check: (value) => compareFractions(value, "1/2")
      },
      {
        title: "Smoke Filter Priority",
        prompt: "Two smoke filters are being repaired. Filter A is still 5/8 blocked and Filter B is 2/3 blocked. Choose the smaller blocked fraction so the crew can repair the easier filter first.",
        hint: "Compare the fractions using a common denominator of 24.",
        hintReveal: "5/8 = 15/24 and 2/3 = 16/24.",
        success: "Correct. That filter is less blocked and faster to restore.",
        explanation: "5/8 is smaller than 2/3.",
        inputMode: "choices",
        visual: {
          type: "fractionStrip",
          items: ["5/8", "2/3"]
        },
        choices: [
          { label: "5/8", caption: "Filter A", value: "5/8" },
          { label: "2/3", caption: "Filter B", value: "2/3" }
        ],
        check: (value) => compareFractions(value, "5/8")
      },
      {
        title: "Evidence Queue Order",
        prompt: "The detective console has three evidence uploads waiting: 3/10 complete, 1/2 complete, and 7/20 complete. Enter them from smallest to largest, separated by commas, so the queue sorts correctly.",
        hint: "Use twentieths to compare them.",
        hintReveal: "They become 6/20, 10/20, and 7/20.",
        placeholder: "Example: 1/5, 1/2, 4/5",
        success: "Queue sorted. Evidence is processing in the right order.",
        explanation: "The correct order is 3/10, 7/20, 1/2.",
        inputMode: "text",
        visual: {
          type: "fractionStrip",
          items: ["3/10", "1/2", "7/20"]
        },
        check: (value) => normaliseList(value) === "3/10,7/20,1/2"
      },
      {
        title: "Outer Hull Marker",
        prompt: "A hull repair beacon sits just past 1/2 and before 3/4 on the number line. Enter the exact fraction shown by the marker.",
        hint: "Think of eighths between 1/2 and 3/4.",
        hintReveal: "1/2 is 4/8 and 3/4 is 6/8, so the marker is at 5/8.",
        placeholder: "Example: 5/8",
        success: "Correct. The beacon lock is now aligned.",
        explanation: "The marked point is 5/8.",
        inputMode: "text",
        visual: {
          type: "numberLine",
          markerValue: 0.625
        },
        check: (value) => compareFractions(value, "5/8")
      },
      {
        title: "Captain's Briefing File",
        prompt: "The captain wants the strongest briefing file. Which fraction is greatest: 4/9, 1/2, or 5/12?",
        hint: "Use a common denominator of 36.",
        hintReveal: "They become 16/36, 18/36, and 15/36.",
        success: "Correct. That file gives the captain the fullest update.",
        explanation: "1/2 is the greatest of the three fractions.",
        inputMode: "choices",
        visual: {
          type: "fractionStrip",
          items: ["4/9", "1/2", "5/12"]
        },
        choices: [
          { label: "4/9", caption: "Briefing A", value: "4/9" },
          { label: "1/2", caption: "Briefing B", value: "1/2" },
          { label: "5/12", caption: "Briefing C", value: "5/12" }
        ],
        check: (value) => compareFractions(value, "1/2")
      },
      {
        title: "Fuel Pattern Lock",
        prompt: "The escape fuel sequence is descending by equal steps: 1, 7/8, 3/4, __, 1/2. Enter the missing fraction to keep the lock from resetting.",
        hint: "Subtract the same amount each time.",
        hintReveal: "Each step decreases by 1/8.",
        placeholder: "Example: 5/8",
        success: "Sequence confirmed. The lock stays open.",
        explanation: "The missing fraction is 5/8.",
        inputMode: "text",
        visual: {
          type: "fractionStrip",
          items: ["1", "7/8", "3/4", "__", "1/2"]
        },
        check: (value) => compareFractions(value, "5/8")
      }
    ]
  };
}

function buildAdditionLevel() {
  const tasks = [
    {
      title: "Cafeteria Power Cells",
      prompt: "The cafeteria fridge is running on backup power. One battery pack is 3/4 full and a reserve cell adds another 2/5 of a full pack. What fraction of a full pack is available altogether?",
      a: "3/4",
      b: "2/5",
      answer: "23/20",
      labelA: "Main pack",
      labelB: "Reserve pack"
    },
    {
      title: "Water Tank Leak",
      prompt: "A storage tank was 5/6 full before a leak drained 1/4 of the whole tank. What fraction of the tank is still full?",
      a: "5/6",
      b: "1/4",
      answer: "7/12",
      labelA: "Tank before leak",
      labelB: "Amount lost"
    },
    {
      title: "Kitchen Ration Count",
      prompt: "The kitchen had used 7/8 of one ration crate and then opened another 1/6 of a crate for the late crew. What total fraction of a crate was used?",
      a: "7/8",
      b: "1/6",
      answer: "25/24",
      labelA: "First crate used",
      labelB: "Second crate used"
    },
    {
      title: "Fuel Filter Reset",
      prompt: "A fuel filter was charged to 11/12 capacity, but 1/3 of the full filter was used during an emergency jump. What fraction of full capacity remains?",
      a: "11/12",
      b: "1/3",
      answer: "7/12",
      labelA: "Charge before jump",
      labelB: "Charge used"
    },
    {
      title: "Drone Patrol Distance",
      prompt: "A patrol drone completed 2/3 of its route before lunch and another 5/9 afterwards. What fraction of the full route did it complete altogether?",
      a: "2/3",
      b: "5/9",
      answer: "11/9",
      labelA: "Morning route",
      labelB: "Afternoon route"
    },
    {
      title: "Airlock Pressure Pack",
      prompt: "An airlock pressure pack was 4/5 full, then 1/10 of a pack was vented during a reset. What fraction of a full pack remains?",
      a: "4/5",
      b: "1/10",
      answer: "7/10",
      labelA: "Pressure before vent",
      labelB: "Pressure vented"
    },
    {
      title: "Supply Drone Merge",
      prompt: "One supply drone carries 3/7 of a crate and another brings 2/3 of a crate. What is the total amount arriving at the storeroom?",
      a: "3/7",
      b: "2/3",
      answer: "23/21",
      labelA: "Drone A cargo",
      labelB: "Drone B cargo"
    },
    {
      title: "Mess Hall Cleanup",
      prompt: "The mess hall battery started at 9/10 charge, and 2/5 of the full battery was used during cleanup robots' shift. What fraction of full charge remains?",
      a: "9/10",
      b: "2/5",
      answer: "1/2",
      labelA: "Starting charge",
      labelB: "Charge used"
    },
    {
      title: "Escape Snack Rations",
      prompt: "Emergency supplies include 5/8 of a snack crate from storage and another 3/4 of a crate from the pantry. What fraction of a crate is available altogether?",
      a: "5/8",
      b: "3/4",
      answer: "11/8",
      labelA: "Storage crate",
      labelB: "Pantry crate"
    },
    {
      title: "Scanner Coolant Balance",
      prompt: "The scanner held 7/9 of a coolant tube, then 1/6 of a full tube was spent during a long-range scan. What fraction remains?",
      a: "7/9",
      b: "1/6",
      answer: "11/18",
      labelA: "Coolant before scan",
      labelB: "Coolant used"
    }
  ];

  return {
    completed: false,
    questions: tasks.map(createOperationQuestion)
  };
}

function buildAdvancedLevel() {
  return {
    completed: false,
    questions: [
      {
        title: "Engine Boost",
        prompt: "The engine room can only restart if 3/5 of the fuel line is active and each active section is boosted by a factor of 10/9. What fraction of full power does that produce?",
        hint: "Multiply numerators and denominators, then simplify.",
        hintReveal: "You get 30/45 before simplifying.",
        placeholder: "Example: 2/3",
        success: "Correct. The engines are back at mission speed.",
        explanation: "3/5 x 10/9 = 30/45 = 2/3.",
        inputMode: "text",
        visual: {
          type: "fractionTiles",
          items: [
            { value: "3/5", label: "Fuel ratio" },
            { value: "10/9", label: "Boost modifier" }
          ]
        },
        check: (value) => compareFractions(value, "2/3")
      },
      {
        title: "Shield Split",
        prompt: "The defence officer has 4/7 of a shield cell left. Each emergency barrier needs 2/3 of a cell-sized unit. How many barrier units can be powered from the remaining charge?",
        hint: "Keep-change-flip when dividing fractions.",
        hintReveal: "Turn it into 4/7 x 3/2.",
        placeholder: "Example: 6/7",
        success: "Exactly. Shield power has been redistributed.",
        explanation: "4/7 divided by 2/3 = 4/7 x 3/2 = 12/14 = 6/7.",
        inputMode: "text",
        visual: {
          type: "fractionTiles",
          items: [
            { value: "4/7", label: "Stored shield power" },
            { value: "2/3", label: "Barrier unit" }
          ]
        },
        check: (value) => compareFractions(value, "6/7")
      },
      {
        title: "Med Bay Rations",
        prompt: "A crew member uses 3/8 of a ration pack in the morning and 1/4 in the afternoon. What fraction of the pack was used altogether?",
        hint: "Convert 1/4 to eighths.",
        hintReveal: "1/4 = 2/8, so add 3/8 + 2/8.",
        placeholder: "Example: 5/8",
        success: "Correct. Med Bay reports the supplies accurately.",
        explanation: "3/8 + 1/4 = 5/8.",
        inputMode: "text",
        visual: {
          type: "fractionStrip",
          items: ["Morning: 3/8", "Afternoon: 1/4"]
        },
        check: (value) => compareFractions(value, "5/8")
      },
      {
        title: "Emergency Vote",
        prompt: "Three quarters of the crew suspect Red, and two thirds of that group have evidence. What fraction of the whole crew both suspect Red and have evidence?",
        hint: "This is a fraction of a fraction, so multiply.",
        hintReveal: "Calculate 3/4 x 2/3.",
        placeholder: "Example: 1/2",
        success: "Evidence confirmed. The vote panel is ready.",
        explanation: "3/4 x 2/3 = 1/2.",
        inputMode: "text",
        visual: {
          type: "fractionStrip",
          items: ["Suspect Red: 3/4", "Have evidence: 2/3 of that group"]
        },
        check: (value) => compareFractions(value, "1/2")
      },
      {
        title: "Final Accusation",
        prompt: "Three witness reports each cover a fraction of the sabotage timeline. Choose the greatest fraction so the captain can use the strongest report in the final accusation.",
        hint: "Turn each value into a decimal or use common denominators.",
        hintReveal: "11/12 is about 0.917, which is larger than the others.",
        success: "Case closed. The impostor has been identified.",
        explanation: "11/12 is the greatest value here.",
        inputMode: "choices",
        visual: {
          type: "fractionStrip",
          items: ["11/12", "7/8", "5/6"]
        },
        choices: [
          { label: "11/12", caption: "Crew Report A", value: "11/12" },
          { label: "7/8", caption: "Crew Report B", value: "7/8" },
          { label: "5/6", caption: "Crew Report C", value: "5/6" }
        ],
        check: (value) => compareFractions(value, "11/12")
      },
      {
        title: "Scrubber Efficiency",
        prompt: "Only 5/6 of the oxygen scrubber is active, and each active section is working at 3/4 efficiency. What fraction of full scrubber performance do you get overall?",
        hint: "Multiply the two fractions, then simplify.",
        hintReveal: "5 x 3 = 15 and 6 x 4 = 24.",
        placeholder: "Example: 5/8",
        success: "Correct. Fresh air is flowing again.",
        explanation: "5/6 x 3/4 = 15/24 = 5/8.",
        inputMode: "text",
        visual: {
          type: "fractionTiles",
          items: [
            { value: "5/6", label: "Active scrubber" },
            { value: "3/4", label: "Efficiency level" }
          ]
        },
        check: (value) => compareFractions(value, "5/8")
      },
      {
        title: "Escape Pod Refuel",
        prompt: "An escape pod has 2/5 of a fuel cell left. Each restart burst uses 3/10 of a cell. How many restart bursts can that pod still make?",
        hint: "Division tells you how many groups fit into the amount available.",
        hintReveal: "Compute 2/5 divided by 3/10 by flipping the second fraction.",
        placeholder: "Example: 4/3",
        success: "Correct. The launch crew can now plan the pod sequence.",
        explanation: "2/5 divided by 3/10 = 2/5 x 10/3 = 4/3.",
        inputMode: "text",
        visual: {
          type: "fractionTiles",
          items: [
            { value: "2/5", label: "Fuel available" },
            { value: "3/10", label: "Fuel per burst" }
          ]
        },
        check: (value) => compareFractions(value, "4/3")
      },
      {
        title: "Repair Beam Calibration",
        prompt: "A repair beam is set to 7/12 strength, and the chief engineer wants 6/7 of that amount directed at the reactor seal. What fraction of full strength hits the seal?",
        hint: "Multiply the fraction by the fraction of that amount.",
        hintReveal: "7/12 x 6/7 cancels neatly.",
        placeholder: "Example: 1/2",
        success: "Exactly. The seal receives the right energy level.",
        explanation: "7/12 x 6/7 = 42/84 = 1/2.",
        inputMode: "text",
        visual: {
          type: "fractionTiles",
          items: [
            { value: "7/12", label: "Beam strength" },
            { value: "6/7", label: "Portion redirected" }
          ]
        },
        check: (value) => compareFractions(value, "1/2")
      },
      {
        title: "Antidote Packets",
        prompt: "Med Bay has 3/4 of a litre of antidote left. Each emergency packet uses 1/8 of a litre. How many full packets can be filled?",
        hint: "Divide the amount available by the amount per packet.",
        hintReveal: "Think 3/4 divided by 1/8.",
        placeholder: "Example: 6",
        success: "Correct. Six packets can be filled for the crew.",
        explanation: "3/4 divided by 1/8 = 3/4 x 8 = 6.",
        inputMode: "text",
        visual: {
          type: "fractionTiles",
          items: [
            { value: "3/4", label: "Antidote left" },
            { value: "1/8", label: "Litres per packet" }
          ]
        },
        check: (value) => compareFractions(value, "6")
      },
      {
        title: "Final Reactor Transfer",
        prompt: "The last repair phase can reroute 3/8 of whatever energy remains in a cell that is currently 9/10 full. What fraction of a full cell gets rerouted into the reactor?",
        hint: "Find 3/8 of 9/10 by multiplying.",
        hintReveal: "Multiply 9 by 3 and 10 by 8.",
        placeholder: "Example: 27/80",
        success: "Correct. The reactor has enough energy for the final scan.",
        explanation: "9/10 x 3/8 = 27/80.",
        inputMode: "text",
        visual: {
          type: "fractionTiles",
          items: [
            { value: "9/10", label: "Energy remaining" },
            { value: "3/8", label: "Portion rerouted" }
          ]
        },
        check: (value) => compareFractions(value, "27/80")
      }
    ]
  };
}

function compareFractions(input, expected) {
  const parsedInput = parseFraction(input);
  const parsedExpected = parseFraction(expected);

  if (!parsedInput || !parsedExpected) {
    return false;
  }

  return Math.abs(parsedInput - parsedExpected) < 0.0001;
}

function parseFraction(value) {
  const cleaned = String(value).trim().replace(/\s+/g, "");
  if (!cleaned) {
    return null;
  }

  if (cleaned.includes(",")) {
    return null;
  }

  if (cleaned.includes("/")) {
    const [numeratorText, denominatorText] = cleaned.split("/");
    const numerator = Number(numeratorText);
    const denominator = Number(denominatorText);
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
      return null;
    }
    return numerator / denominator;
  }

  const numeric = Number(cleaned);
  return Number.isFinite(numeric) ? numeric : null;
}

function normaliseList(value) {
  return value
    .split(",")
    .map((item) => item.trim().replace(/\s+/g, ""))
    .filter(Boolean)
    .join(",");
}

function lcmFromFractions(first, second) {
  const denominatorA = Number(first.split("/")[1]);
  const denominatorB = Number(second.split("/")[1]);
  return lcm(denominatorA, denominatorB);
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}
