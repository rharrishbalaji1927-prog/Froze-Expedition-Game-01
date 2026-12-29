import { GAME_STATE } from './config.js';
import { InputManager } from './input.js';
import { ArcticRenderer } from './renderer.js';
import { FoxPlayer } from './entities/player.js';
import { EnemyManager } from './entities/enemy.js';
import { PhysicsSystem } from './systems/physics.js';
import { SurvivalSystem } from './systems/survival.js';
import { InventorySystem } from './systems/inventory.js';
import { LevelManager } from './levels/levels.js';

class FrozenExpeditionGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.titleScreen = document.getElementById('title-screen');
    this.startBtn = document.getElementById('start-btn');
    this.hud = document.getElementById('hud');
    this.warmthFill = document.getElementById('warmth-fill');
    this.staminaFill = document.getElementById('stamina-fill');
    this.levelIndicator = document.getElementById('level-indicator');

    this.state = GAME_STATE.TITLE;
    this.input = new InputManager();
    this.renderer = new ArcticRenderer(this.canvas);
    this.physics = new PhysicsSystem();
    this.survival = new SurvivalSystem();
    this.inventory = new InventorySystem();
    this.levels = new LevelManager();
    this.enemies = new EnemyManager();
    this.player = new FoxPlayer(160, this.renderer.height * 0.78 - 30);

    this.cameraX = 0;
    this.lastTimestamp = 0;
    this.elapsedTime = 0;

    this.bindUI();
    this.startLoop();
  }

  bindUI() {
    this.startBtn.addEventListener('click', () => this.startExpedition());
  }

  startExpedition() {
    this.state = GAME_STATE.PLAYING;
    this.titleScreen.classList.remove('active');
    this.hud.classList.remove('hidden');
    this.survival.reset();
    this.levels.setLevel(1);
    this.player.x = 160;
    this.player.y = this.renderer.height * 0.78 - this.player.height;
    this.levelIndicator.textContent = `Level ${this.levels.currentLevel.id} — ${this.levels.currentLevel.name}`;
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

    if (this.state === GAME_STATE.TITLE) {
      // Gentle idle camera pan on title screen
      this.cameraX += 18 * dt;
      return;
    }

    if (this.state === GAME_STATE.PLAYING) {
      const groundY = this.renderer.height * 0.78;
      this.physics.applyGravity(this.player, dt);
      this.player.update(dt, this.input, groundY);
      this.physics.integrate(this.player, dt);
      this.player.update(dt, this.input, groundY);

      this.enemies.update(dt);
      this.survival.update(dt, this.levels.currentLevel.chill);

      // Smooth camera follow
      const targetCamX = Math.max(0, this.player.x - this.renderer.width * 0.35);
      this.cameraX += (targetCamX - this.cameraX) * Math.min(1, dt * 6);

      // Update HUD
      this.warmthFill.style.width = `${this.survival.warmth.toFixed(1)}%`;
      this.staminaFill.style.width = `${this.survival.stamina.toFixed(1)}%`;
    }
  }

  render() {
    const activePlayer = this.state === GAME_STATE.PLAYING ? this.player : null;
    this.renderer.render(this.cameraX, activePlayer);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new FrozenExpeditionGame();
});
