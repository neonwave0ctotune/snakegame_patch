// =======================
// AUDIO MANAGER
// =======================
const audioManager = {
  current: null,

  tracks: {
    menu: new Audio("music/menu.mp3"),
    single: new Audio("music/single.mp3"),
    multi: new Audio("music/multi.mp3")
  },

  volume: 1,
  muted: false,

  init() {
    Object.values(this.tracks).forEach(t => {
      t.loop = true;
      t.volume = this.volume;
    });
  },

  play(name) {
  const next = this.tracks[name];
  if (!next) return;

  // 🚫 si ya está sonando, no reiniciar
  if (this.current === next) return;

  if (this.current) {
    this.current.pause();
    this.current.currentTime = 0;
  }

  this.current = next;
  this.current.muted = this.muted;
  this.current.volume = this.volume;

  this.current.play().catch(() => {});
},


  stop() {
  if (this.current) {
    this.current.pause();
    this.current.currentTime = 0;
    this.current = null;
  }
},


  setVolume(v) {
    this.volume = v;
    Object.values(this.tracks).forEach(t => t.volume = v);
  },

  toggleMute() {
    this.muted = !this.muted;
    Object.values(this.tracks).forEach(t => t.muted = this.muted);
  }
};

audioManager.init();
document.addEventListener("keydown", () => {
  audioManager.play("menu");
}, { once: true });



// =======================
// CANVAS Y CONTEXTO
// =======================
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);


// =======================
// COLORES TRON
// =======================
const BLUE = "#00ffff";
const ORANGE = "#ff9800";
const touchButtons = [
  { x: 10, y: 250, w: 50, h: 40, action: "up" },
  { x: 10, y: 200, w: 50, h: 40, action: "down" },
  { x: 0, y: 225, w: 50, h: 40, action: "left" },
  { x: 60, y: 225, w: 50, h: 40, action: "right" },
  { x: 240, y: 225, w: 50, h: 50, action: "pause" }
];




// =======================
// ESTADO DEL JUEGO
// =======================
let gameState = "menu"; 
// menu | playing | paused | gameover | audio

let players = 1;
let winner = null;

// =======================
// MENU
// =======================
const menuOptions = ["1 PLAYER", "2 PLAYERS", "AUDIO"];

let menuIndex = 0;

// =======================
// JUGADORES
// =======================
let snake1, snake2;
let dir1, dir2;
let hasMoved1, hasMoved2;
let food;
let score1, score2;

// =======================
// NEON FRAME (CSS CONTROL)
// =======================
let frameColor = BLUE;
let frameInterval = null;

function startNeonFrame() {
  stopNeonFrame();

  if (players === 1) {
    document.documentElement.style.setProperty("--tron-neon", BLUE);
    return;
  }

  frameInterval = setInterval(() => {
    frameColor = frameColor === BLUE ? ORANGE : BLUE;
    document.documentElement.style.setProperty("--tron-neon", frameColor);
  }, 3000);
}

function stopNeonFrame() {
  if (frameInterval) {
    clearInterval(frameInterval);
    frameInterval = null;
  }
}

// =======================
// INICIALIZAR JUEGO
// =======================
function initGame() {
  snake1 = [{ x: 100, y: 150 }];
  dir1 = { x: 0, y: 0 };
  hasMoved1 = false;
  score1 = 0;

  snake2 = [{ x: 200, y: 150 }];
  dir2 = { x: 0, y: 0 };
  hasMoved2 = false;
  score2 = 0;

  food = randomFood();
  winner = null;

  gameState = "playing";
  startNeonFrame();
}

function randomFood() {
  return {
    x: Math.floor(Math.random() * 30) * 10,
    y: Math.floor(Math.random() * 30) * 10
  };
}

// =======================
// MENU CON BOTONES NEON LINEART
// =======================
function drawMenu() {
  ctx.clearRect(0, 0, 300, 300);

  // Fondo
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, 300, 300);

  // Título
  ctx.textAlign = "center";
  ctx.font = "34px Arial";
  ctx.fillStyle = BLUE;
  ctx.shadowColor = BLUE;
  ctx.shadowBlur = 20;
  ctx.fillText("LIGHT CYCLES", 150, 80);
  ctx.shadowBlur = 0;

  // Botones estilo neon lineart
  ctx.font = "22px Arial";
  menuOptions.forEach((opt, i) => {
    const x = 150;
    const y = 140 + i * 50;
    const width = 180;
    const height = 40;

    // Color de glow según selección
    const glowColor = i === menuIndex ? ORANGE : BLUE;

    // Contorno del botón (neon lineart)
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 3;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 15;
    ctx.strokeRect(x - width / 2, y - height / 2, width, height);

    // Texto dentro del botón
    ctx.fillStyle = glowColor;
    ctx.shadowBlur = 20;
    ctx.fillText(opt, x, y + 7);
    ctx.shadowBlur = 0;
  });

  // Indicaciones
  ctx.font = "14px Arial";
  ctx.fillStyle = "#888";
  ctx.fillText("↑ ↓  ENTER", 150, 260);
}

// =======================
// AUDIO SETTINGS
// =======================
function drawAudioMenu() {
  ctx.clearRect(0, 0, 300, 300);

  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, 300, 300);

  // Título
  ctx.font = "28px Arial";
  ctx.textAlign = "center";
  ctx.fillStyle = BLUE;
  ctx.shadowColor = BLUE;
  ctx.shadowBlur = 20;
  ctx.fillText("AUDIO SETTINGS", 150, 60);
  ctx.shadowBlur = 0;

  // Barra de volumen
  const barX = 50;
  const barY = 140;
  const barWidth = 200;
  const barHeight = 10;

  ctx.strokeStyle = ORANGE;
  ctx.lineWidth = 3;
  ctx.shadowColor = ORANGE;
  ctx.shadowBlur = 15;
  ctx.strokeRect(barX, barY, barWidth, barHeight);

  ctx.fillStyle = ORANGE;
ctx.fillRect(
  barX,
  barY,
  barWidth * audioManager.volume,
  barHeight
);

ctx.font = "14px Arial";
ctx.fillStyle = "#aaa";
ctx.fillText(
  `VOLUME: ${Math.round(audioManager.volume * 100)}%`,
  150,
  120
);

ctx.font = "20px Arial";
ctx.fillStyle = audioManager.muted ? ORANGE : BLUE;
ctx.shadowColor = ctx.fillStyle;
ctx.shadowBlur = 15;
ctx.fillText(
  audioManager.muted ? "UNMUTE" : "MUTE",
  150,
  190
);
ctx.shadowBlur = 0;


  // Ayuda
  ctx.font = "12px Arial";
  ctx.fillStyle = "#777";
  ctx.fillText("← → adjust | ENTER toggle | ESC back", 150, 250);
}


// =======================
// HUD DE PUNTOS CORREGIDO
// =======================
function drawScores() {
  ctx.save();
  ctx.font = "14px Arial";

  if (players === 1) {
    // 1 Player
    ctx.textAlign = "left";
    ctx.fillStyle = BLUE;
    ctx.shadowColor = BLUE;
    ctx.shadowBlur = 15;
    ctx.fillText("SCORE: " + score1, 10, 20);
  } else {
    // 2 Players
    // BLUE player
    ctx.textAlign = "left";
    ctx.fillStyle = BLUE;
    ctx.shadowColor = BLUE;
    ctx.shadowBlur = 15;
    ctx.fillText("BLUE: " + score1, 10, 20);

    // ORANGE player
    ctx.textAlign = "right";
    ctx.fillStyle = ORANGE;
    ctx.shadowColor = ORANGE;
    ctx.fillText("ORANGE: " + score2, 290, 20);
  }

  ctx.shadowBlur = 0;
  ctx.restore();
}


// =======================
// GAME OVER
// =======================
function drawGameOver() {
  ctx.fillStyle = "rgba(0,0,0,0.85)";
  ctx.fillRect(0, 0, 300, 300);

  ctx.font = "28px Arial";
  ctx.textAlign = "center";

  let text = "SYSTEM COLLAPSED";
  let color = BLUE;

  if (players === 2) {
    if (winner === "blue") color = BLUE, text = "BLUE WINS";
    if (winner === "orange") color = ORANGE, text = "ORANGE WINS";
  }

  document.documentElement.style.setProperty("--tron-neon", color);

  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 20;
  ctx.fillText(text, 150, 150);
  ctx.shadowBlur = 0;

  ctx.font = "14px Arial";
  ctx.fillText("PRESS ENTER", 150, 190);
}

// =======================
// GRID
// =======================
function drawGrid() {
  ctx.strokeStyle = "rgba(0,255,255,0.15)";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 300; i += 10) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 300);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(300, i);
    ctx.stroke();
  }
}

// =======================
// BOTONES TÁCTILES (MÓVIL)
// =======================
function drawTouchButtons() {
  touchButtons.forEach(btn => {
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fillRect(btn.x, btn.y, btn.w, btn.h);

    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);

    ctx.fillStyle = "#fff";
    ctx.font = "10px Arial";
    ctx.fillText(btn.action.toUpperCase(), btn.x + 5, btn.y + btn.h / 2 + 4);
  });
}


// =======================
// MOVIMIENTO
// =======================
function moveSnake(snake, dir, player) {
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    food = randomFood();
    player === 1 ? score1++ : score2++;
  } else {
    snake.pop();
  }
}

// =======================
// SERPIENTES
// =======================
function drawSnake(snake, color, headColor) {
  ctx.shadowBlur = 18;
  ctx.shadowColor = color;

  snake.forEach((p, i) => {
    ctx.fillStyle = i === 0 ? headColor : color;
    ctx.fillRect(p.x, p.y, 10, 10);
  });

  ctx.shadowBlur = 0;
}

// =======================
// COLISIONES
// =======================
function checkCollisions() {
  const h1 = snake1[0];
  const h2 = players === 2 ? snake2[0] : null;

  // Choque jugador 1
  if (hit(h1, snake1, players === 2 ? snake2 : null)) {
    if (players === 2) winner = "orange";
    audioManager.stop(); // 🔇 detener música
    gameState = "gameover";
    stopNeonFrame();
    return;
  }

  // Choque jugador 2
  if (players === 2 && hit(h2, snake2, snake1)) {
    winner = "blue";
    audioManager.stop(); // 🔇 detener música
    gameState = "gameover";
    stopNeonFrame();
    return;
  }
}


const hit = (h, self, other) =>
  h.x < 0 || h.y < 0 || h.x >= 300 || h.y >= 300 ||
  self.slice(1).some(p => p.x === h.x && p.y === h.y) ||
  (other && other.some(p => p.x === h.x && p.y === h.y));

// =======================
// LOOP PRINCIPAL
// =======================
function draw() {
  if (isMobile) drawTouchButtons();

  if (gameState === "menu") return drawMenu();
  if (gameState === "gameover") return drawGameOver();
  if (gameState === "audio") return drawAudioMenu();


  ctx.clearRect(0, 0, 300, 300);
  drawGrid();
  drawScores();

  // FOOD
  ctx.fillStyle = "#d0ff00";
  ctx.shadowBlur = 10;
  ctx.shadowColor = "#d0ff00";
  ctx.fillRect(food.x, food.y, 10, 10);
  ctx.shadowBlur = 0;

  if (gameState === "paused") {
    ctx.font = "26px Arial";
    ctx.textAlign = "center";
    ctx.fillStyle = frameColor;
    ctx.fillText("PAUSED", 150, 160);
    return;
  }

  if (hasMoved1) moveSnake(snake1, dir1, 1);
  if (players === 2 && hasMoved2) moveSnake(snake2, dir2, 2);

  drawSnake(snake1, BLUE, "#b2ffff");
  if (players === 2) drawSnake(snake2, ORANGE, "#ffd199");

  checkCollisions();
}

// =======================
// CONTROLES
// =======================
document.addEventListener("keydown", e => {


  
if (gameState === "audio") {
  if (e.key === "ArrowLeft") {
    audioManager.setVolume(
      Math.max(0, audioManager.volume - 0.05)
    );
  }

  if (e.key === "ArrowRight") {
    audioManager.setVolume(
      Math.min(1, audioManager.volume + 0.05)
    );
  }

  if (e.key === "Enter") {
    audioManager.toggleMute();
  }

  if (e.key === "Escape") {
    gameState = "menu";
  }

  return;
}



  if (gameState === "menu") {
  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    menuIndex = (menuIndex + 1) % menuOptions.length;
  }

  if (e.key === "Enter") {
    if (menuIndex === 0) {
      players = 1;
      audioManager.play("single"); // 🔥 cambia música
      initGame();
    } 
    else if (menuIndex === 1) {
      players = 2;
      audioManager.play("multi"); // 🔥 cambia música
      initGame();
    } 
   else if (menuIndex === 2) {
  gameState = "audio";
  // 🎵 NO TOCAR LA MÚSICA
}

  }

  return;
}

  if (e.key === "p") {
    gameState = gameState === "playing" ? "paused" : "playing";
    return;
  }

  if (gameState === "gameover" && e.key === "Enter") {
    stopNeonFrame();
    document.documentElement.style.setProperty("--tron-neon", BLUE);
    gameState = "menu";
    audioManager.play("menu");
    return;
  }

  if (e.key === "ArrowUp")    dir1 = { x: 0, y: -10 }, hasMoved1 = true;
  if (e.key === "ArrowDown")  dir1 = { x: 0, y: 10 },  hasMoved1 = true;
  if (e.key === "ArrowLeft")  dir1 = { x: -10, y: 0 }, hasMoved1 = true;
  if (e.key === "ArrowRight") dir1 = { x: 10, y: 0 },  hasMoved1 = true;

  if (players === 2) {
    if (e.key.toLowerCase() === "w") dir2 = { x: 0, y: -10 }, hasMoved2 = true;
    if (e.key.toLowerCase() === "s") dir2 = { x: 0, y: 10 },  hasMoved2 = true;
    if (e.key.toLowerCase() === "a") dir2 = { x: -10, y: 0 }, hasMoved2 = true;
    if (e.key.toLowerCase() === "d") dir2 = { x: 10, y: 0 },  hasMoved2 = true;
  }
});

if (isMobile) {
  canvas.addEventListener("touchstart", e => {
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const tx = touch.clientX - rect.left;
    const ty = touch.clientY - rect.top;

    touchButtons.forEach(btn => {
      if (tx >= btn.x && tx <= btn.x + btn.w && ty >= btn.y && ty <= btn.y + btn.h) {
        switch (btn.action) {
          case "up":    dir1 = { x: 0, y: -10 }; hasMoved1 = true; break;
          case "down":  dir1 = { x: 0, y: 10 };  hasMoved1 = true; break;
          case "left":  dir1 = { x: -10, y: 0 }; hasMoved1 = true; break;
          case "right": dir1 = { x: 10, y: 0 };  hasMoved1 = true; break;
          case "pause": gameState = gameState === "playing" ? "paused" : "playing"; break;
        }
      }
    });
  });
}


// =======================
// LOOP
// =======================
setInterval(draw, 100);
