const startScreen = document.getElementById("startScreen");
const vsScreen = document.getElementById("vsScreen");
const gameArea = document.getElementById("gameArea");
const playerNameInput1 = document.getElementById("playerName1");
const playerNameInput2 = document.getElementById("playerName2");
const startBtn = document.getElementById("startBtn");
const gameBoard = document.getElementById("gameBoard");
const statusDiv = document.getElementById("status");
const restartBtn = document.getElementById("restartBtn");
const modeRadios = document.querySelectorAll("input[name='mode']");
const winnerMessage = document.getElementById("winnerMessage");
const leaderboardDiv = document.getElementById("leaderboard");
const centeredLeaderboardDiv = document.getElementById("centeredLeaderboard");
const toggleLeaderboardBtn = document.getElementById("toggleLeaderboardBtn");
const player1Display = document.getElementById("player1Display");
const player2Display = document.getElementById("player2Display");
const LEADERBOARD_KEY = "ticTacToeLeaderboardPro";
const STATS_KEY = "ticTacToeStatsPro";
const ACHIEVEMENTS_KEY = "ticTacToeAchievementsPro";
const HISTORY_KEY = "ticTacToeHistoryPro";

let board = Array(9).fill("");
let currentPlayer = "X";
let gameActive = true;
let gameMode = "computer";
let difficulty = "easy";
let player1Name = "";
let player2Name = "Computer";
let lastWinner = "";
let turnTimer = null;
const MAX_TURN_TIME = 15; // seconds
let timeLeft = MAX_TURN_TIME;

// Game statistics
let gameStats = {
  totalGames: 0,
  wins: 0,
  draws: 0,
  losses: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastResult: null
};

// Achievements system
const achievements = [
  { id: 'first_win', title: 'First Victory', desc: 'Win your first game', icon: '🏆', unlocked: false },
  { id: 'win_streak_3', title: 'Hot Streak', desc: 'Win 3 games in a row', icon: '🔥', unlocked: false },
  { id: 'win_streak_5', title: 'On Fire', desc: 'Win 5 games in a row', icon: '🚀', unlocked: false },
  { id: 'games_10', title: 'Getting Started', desc: 'Play 10 games', icon: '🎮', unlocked: false },
  { id: 'games_50', title: 'Dedicated Player', desc: 'Play 50 games', icon: '💪', unlocked: false },
  { id: 'perfect_game', title: 'Perfect Game', desc: 'Win without opponent scoring', icon: '⭐', unlocked: false },
  { id: 'comeback_king', title: 'Comeback King', desc: 'Win after being behind', icon: '👑', unlocked: false },
  { id: 'speed_demon', title: 'Speed Demon', desc: 'Win in under 30 seconds', icon: '⚡', unlocked: false }
];

let gameHistory = [];

const winSound = document.getElementById("winSound");
const drawSound = document.getElementById("drawSound");
const frontResultsBtn = document.getElementById('frontResultsBtn');

// Show/hide player 2 input based on mode
modeRadios.forEach(radio => {
  radio.addEventListener("change", () => {
    if (document.querySelector("input[name='mode']:checked").value === "player") {
      playerNameInput2.style.display = "block";
    } else {
      playerNameInput2.style.display = "none";
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  leaderboardDiv.style.display = "none";
  centeredLeaderboardDiv.style.display = "none";
  loadGameData();
  initializeTabs();
  updateDifficultyVisibility();
  // Wire toggle once DOM is ready
  if (toggleLeaderboardBtn) {
    toggleLeaderboardBtn.addEventListener('click', () => {
      const data = loadLeaderboard();
      if (centeredLeaderboardDiv.style.display === 'flex') {
        centeredLeaderboardDiv.style.display = 'none';
      } else {
        centeredLeaderboardDiv.style.display = data.length ? 'flex' : 'none';
        if (data.length) renderCenteredLeaderboard(data, lastWinner);
      }
    });
  }

  // Close button inside modal
  const lbCloseBtn = document.querySelector('.lb-close');
  if (lbCloseBtn) {
    lbCloseBtn.addEventListener('click', () => {
      centeredLeaderboardDiv.style.display = 'none';
    });
  }

  // Start screen Results button
  if (frontResultsBtn) {
    frontResultsBtn.addEventListener('click', () => {
      const data = loadLeaderboard();
      centeredLeaderboardDiv.style.display = data.length ? 'flex' : 'none';
      if (data.length) renderCenteredLeaderboard(data, lastWinner);
    });
  }
});

startBtn.onclick = () => {
  player1Name = playerNameInput1.value.trim();
  const selectedMode = document.querySelector("input[name='mode']:checked").value;
  difficulty = document.querySelector("input[name='difficulty']:checked").value;

  if (!player1Name) {
    alert("Please enter Player 1 name.");
    return;
  }
  if (selectedMode === "player") {
    player2Name = playerNameInput2.value.trim();
    if (!player2Name) {
      alert("Please enter Player 2 name for Player vs Player mode.");
      return;
    }
  } else {
    player2Name = "Computer";
  }

  gameMode = selectedMode;
  
  // Show VS screen
  showVSScreen();
};

function showVSScreen() {
  // Hide start screen and show VS screen
  startScreen.style.display = "none";
  vsScreen.style.display = "flex";
  
  // Set player names
  player1Display.textContent = player1Name;
  player2Display.textContent = player2Name;
  
  // After 3 seconds, start the game
  setTimeout(() => {
    startGame();
  }, 3000);
}

function startGame() {
  // Hide VS screen and show game area
  vsScreen.style.display = "none";
  gameArea.style.display = "block";
  winnerMessage.style.display = "none";
  leaderboardDiv.style.display = "none";
  centeredLeaderboardDiv.style.display = "none";
  resetGame();
  statusDiv.textContent = `${player1Name}'s turn (X)`;
  renderBoard();
  startTurnTimer();
}

function renderBoard() {
  gameBoard.innerHTML = "";
  board.forEach((cell, idx) => {
    const cellDiv = document.createElement("div");
    cellDiv.className = "cell";
    cellDiv.textContent = cell;
    if (cell !== "") {
      cellDiv.classList.add("selected");
      // Add neon styling classes
      if (cell === "X") {
        cellDiv.classList.add("x-symbol");
      } else if (cell === "O") {
        cellDiv.classList.add("o-symbol");
      }
    }
    cellDiv.onclick = () => handleMove(idx);
    gameBoard.appendChild(cellDiv);
  });
}

function handleMove(idx) {
  if (!board[idx] && gameActive) {
    board[idx] = currentPlayer;
    renderBoard();

    if (checkWinner()) {
      const winnerText = currentPlayer === "X" ? 
        `${player1Name} 🏆 wins!` : `${player2Name} 🏆 wins!`;
      lastWinner = currentPlayer === "X" ? player1Name : player2Name;
      showWinner(winnerText, lastWinner);
      gameActive = false;
      updateLeaderboard(lastWinner, null);
      updateStatistics(currentPlayer === "X" ? 'win' : 'loss', lastWinner);
      winSound.play();
      stopTurnTimer();
      return;
    }

    if (board.every(v => v !== "")) {
      statusDiv.textContent = "It's a draw!";
      winnerMessage.textContent = "🤝 It's a Draw! 🤝";
      winnerMessage.style.display = "flex";
      gameActive = false;
      updateLeaderboard(null, true);
      updateStatistics('draw', null);
      
      // Hide side leaderboard and show centered leaderboard after delay
      leaderboardDiv.style.display = "none";
      
      setTimeout(() => {
        centeredLeaderboardDiv.style.display = "flex";
        renderCenteredLeaderboard(loadLeaderboard(), lastWinner);
      }, 2000);
      
      drawSound.play();
      stopTurnTimer();
      return;
    }

    switchPlayer();
    startTurnTimer();

    if (gameMode === "computer" && currentPlayer === "O" && gameActive) {
      setTimeout(computerMove, 600);
    }
  }
}

function switchPlayer() {
  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusDiv.textContent = currentPlayer === "X" 
    ? `${player1Name}'s turn (X)` 
    : `${player2Name}'s turn (O)`;
}

function showWinner(text, winnerName) {
  statusDiv.textContent = "";
  winnerMessage.textContent = text;
  winnerMessage.style.display = "flex";
  
  // Hide side leaderboard initially
  leaderboardDiv.style.display = "none";
  
  // Add celebration effects
  createCelebrationEffect();
  
  // Show centered leaderboard after celebration delay
  setTimeout(() => {
    centeredLeaderboardDiv.style.display = "flex";
    renderCenteredLeaderboard(loadLeaderboard(), winnerName);
  }, 3000); // 3 seconds delay for celebration
}

function computerMove() {
  if (!gameActive) return;

  const moveIndex = getComputerMove();
  if (moveIndex === -1) return;

  board[moveIndex] = "O";
  renderBoard();

  if (checkWinner()) {
    lastWinner = player2Name;
    showWinner(`${player2Name} 🏆 wins!`, player2Name);
    gameActive = false;
    updateLeaderboard(player2Name, null);
    updateStatistics('loss', player2Name);
    winSound.play();
    stopTurnTimer();
    return;
  }

  if (board.every(v => v !== "")) {
    statusDiv.textContent = "It's a draw!";
    winnerMessage.textContent = "🤝 It's a Draw! 🤝";
    winnerMessage.style.display = "flex";
    gameActive = false;
    updateLeaderboard(null, true);
    updateStatistics('draw', null);
    
    // Hide side leaderboard and show centered leaderboard after delay
    leaderboardDiv.style.display = "none";
    
    setTimeout(() => {
      centeredLeaderboardDiv.style.display = "flex";
      renderCenteredLeaderboard(loadLeaderboard(), lastWinner);
    }, 2000);
    
    drawSound.play();
    stopTurnTimer();
    return;
  }

  switchPlayer();
  startTurnTimer();
}

function checkWinner() {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  return wins.some(pattern => pattern.every(idx => board[idx] === currentPlayer));
}

restartBtn.onclick = () => {
  winnerMessage.style.display = "none";
  leaderboardDiv.style.display = "none";
  centeredLeaderboardDiv.style.display = "none";
  resetGame();
  renderBoard();
  statusDiv.textContent = `${player1Name}'s turn (X)`;
  gameActive = true;
  stopTurnTimer();
  startTurnTimer();
};

function resetGame() {
  board = Array(9).fill("");
  currentPlayer = "X";
  gameActive = true;
  statusDiv.textContent = `${player1Name}'s turn (X)`;
  renderBoard();
  winnerMessage.style.display = "none";
}

// Leaderboard functions
function loadLeaderboard() {
  const saved = localStorage.getItem(LEADERBOARD_KEY);
  return saved ? JSON.parse(saved) : [];
}

function saveLeaderboard(data) {
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(data));
}

function updateLeaderboard(winnerName, draw) {
  let leaderboard = loadLeaderboard();
  if (draw) {
    [player1Name, player2Name].forEach(n => {
      let entry = leaderboard.find(e => e.name === n);
      if (entry) {
        entry.draws = (entry.draws || 0) + 1;
      } else {
        leaderboard.push({name:n, score:0, draws:1});
      }
    });
  } else if (winnerName) {
    let entry = leaderboard.find(e => e.name === winnerName);
    if (entry) {
      entry.score++;
    } else {
      leaderboard.push({name:winnerName, score:1, draws:0});
    }
  }
  leaderboard.sort((a,b) => b.score - a.score || b.draws - a.draws);
  saveLeaderboard(leaderboard);
  // Don't show side leaderboard during gameplay - only show centered one after game ends
}

function renderLeaderboard(data, highlightName) {
  // Only show side leaderboard if game is not active (for debugging/admin purposes)
  // During normal gameplay, this should not be called
  leaderboardDiv.style.display = "none"; // Always hide side leaderboard during gameplay
  let html = `<thead><tr><th>Rank</th><th>Player</th><th>Wins</th><th>Draws</th></tr></thead><tbody>`;
  data.forEach((entry, idx) => {
    const highlight = entry.name === highlightName ? "highlight" : "";
    html += `<tr class="lb-row ${highlight}"><td>${idx+1}</td><td class="lb-player">${entry.name}</td><td class="lb-wins">${entry.score}</td><td class="lb-draws">${entry.draws || 0}</td></tr>`;
  });
  html += `</tbody>`;
  leaderboardDiv.querySelector(".lb-table").innerHTML = html;
}

function renderCenteredLeaderboard(data, highlightName) {
  centeredLeaderboardDiv.style.display = data.length ? "flex" : "none";
  let html = `<thead><tr><th>Rank</th><th>Player</th><th>Wins</th><th>Draws</th></tr></thead><tbody>`;
  data.forEach((entry, idx) => {
    const highlight = entry.name === highlightName ? "highlight" : "";
    html += `<tr class="lb-row ${highlight}"><td>${idx+1}</td><td class="lb-player">${entry.name}</td><td class="lb-wins">${entry.score}</td><td class="lb-draws">${entry.draws || 0}</td></tr>`;
  });
  html += `</tbody>`;
  centeredLeaderboardDiv.querySelector(".lb-table").innerHTML = html;
}

// Timer and auto-move on timeout (optional)
function startTurnTimer() {
  stopTurnTimer();
  timeLeft = MAX_TURN_TIME;
  updateTimerDisplay();

  turnTimer = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();

    if (timeLeft <= 0) {
      clearInterval(turnTimer);
      if (gameActive) {
        if (gameMode === "computer" && currentPlayer === "O") {
          computerMove();
        } else {
          switchPlayer();
          startTurnTimer();

          if (gameMode === "computer" && currentPlayer === "O") {
            setTimeout(computerMove, 600);
          }
        }
      }
    }
  }, 1000);
}

function stopTurnTimer() {
  if (turnTimer) clearInterval(turnTimer);
}

function updateTimerDisplay() {
  const timerDiv = document.getElementById("timer");
  timerDiv.textContent = `Time left: ${timeLeft}s`;
}

// Clear data button - handle both buttons
document.querySelectorAll(".clear-btn").forEach(btn => {
  btn.onclick = () => {
    if (confirm("Are you sure you want to clear all game data? This will reset leaderboard, statistics, achievements, and history.")) {
      localStorage.removeItem(LEADERBOARD_KEY);
      localStorage.removeItem(STATS_KEY);
      localStorage.removeItem(ACHIEVEMENTS_KEY);
      localStorage.removeItem(HISTORY_KEY);
      
      // Reset all data
      gameStats = {
        totalGames: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        currentStreak: 0,
        bestStreak: 0,
        lastResult: null
      };
      
      achievements.forEach(achievement => {
        achievement.unlocked = false;
      });
      
      gameHistory = [];
      
      leaderboardDiv.style.display = "none";
      centeredLeaderboardDiv.style.display = "none";
      
      // Refresh displays
      updateStatisticsDisplay();
      updateAchievementsDisplay();
      updateHistoryDisplay();
    }
  };
});

// Play again button in centered leaderboard
document.querySelector(".play-again-btn").onclick = () => {
  centeredLeaderboardDiv.style.display = "none";
  winnerMessage.style.display = "none";
  resetGame();
  renderBoard();
  statusDiv.textContent = `${player1Name}'s turn (X)`;
  gameActive = true;
  stopTurnTimer();
  startTurnTimer();
};

// Simple celebration effect function - just name and trophy
function createCelebrationEffect() {
  // No complex effects, just the winner message with trophy
  // The celebration is handled by CSS animations on the winner message
  return;
}

// Data Management Functions
function loadGameData() {
  // Load statistics
  const savedStats = localStorage.getItem(STATS_KEY);
  if (savedStats) {
    gameStats = { ...gameStats, ...JSON.parse(savedStats) };
  }
  
  // Load achievements
  const savedAchievements = localStorage.getItem(ACHIEVEMENTS_KEY);
  if (savedAchievements) {
    const savedAchievementsData = JSON.parse(savedAchievements);
    achievements.forEach(achievement => {
      if (savedAchievementsData[achievement.id]) {
        achievement.unlocked = true;
      }
    });
  }
  
  // Load game history
  const savedHistory = localStorage.getItem(HISTORY_KEY);
  if (savedHistory) {
    gameHistory = JSON.parse(savedHistory);
  }
}

function saveGameData() {
  localStorage.setItem(STATS_KEY, JSON.stringify(gameStats));
  
  const achievementsData = {};
  achievements.forEach(achievement => {
    if (achievement.unlocked) {
      achievementsData[achievement.id] = true;
    }
  });
  localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(achievementsData));
  
  localStorage.setItem(HISTORY_KEY, JSON.stringify(gameHistory));
}

function updateStatistics(result, winnerName) {
  gameStats.totalGames++;
  
  if (result === 'win') {
    gameStats.wins++;
    gameStats.currentStreak++;
    if (gameStats.currentStreak > gameStats.bestStreak) {
      gameStats.bestStreak = gameStats.currentStreak;
    }
    gameStats.lastResult = 'win';
  } else if (result === 'draw') {
    gameStats.draws++;
    gameStats.currentStreak = 0;
    gameStats.lastResult = 'draw';
  } else {
    gameStats.losses++;
    gameStats.currentStreak = 0;
    gameStats.lastResult = 'loss';
  }
  
  // Add to game history
  const historyEntry = {
    date: new Date().toLocaleString(),
    result: result,
    winner: winnerName,
    mode: gameMode,
    difficulty: difficulty
  };
  gameHistory.unshift(historyEntry);
  if (gameHistory.length > 20) {
    gameHistory = gameHistory.slice(0, 20);
  }
  
  checkAchievements();
  saveGameData();
}

function checkAchievements() {
  let newAchievements = [];
  
  achievements.forEach(achievement => {
    if (!achievement.unlocked) {
      let unlocked = false;
      
      switch (achievement.id) {
        case 'first_win':
          unlocked = gameStats.wins >= 1;
          break;
        case 'win_streak_3':
          unlocked = gameStats.currentStreak >= 3;
          break;
        case 'win_streak_5':
          unlocked = gameStats.currentStreak >= 5;
          break;
        case 'games_10':
          unlocked = gameStats.totalGames >= 10;
          break;
        case 'games_50':
          unlocked = gameStats.totalGames >= 50;
          break;
      }
      
      if (unlocked) {
        achievement.unlocked = true;
        newAchievements.push(achievement);
      }
    }
  });
  
  if (newAchievements.length > 0) {
    showAchievementNotification(newAchievements);
  }
}

function showAchievementNotification(newAchievements) {
  newAchievements.forEach(achievement => {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'achievement-notification';
    notification.innerHTML = `
      <div class="achievement-notification-content">
        <div class="achievement-icon">${achievement.icon}</div>
        <div class="achievement-text">
          <div class="achievement-title">Achievement Unlocked!</div>
          <div class="achievement-name">${achievement.title}</div>
        </div>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
  });
}

// Tab Management
function initializeTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  
  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetTab = button.getAttribute('data-tab');
      
      // Remove active class from all buttons and contents
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));
      
      // Add active class to clicked button and corresponding content
      button.classList.add('active');
      document.getElementById(`${targetTab}-tab`).classList.add('active');
      
      // Load content based on tab
      switch(targetTab) {
        case 'statistics':
          updateStatisticsDisplay();
          break;
        case 'achievements':
          updateAchievementsDisplay();
          break;
        case 'history':
          updateHistoryDisplay();
          break;
      }
    });
  });
}

function updateStatisticsDisplay() {
  document.getElementById('totalGames').textContent = gameStats.totalGames;
  document.getElementById('winRate').textContent = gameStats.totalGames > 0 ? 
    Math.round((gameStats.wins / gameStats.totalGames) * 100) + '%' : '0%';
  document.getElementById('currentStreak').textContent = gameStats.currentStreak;
  document.getElementById('bestStreak').textContent = gameStats.bestStreak;
}

function updateAchievementsDisplay() {
  const achievementsGrid = document.getElementById('achievementsGrid');
  achievementsGrid.innerHTML = '';
  
  achievements.forEach(achievement => {
    const card = document.createElement('div');
    card.className = `achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}`;
    card.innerHTML = `
      <div class="achievement-icon">${achievement.icon}</div>
      <div class="achievement-title">${achievement.title}</div>
      <div class="achievement-desc">${achievement.desc}</div>
    `;
    achievementsGrid.appendChild(card);
  });
}

function updateHistoryDisplay() {
  const gameHistoryDiv = document.getElementById('gameHistory');
  gameHistoryDiv.innerHTML = '';
  
  if (gameHistory.length === 0) {
    gameHistoryDiv.innerHTML = '<div style="text-align: center; color: #666; padding: 20px;">No games played yet</div>';
    return;
  }
  
  gameHistory.forEach(entry => {
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    
    let resultText = '';
    if (entry.result === 'win') {
      resultText = `🏆 ${entry.winner} won`;
    } else if (entry.result === 'draw') {
      resultText = '🤝 Draw';
    } else {
      resultText = `😔 ${entry.winner} won`;
    }
    
    historyItem.innerHTML = `
      <div class="history-result">${resultText}</div>
      <div class="history-date">${entry.date}</div>
    `;
    gameHistoryDiv.appendChild(historyItem);
  });
}

function updateDifficultyVisibility() {
  const difficultySelect = document.getElementById('difficultySelect');
  const modeRadios = document.querySelectorAll("input[name='mode']");
  
  modeRadios.forEach(radio => {
    radio.addEventListener("change", () => {
      if (radio.value === "computer") {
        difficultySelect.style.display = "block";
      } else {
        difficultySelect.style.display = "none";
      }
    });
  });
}

// Enhanced Computer AI
function getComputerMove() {
  const emptyIndices = board.map((val, idx) => (val === "" ? idx : null)).filter(v => v !== null);
  
  if (emptyIndices.length === 0) return -1;
  
  // Easy: Random moves
  if (difficulty === "easy") {
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }
  
  // Medium: Try to win, then block, then random
  if (difficulty === "medium") {
    // Try to win
    for (let idx of emptyIndices) {
      board[idx] = "O";
      if (checkWinner()) {
        board[idx] = "";
        return idx;
      }
      board[idx] = "";
    }
    
    // Try to block
    for (let idx of emptyIndices) {
      board[idx] = "X";
      if (checkWinner()) {
        board[idx] = "";
        return idx;
      }
      board[idx] = "";
    }
    
    // Random move
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }
  
  // Hard: Minimax algorithm
  if (difficulty === "hard") {
    let bestScore = -Infinity;
    let bestMove = emptyIndices[0];
    
    for (let idx of emptyIndices) {
      board[idx] = "O";
      let score = minimax(board, 0, false);
      board[idx] = "";
      
      if (score > bestScore) {
        bestScore = score;
        bestMove = idx;
      }
    }
    
    return bestMove;
  }
  
  return emptyIndices[0];
}

function minimax(board, depth, isMaximizing) {
  if (checkWinner()) {
    return isMaximizing ? -10 + depth : 10 - depth;
  }
  
  if (board.every(cell => cell !== "")) {
    return 0;
  }
  
  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === "") {
        board[i] = "O";
        let score = minimax(board, depth + 1, false);
        board[i] = "";
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === "") {
        board[i] = "X";
        let score = minimax(board, depth + 1, true);
        board[i] = "";
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

// Add flash effect CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes flashEffect {
    0% { opacity: 0; }
    50% { opacity: 0.3; }
    100% { opacity: 0; }
  }
  
  .achievement-notification {
    position: fixed;
    top: 20px;
    right: 20px;
    background: linear-gradient(135deg, #4ade80, #22c55e);
    border-radius: 10px;
    padding: 15px 20px;
    box-shadow: 0 4px 20px rgba(74, 222, 128, 0.3);
    transform: translateX(100%);
    transition: transform 0.3s ease;
    z-index: 3000;
    border: 2px solid #ffffff;
  }
  
  .achievement-notification.show {
    transform: translateX(0);
  }
  
  .achievement-notification-content {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  .achievement-notification .achievement-icon {
    font-size: 1.5rem;
  }
  
  .achievement-notification .achievement-text {
    color: #ffffff;
  }
  
  .achievement-notification .achievement-title {
    font-weight: 600;
    font-size: 0.9rem;
    opacity: 0.9;
  }
  
  .achievement-notification .achievement-name {
    font-weight: 700;
    font-size: 1rem;
  }
`;
document.head.appendChild(style);
