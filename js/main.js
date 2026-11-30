// Dhaka Footpath Fury - Main Game Controller & Coordinator

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.engine = new GameEngine(this.canvas);
    this.player = new PlayerBike(this.engine.width, this.engine.height);
    this.vendors = new VendorManager(this.engine.bounds);

    // If TrafficManager exists from traffic.js, initialize it
    if (window.TrafficManager) {
      this.traffic = new window.TrafficManager(this.engine.bounds);
    } else {
      this.traffic = null;
    }

    // Input States
    this.keys = {
      up: false,
      down: false,
      left: false,
      right: false,
      boost: false
    };

    // Game Metrics & State
    this.state = 'MENU'; // 'MENU' | 'PLAYING' | 'GAMEOVER'
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('dff_high_score') || '0', 10);
    this.combo = 1;
    this.comboTimer = 0;
    this.roadClearancePercent = 0;

    // DOM Elements
    this.hudEl = document.getElementById('hud');
    this.scoreValEl = document.getElementById('scoreVal');
    this.comboValEl = document.getElementById('comboVal');
    this.clearanceBarEl = document.getElementById('clearanceBar');
    this.clearancePercentEl = document.getElementById('clearancePercent');
    this.healthBarEl = document.getElementById('healthBar');
    this.speedValEl = document.getElementById('speedVal');
    this.comboBannerEl = document.getElementById('comboBanner');

    this.startScreenEl = document.getElementById('startScreen');
    this.gameOverScreenEl = document.getElementById('gameOverScreen');
    this.startBtnEl = document.getElementById('startBtn');
    this.restartBtnEl = document.getElementById('restartBtn');
    this.soundToggleEl = document.getElementById('soundToggle');

    this.finalStallsCountEl = document.getElementById('finalStallsCount');
    this.finalClearanceEl = document.getElementById('finalClearance');
    this.finalScoreEl = document.getElementById('finalScore');
    this.finalHighScoreEl = document.getElementById('finalHighScore');

    this.setupEvents();
  }

  setupEvents() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') this.keys.up = true;
      if (code === 'KeyS' || code === 'ArrowDown') this.keys.down = true;
      if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = true;
      if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = true;
      if (code === 'Space') {
        this.keys.boost = true;
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') this.keys.up = false;
      if (code === 'KeyS' || code === 'ArrowDown') this.keys.down = false;
      if (code === 'KeyA' || code === 'ArrowLeft') this.keys.left = false;
      if (code === 'KeyD' || code === 'ArrowRight') this.keys.right = false;
      if (code === 'Space') this.keys.boost = false;
    });

    this.startBtnEl.addEventListener('click', () => {
      window.sounds.init();
      this.startGame();
    });

    this.restartBtnEl.addEventListener('click', () => {
      this.startGame();
    });

    this.soundToggleEl.addEventListener('change', (e) => {
      window.sounds.toggle(e.target.checked);
    });
  }

  startGame() {
    this.state = 'PLAYING';
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.roadClearancePercent = 0;

    this.player.reset();
    this.vendors.reset();
    if (this.traffic) this.traffic.reset();
    window.particles.reset();

    this.startScreenEl.classList.remove('active');
    this.startScreenEl.classList.add('hidden');
    this.gameOverScreenEl.classList.add('hidden');
    this.hudEl.classList.remove('hidden');

    window.sounds.startEngine();
  }

  gameOver(reason) {
    this.state = 'GAMEOVER';
    window.sounds.playGameOver();

    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('dff_high_score', this.highScore.toString());
    }

    this.finalStallsCountEl.textContent = this.vendors.totalStallsCleared;
    this.finalClearanceEl.textContent = `${Math.floor(this.roadClearancePercent)}%`;
    this.finalScoreEl.textContent = this.score;
    this.finalHighScoreEl.textContent = this.highScore;

    document.getElementById('gameOverReason').textContent = reason || "Your bike was wrecked in Dhaka traffic!";

    this.hudEl.classList.add('hidden');
    this.gameOverScreenEl.classList.remove('hidden');
    this.gameOverScreenEl.classList.add('active');
  }

  update() {
    if (this.state !== 'PLAYING') return;

    const playerHitbox = this.player.getHitbox();

    // 1. Update Player Motorbike
    this.player.update(this.keys, this.engine.bounds);

    // 2. Update Road Scenery with Player Speed
    this.engine.update(this.player.speed);

    // 3. Update Vendor Stalls
    this.vendors.update(this.player.speed);

    // 4. Update Traffic (Vehicles)
    if (this.traffic) {
      this.traffic.update(this.player.speed, this.engine.bounds);

      // Check Traffic vs Player Collisions
      const trafficHit = this.traffic.checkCollision(playerHitbox);
      if (trafficHit) {
        const tookDmg = this.player.takeDamage(trafficHit.damage);
        if (tookDmg) {
          this.combo = 1;
          this.comboTimer = 0;
          window.particles.spawnFloatingText(
            this.player.x,
            this.player.y - 30,
            `-${trafficHit.damage} HP! (${trafficHit.name})`,
            '#ff3366',
            11
          );

          if (this.player.health <= 0) {
            this.gameOver(`Crashed head-on into a ${trafficHit.name}!`);
            return;
          }
        }
      }
    }

    // 5. Check Stall Smash Collisions
    const stallHit = this.vendors.checkCollision(playerHitbox);
    if (stallHit) {
      // Award Points with Streak Multiplier
      const addedScore = stallHit.points * this.combo;
      this.score += addedScore;

      // Increase clearance meter
      this.roadClearancePercent = Math.min(100, this.roadClearancePercent + 1.8);

      // Refresh / Increment Combo
      this.comboTimer = 160; // ~2.6 seconds to keep streak alive
      this.combo = Math.min(8, this.combo + 1);

      // Audio & Particle FX
      window.sounds.playVendorSmash(stallHit.type);
      window.sounds.playComboChime(this.combo);
      window.particles.spawnStallDebris(stallHit.x, stallHit.y, stallHit.type);

      const bonusLabel = this.combo > 1 ? `x${this.combo} ` : '';
      window.particles.spawnFloatingText(
        stallHit.x,
        stallHit.y - 15,
        `+${addedScore} ${bonusLabel}${stallHit.name}`,
        '#ffd700',
        10
      );
    }

    // Combo timer decay
    if (this.comboTimer > 0) {
      this.comboTimer--;
      if (this.comboTimer <= 0) {
        this.combo = 1;
      }
    }

    // 6. Update Particle & FX System
    window.particles.update(this.player.speed);

    // 7. Update HUD
    this.updateHUD();
  }

  updateHUD() {
    this.scoreValEl.textContent = this.score;
    this.comboValEl.textContent = `x${this.combo}`;
    this.clearanceBarEl.style.width = `${this.roadClearancePercent}%`;
    this.clearancePercentEl.textContent = `${Math.floor(this.roadClearancePercent)}%`;

    const healthPct = Math.max(0, (this.player.health / this.player.maxHealth) * 100);
    this.healthBarEl.style.width = `${healthPct}%`;

    const kmh = Math.max(0, Math.round(this.player.speed * 6.5));
    this.speedValEl.textContent = kmh;

    // Show combo banner when on a streak
    if (this.combo >= 3) {
      this.comboBannerEl.classList.remove('hidden');
      if (this.combo >= 6) {
        this.comboBannerEl.textContent = `MEGA FOOTPATH RUSH x${this.combo}!`;
      } else {
        this.comboBannerEl.textContent = `DHAKA RUSH x${this.combo}!`;
      }
    } else {
      this.comboBannerEl.classList.add('hidden');
    }
  }

  render() {
    const ctx = this.engine.ctx;
    ctx.clearRect(0, 0, this.engine.width, this.engine.height);

    // 1. Draw Road, Sidewalks, Wires
    this.engine.drawRoad();

    // 2. Draw Encroaching Stalls
    this.vendors.draw(ctx);

    // 3. Draw Traffic Vehicles (Rickshaws, CNGs, Buses)
    if (this.traffic) {
      this.traffic.draw(ctx);
    }

    // 4. Draw Player Motorbike
    this.player.draw(ctx);

    // 5. Draw Particles, Debris, and Floating Score Text
    window.particles.draw(ctx);
  }

  loop() {
    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
  window.game.loop();
});
