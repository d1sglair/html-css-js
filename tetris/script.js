const canvas = document.getElementById("tetris");
const ctx = canvas.getContext("2d");
const scoreElem = document.getElementById("score");
const restartBtn = document.getElementById("restart");

const ROWS = 20;
const COLS = 10;
const BLOCK = 20;
const COLORS = [
  "#222",      // 0: empty
  "#00f0f0",   // 1: I
  "#0000f0",   // 2: J
  "#f0a000",   // 3: L
  "#f0f000",   // 4: O
  "#00f000",   // 5: S
  "#a000f0",   // 6: T
  "#f00000"    // 7: Z
];

// Tetromino shapes
const SHAPES = [
  [],
  [[1, 1, 1, 1]],                  // I
  [[2, 0, 0], [2, 2, 2]],          // J
  [[0, 0, 3], [3, 3, 3]],          // L
  [[4, 4], [4, 4]],                // O
  [[0, 5, 5], [5, 5, 0]],          // S
  [[0, 6, 0], [6, 6, 6]],          // T
  [[7, 7, 0], [0, 7, 7]]           // Z
];

let board, current, pos, score, gameOver, dropInterval, dropTimer;

function resetGame() {
  board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  score = 0;
  gameOver = false;
  spawn();
  if (dropTimer) clearInterval(dropTimer);
  dropTimer = setInterval(drop, 500);
  update();
}

function randomTetromino() {
  const id = Math.floor(Math.random() * 7) + 1;
  return {
    id,
    shape: SHAPES[id].map(row => [...row])
  };
}

function spawn() {
  current = randomTetromino();
  pos = { x: Math.floor((COLS - current.shape[0].length) / 2), y: 0 };
  if (collide(pos.x, pos.y, current.shape)) {
    gameOver = true;
    clearInterval(dropTimer);
    alert("Game Over!");
  }
}

function collide(x, y, shape) {
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c]) {
        let nx = x + c, ny = y + r;
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS || board[ny][nx]) return true;
      }
    }
  }
  return false;
}

function merge() {
  current.shape.forEach((row, r) => {
    row.forEach((val, c) => {
      if (val) board[pos.y + r][pos.x + c] = val;
    });
  });
}

function clearLines() {
  let lines = 0;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r].every(cell => cell)) {
      board.splice(r, 1);
      board.unshift(Array(COLS).fill(0));
      lines++;
      r++;
    }
  }
  if (lines) score += lines * 100;
}

function drawBlock(x, y, val) {
  ctx.fillStyle = COLORS[val];
  ctx.fillRect(x * BLOCK, y * BLOCK, BLOCK - 1, BLOCK - 1);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // draw board
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      drawBlock(c, r, board[r][c]);

  // draw current tetromino
  current.shape.forEach((row, r) =>
    row.forEach((val, c) => {
      if (val) drawBlock(pos.x + c, pos.y + r, val);
    })
  );
}

function update() {
  draw();
  scoreElem.textContent = "Score: " + score;
}

function drop() {
  if (!gameOver) {
    if (!collide(pos.x, pos.y + 1, current.shape)) {
      pos.y++;
    } else {
      merge();
      clearLines();
      spawn();
    }
    update();
  }
}

function move(dx) {
  if (!collide(pos.x + dx, pos.y, current.shape)) {
    pos.x += dx;
    update();
  }
}

function rotateMatrix(matrix) {
  // Rotates any 2D matrix clockwise
  return matrix[0].map((_, i) => matrix.map(row => row[i]).reverse());
}

function rotate() {
  const rotated = rotateMatrix(current.shape);
  if (!collide(pos.x, pos.y, rotated)) {
    current.shape = rotated;
    update();
  }
}

// Controls
document.addEventListener("keydown", e => {
  if (gameOver) return;
  if (e.key === "ArrowLeft") move(-1);
  else if (e.key === "ArrowRight") move(1);
  else if (e.key === "ArrowDown") drop();
  else if (e.key === "ArrowUp") rotate();
});

restartBtn.onclick = resetGame;

resetGame();