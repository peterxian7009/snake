const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const startBtn = document.getElementById("startBtn");
const difficultySelect = document.getElementById("difficulty");

// 遊戲常數
const gridSize = 20;
const tileCount = 20;
canvas.width = canvas.height = 400;

// 遊戲變數
let score = 0;
let dx = 0; let dy = 0;
let caterpillar = [];
let food = {x: 5, y: 5};
let gameInterval = null;
let currentDelay = 150; // 當前速度（毫秒）
let isGameRunning = false;

// 遊戲開始與重置
function startGame() {
    score = 0;
    scoreElement.innerText = score;
    caterpillar = [{x: 10, y: 10}, {x: 10, y: 11}, {x: 10, y: 12}];
    dx = 0; dy = -1; // 預設往上跑
    currentDelay = parseInt(difficultySelect.value);
    isGameRunning = true;
    createFood();
    
    if (gameInterval) clearTimeout(gameInterval);
    gameLoop();
}

// 主循環（動態速度核心）
function gameLoop() {
    if (checkGameOver()) {
        alert(`遊戲結束！體重：${score} kg`);
        isGameRunning = false;
        return;
    }

    clearCanvas();
    drawFood();
    moveCaterpillar();
    drawCaterpillar();

    // 動態加速邏輯：每得 50 分，速度加快 10% (延遲減少)
    // 最小延遲設為 50ms (避免快到無法玩)
    let speedBonus = Math.floor(score / 50) * 10;
    let dynamicDelay = Math.max(50, currentDelay - speedBonus);

    gameInterval = setTimeout(gameLoop, dynamicDelay);
}

function moveCaterpillar() {
    const head = {x: caterpillar[0].x + dx, y: caterpillar[0].y + dy};
    caterpillar.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.innerText = score;
        createFood();
    } else {
        caterpillar.pop();
    }
}

function drawCaterpillar() {
    caterpillar.forEach((part, index) => {
        // 胖胖圓形設計
        ctx.fillStyle = index === 0 ? "#2d5a27" : "#a3d139";
        const radius = index === 0 ? gridSize / 1.8 : gridSize / 2.2;
        ctx.beginPath();
        ctx.arc(part.x * gridSize + gridSize/2, part.y * gridSize + gridSize/2, radius, 0, Math.PI*2);
        ctx.fill();
    });
}

function checkGameOver() {
    const head = caterpillar[0];
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) return true;
    for (let i = 1; i < caterpillar.length; i++) {
        if (caterpillar[i].x === head.x && caterpillar[i].y === head.y) return true;
    }
    return false;
}

function createFood() {
    food.x = Math.floor(Math.random() * tileCount);
    food.y = Math.floor(Math.random() * tileCount);
}

function drawFood() {
    ctx.fillStyle = "#ff4757";
    ctx.beginPath();
    ctx.arc(food.x * gridSize + gridSize/2, food.y * gridSize + gridSize/2, gridSize/3, 0, Math.PI*2);
    ctx.fill();
}

function clearCanvas() {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// 控制監聽 (鍵盤 + 觸控)
window.addEventListener("keydown", e => {
    if(!isGameRunning) return;
    if (e.key === "ArrowUp" && dy !== 1) { dx = 0; dy = -1; }
    if (e.key === "ArrowDown" && dy !== -1) { dx = 0; dy = 1; }
    if (e.key === "ArrowLeft" && dx !== 1) { dx = -1; dy = 0; }
    if (e.key === "ArrowRight" && dx !== -1) { dx = 1; dy = 0; }
});

let touchX = 0; let touchY = 0;
document.addEventListener('touchstart', e => {
    touchX = e.touches[0].clientX; touchY = e.touches[0].clientY;
});
document.addEventListener('touchend', e => {
    if(!isGameRunning) return;
    let dxS = e.changedTouches[0].clientX - touchX;
    let dyS = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dxS) > Math.abs(dyS)) {
        if (dxS > 30 && dx !== -1) { dx = 1; dy = 0; }
        else if (dxS < -30 && dx !== 1) { dx = -1; dy = 0; }
    } else {
        if (dyS > 30 && dy !== -1) { dx = 0; dy = 1; }
        else if (dyS < -30 && dy !== 0) { dx = 0; dy = -1; }
    }
});

startBtn.addEventListener("click", startGame);