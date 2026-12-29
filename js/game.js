class FrozenExpeditionGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.titleScreen = document.getElementById('title-screen');
    this.pauseScreen = document.getElementById('pause-screen');
    this.statusScreen = document.getElementById('status-screen');
    this.startBtn = document.getElementById('start-btn');
    this.pauseBtn = document.getElementById('pause-btn');
    this.resumeBtn = document.getElementById('resume-btn');
    this.restartBtn = document.getElementById('restart-btn');
    this.statusRestartBtn = document.getElementById('status-restart-btn');

    this.hud = document.getElementById('hud');
    this.healthPill = document.getElementById('health-pill');
    this.hungerPill = document.getElementById('hunger-pill');
    this.warmthPill = document.getElementById('warmth-pill');
    this.healthFill = document.getElementById('health-fill');
    this.hungerFill = document.getElementById('hunger-fill');
    this.warmthFill = document.getElementById('warmth-fill');
    this.staminaFill = document.getElementById('stamina-fill');
    this.criticalWarning = document.getElementById('critical-warning');
    this.crystalCountEl = document.getElementById('crystal-count');
    this.invFoodCount = document.getElementById('inv-food-count');
    this.invWoodCount = document.getElementById('inv-wood-count');
    this.invMedkitCount = document.getElementById('inv-medkit-count');
    this.useFoodBtn = document.getElementById('use-food-btn');
    this.useWoodBtn = document.getElementById('use-wood-btn');
    this.useMedkitBtn = document.getElementById('use-medkit-btn');
    this.levelIndicator = document.getElementById('level-indicator');
    this.levelProgressFill = document.getElementById('level-progress-fill');
    this.statusBadge = document.getElementById('status-badge');
    this.statusTitle = document.getElementById('status-title');
    this.statusMessage = document.getElementById('status-message');

    this.state = GAME_STATE.TITLE;
    this.input = new InputManager();
    this.renderer = new ArcticRenderer(this.canvas);
    this.physics = new PhysicsSystem();
    this.survival = new SurvivalSystem();
    this.inventory = new InventorySystem();
    this.levels = new LevelManager();
    this.enemies = new EnemyManager();
    this.player = new ArcticExplorer(100, 200);

    this.levelData = null;
    this.crystalsCollected = 0;
    this.totalCrystals = 0;
    this.transitionTimer = null;
    this.cameraX = 0;
    this.lastTimestamp = 0;
    this.elapsedTime = 0;

    this.bindUI();
    this.startLoop();
  }

  bindUI() {
    this.startBtn.addEventListener('click', () => this.startExpedition());
    this.pauseBtn.addEventListener('click', () => this.togglePause());
    this.resumeBtn.addEventListener('click', () => this.resumeGame());
    this.restartBtn.addEventListener('click', () => this.restartLevel());
    this.statusRestartBtn.addEventListener('click', () => this.restartLevel());

    this.useFoodBtn.addEventListener('click', () => this.useResource(RESOURCE_TYPES.FOOD));
    this.useWoodBtn.addEventListener('click', () => this.useResource(RESOURCE_TYPES.WOOD));
    this.useMedkitBtn.addEventListener('click', () => this.useResource(RESOURCE_TYPES.MEDKIT));
  }

  useResource(type) {
    if (this.state !== GAME_STATE.PLAYING) return;
    if (this.inventory.useItem(type, this.survival)) {
      this.updateHUD();
    }
  }

  startExpedition() {
    this.titleScreen.classList.remove('active');
    this.hud.classList.remove('hidden');
    this.totalCrystals = 0;
    this.loadLevel(1, true);
    this.state = GAME_STATE.PLAYING;
  }

  loadLevel(levelNumber, resetSurvival = false) {
    if (this.transitionTimer) {
      clearTimeout(this.transitionTimer);
      this.transitionTimer = null;
    }
    const groundY = this.renderer.height * 0.78;
    this.levels.setLevel(levelNumber);
    this.levelData = buildLevel(levelNumber, groundY);

    if (resetSurvival) {
      this.survival.reset();
      this.inventory.clear();
    }

    this.crystalsCollected = 0;
    this.enemies.loadFromConfigs(this.levelData.enemies || [], levelNumber);
    this.player.reset(this.levelData.spawn.x, this.levelData.spawn.y);
    this.cameraX = 0;

    this.pauseScreen.classList.remove('active');
    this.statusScreen.classList.remove('active');
    this.levelIndicator.textContent = `Level ${this.levelData.id} / 10 — ${this.levelData.name}`;
    this.updateHUD();
  }

  togglePause() {
    if (this.state === GAME_STATE.PLAYING) {
      this.state = GAME_STATE.PAUSED;
      this.pauseScreen.classList.add('active');
    } else if (this.state === GAME_STATE.PAUSED) {
      this.resumeGame();
    }
  }

  resumeGame() {
    if (this.state === GAME_STATE.PAUSED) {
      this.state = GAME_STATE.PLAYING;
      this.pauseScreen.classList.remove('active');
    }
  }

  restartLevel() {
    if (this.statusTitle.textContent === 'SUMMIT CONQUERED') {
      this.totalCrystals = 0;
      this.loadLevel(1, true);
    } else {
      this.loadLevel(this.levels.currentLevel.id, true);
    }
    this.state = GAME_STATE.PLAYING;
  }

  showStatusModal(badge, title, message) {
    this.state = GAME_STATE.PAUSED;
    this.statusBadge.textContent = badge;
    this.statusTitle.textContent = title;
    this.statusMessage.textContent = message;
    this.statusScreen.classList.add('active');
  }

  startLoop() {
    const tick = (timestamp) => {
      if (!this.lastTimestamp) this.lastTimestamp = timestamp;
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
      this.lastTimestamp = timestamp;
      this.elapsedTime += dt;

      this.update(dt);
      this.render();

      this.input.endFrame();
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  update(dt) {
    this.renderer.update(dt, this.elapsedTime);

    if (this.input.wasPressed('Escape') || this.input.wasPressed('KeyP')) {
      if (this.state === GAME_STATE.PLAYING || this.state === GAME_STATE.PAUSED) {
        if (!this.statusScreen.classList.contains('active')) {
          this.togglePause();
        }
      }
    }

    if (this.state === GAME_STATE.TITLE) {
      this.cameraX += 18 * dt;
      return;
    }

    if (this.state === GAME_STATE.PLAYING && this.levelData) {
      this.player.handleInput(dt, this.input);
      this.physics.applyGravity(this.player, dt);
      this.physics.moveAndCollide(this.player, this.levelData.solids, dt, this.levelData.width);
      this.player.updateState(dt);

      // Inventory hotkeys (1 = Food, 2 = Wood, 3 = Medkit)
      if (this.input.wasPressed('Digit1')) this.useResource(RESOURCE_TYPES.FOOD);
      if (this.input.wasPressed('Digit2')) this.useResource(RESOURCE_TYPES.WOOD);
      if (this.input.wasPressed('Digit3')) this.useResource(RESOURCE_TYPES.MEDKIT);

      // Collect ice crystals
      for (const c of this.levelData.crystals) {
        if (c.collected) continue;
        const crystalBox = { x: c.x - 12, y: c.y - 14, width: 24, height: 28 };
        if (this.physics.checkAABB(this.player, crystalBox)) {
          c.collected = true;
          this.crystalsCollected += 1;
        }
      }

      // Collect survival resources (food, wood, medkit)
      if (this.levelData.resources) {
        for (const r of this.levelData.resources) {
          if (r.collected) continue;
          const resBox = { x: r.x - 14, y: r.y - 14, width: 28, height: 28 };
          if (this.physics.checkAABB(this.player, resBox)) {
            r.collected = true;
            this.inventory.addItem(r.type, 1);
          }
        }
      }

      // Check goal beacon
      if (this.physics.checkAABB(this.player, this.levelData.goal)) {
        this.totalCrystals += this.crystalsCollected;
        if (this.levels.hasNextLevel()) {
          const nextNum = this.levels.currentLevel.id + 1;
          this.showStatusModal(
            `LEVEL ${this.levelData.id} COMPLETE`,
            'BEACON REACHED',
            `Advancing to Level ${nextNum}: ${LEVELS[nextNum - 1].name}...`
          );
          this.transitionTimer = setTimeout(() => {
            this.loadLevel(nextNum, false);
            this.state = GAME_STATE.PLAYING;
          }, 1600);
        } else {
          this.showStatusModal(
            'EXPEDITION COMPLETE',
            'SUMMIT CONQUERED',
            `You conquered all 10 levels and reached the Summit of the Aurora with ${this.totalCrystals} total ice crystals!`
          );
        }
      }

      // Check fall into abyss
      if (this.player.y > this.renderer.height + 120) {
        this.showStatusModal(
          'EXPEDITION HALTED',
          'FELL INTO CREVASSE',
          'Watch your footing across the icy gaps. Restart to try again!'
        );
      }

      this.enemies.update(dt, this.player, this.physics, this.survival);
      this.survival.update(dt, this.levels.currentLevel.chill);

      if (this.survival.isDead()) {
        this.showStatusModal(
          'EXPEDITION FAILED',
          'GAME OVER',
          'Your health reached zero in the freezing wilds. Restart to try again!'
        );
      }

      // Smooth horizontal camera clamped to level boundaries
      const maxCamX = Math.max(0, this.levelData.width - this.renderer.width);
      const targetCamX = Math.max(0, Math.min(maxCamX, this.player.x - this.renderer.width * 0.35));
      this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 7);

      this.updateHUD();
    }
  }

  updateHUD() {
    this.healthFill.style.width = `${this.survival.health.toFixed(1)}%`;
    this.hungerFill.style.width = `${this.survival.hunger.toFixed(1)}%`;
    this.warmthFill.style.width = `${this.survival.warmth.toFixed(1)}%`;
    this.staminaFill.style.width = `${this.survival.stamina.toFixed(1)}%`;

    const crit = SURVIVAL_DEFAULTS.CRITICAL_THRESHOLD;
    this.healthPill.classList.toggle('critical', this.survival.health <= crit);
    this.hungerPill.classList.toggle('critical', this.survival.hunger <= crit);
    this.warmthPill.classList.toggle('critical', this.survival.warmth <= crit);

    const warnings = this.survival.getCriticalWarnings();
    if (warnings.length > 0) {
      this.criticalWarning.textContent = `⚠ ${warnings.join(' • ')}`;
      this.criticalWarning.classList.remove('hidden');
    } else {
      this.criticalWarning.classList.add('hidden');
    }

    this.invFoodCount.textContent = this.inventory.getCount(RESOURCE_TYPES.FOOD);
    this.invWoodCount.textContent = this.inventory.getCount(RESOURCE_TYPES.WOOD);
    this.invMedkitCount.textContent = this.inventory.getCount(RESOURCE_TYPES.MEDKIT);

    const total = this.levelData ? this.levelData.crystals.length : 0;
    this.crystalCountEl.textContent = `${this.crystalsCollected} / ${total}`;

    if (this.levelData) {
      const pct = Math.max(0, Math.min(100, (this.player.x / this.levelData.goal.x) * 100));
      this.levelProgressFill.style.width = `${pct.toFixed(1)}%`;
    }
  }

  render() {
    const activePlayer = this.state !== GAME_STATE.TITLE ? this.player : null;
    const activeLevel = this.state !== GAME_STATE.TITLE ? this.levelData : null;
    const activeEnemies = this.state !== GAME_STATE.TITLE ? this.enemies : null;
    this.renderer.render(this.cameraX, activePlayer, activeLevel, activeEnemies);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new FrozenExpeditionGame();
});
