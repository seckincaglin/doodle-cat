// Doodle Cat - A Doodle Jump Clone with Cat Theme
// Canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game constants
const GAME_WIDTH = 400;
const GAME_HEIGHT = 600;
const GRAVITY = 0.4; // Reduced from 0.5 for more forgiving physics
const INITIAL_JUMP_VELOCITY = -16; // Increased from -15 for higher jumps
const MOVE_SPEED = 5;
const PLATFORM_WIDTH = 70;
const PLATFORM_HEIGHT = 15;
const CAT_WIDTH = 50;
const CAT_HEIGHT = 50;

// Load sprite images
const catSprite = new Image();
catSprite.src = 'cat-sprite.png';
const platformSprite = new Image();
platformSprite.src = 'platform-sprite.png';
let spritesLoaded = false;

// Check when sprites are loaded
Promise.all([
    new Promise(resolve => catSprite.onload = resolve),
    new Promise(resolve => platformSprite.onload = resolve)
]).then(() => {
    spritesLoaded = true;
    console.log('Sprites loaded!');
});

// Set canvas size
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// Game state
let gameState = 'start'; // 'start', 'playing', 'gameover'
let score = 0;
let highScore = parseInt(localStorage.getItem('doodleCatHighScore')) || 0;
let scrollOffset = 0;

// Input handling
let keys = { left: false, right: false };
let tiltX = 0;
let touchStartX = null;

// Cat player
class Cat {
    constructor() {
        this.x = GAME_WIDTH / 2 - CAT_WIDTH / 2;
        this.y = GAME_HEIGHT - 150;
        this.width = CAT_WIDTH;
        this.height = CAT_HEIGHT;
        this.velocityX = 0;
        this.velocityY = 0;
        this.jumpVelocity = INITIAL_JUMP_VELOCITY;
        this.shield = false;
        this.shieldTime = 0;
        this.speedBoost = false;
        this.speedBoostTime = 0;
    }

    update() {
        // Apply power-up timers
        if (this.shield && Date.now() - this.shieldTime > 5000) {
            this.shield = false;
        }
        if (this.speedBoost && Date.now() - this.speedBoostTime > 3000) {
            this.speedBoost = false;
        }

        // Horizontal movement
        const moveSpeed = this.speedBoost ? MOVE_SPEED * 1.5 : MOVE_SPEED;
        
        if (keys.left || tiltX < -0.2) {
            this.velocityX = -moveSpeed;
        } else if (keys.right || tiltX > 0.2) {
            this.velocityX = moveSpeed;
        } else {
            this.velocityX = 0;
        }

        this.x += this.velocityX;

        // Wrap around screen edges
        if (this.x < -this.width) this.x = GAME_WIDTH;
        if (this.x > GAME_WIDTH) this.x = -this.width;

        // Vertical movement
        this.velocityY += GRAVITY;
        this.y += this.velocityY;

        // Scroll when cat reaches upper half
        if (this.y < GAME_HEIGHT / 2 && this.velocityY < 0) {
            const scroll = -this.velocityY;
            this.y += scroll;
            scrollOffset += scroll;
            score = Math.max(score, Math.floor(scrollOffset / 10));
        }

        // Game over if cat falls below screen
        if (this.y > GAME_HEIGHT + 100) {
            gameOver();
        }
    }

    draw() {
        // Draw shield effect
        if (this.shield) {
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2 + 5, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255, 215, 0, 0.6)';
            ctx.lineWidth = 3;
            ctx.stroke();
        }

        // Draw cat sprite if loaded, otherwise fallback to drawn cat
        if (spritesLoaded && catSprite.complete) {
            ctx.drawImage(catSprite, this.x, this.y, this.width, this.height);
        } else {
            // Cat body (fallback)
            ctx.fillStyle = '#FFA07A';
            ctx.beginPath();
            ctx.ellipse(this.x + this.width / 2, this.y + this.height / 2, this.width / 2.5, this.height / 2.5, 0, 0, Math.PI * 2);
            ctx.fill();

            // Cat ears
            ctx.fillStyle = '#FF8C69';
            ctx.beginPath();
            ctx.moveTo(this.x + 10, this.y + 10);
            ctx.lineTo(this.x + 5, this.y);
            ctx.lineTo(this.x + 15, this.y + 5);
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(this.x + this.width - 10, this.y + 10);
            ctx.lineTo(this.x + this.width - 5, this.y);
            ctx.lineTo(this.x + this.width - 15, this.y + 5);
            ctx.fill();

            // Cat eyes
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(this.x + 15, this.y + 20, 5, 0, Math.PI * 2);
            ctx.arc(this.x + 35, this.y + 20, 5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(this.x + 16, this.y + 21, 2, 0, Math.PI * 2);
            ctx.arc(this.x + 36, this.y + 21, 2, 0, Math.PI * 2);
            ctx.fill();

            // Cat nose
            ctx.fillStyle = '#FF69B4';
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + 28, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Speed boost effect
        if (this.speedBoost) {
            ctx.strokeStyle = 'rgba(138, 43, 226, 0.5)';
            ctx.lineWidth = 2;
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2 + i * 5, 0, Math.PI * 2);
                ctx.stroke();
            }
        }
    }

    jump(force = 1) {
        this.velocityY = this.jumpVelocity * force;
    }
}

// Platform class
class Platform {
    constructor(x, y, type = 'normal') {
        this.x = x;
        this.y = y;
        this.width = PLATFORM_WIDTH;
        this.height = PLATFORM_HEIGHT;
        this.type = type; // 'normal', 'moving', 'breakable', 'spring'
        this.direction = Math.random() > 0.5 ? 1 : -1;
        this.broken = false;
        this.moveSpeed = 2;
    }

    update() {
        if (this.type === 'moving') {
            this.x += this.direction * this.moveSpeed;
            if (this.x <= 0 || this.x >= GAME_WIDTH - this.width) {
                this.direction *= -1;
            }
        }
    }

    draw() {
        if (this.broken) return;

        switch (this.type) {
            case 'normal':
                if (spritesLoaded && platformSprite.complete) {
                    ctx.drawImage(platformSprite, this.x, this.y, this.width, this.height);
                } else {
                    ctx.fillStyle = '#8B4513';
                    ctx.fillRect(this.x, this.y, this.width, this.height);
                    ctx.fillStyle = '#A0522D';
                    ctx.fillRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4);
                }
                break;
            case 'moving':
                ctx.fillStyle = '#4169E1';
                ctx.fillRect(this.x, this.y, this.width, this.height);
                ctx.fillStyle = '#6495ED';
                ctx.fillRect(this.x + 2, this.y + 2, this.width - 4, this.height - 4);
                break;
            case 'breakable':
                ctx.fillStyle = '#DEB887';
                ctx.fillRect(this.x, this.y, this.width, this.height);
                ctx.strokeStyle = '#8B7355';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(this.x + this.width / 2, this.y);
                ctx.lineTo(this.x + this.width / 2, this.y + this.height);
                ctx.stroke();
                break;
            case 'spring':
                ctx.fillStyle = '#32CD32';
                ctx.fillRect(this.x, this.y, this.width, this.height);
                // Spring coil
                ctx.strokeStyle = '#228B22';
                ctx.lineWidth = 3;
                ctx.beginPath();
                for (let i = 0; i < 5; i++) {
                    const x = this.x + (this.width / 5) * i + 10;
                    ctx.moveTo(x, this.y);
                    ctx.arc(x, this.y + 5, 5, -Math.PI / 2, Math.PI / 2);
                }
                ctx.stroke();
                break;
        }
    }

    getWorldY() {
        return this.y - scrollOffset;
    }
}

// Enemy class
class Enemy {
    constructor(x, y, type = 'dog') {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.type = type; // 'dog', 'water'
    }

    update() {
        if (this.type === 'water') {
            // Water splash animation
            this.width = 40 + Math.sin(Date.now() / 100) * 5;
        }
    }

    draw() {
        if (this.type === 'dog') {
            // Dog enemy
            ctx.fillStyle = '#8B4513';
            ctx.beginPath();
            ctx.ellipse(this.x + this.width / 2, this.y + this.height / 2, this.width / 2.5, this.height / 2.5, 0, 0, Math.PI * 2);
            ctx.fill();

            // Dog ears
            ctx.beginPath();
            ctx.ellipse(this.x + 10, this.y + 15, 8, 12, 0, 0, Math.PI * 2);
            ctx.ellipse(this.x + 30, this.y + 15, 8, 12, 0, 0, Math.PI * 2);
            ctx.fill();

            // Angry eyes
            ctx.fillStyle = 'red';
            ctx.fillRect(this.x + 12, this.y + 18, 6, 3);
            ctx.fillRect(this.x + 22, this.y + 18, 6, 3);
        } else if (this.type === 'water') {
            // Water splash
            ctx.fillStyle = 'rgba(0, 150, 255, 0.6)';
            ctx.beginPath();
            ctx.ellipse(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, this.height / 3, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Droplets
            ctx.fillStyle = 'rgba(100, 180, 255, 0.8)';
            for (let i = 0; i < 3; i++) {
                const offsetX = (i - 1) * 12;
                const offsetY = Math.sin(Date.now() / 200 + i) * 5;
                ctx.beginPath();
                ctx.arc(this.x + this.width / 2 + offsetX, this.y + offsetY, 4, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    getWorldY() {
        return this.y - scrollOffset;
    }
}

// PowerUp class
class PowerUp {
    constructor(x, y, type = 'fish') {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 30;
        this.type = type; // 'yarn', 'catnip', 'fish'
        this.collected = false;
        this.angle = 0;
    }

    update() {
        this.angle += 0.05;
    }

    draw() {
        if (this.collected) return;

        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.angle);

        switch (this.type) {
            case 'yarn':
                // Yarn ball (shield)
                ctx.fillStyle = '#FFD700';
                ctx.beginPath();
                ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#FFA500';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, this.width / 3, 0, Math.PI);
                ctx.stroke();
                break;
            case 'catnip':
                // Catnip (speed boost)
                ctx.fillStyle = '#8A2BE2';
                ctx.fillRect(-this.width / 3, -this.height / 2, this.width / 1.5, this.height);
                ctx.fillStyle = '#9370DB';
                ctx.beginPath();
                ctx.ellipse(0, -this.height / 3, this.width / 3, this.height / 4, 0, 0, Math.PI * 2);
                ctx.ellipse(-this.width / 4, 0, this.width / 4, this.height / 3, 0, 0, Math.PI * 2);
                ctx.ellipse(this.width / 4, 0, this.width / 4, this.height / 3, 0, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'fish':
                // Fish (bonus points)
                ctx.fillStyle = '#FF69B4';
                ctx.beginPath();
                ctx.ellipse(0, 0, this.width / 2, this.height / 3, 0, 0, Math.PI * 2);
                ctx.fill();
                // Tail
                ctx.beginPath();
                ctx.moveTo(this.width / 2, 0);
                ctx.lineTo(this.width / 2 + 8, -6);
                ctx.lineTo(this.width / 2 + 8, 6);
                ctx.closePath();
                ctx.fill();
                break;
        }

        ctx.restore();
    }

    getWorldY() {
        return this.y - scrollOffset;
    }
}

// Game objects
let cat = new Cat();
let platforms = [];
let enemies = [];
let powerUps = [];
let clouds = [];
let birds = [];

// Initialize game
function init() {
    cat = new Cat();
    platforms = [];
    enemies = [];
    powerUps = [];
    clouds = [];
    birds = [];
    scrollOffset = 0;
    score = 0;
    gameState = 'playing';

    // Create initial platforms (more frequent)
    for (let i = 0; i < 12; i++) {
        const x = Math.random() * (GAME_WIDTH - PLATFORM_WIDTH);
        const y = GAME_HEIGHT - i * 60 - 100; // Closer spacing
        const rand = Math.random();
        let type = 'normal';
        
        if (rand < 0.15) type = 'moving';
        else if (rand < 0.25) type = 'breakable';
        else if (rand < 0.32) type = 'spring';
        
        platforms.push(new Platform(x, y, type));
    }

    // Create initial clouds
    for (let i = 0; i < 5; i++) {
        clouds.push({
            x: Math.random() * GAME_WIDTH,
            y: Math.random() * GAME_HEIGHT - 1000,
            size: 30 + Math.random() * 30,
            speed: 0.2 + Math.random() * 0.3
        });
    }

    // Create initial birds
    for (let i = 0; i < 3; i++) {
        birds.push({
            x: Math.random() * GAME_WIDTH,
            y: Math.random() * GAME_HEIGHT - 500,
            speed: 1 + Math.random(),
            wingAngle: 0
        });
    }

    updateUI();
}

// Generate new platforms as we scroll up
function generatePlatforms() {
    while (platforms.length > 0 && platforms[0].getWorldY() > GAME_HEIGHT + 100) {
        platforms.shift();
    }

    while (platforms[platforms.length - 1].getWorldY() > -100) {
        const lastPlatform = platforms[platforms.length - 1];
        const x = Math.random() * (GAME_WIDTH - PLATFORM_WIDTH);
        const y = lastPlatform.y - 50 - Math.random() * 20; // More frequent platforms (reduced gap)
        
        const rand = Math.random();
        let type = 'normal';
        
        if (rand < 0.15) type = 'moving';
        else if (rand < 0.25) type = 'breakable';
        else if (rand < 0.32) type = 'spring';
        
        platforms.push(new Platform(x, y, type));

        // Randomly add enemies
        if (Math.random() < 0.15 && score > 50) {
            const enemyType = Math.random() < 0.6 ? 'dog' : 'water';
            const enemyX = Math.random() * (GAME_WIDTH - 40);
            enemies.push(new Enemy(enemyX, y - 50, enemyType));
        }

        // Randomly add power-ups
        if (Math.random() < 0.1) {
            const types = ['yarn', 'catnip', 'fish'];
            const powerUpType = types[Math.floor(Math.random() * types.length)];
            const powerUpX = Math.random() * (GAME_WIDTH - 30);
            powerUps.push(new PowerUp(powerUpX, y - 60, powerUpType));
        }
    }
}

// Collision detection
function checkCollisions() {
    // Platform collisions
    if (cat.velocityY > 0) {
        for (let platform of platforms) {
            const worldY = platform.getWorldY();
            
            if (!platform.broken &&
                cat.x + cat.width > platform.x &&
                cat.x < platform.x + platform.width &&
                cat.y + cat.height > worldY &&
                cat.y + cat.height < worldY + platform.height + 10 &&
                cat.velocityY > 0) {
                
                if (platform.type === 'breakable') {
                    platform.broken = true;
                    cat.jump(0.7);
                } else if (platform.type === 'spring') {
                    cat.jump(1.8);
                } else {
                    cat.jump(1);
                }
                break;
            }
        }
    }

    // Enemy collisions
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        const worldY = enemy.getWorldY();

        if (worldY > GAME_HEIGHT + 100) {
            enemies.splice(i, 1);
            continue;
        }

        if (cat.x + cat.width > enemy.x &&
            cat.x < enemy.x + enemy.width &&
            cat.y + cat.height > worldY &&
            cat.y < worldY + enemy.height) {
            
            if (cat.shield) {
                enemies.splice(i, 1);
            } else {
                gameOver();
            }
        }
    }

    // PowerUp collisions
    for (let powerUp of powerUps) {
        const worldY = powerUp.getWorldY();

        if (worldY > GAME_HEIGHT + 100) {
            powerUp.collected = true;
            continue;
        }

        if (!powerUp.collected &&
            cat.x + cat.width > powerUp.x &&
            cat.x < powerUp.x + powerUp.width &&
            cat.y + cat.height > worldY &&
            cat.y < worldY + powerUp.height) {
            
            powerUp.collected = true;
            
            switch (powerUp.type) {
                case 'yarn':
                    cat.shield = true;
                    cat.shieldTime = Date.now();
                    break;
                case 'catnip':
                    cat.speedBoost = true;
                    cat.speedBoostTime = Date.now();
                    break;
                case 'fish':
                    score += 50;
                    break;
            }
        }
    }
}

// Draw background elements
function drawBackground() {
    // Update and draw clouds
    for (let cloud of clouds) {
        const worldY = cloud.y - scrollOffset;
        
        if (worldY > GAME_HEIGHT + 100) {
            cloud.y = -100 + scrollOffset;
            cloud.x = Math.random() * GAME_WIDTH;
        }
        
        cloud.x += cloud.speed;
        if (cloud.x > GAME_WIDTH + cloud.size) {
            cloud.x = -cloud.size;
        }

        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(cloud.x, worldY, cloud.size * 0.5, 0, Math.PI * 2);
        ctx.arc(cloud.x + cloud.size * 0.4, worldY, cloud.size * 0.6, 0, Math.PI * 2);
        ctx.arc(cloud.x + cloud.size * 0.8, worldY, cloud.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
    }

    // Update and draw birds
    for (let bird of birds) {
        const worldY = bird.y - scrollOffset;
        
        if (worldY > GAME_HEIGHT + 50) {
            bird.y = -50 + scrollOffset;
            bird.x = Math.random() * GAME_WIDTH;
        }
        
        bird.x += bird.speed;
        if (bird.x > GAME_WIDTH + 20) {
            bird.x = -20;
        }
        
        bird.wingAngle += 0.2;

        // Simple bird shape
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bird.x - 10, worldY);
        ctx.quadraticCurveTo(bird.x, worldY - 5 + Math.sin(bird.wingAngle) * 3, bird.x + 10, worldY);
        ctx.stroke();
    }
}

// Game loop
function gameLoop() {
    if (gameState !== 'playing') return;

    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw background
    const gradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.5, '#B4E4FF');
    gradient.addColorStop(1, '#FFE5B4');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    drawBackground();
    generatePlatforms();
    checkCollisions();

    // Update and draw platforms
    for (let platform of platforms) {
        platform.update();
        const worldY = platform.getWorldY();
        ctx.save();
        ctx.translate(0, worldY - platform.y);
        platform.draw();
        ctx.restore();
    }

    // Update and draw enemies
    for (let enemy of enemies) {
        enemy.update();
        const worldY = enemy.getWorldY();
        ctx.save();
        ctx.translate(0, worldY - enemy.y);
        enemy.draw();
        ctx.restore();
    }

    // Update and draw power-ups
    for (let powerUp of powerUps) {
        powerUp.update();
        const worldY = powerUp.getWorldY();
        ctx.save();
        ctx.translate(0, worldY - powerUp.y);
        powerUp.draw();
        ctx.restore();
    }

    // Update and draw cat
    cat.update();
    cat.draw();

    updateUI();
    requestAnimationFrame(gameLoop);
}

// Update UI
function updateUI() {
    document.getElementById('score').textContent = `Score: ${score}`;
    document.getElementById('high-score').textContent = `Best: ${highScore}`;
}

// Game over
function gameOver() {
    gameState = 'gameover';
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('doodleCatHighScore', highScore);
    }

    document.getElementById('final-score').textContent = `Score: ${score}`;
    document.getElementById('final-high-score').textContent = `Best: ${highScore}`;
    document.getElementById('game-over').classList.remove('hidden');
}

// Input event listeners
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
});

// Touch controls
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    touchStartX = e.touches[0].clientX;
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (touchStartX === null) return;
    
    const touchX = e.touches[0].clientX;
    const diff = touchX - touchStartX;
    
    if (diff < -10) {
        keys.left = true;
        keys.right = false;
    } else if (diff > 10) {
        keys.right = true;
        keys.left = false;
    }
});

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    keys.left = false;
    keys.right = false;
    touchStartX = null;
});

// Mouse controls (for desktop)
canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    
    if (x < GAME_WIDTH / 2) {
        keys.left = true;
    } else {
        keys.right = true;
    }
});

canvas.addEventListener('mouseup', () => {
    keys.left = false;
    keys.right = false;
});

// Tilt controls (for mobile)
if (window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', (e) => {
        if (gameState === 'playing' && e.gamma !== null) {
            tiltX = e.gamma / 30; // Normalize tilt
            tiltX = Math.max(-1, Math.min(1, tiltX));
        }
    });
}

// UI button handlers
document.getElementById('how-to-play-btn').addEventListener('click', () => {
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('how-to-play-screen').classList.remove('hidden');
});

document.getElementById('back-to-start-btn').addEventListener('click', () => {
    document.getElementById('how-to-play-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
});

document.getElementById('start-btn').addEventListener('click', () => {
    document.getElementById('start-screen').classList.add('hidden');
    
    // Request device orientation permission on iOS
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
            .then(permissionState => {
                if (permissionState === 'granted') {
                    window.addEventListener('deviceorientation', () => {});
                }
            })
            .catch(console.error);
    }
    
    init();
    gameLoop();
});

document.getElementById('restart-btn').addEventListener('click', () => {
    document.getElementById('game-over').classList.add('hidden');
    init();
    gameLoop();
});

// Load high score on start
updateUI();
