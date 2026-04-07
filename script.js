const WORD_BANK = {
  "Animals": ["Dog", "Cat", "Fish", "Bird", "Horse", "Rabbit", "Lion", "Monkey"],
  "Food": ["Pizza", "Apple", "Bread", "Rice", "Cake", "Banana", "Soup", "Cheese"],
  "School objects": ["Pencil", "Book", "Eraser", "Ruler", "Backpack", "Chair", "Table", "Pen"],
  "Transport": ["Bus", "Car", "Train", "Bike", "Plane", "Boat", "Truck", "Taxi"],
  "Jobs": ["Teacher", "Doctor", "Farmer", "Chef", "Firefighter", "Pilot", "Nurse", "Police officer"],
  "Clothes": ["T-shirt", "Hat", "Shoes", "Dress", "Jacket", "Socks", "Skirt", "Coat"],
  "Body parts": ["Hand", "Eye", "Nose", "Mouth", "Ear", "Foot", "Arm", "Leg"],
  "Toys": ["Ball", "Doll", "Puzzle", "Robot", "Kite", "Teddy bear", "Blocks", "Yo-yo"],
  "Places": ["Park", "Beach", "School", "Zoo", "Hospital", "Farm", "Museum", "Library"],
  "Weather": ["Rain", "Sun", "Wind", "Cloud", "Snow", "Storm", "Rainbow", "Fog"]
};

const DEFAULT_PLAYERS = ["Player 1", "Player 2", "Player 3", "Player 4", "Player 5"];
const CATEGORY_ICONS = {
  "Animals": "🐶",
  "Food": "🍕",
  "School objects": "✏️",
  "Transport": "🚗",
  "Jobs": "👩‍🚒",
  "Clothes": "👕",
  "Body parts": "🖐️",
  "Toys": "🧸",
  "Places": "🏖️",
  "Weather": "🌦️"
};

const state = {
  playerCount: 4,
  players: DEFAULT_PLAYERS.slice(0, 4),
  scores: Array(4).fill(0),
  roundNumber: 1,
  roundTime: 30,
  selectedCategories: Object.keys(WORD_BANK),
  timerId: null,
  timerRunning: false,
  round: null
};

const screenIds = ["setup-screen", "reveal-screen", "turn-screen", "vote-screen", "results-screen"];

const elements = {
  playerInputs: DEFAULT_PLAYERS.map((_, index) => document.getElementById(`player-${index}`)),
  playerCountButtons: Array.from(document.querySelectorAll(".count-button")),
  scoreboard: document.getElementById("scoreboard"),
  timeButtons: Array.from(document.querySelectorAll(".time-button")),
  categoryList: document.getElementById("category-list"),
  categoryWarning: document.getElementById("category-warning"),
  selectAllCategoriesBtn: document.getElementById("select-all-categories-btn"),
  clearCategoriesBtn: document.getElementById("clear-categories-btn"),
  startGameBtn: document.getElementById("start-game-btn"),
  resetScoresBtn: document.getElementById("reset-scores-btn"),
  revealProgress: document.getElementById("reveal-progress"),
  revealPlayerName: document.getElementById("reveal-player-name"),
  revealInstruction: document.getElementById("reveal-instruction"),
  roleCard: document.getElementById("role-card"),
  roleLabel: document.getElementById("role-label"),
  roleText: document.getElementById("role-text"),
  revealRoleBtn: document.getElementById("reveal-role-btn"),
  nextRevealBtn: document.getElementById("next-reveal-btn"),
  turnPlayerName: document.getElementById("turn-player-name"),
  timerDisplay: document.getElementById("timer-display"),
  timerToggleBtn: document.getElementById("timer-toggle-btn"),
  nextTurnBtn: document.getElementById("next-turn-btn"),
  turnOrder: document.getElementById("turn-order"),
  voteProgress: document.getElementById("vote-progress"),
  votePlayerName: document.getElementById("vote-player-name"),
  voteButtons: document.getElementById("vote-buttons"),
  resultsTitle: document.getElementById("results-title"),
  resultsSummary: document.getElementById("results-summary"),
  resultWord: document.getElementById("result-word"),
  resultImpostor: document.getElementById("result-impostor"),
  voteSummary: document.getElementById("vote-summary"),
  pointsSummary: document.getElementById("points-summary"),
  playAgainBtn: document.getElementById("play-again-btn"),
  newGameBtn: document.getElementById("new-game-btn")
};

function init() {
  bindEvents();
  setPlayerCount(state.playerCount);
  syncPlayersFromInputs();
  renderCategoryOptions();
  renderScoreboard();
  updateRoundLabels();
  updateTimerDisplay(state.roundTime);
}

function bindEvents() {
  elements.playerInputs.forEach((input) => {
    input.addEventListener("input", syncPlayersFromInputs);
  });

  elements.playerCountButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setPlayerCount(Number(button.dataset.count));
    });
  });

  elements.timeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.roundTime = Number(button.dataset.time);
      elements.timeButtons.forEach((item) => item.classList.toggle("selected", item === button));
      updateTimerDisplay(state.roundTime);
    });
  });

  elements.startGameBtn.addEventListener("click", startRound);
  elements.resetScoresBtn.addEventListener("click", resetScores);
  elements.selectAllCategoriesBtn.addEventListener("click", selectAllCategories);
  elements.clearCategoriesBtn.addEventListener("click", clearCategories);
  elements.revealRoleBtn.addEventListener("click", revealRole);
  elements.nextRevealBtn.addEventListener("click", nextRevealStep);
  elements.nextTurnBtn.addEventListener("click", nextTurn);
  elements.timerToggleBtn.addEventListener("click", toggleTimer);
  elements.playAgainBtn.addEventListener("click", startRound);
  elements.newGameBtn.addEventListener("click", goToSetup);
}

function syncPlayersFromInputs() {
  state.players = elements.playerInputs
    .slice(0, state.playerCount)
    .map((input, index) => input.value.trim() || DEFAULT_PLAYERS[index]);
  renderScoreboard();
}

function setPlayerCount(count) {
  state.playerCount = count;
  state.scores = resizeScores(state.scores, count);

  elements.playerCountButtons.forEach((button) => {
    button.classList.toggle("selected", Number(button.dataset.count) === count);
  });

  elements.playerInputs.forEach((input, index) => {
    input.parentElement.classList.toggle("player-label-hidden", index >= count);
    input.disabled = index >= count;
  });

  syncPlayersFromInputs();
}

function renderScoreboard() {
  elements.scoreboard.innerHTML = "";

  state.players.forEach((name, index) => {
    const card = document.createElement("article");
    card.className = "score-card";
    card.innerHTML = `
      <p class="score-name">${escapeHtml(name)}</p>
      <p class="score-value">${state.scores[index]}</p>
    `;
    elements.scoreboard.appendChild(card);
  });
}

function renderCategoryOptions() {
  elements.categoryList.innerHTML = "";

  Object.keys(WORD_BANK).forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "category-option";
    button.textContent = `${CATEGORY_ICONS[category] || "📘"} ${category}`;
    button.classList.toggle("selected", state.selectedCategories.includes(category));
    button.setAttribute("aria-pressed", state.selectedCategories.includes(category) ? "true" : "false");
    button.addEventListener("click", () => toggleCategory(category));
    elements.categoryList.appendChild(button);
  });

  updateCategoryWarning();
}

function toggleCategory(category) {
  if (state.selectedCategories.includes(category)) {
    state.selectedCategories = state.selectedCategories.filter((item) => item !== category);
  } else {
    state.selectedCategories = [...state.selectedCategories, category];
  }

  renderCategoryOptions();
}

function selectAllCategories() {
  state.selectedCategories = Object.keys(WORD_BANK);
  renderCategoryOptions();
}

function clearCategories() {
  state.selectedCategories = [];
  renderCategoryOptions();
}

function updateCategoryWarning() {
  const hasCategories = state.selectedCategories.length > 0;
  elements.categoryWarning.hidden = hasCategories;
  elements.startGameBtn.disabled = !hasCategories;
}

function startRound() {
  clearRoundTimer();
  syncPlayersFromInputs();
  updateRoundLabels();

  const categoryNames = state.selectedCategories;
  if (categoryNames.length === 0) {
    updateCategoryWarning();
    showScreen("setup-screen");
    return;
  }

  const category = categoryNames[randomIndex(categoryNames.length)];
  const words = WORD_BANK[category];
  const word = words[randomIndex(words.length)];
  const impostorIndex = randomIndex(state.players.length);

  state.round = {
    category,
    word,
    impostorIndex,
    revealIndex: 0,
    revealShown: false,
    turnIndex: 0,
    turnDone: Array(state.players.length).fill(false),
    timeLeft: state.roundTime,
    votes: Array(state.players.length).fill(null),
    voteIndex: 0
  };

  showScreen("reveal-screen");
  renderRevealStep();
}

function renderRevealStep() {
  const round = state.round;
  const playerName = state.players[round.revealIndex];

  elements.revealProgress.textContent = `Player ${round.revealIndex + 1} of ${state.players.length}`;
  elements.revealPlayerName.textContent = playerName;
  elements.revealInstruction.textContent = `Pass the screen to ${playerName}. Do not let the other players look.`;
  elements.roleLabel.textContent = "Ready?";
  elements.roleText.textContent = "Tap the button to see the secret role.";
  elements.roleCard.classList.add("hidden-role");
  elements.revealRoleBtn.disabled = false;
  elements.nextRevealBtn.disabled = true;
  round.revealShown = false;
}

function revealRole() {
  const round = state.round;
  if (!round || round.revealShown) {
    return;
  }

  const isImpostor = round.revealIndex === round.impostorIndex;
  elements.roleCard.classList.remove("hidden-role");

  if (isImpostor) {
    elements.roleLabel.textContent = "You are the IMPOSTOR";
    elements.roleText.textContent = `Category: ${round.category}`;
  } else {
    elements.roleLabel.textContent = "You are a player";
    elements.roleText.textContent = `Your word is: ${round.word.toUpperCase()}`;
  }

  round.revealShown = true;
  elements.revealRoleBtn.disabled = true;
  elements.nextRevealBtn.disabled = false;
  elements.nextRevealBtn.textContent = round.revealIndex === state.players.length - 1 ? "Start speaking round" : "Hide and pass";
}

function nextRevealStep() {
  const round = state.round;
  if (!round || !round.revealShown) {
    return;
  }

  if (round.revealIndex < state.players.length - 1) {
    round.revealIndex += 1;
    renderRevealStep();
    return;
  }

  startTurnPhase();
}

function startTurnPhase() {
  const round = state.round;
  round.turnIndex = 0;
  round.turnDone = Array(state.players.length).fill(false);
  round.timeLeft = state.roundTime;

  showScreen("turn-screen");
  renderTurnPhase();
  startTimer();
}

function renderTurnPhase() {
  const round = state.round;
  elements.turnPlayerName.textContent = state.players[round.turnIndex];
  updateTimerDisplay(round.timeLeft);
  elements.timerToggleBtn.textContent = state.timerRunning ? "Pause timer" : "Start timer";
  elements.nextTurnBtn.textContent = round.turnIndex === state.players.length - 1 ? "Go to voting" : "Next speaker";

  elements.turnOrder.innerHTML = "";
  state.players.forEach((name, index) => {
    const pill = document.createElement("div");
    pill.className = "turn-pill";
    if (index === round.turnIndex) {
      pill.classList.add("current");
    }
    if (round.turnDone[index]) {
      pill.classList.add("done");
    }
    pill.textContent = name;
    elements.turnOrder.appendChild(pill);
  });
}

function nextTurn() {
  const round = state.round;
  if (!round) {
    return;
  }

  round.turnDone[round.turnIndex] = true;

  if (round.turnIndex < state.players.length - 1) {
    round.turnIndex += 1;
    renderTurnPhase();
    return;
  }

  beginVotingPhase();
}

function beginVotingPhase() {
  clearRoundTimer();
  state.round.voteIndex = 0;
  showScreen("vote-screen");
  renderVotingStep();
}

function renderVotingStep() {
  const round = state.round;
  const voterIndex = round.voteIndex;
  const voterName = state.players[voterIndex];

  elements.voteProgress.textContent = `Vote ${voterIndex + 1} of ${state.players.length}`;
  elements.votePlayerName.textContent = `${voterName}, it is your turn to vote.`;
  elements.voteButtons.innerHTML = "";

  state.players.forEach((name, candidateIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "vote-button";
    button.textContent = name;

    if (candidateIndex === voterIndex) {
      button.disabled = true;
      button.classList.add("self");
      button.textContent = `${name} (you)`;
    } else {
      button.addEventListener("click", () => castVote(candidateIndex));
    }

    elements.voteButtons.appendChild(button);
  });
}

function castVote(candidateIndex) {
  const round = state.round;
  round.votes[round.voteIndex] = candidateIndex;

  if (round.voteIndex < state.players.length - 1) {
    round.voteIndex += 1;
    renderVotingStep();
    return;
  }

  showResults();
}

function showResults() {
  clearRoundTimer();

  const round = state.round;
  const voteCounts = Array(state.players.length).fill(0);
  round.votes.forEach((vote) => {
    if (vote !== null) {
      voteCounts[vote] += 1;
    }
  });

  const highestVotes = Math.max(...voteCounts);
  const impostorVotes = voteCounts[round.impostorIndex];
  const leaders = voteCounts.filter((count) => count === highestVotes).length;
  const impostorCaught = highestVotes > 0 && impostorVotes === highestVotes && leaders === 1;
  const pointsEarned = Array(state.players.length).fill(0);

  round.votes.forEach((vote, voterIndex) => {
    if (vote === round.impostorIndex) {
      pointsEarned[voterIndex] += 2;
    }
  });

  if (!impostorCaught) {
    pointsEarned[round.impostorIndex] += 3;
  }

  state.scores = state.scores.map((score, index) => score + pointsEarned[index]);
  renderScoreboard();

  const correctGuessCount = round.votes.filter((vote) => vote === round.impostorIndex).length;
  elements.resultsTitle.textContent = impostorCaught ? "The impostor was caught!" : "The impostor escaped!";
  elements.resultsSummary.textContent = impostorCaught
    ? `${correctGuessCount} player${correctGuessCount === 1 ? "" : "s"} guessed correctly and earned 2 points.`
    : `The impostor survived, so ${state.players[round.impostorIndex]} earned 3 points.`;
  elements.resultWord.textContent = `${round.word} (${round.category})`;
  elements.resultImpostor.textContent = state.players[round.impostorIndex];

  elements.voteSummary.innerHTML = createSummaryList(
    state.players.map((name, index) => {
      const votedFor = round.votes[index];
      return `${name} voted for ${state.players[votedFor]}.`;
    }),
    state.players.map((_, index) => voteSummaryClass(index, round))
  );

  elements.pointsSummary.innerHTML = createSummaryList(
    state.players.map((name, index) => {
      const value = pointsEarned[index];
      const suffix = value === 1 ? "point" : "points";
      return `${name}: +${value} ${suffix}`;
    }),
    state.players.map((_, index) => pointsSummaryClass(index, round, pointsEarned))
  );

  state.roundNumber += 1;
  updateRoundLabels();
  showScreen("results-screen");
}

function createSummaryList(lines, classes = []) {
  const wrapper = document.createElement("div");
  wrapper.className = "summary-list";

  lines.forEach((line, index) => {
    const item = document.createElement("div");
    item.className = "summary-item";
    if (classes[index]) {
      item.classList.add(classes[index]);
    }

    item.textContent = line;
    wrapper.appendChild(item);
  });

  return wrapper.outerHTML;
}

function toggleTimer() {
  if (!state.round) {
    return;
  }

  if (state.timerRunning) {
    clearRoundTimer();
    renderTurnPhase();
    return;
  }

  startTimer();
  renderTurnPhase();
}

function startTimer() {
  clearRoundTimer();
  state.timerRunning = true;
  elements.timerToggleBtn.textContent = "Pause timer";

  state.timerId = window.setInterval(() => {
    if (!state.round) {
      clearRoundTimer();
      return;
    }

    state.round.timeLeft -= 1;
    updateTimerDisplay(state.round.timeLeft);

    if (state.round.timeLeft <= 0) {
      beginVotingPhase();
    }
  }, 1000);
}

function clearRoundTimer() {
  if (state.timerId) {
    window.clearInterval(state.timerId);
  }

  state.timerId = null;
  state.timerRunning = false;
}

function updateTimerDisplay(totalSeconds) {
  const seconds = Math.max(totalSeconds, 0);
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const remainingSeconds = String(seconds % 60).padStart(2, "0");
  elements.timerDisplay.textContent = `${minutes}:${remainingSeconds}`;
}

function resetScores() {
  state.scores = Array(state.playerCount).fill(0);
  state.roundNumber = 1;
  renderScoreboard();
  updateRoundLabels();
}

function goToSetup() {
  clearRoundTimer();
  showScreen("setup-screen");
}

function showScreen(targetId) {
  screenIds.forEach((screenId) => {
    const screen = document.getElementById(screenId);
    screen.classList.toggle("active", screenId === targetId);
  });
}

function randomIndex(length) {
  return Math.floor(Math.random() * length);
}

function resizeScores(currentScores, targetLength) {
  return Array.from({ length: targetLength }, (_, index) => currentScores[index] || 0);
}

function updateRoundLabels() {
  elements.startGameBtn.textContent = `Start Round ${state.roundNumber}`;
  elements.playAgainBtn.textContent = `Start Round ${state.roundNumber}`;
}

function voteSummaryClass(playerIndex, round) {
  if (playerIndex === round.impostorIndex) {
    return "alert";
  }

  return round.votes[playerIndex] === round.impostorIndex ? "good" : "";
}

function pointsSummaryClass(playerIndex, round, pointsEarned) {
  if (playerIndex === round.impostorIndex && pointsEarned[playerIndex] >= 3) {
    return "alert";
  }

  return pointsEarned[playerIndex] > 0 ? "good" : "";
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

init();
