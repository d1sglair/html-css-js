const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Game constants
const PADDLE_WIDTH = 18;
const PADDLE_HEIGHT = 120;
const PADDLE_MARGIN = 30;
const BALL_SIZE = 21;
const BALL_SPEED = 9;
const AI_SPEED = 10;//6

let playerY = (canvas.height - PADDLE_HEIGHT) / 2;
let aiY = (canvas.height - PADDLE_HEIGHT) / 2;
let ballX = canvas.width / 2 - BALL_SIZE / 2;
let ballY = canvas.height / 2 - BALL_SIZE / 2;
let ballVX = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1);
let ballVY = BALL_SPEED * (Math.random() * 2 - 1);

let playerScore = 0;
let aiScore = 0;

// Draw functions
function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawBall(x, y, size, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + size/2, y + size/2, size/2, 0, Math.PI * 2);
    ctx.fill();
}

function drawNet() {
    ctx.strokeStyle = '#fff';
    ctx.setLineDash([10, 15]);
    ctx.beginPath();
    ctx.moveTo(canvas.width/2, 0);
    ctx.lineTo(canvas.width/2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawScore() {
    ctx.font = "32px Arial";
    ctx.fillStyle = "#fff";
    ctx.fillText(playerScore, canvas.width/4, 40);
    ctx.fillText(aiScore, 3 * canvas.width/4, 40);
}

// Mouse control for player
canvas.addEventListener('mousemove', function(evt) {
    const rect = canvas.getBoundingClientRect();
    const mouseY = evt.clientY - rect.top;
    playerY = mouseY - PADDLE_HEIGHT / 2;
    if (playerY < 0) playerY = 0;
    if (playerY > canvas.height - PADDLE_HEIGHT) playerY = canvas.height - PADDLE_HEIGHT;
});

// Ball and paddle collision detection
function paddleCollision(px, py) {
    return (
        ballX < px + PADDLE_WIDTH &&
        ballX + BALL_SIZE > px &&
        ballY < py + PADDLE_HEIGHT &&
        ballY + BALL_SIZE > py
    );
}

// Main game loop
function update() {
    // Move ball
    ballX += ballVX;
    ballY += ballVY;

    // Wall collision (top/bottom)
    if (ballY <= 0) {
        ballY = 0;
        ballVY = -ballVY;
    }
    if (ballY + BALL_SIZE >= canvas.height) {
        ballY = canvas.height - BALL_SIZE;
        ballVY = -ballVY;
    }

    // Left paddle collision (player)
    if (paddleCollision(PADDLE_MARGIN, playerY)) {
        ballX = PADDLE_MARGIN + PADDLE_WIDTH;
        ballVX = -ballVX;
        // Add some spin based on where it hit the paddle
        let impact = (ballY + BALL_SIZE/2) - (playerY + PADDLE_HEIGHT/2);
        ballVY = impact * 0.25;
    }

    // Right paddle collision (AI)
    if (paddleCollision(canvas.width - PADDLE_MARGIN - PADDLE_WIDTH, aiY)) {
        ballX = canvas.width - PADDLE_MARGIN - PADDLE_WIDTH - BALL_SIZE;
        ballVX = -ballVX;
        let impact = (ballY + BALL_SIZE/2) - (aiY + PADDLE_HEIGHT/2);
        ballVY = impact * 0.25;
    }

    // Score check
    if (ballX < 0) {
        aiScore++;
        resetBall(-1);
    } else if (ballX + BALL_SIZE > canvas.width) {
        playerScore++;
        resetBall(1);
    }

    // AI paddle movement
    let aiCenter = aiY + PADDLE_HEIGHT/2;
    if (aiCenter < ballY + BALL_SIZE/2 - 10) {
        aiY += AI_SPEED;
    } else if (aiCenter > ballY + BALL_SIZE/2 + 10) {
        aiY -= AI_SPEED;
    }
    if (aiY < 0) aiY = 0;
    if (aiY > canvas.height - PADDLE_HEIGHT) aiY = canvas.height - PADDLE_HEIGHT;
}

function resetBall(direction) {
    ballX = canvas.width / 2 - BALL_SIZE / 2;
    ballY = canvas.height / 2 - BALL_SIZE / 2;
    // Give ball a random angle
    ballVX = BALL_SPEED * direction;
    ballVY = BALL_SPEED * (Math.random() * 2 - 1);
}

// Draw everything
function render() {
    drawRect(0, 0, canvas.width, canvas.height, '#111');
    drawNet();
    drawScore();
    // Left paddle (player)
    drawRect(PADDLE_MARGIN, playerY, PADDLE_WIDTH, PADDLE_HEIGHT, '#fff');
    // Right paddle (AI)
    drawRect(canvas.width - PADDLE_MARGIN - PADDLE_WIDTH, aiY, PADDLE_WIDTH, PADDLE_HEIGHT, '#fff');
    // Ball
    drawBall(ballX, ballY, BALL_SIZE, '#fff');
}

function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
}

gameLoop();




