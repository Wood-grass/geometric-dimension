// 游戏全局变量
const gameState = {
    currentScreen: 'main-menu',
    currentLevel: 1,
    currentWorld: 1,
    score: 0,
    crystalsCollected: 0,
    timeLeft: 60,
    currentShape: 'circle',
    isPaused: false,
    isGameOver: false,
    highScores: {},
    completedLevels: [],
    starRatings: {}
};

// 游戏配置
const gameConfig = {
    canvasWidth: window.innerWidth,
    canvasHeight: window.innerHeight - 150, // 减去UI高度
    playerSize: 40,
    crystalSize: 20,
    enemySize: 30,
    playerSpeed: 5,
    enemySpeed: 2,
    crystalValue: 10,
    shapes: {
        circle: {
            speed: 5,
            defense: 1,
            attack: 1
        },
        square: {
            speed: 3,
            defense: 3,
            attack: 2
        },
        triangle: {
            speed: 4,
            defense: 1,
            attack: 3
        }
    }
};

// 游戏对象
const gameObjects = {
    player: {
        x: 0,
        y: 0,
        shape: 'circle',
        speed: gameConfig.shapes.circle.speed
    },
    crystals: [],
    enemies: [],
    traps: []
};

// 键盘和触摸输入
const input = {
    keys: {
        up: false,
        down: false,
        left: false,
        right: false
    },
    touch: {
        startX: 0,
        startY: 0,
        lastX: 0,
        lastY: 0,
        currentX: 0,
        currentY: 0,
        isTouching: false
    }
};

// 游戏循环变量
let gameLoopId = null;
let timeIntervalId = null;

// DOM元素
const elements = {
    mainMenu: document.getElementById('main-menu'),
    levelSelectMenu: document.getElementById('level-select-menu'),
    tutorialMenu: document.getElementById('tutorial-menu'),
    gameScreen: document.getElementById('game-screen'),
    pauseMenu: document.getElementById('pause-menu'),
    gameOverMenu: document.getElementById('game-over-menu'),
    canvas: document.getElementById('game-canvas'),
    startGameBtn: document.getElementById('start-game'),
    levelSelectBtn: document.getElementById('level-select'),
    settingsBtn: document.getElementById('settings'),
    leaderboardBtn: document.getElementById('leaderboard'),
    tutorialBtn: document.getElementById('tutorial'),
    backToMainBtn: document.getElementById('back-to-main'),
    backFromTutorialBtn: document.getElementById('back-from-tutorial'),
    pauseGameBtn: document.getElementById('pause-game'),
    resumeGameBtn: document.getElementById('resume-game'),
    restartLevelBtn: document.getElementById('restart-level'),
    quitToMenuBtn: document.getElementById('quit-to-menu'),
    nextLevelBtn: document.getElementById('next-level'),
    retryLevelBtn: document.getElementById('retry-level'),
    gameOverToMenuBtn: document.getElementById('game-over-to-menu'),
    shapeBtns: document.querySelectorAll('.shape-btn'),
    worldBtns: document.querySelectorAll('.world-btn'),
    levelGrid: document.getElementById('level-grid'),
    levelNumber: document.getElementById('level-number'),
    worldNumber: document.getElementById('world-number'),
    timeLeft: document.getElementById('time-left'),
    crystalsCollected: document.getElementById('crystals-collected'),
    finalScore: document.getElementById('final-score'),
    finalTime: document.getElementById('final-time'),
    finalCrystals: document.getElementById('final-crystals'),
    starRating: document.getElementById('star-rating')
};

// 初始化游戏
function initGame() {
    // 设置canvas大小
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // 加载游戏数据
    loadGameData();
    
    // 初始化UI事件
    initUIEvents();
    
    // 初始化输入事件
    initInputEvents();
    
    // 生成关卡按钮
    generateLevelButtons();
    
    // 显示主菜单
    showScreen('main-menu');
}

// 调整canvas大小
function resizeCanvas() {
    gameConfig.canvasWidth = window.innerWidth;
    gameConfig.canvasHeight = window.innerHeight - 150; // 减去UI高度
    
    elements.canvas.width = gameConfig.canvasWidth;
    elements.canvas.height = gameConfig.canvasHeight;
}

// 加载游戏数据
function loadGameData() {
    // 从localStorage加载游戏数据
    const savedData = localStorage.getItem('geometricDimensionGame');
    if (savedData) {
        const data = JSON.parse(savedData);
        gameState.highScores = data.highScores || {};
        gameState.completedLevels = data.completedLevels || [];
        gameState.starRatings = data.starRatings || {};
    }
}

// 保存游戏数据
function saveGameData() {
    const data = {
        highScores: gameState.highScores,
        completedLevels: gameState.completedLevels,
        starRatings: gameState.starRatings
    };
    localStorage.setItem('geometricDimensionGame', JSON.stringify(data));
}

// 初始化UI事件
function initUIEvents() {
    // 主菜单按钮
    elements.startGameBtn.addEventListener('click', () => startGame());
    elements.levelSelectBtn.addEventListener('click', () => showScreen('level-select-menu'));
    elements.settingsBtn.addEventListener('click', () => alert('设置功能即将推出！'));
    elements.leaderboardBtn.addEventListener('click', () => alert('排行榜功能即将推出！'));
    elements.tutorialBtn.addEventListener('click', () => showScreen('tutorial-menu'));
    
    // 关卡选择按钮
    elements.backToMainBtn.addEventListener('click', () => showScreen('main-menu'));
    
    // 教程按钮
    elements.backFromTutorialBtn.addEventListener('click', () => showScreen('main-menu'));
    
    // 游戏按钮
    elements.pauseGameBtn.addEventListener('click', () => pauseGame());
    elements.resumeGameBtn.addEventListener('click', () => resumeGame());
    elements.restartLevelBtn.addEventListener('click', () => restartLevel());
    elements.quitToMenuBtn.addEventListener('click', () => quitToMenu());
    elements.nextLevelBtn.addEventListener('click', () => nextLevel());
    elements.retryLevelBtn.addEventListener('click', () => restartLevel());
    elements.gameOverToMenuBtn.addEventListener('click', () => quitToMenu());
    
    // 几何形状按钮
    elements.shapeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const shape = btn.dataset.shape;
            changeShape(shape);
        });
    });
    
    // 世界选择按钮
    elements.worldBtns.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            // 移除所有活动状态
            elements.worldBtns.forEach(b => b.classList.remove('active'));
            // 添加当前活动状态
            btn.classList.add('active');
            // 更新当前世界
            gameState.currentWorld = index + 1;
            // 重新生成关卡按钮
            generateLevelButtons();
        });
    });
}

// 初始化输入事件
function initInputEvents() {
    // 键盘事件
    window.addEventListener('keydown', (e) => {
        switch(e.key) {
            case 'ArrowUp':
                input.keys.up = true;
                break;
            case 'ArrowDown':
                input.keys.down = true;
                break;
            case 'ArrowLeft':
                input.keys.left = true;
                break;
            case 'ArrowRight':
                input.keys.right = true;
                break;
            case ' ': // 空格键切换形状
                cycleShape();
                break;
        }
    });
    
    window.addEventListener('keyup', (e) => {
        switch(e.key) {
            case 'ArrowUp':
                input.keys.up = false;
                break;
            case 'ArrowDown':
                input.keys.down = false;
                break;
            case 'ArrowLeft':
                input.keys.left = false;
                break;
            case 'ArrowRight':
                input.keys.right = false;
                break;
        }
    });
    
    // 触摸事件
    elements.canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        input.touch.startX = touch.clientX;
        input.touch.startY = touch.clientY;
        input.touch.lastX = touch.clientX;
        input.touch.lastY = touch.clientY;
        input.touch.currentX = touch.clientX;
        input.touch.currentY = touch.clientY;
        input.touch.isTouching = true;
    });
    
    elements.canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (input.touch.isTouching) {
            const touch = e.touches[0];
            input.touch.lastX = input.touch.currentX;
            input.touch.lastY = input.touch.currentY;
            input.touch.currentX = touch.clientX;
            input.touch.currentY = touch.clientY;
        }
    });
    
    elements.canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        // 计算触摸方向
        const deltaX = input.touch.currentX - input.touch.startX;
        const deltaY = input.touch.currentY - input.touch.startY;
        
        // 如果是点击而不是滑动，切换形状
        if (Math.abs(deltaX) < 30 && Math.abs(deltaY) < 30) {
            cycleShape();
        }
        
        input.touch.isTouching = false;
    });
    
    // 触摸取消事件
    elements.canvas.addEventListener('touchcancel', (e) => {
        e.preventDefault();
        input.touch.isTouching = false;
    });
}

// 生成关卡按钮
function generateLevelButtons() {
    elements.levelGrid.innerHTML = '';
    
    for (let i = 1; i <= 10; i++) {
        const levelNum = (gameState.currentWorld - 1) * 10 + i;
        const levelBtn = document.createElement('button');
        levelBtn.className = 'level-btn menu';
        levelBtn.textContent = i;
        
        // 检查关卡是否已解锁
        const isUnlocked = levelNum === 1 || gameState.completedLevels.includes(levelNum - 1);
        
        if (!isUnlocked) {
            levelBtn.classList.add('locked');
            levelBtn.disabled = true;
        } else {
            levelBtn.addEventListener('click', () => {
                gameState.currentLevel = levelNum;
                startGame();
            });
        }
        
        // 检查关卡是否已完成
        if (gameState.completedLevels.includes(levelNum)) {
            levelBtn.classList.add('completed');
        }
        
        elements.levelGrid.appendChild(levelBtn);
    }
}

// 显示屏幕
function showScreen(screenName) {
    // 隐藏所有屏幕
    document.querySelectorAll('.menu, #game-screen').forEach(screen => {
        screen.classList.add('hidden');
    });
    
    // 显示目标屏幕
    if (screenName === 'game-screen') {
        document.getElementById('game-screen').classList.remove('hidden');
    } else {
        document.getElementById(screenName).classList.remove('hidden');
    }
    
    gameState.currentScreen = screenName;
}

// 开始游戏
function startGame() {
    // 重置游戏状态
    gameState.score = 0;
    gameState.crystalsCollected = 0;
    gameState.timeLeft = calculateTimeLimit(gameState.currentLevel);
    gameState.currentShape = 'circle';
    gameState.isPaused = false;
    gameState.isGameOver = false;
    
    // 更新UI
    updateUI();
    
    // 初始化游戏对象
    initGameObjects();
    
    // 生成关卡
    generateLevel();
    
    // 显示游戏屏幕
    showScreen('game-screen');
    
    // 开始游戏循环
    startGameLoop();
    
    // 开始计时器
    startTimer();
}

// 计算时间限制
function calculateTimeLimit(level) {
    // 时间限制随关卡指数型减少
    return Math.max(20, 60 - Math.floor(level * 0.5));
}

// 初始化游戏对象
function initGameObjects() {
    // 初始化玩家位置
    gameObjects.player = {
        x: gameConfig.canvasWidth / 2,
        y: gameConfig.canvasHeight / 2,
        shape: 'circle',
        speed: gameConfig.shapes.circle.speed
    };
    
    // 清空其他对象
    gameObjects.crystals = [];
    gameObjects.enemies = [];
    gameObjects.traps = [];
}

// 生成关卡
function generateLevel() {
    const level = gameState.currentLevel;
    const difficulty = calculateDifficulty(level);
    
    // 生成晶体
    const crystalCount = Math.min(20, 10 + Math.floor(level * 0.5));
    for (let i = 0; i < crystalCount; i++) {
        gameObjects.crystals.push({
            x: Math.random() * (gameConfig.canvasWidth - gameConfig.crystalSize),
            y: Math.random() * (gameConfig.canvasHeight - gameConfig.crystalSize),
            collected: false
        });
    }
    
    // 生成敌人
    const enemyCount = Math.min(10, Math.floor(difficulty * 2));
    for (let i = 0; i < enemyCount; i++) {
        gameObjects.enemies.push({
            x: Math.random() * (gameConfig.canvasWidth - gameConfig.enemySize),
            y: Math.random() * (gameConfig.canvasHeight - gameConfig.enemySize),
            speed: gameConfig.enemySpeed * difficulty,
            type: i % 3 === 0 ? 'chaser' : i % 3 === 1 ? 'patroller' : 'shooter'
        });
    }
    
    // 生成陷阱
    const trapCount = Math.min(5, Math.floor(difficulty));
    for (let i = 0; i < trapCount; i++) {
        gameObjects.traps.push({
            x: Math.random() * (gameConfig.canvasWidth - 50),
            y: Math.random() * (gameConfig.canvasHeight - 20),
            type: i % 2 === 0 ? 'laser' : 'spike'
        });
    }
}

// 计算难度
function calculateDifficulty(level) {
    // 难度指数型上升
    return Math.pow(1.15, level - 1);
}

// 开始游戏循环
function startGameLoop() {
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
    }
    
    gameLoopId = requestAnimationFrame(gameLoop);
}

// 游戏循环
function gameLoop() {
    if (gameState.isPaused || gameState.isGameOver) {
        gameLoopId = requestAnimationFrame(gameLoop);
        return;
    }
    
    // 更新游戏状态
    updateGameState();
    
    // 渲染游戏
    renderGame();
    
    // 检查游戏结束条件
    checkGameOver();
    
    gameLoopId = requestAnimationFrame(gameLoop);
}

// 更新游戏状态
function updateGameState() {
    // 更新玩家位置
    updatePlayerPosition();
    
    // 更新敌人位置
    updateEnemies();
    
    // 检查碰撞
    checkCollisions();
    
    // 更新UI
    updateUI();
}

// 更新玩家位置
function updatePlayerPosition() {
    const player = gameObjects.player;
    const speed = gameConfig.shapes[player.shape].speed;
    
    // 键盘输入
    if (input.keys.up) {
        player.y = Math.max(0, player.y - speed);
    }
    if (input.keys.down) {
        player.y = Math.min(gameConfig.canvasHeight - gameConfig.playerSize, player.y + speed);
    }
    if (input.keys.left) {
        player.x = Math.max(0, player.x - speed);
    }
    if (input.keys.right) {
        player.x = Math.min(gameConfig.canvasWidth - gameConfig.playerSize, player.x + speed);
    }
    
    // 触摸输入（持续移动）
    if (input.touch.isTouching) {
        const deltaX = input.touch.currentX - input.touch.lastX;
        const deltaY = input.touch.currentY - input.touch.lastY;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        
        if (distance > 0) {
            const normalizedX = deltaX / distance;
            const normalizedY = deltaY / distance;
            const moveDistance = Math.min(distance, speed * 2); // 限制最大移动距离
            
            player.x = Math.max(0, Math.min(gameConfig.canvasWidth - gameConfig.playerSize, player.x + normalizedX * moveDistance));
            player.y = Math.max(0, Math.min(gameConfig.canvasHeight - gameConfig.playerSize, player.y + normalizedY * moveDistance));
        }
    }
}

// 更新敌人位置
function updateEnemies() {
    gameObjects.enemies.forEach(enemy => {
        switch(enemy.type) {
            case 'chaser':
                // 追逐玩家
                const dx = gameObjects.player.x - enemy.x;
                const dy = gameObjects.player.y - enemy.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance > 0) {
                    enemy.x += (dx / distance) * enemy.speed;
                    enemy.y += (dy / distance) * enemy.speed;
                }
                break;
            case 'patroller':
                // 巡逻（简单的左右移动）
                if (!enemy.direction) {
                    enemy.direction = 1;
                }
                
                enemy.x += enemy.speed * enemy.direction;
                
                if (enemy.x < 0 || enemy.x > gameConfig.canvasWidth - gameConfig.enemySize) {
                    enemy.direction *= -1;
                }
                break;
            case 'shooter':
                // 射手（暂时简单移动）
                enemy.y += enemy.speed;
                if (enemy.y > gameConfig.canvasHeight) {
                    enemy.y = -gameConfig.enemySize;
                }
                break;
        }
    });
}

// 检查碰撞
function checkCollisions() {
    // 检查玩家与晶体的碰撞
    gameObjects.crystals.forEach((crystal, index) => {
        if (!crystal.collected && isColliding(
            gameObjects.player.x, gameObjects.player.y, gameConfig.playerSize,
            crystal.x, crystal.y, gameConfig.crystalSize
        )) {
            // 收集晶体
            crystal.collected = true;
            gameState.crystalsCollected++;
            gameState.score += gameConfig.crystalValue;
            
            // 播放收集音效（如果有）
            playSound('collect');
        }
    });
    
    // 检查玩家与敌人的碰撞
    gameObjects.enemies.forEach(enemy => {
        if (isColliding(
            gameObjects.player.x, gameObjects.player.y, gameConfig.playerSize,
            enemy.x, enemy.y, gameConfig.enemySize
        )) {
            // 游戏结束
            gameOver(false);
        }
    });
    
    // 检查玩家与陷阱的碰撞
    gameObjects.traps.forEach(trap => {
        if (isColliding(
            gameObjects.player.x, gameObjects.player.y, gameConfig.playerSize,
            trap.x, trap.y, 50
        )) {
            // 游戏结束
            gameOver(false);
        }
    });
}

// 检查碰撞
function isColliding(x1, y1, size1, x2, y2, size2) {
    return Math.abs(x1 + size1/2 - (x2 + size2/2)) < (size1 + size2)/2 &&
           Math.abs(y1 + size1/2 - (y2 + size2/2)) < (size1 + size2)/2;
}

// 渲染游戏
function renderGame() {
    const canvas = elements.canvas;
    const ctx = canvas.getContext('2d');
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制背景
    drawBackground(ctx);
    
    // 绘制晶体
    drawCrystals(ctx);
    
    // 绘制敌人
    drawEnemies(ctx);
    
    // 绘制陷阱
    drawTraps(ctx);
    
    // 绘制玩家
    drawPlayer(ctx);
}

// 绘制背景
function drawBackground(ctx) {
    // 绘制渐变背景
    const gradient = ctx.createLinearGradient(0, 0, gameConfig.canvasWidth, gameConfig.canvasHeight);
    gradient.addColorStop(0, 'rgba(15, 52, 96, 0.3)');
    gradient.addColorStop(1, 'rgba(26, 26, 46, 0.3)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, gameConfig.canvasWidth, gameConfig.canvasHeight);
    
    // 绘制网格
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    
    for (let x = 0; x < gameConfig.canvasWidth; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, gameConfig.canvasHeight);
        ctx.stroke();
    }
    
    for (let y = 0; y < gameConfig.canvasHeight; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(gameConfig.canvasWidth, y);
        ctx.stroke();
    }
}

// 绘制玩家
function drawPlayer(ctx) {
    const player = gameObjects.player;
    
    ctx.save();
    ctx.translate(player.x + gameConfig.playerSize/2, player.y + gameConfig.playerSize/2);
    
    switch(player.shape) {
        case 'circle':
            ctx.fillStyle = '#00ffff';
            ctx.beginPath();
            ctx.arc(0, 0, gameConfig.playerSize/2, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
            break;
        case 'square':
            ctx.fillStyle = '#ff00ff';
            ctx.fillRect(-gameConfig.playerSize/2, -gameConfig.playerSize/2, gameConfig.playerSize, gameConfig.playerSize);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(-gameConfig.playerSize/2, -gameConfig.playerSize/2, gameConfig.playerSize, gameConfig.playerSize);
            break;
        case 'triangle':
            ctx.fillStyle = '#ffff00';
            ctx.beginPath();
            ctx.moveTo(0, -gameConfig.playerSize/2);
            ctx.lineTo(gameConfig.playerSize/2, gameConfig.playerSize/2);
            ctx.lineTo(-gameConfig.playerSize/2, gameConfig.playerSize/2);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
            break;
    }
    
    ctx.restore();
}

// 绘制晶体
function drawCrystals(ctx) {
    gameObjects.crystals.forEach(crystal => {
        if (!crystal.collected) {
            ctx.fillStyle = '#4ecdc4';
            ctx.beginPath();
            ctx.arc(crystal.x + gameConfig.crystalSize/2, crystal.y + gameConfig.crystalSize/2, gameConfig.crystalSize/2, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // 添加发光效果
            ctx.shadowColor = '#4ecdc4';
            ctx.shadowBlur = 20;
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    });
}

// 绘制敌人
function drawEnemies(ctx) {
    gameObjects.enemies.forEach(enemy => {
        switch(enemy.type) {
            case 'chaser':
                ctx.fillStyle = '#ff6b6b';
                break;
            case 'patroller':
                ctx.fillStyle = '#ff9ff3';
                break;
            case 'shooter':
                ctx.fillStyle = '#54a0ff';
                break;
        }
        
        ctx.beginPath();
        ctx.arc(enemy.x + gameConfig.enemySize/2, enemy.y + gameConfig.enemySize/2, gameConfig.enemySize/2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
    });
}

// 绘制陷阱
function drawTraps(ctx) {
    gameObjects.traps.forEach(trap => {
        if (trap.type === 'laser') {
            ctx.strokeStyle = '#ff6b6b';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(trap.x, trap.y);
            ctx.lineTo(trap.x + 50, trap.y);
            ctx.stroke();
            
            // 添加发光效果
            ctx.shadowColor = '#ff6b6b';
            ctx.shadowBlur = 15;
            ctx.stroke();
            ctx.shadowBlur = 0;
        } else if (trap.type === 'spike') {
            ctx.fillStyle = '#ff6b6b';
            ctx.beginPath();
            ctx.moveTo(trap.x + 25, trap.y);
            ctx.lineTo(trap.x + 50, trap.y + 20);
            ctx.lineTo(trap.x, trap.y + 20);
            ctx.closePath();
            ctx.fill();
        }
    });
}

// 更新UI
function updateUI() {
    // 更新关卡信息
    elements.levelNumber.textContent = `关卡 ${gameState.currentLevel}`;
    elements.worldNumber.textContent = `世界 ${gameState.currentWorld}`;
    
    // 更新游戏状态
    elements.timeLeft.textContent = `时间: ${Math.floor(gameState.timeLeft)}`;
    elements.crystalsCollected.textContent = `晶体: ${gameState.crystalsCollected}/${calculateCrystalCount(gameState.currentLevel)}`;
    
    // 更新几何形状按钮
    elements.shapeBtns.forEach(btn => {
        if (btn.dataset.shape === gameState.currentShape) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// 计算晶体数量
function calculateCrystalCount(level) {
    return Math.min(20, 10 + Math.floor(level * 0.5));
}

// 检查游戏结束条件
function checkGameOver() {
    // 检查时间是否用完
    if (gameState.timeLeft <= 0) {
        gameOver(false);
        return;
    }
    
    // 检查是否收集了足够的晶体
    const requiredCrystals = calculateCrystalCount(gameState.currentLevel);
    if (gameState.crystalsCollected >= requiredCrystals) {
        gameOver(true);
    }
}

// 开始计时器
function startTimer() {
    if (timeIntervalId) {
        clearInterval(timeIntervalId);
    }
    
    timeIntervalId = setInterval(() => {
        if (!gameState.isPaused && !gameState.isGameOver) {
            gameState.timeLeft -= 0.1;
        }
    }, 100);
}

// 暂停游戏
function pauseGame() {
    gameState.isPaused = true;
    showScreen('pause-menu');
}

// 恢复游戏
function resumeGame() {
    gameState.isPaused = false;
    showScreen('game-screen');
    startGameLoop();
}

// 重新开始关卡
function restartLevel() {
    startGame();
}

// 返回主菜单
function quitToMenu() {
    // 停止游戏循环和计时器
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
    }
    if (timeIntervalId) {
        clearInterval(timeIntervalId);
    }
    
    showScreen('main-menu');
}

// 下一关
function nextLevel() {
    gameState.currentLevel++;
    startGame();
}

// 游戏结束
function gameOver(isVictory) {
    gameState.isGameOver = true;
    
    // 停止计时器
    if (timeIntervalId) {
        clearInterval(timeIntervalId);
    }
    
    // 更新游戏数据
    if (isVictory) {
        // 标记关卡为已完成
        if (!gameState.completedLevels.includes(gameState.currentLevel)) {
            gameState.completedLevels.push(gameState.currentLevel);
        }
        
        // 计算星级评价
        const stars = calculateStars(gameState.timeLeft, gameState.crystalsCollected);
        gameState.starRatings[gameState.currentLevel] = stars;
        
        // 更新最高分
        if (!gameState.highScores[gameState.currentLevel] || gameState.score > gameState.highScores[gameState.currentLevel]) {
            gameState.highScores[gameState.currentLevel] = gameState.score;
        }
        
        // 保存游戏数据
        saveGameData();
    }
    
    // 更新游戏结束UI
    elements.finalScore.textContent = `得分: ${gameState.score}`;
    elements.finalTime.textContent = `时间: ${Math.floor(gameState.timeLeft)}`;
    elements.finalCrystals.textContent = `晶体: ${gameState.crystalsCollected}/${calculateCrystalCount(gameState.currentLevel)}`;
    
    // 生成星级评价
    generateStarRating(isVictory ? calculateStars(gameState.timeLeft, gameState.crystalsCollected) : 0);
    
    // 显示游戏结束菜单
    showScreen('game-over-menu');
    
    // 显示/隐藏下一关按钮
    const nextLevelBtn = document.getElementById('next-level');
    if (isVictory && gameState.currentLevel < 100) {
        nextLevelBtn.classList.remove('hidden');
    } else {
        nextLevelBtn.classList.add('hidden');
    }
}

// 计算星级评价
function calculateStars(timeLeft, crystalsCollected) {
    const requiredCrystals = calculateCrystalCount(gameState.currentLevel);
    const timeRatio = timeLeft / calculateTimeLimit(gameState.currentLevel);
    const crystalRatio = crystalsCollected / requiredCrystals;
    
    const totalScore = (timeRatio * 0.5 + crystalRatio * 0.5) * 100;
    
    if (totalScore >= 80) {
        return 3;
    } else if (totalScore >= 60) {
        return 2;
    } else {
        return 1;
    }
}

// 生成星级评价
function generateStarRating(stars) {
    elements.starRating.innerHTML = '';
    
    for (let i = 1; i <= 3; i++) {
        const star = document.createElement('div');
        star.className = `star ${i <= stars ? 'filled' : ''}`;
        star.textContent = '★';
        elements.starRating.appendChild(star);
    }
}

// 切换几何形状
function changeShape(shape) {
    gameState.currentShape = shape;
    gameObjects.player.shape = shape;
    updateUI();
}

// 循环切换几何形状
function cycleShape() {
    const shapes = ['circle', 'square', 'triangle'];
    const currentIndex = shapes.indexOf(gameState.currentShape);
    const nextIndex = (currentIndex + 1) % shapes.length;
    changeShape(shapes[nextIndex]);
}

// 播放音效（占位函数）
function playSound(soundType) {
    // 这里可以添加音效播放逻辑
    console.log(`Playing sound: ${soundType}`);
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', initGame);