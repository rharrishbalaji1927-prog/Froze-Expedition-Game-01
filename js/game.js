class FrozenExpeditionGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.titleScreen = document.getElementById('title-screen');
    this.pauseScreen = document.getElementById('pause-screen');
    this.statusScreen = document.getElementById('status-screen');
    this.startBtn = document.getElementById('start-btn');
    this.continueBtn = document.getElementById('continue-btn');
    this.pauseBtn = document.getElementById('pause-btn');
    this.resumeBtn = document.getElementById('resume-btn');
    this.restartBtn = document.getElementById('restart-btn');
    this.nextLevelBtn = document.getElementById('next-level-btn');
    this.statusRestartBtn = document.getElementById('status-restart-btn');
    this.restartGameBtn = document.getElementById('restart-game-btn');

    this.hud = document.getElementById('hud');
    this.healthPill = document.getElementById('health-pill');
    this.hungerPill = document.getElementById('hunger-pill');
    this.warmthPill = document.getElementById('warmth-pill');
    this.healthFill = document.getElementById('health-fill');
    this.hungerFill = document.getElementById('hunger-fill');
    this.warmthFill = document.getElementById('warmth-fill');
    this.staminaFill = document.getElementById('stamina-fill');
    this.criticalWarning = document.getElementById('critical-warning');
    this.bossHud = document.getElementById('boss-hud');
    this.bossNameEl = document.getElementById('boss-name');
    this.bossHpFill = document.getElementById('boss-hp-fill');
    this.interactionPrompt = document.getElementById('interaction-prompt');
    this.crystalCountEl = document.getElementById('crystal-count');
    this.invFoodCount = document.getElementById('inv-food-count');
    this.invWoodCount = document.getElementById('inv-wood-count');
    this.invMedkitCount = document.getElementById('inv-medkit-count');
    this.useFoodBtn = document.getElementById('use-food-btn');
    this.useWoodBtn = document.getElementById('use-wood-btn');
    this.useMedkitBtn = document.getElementById('use-medkit-btn');
    this.craftCampfireBtn = document.getElementById('craft-campfire-btn');
    this.craftCoatBtn = document.getElementById('craft-coat-btn');
    this.craftMedkitBtn = document.getElementById('craft-medkit-btn');
    this.levelIndicator = document.getElementById('level-indicator');
    this.objectiveText = document.getElementById('objective-text');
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
    this.weapons = new WeaponSystem();
    this.audio = new AudioManager();
    this.achievements = new AchievementSystem();
    this.levels = new LevelManager();
    this.enemies = new EnemyManager();
    this.player = new ArcticExplorer(100, 200);

    this.levelData = null;
    this.activeCheckpoint = null;
    this.crystalsCollected = 0;
    this.totalCrystals = 0;
    this.transitionTimer = null;
    this.weatherType = 'clear';
    this.weatherTimer = 18;
    this.cameraX = 0;
    this.lastTimestamp = 0;
    this.elapsedTime = 0;

    this.bindUI();
    this.achievements.onUnlock = (def) => this.showAchievementToast(def);
    this.refreshContinueButton();
    this.startLoop();
  }

  showAchievementToast(def) {
    const toast = document.getElementById('achievement-toast');
    if (!toast) return;
    toast.textContent = `🏆 ${def.title} — ${def.desc}`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3200);
  }

  openAchievements() {
    const screen = document.getElementById('achievements-screen');
    const list = document.getElementById('achievements-list');
    if (!screen || !list) return;
    list.innerHTML = this.achievements
      .getAll()
      .map(
        (a) =>
          `<div class="ach-item ${a.unlocked ? 'unlocked' : ''}">
            <div class="ach-title">${a.unlocked ? '✓ ' : '🔒 '}${a.title} (${a.category})</div>
            <div class="ach-desc">${a.desc}</div>
          </div>`
      )
      .join('');
    screen.classList.add('active');
  }

  refreshContinueButton() {
    if (!this.continueBtn) return;
    const saved = this.loadSaveData();
    this.continueBtn.classList.toggle('hidden', !saved);
  }

  saveProgress() {
    try {
      const data = {
        level: this.levels.currentLevel.id,
        totalCrystals: this.totalCrystals,
        inventory: Object.fromEntries(this.inventory.items),
        weaponLevels: this.weapons.levels,
      };
      localStorage.setItem('frozen_expedition_save_v1', JSON.stringify(data));
    } catch (_) {
      // Ignore storage errors on restricted file:// contexts
    }
  }

  loadSaveData() {
    try {
      const raw = localStorage.getItem('frozen_expedition_save_v1');
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  clearSave() {
    try {
      localStorage.removeItem('frozen_expedition_save_v1');
    } catch (_) {}
    this.refreshContinueButton();
  }

  bindUI() {
    this.startBtn.addEventListener('click', () => {
      this.clearSave();
      this.startExpedition(1);
    });
    if (this.continueBtn) {
      this.continueBtn.addEventListener('click', () => {
        const saved = this.loadSaveData();
        if (saved) {
          this.totalCrystals = saved.totalCrystals || 0;
          this.startExpedition(saved.level || 1, saved);
        }
      });
    }
    this.pauseBtn.addEventListener('click', () => this.togglePause());
    this.resumeBtn.addEventListener('click', () => this.resumeGame());
    this.restartBtn.addEventListener('click', () => this.restartLevel());
    this.statusRestartBtn.addEventListener('click', () => this.restartLevel());
    if (this.nextLevelBtn) {
      this.nextLevelBtn.addEventListener('click', () => this.advanceToNextLevel());
    }
    if (this.restartGameBtn) {
      this.restartGameBtn.addEventListener('click', () => {
        this.clearSave();
        this.startExpedition(1);
      });
    }

    this.useFoodBtn.addEventListener('click', () => this.useResource(RESOURCE_TYPES.FOOD));
    this.useWoodBtn.addEventListener('click', () => this.useResource(RESOURCE_TYPES.WOOD));
    this.useMedkitBtn.addEventListener('click', () => this.useResource(RESOURCE_TYPES.MEDKIT));
    this.craftCampfireBtn.addEventListener('click', () => this.craftItem('campfire'));
    this.craftCoatBtn.addEventListener('click', () => this.craftItem('warming_coat'));
    this.craftMedkitBtn.addEventListener('click', () => this.craftItem('medkit'));

    const musicVol = document.getElementById('music-vol');
    const sfxVol = document.getElementById('sfx-vol');
    const muteBtn = document.getElementById('mute-btn');
    if (musicVol) musicVol.addEventListener('input', (e) => this.audio.setMusicVolume(parseFloat(e.target.value)));
    if (sfxVol) sfxVol.addEventListener('input', (e) => this.audio.setSfxVolume(parseFloat(e.target.value)));
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        const muted = this.audio.toggleMute();
        muteBtn.textContent = muted ? 'Unmute Audio' : 'Mute Audio';
      });
    }

    const achBtn = document.getElementById('achievements-btn');
    const closeAchBtn = document.getElementById('close-ach-btn');
    if (achBtn) achBtn.addEventListener('click', () => this.openAchievements());
    if (closeAchBtn) {
      closeAchBtn.addEventListener('click', () => {
        document.getElementById('achievements-screen')?.classList.remove('active');
      });
    }
  }

  craftItem(recipeId) {
    if (this.state !== GAME_STATE.PLAYING) return;
    if (this.inventory.craft(recipeId, this.survival)) {
      this.achievements.unlock('first_craft');
      this.updateHUD();
    }
  }

  useResource(type) {
    if (this.state !== GAME_STATE.PLAYING) return;
    if (this.inventory.useItem(type, this.survival)) {
      this.updateHUD();
    }
  }

  startExpedition(levelNumber = 1, savedData = null) {
    if (document.activeElement) document.activeElement.blur();
    this.audio.init();
    this.titleScreen.classList.remove('active');
    this.hud.classList.remove('hidden');
    if (!savedData) this.totalCrystals = 0;
    this.loadLevel(levelNumber, !savedData);
    if (savedData && savedData.inventory) {
      for (const [k, v] of Object.entries(savedData.inventory)) {
        this.inventory.addItem(k, v);
      }
    }
    if (savedData && savedData.weaponLevels) {
      this.weapons.levels = { ...this.weapons.levels, ...savedData.weaponLevels };
    }
    this.updateHUD();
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
    this.activeCheckpoint = { ...this.levelData.spawn };
    this.enemies.loadFromConfigs(this.levelData.enemies || [], levelNumber);
    this.player.reset(this.levelData.spawn.x, this.levelData.spawn.y);
    this.cameraX = 0;

    this.weatherType = this.levelData.weather || 'clear';
    this.renderer.setWeather(this.weatherType);
    this.pauseScreen.classList.remove('active');
    this.statusScreen.classList.remove('active');
    this.levelIndicator.textContent = `Level ${this.levelData.id} / 10 — ${this.levelData.name}`;
    if (this.objectiveText) {
      this.objectiveText.textContent = this.levelData.objective || '';
    }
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
    if (document.activeElement) document.activeElement.blur();
    if (this.state === GAME_STATE.PAUSED) {
      this.state = GAME_STATE.PLAYING;
      this.pauseScreen.classList.remove('active');
    }
  }

  restartLevel() {
    if (document.activeElement) document.activeElement.blur();
    if (this.statusTitle.textContent === 'SUMMIT CONQUERED') {
      this.totalCrystals = 0;
      this.loadLevel(1, true);
    } else {
      this.loadLevel(this.levels.currentLevel.id, true);
    }
    this.state = GAME_STATE.PLAYING;
  }

  advanceToNextLevel() {
    if (document.activeElement) document.activeElement.blur();
    if (this.levels.hasNextLevel()) {
      const nextNum = this.levels.currentLevel.id + 1;
      this.loadLevel(nextNum, false);
      this.saveProgress();
      this.state = GAME_STATE.PLAYING;
    }
  }

  showStatusModal(badge, title, message, mode = 'gameover') {
    this.state = GAME_STATE.PAUSED;
    this.statusBadge.textContent = badge;
    this.statusTitle.textContent = title;
    this.statusMessage.textContent = message;

    if (this.nextLevelBtn) {
      this.nextLevelBtn.classList.toggle('hidden', mode !== 'level_complete');
    }
    if (this.statusRestartBtn) {
      this.statusRestartBtn.classList.toggle('hidden', mode === 'victory');
    }
    if (this.restartGameBtn) {
      this.restartGameBtn.classList.toggle('hidden', mode !== 'victory');
    }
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
      this.player.x = this.cameraX + 160;
      this.player.y = this.renderer.height * 0.78 - this.player.height;
      this.player.onGround = true;
      this.player.updateState(dt);
      if (this.input.wasPressed('Enter')) {
        this.startExpedition();
      }
      return;
    }

    if (this.state === GAME_STATE.PLAYING && this.levelData) {
      // Update moving & cracking platforms
      for (const s of this.levelData.solids) {
        if (s.type === 'moving_platform') {
          const prevX = s.x;
          const prevY = s.y;
          s.x += s.vx * dt;
          if (s.x > s.baseX + s.range) {
            s.x = s.baseX + s.range;
            s.vx = -Math.abs(s.vx);
          } else if (s.x < s.baseX - s.range) {
            s.x = s.baseX - s.range;
            s.vx = Math.abs(s.vx);
          }
          s.dx = s.x - prevX;
          s.dy = s.y - prevY;
        } else if (s.type === 'cracking_platform') {
          if (s.collapsed) {
            s.respawnTimer -= dt;
            if (s.respawnTimer <= 0) {
              s.collapsed = false;
              s.cracking = false;
              s.crackTimer = 0.75;
            }
          } else if (s.cracking) {
            s.crackTimer -= dt;
            if (s.crackTimer <= 0) {
              s.collapsed = true;
              s.respawnTimer = 3.5;
            }
          }
        }
      }

      // Update switches & temporary bridges
      if (this.levelData.switches) {
        for (const sw of this.levelData.switches) {
          if (this.physics.checkAABB(this.player, sw)) {
            sw.active = true;
            sw.timer = sw.duration;
          }
          if (sw.active) {
            sw.timer -= dt;
            if (sw.timer <= 0) {
              sw.active = false;
            }
          }
          const bridge = this.levelData.solids.find((s) => s.id === sw.targetId);
          if (bridge) {
            bridge.collapsed = !sw.active;
          }
        }
      }

      const activeSolids = this.levelData.solids.filter((s) => !s.collapsed);
      this.player.handleInput(dt, this.input, this.survival);
      this.physics.applyGravity(this.player, dt);
      this.physics.moveAndCollide(this.player, activeSolids, dt, this.levelData.width);
      this.player.updateState(dt);

      // Trigger cracking platform when stood on
      if (this.player.onGround) {
        for (const s of activeSolids) {
          if (
            s.type === 'cracking_platform' &&
            !s.cracking &&
            Math.abs(this.player.y + this.player.height - s.y) < 4 &&
            this.player.x + this.player.width > s.x &&
            this.player.x < s.x + s.width
          ) {
            s.cracking = true;
          }
        }
      }

      // Update & check hazards (ice_spikes, freezing_water, falling_icicle)
      if (this.levelData.hazards) {
        for (const h of this.levelData.hazards) {
          if (h.type === 'falling_icicle' && h.state !== 'broken') {
            if (h.state === 'hanging' && Math.abs(this.player.x - h.x) < 90) {
              h.state = 'warning';
            } else if (h.state === 'warning') {
              h.warningTimer -= dt;
              if (h.warningTimer <= 0) h.state = 'falling';
            } else if (h.state === 'falling') {
              h.vy += 900 * dt;
              h.y += h.vy * dt;
              if (h.y > this.renderer.height) h.state = 'broken';
            }
          }

          if (h.state === 'broken') continue;
          if (this.physics.checkAABB(this.player, h)) {
            if (h.type === 'freezing_water') {
              this.survival.warmth = Math.max(0, this.survival.warmth - 28 * dt);
              this.survival.health = Math.max(0, this.survival.health - h.damage * dt);
            } else if (this.player.invulnTimer <= 0) {
              this.survival.health = Math.max(0, this.survival.health - h.damage);
              this.player.triggerHurt(1.2);
              this.player.vy = -280;
            }
          }
        }
      }

      // Update pushable/rolling rocks (Red Ball 4 style)
      if (this.levelData.rocks) {
        for (const rock of this.levelData.rocks) {
          this.physics.applyGravity(rock, dt);
          rock.vx *= 0.92;
          this.physics.moveAndCollide(rock, this.levelData.solids, dt, this.levelData.width);
          rock.rotation += (rock.vx * dt) / (rock.width / 2);

          if (this.physics.checkAABB(this.player, rock)) {
            const playerBottomPrev = this.player.y + this.player.height - this.player.vy * dt;
            if (this.player.vy > 0 && playerBottomPrev <= rock.y + 10) {
              this.player.y = rock.y - this.player.height;
              this.player.vy = 0;
              this.player.onGround = true;
            } else {
              rock.vx = this.player.vx * 0.85;
              if (this.player.x < rock.x) {
                this.player.x = rock.x - this.player.width;
              } else {
                this.player.x = rock.x + rock.width;
              }
            }
          }
        }
      }

      // Check hazards (respects invulnerability frames)
      if (this.levelData.hazards && this.player.invulnTimer <= 0) {
        for (const h of this.levelData.hazards) {
          if (this.physics.checkAABB(this.player, h)) {
            this.survival.health = Math.max(0, this.survival.health - h.damage);
            this.player.triggerHurt(1.2);
            this.player.vy = -280;
            break;
          }
        }
      }

      // Activate checkpoints
      if (this.levelData.checkpoints) {
        for (const cp of this.levelData.checkpoints) {
          if (cp.activated) continue;
          const cpBox = { x: cp.x - 16, y: cp.y - 54, width: 32, height: 54 };
          if (this.physics.checkAABB(this.player, cpBox)) {
            cp.activated = true;
            this.activeCheckpoint = { x: cp.x, y: cp.y - this.player.height - 4 };
            this.survival.restoreWarmth(25);
          }
        }
      }

      // Combat controls (F = Attack, Q = Switch Weapon)
      if (this.input.wasPressed('KeyF')) {
        if (this.weapons.attack(this.player, this.enemies.enemies)) {
          this.audio.playAttack();
        }
      }
      if (this.input.wasPressed('KeyQ')) {
        this.weapons.switchWeapon();
      }
      this.weapons.update(dt, this.enemies.enemies);
      if (this.input.wasPressed('Digit1')) this.useResource(RESOURCE_TYPES.FOOD);
      if (this.input.wasPressed('Digit2')) this.useResource(RESOURCE_TYPES.WOOD);
      if (this.input.wasPressed('Digit3')) this.useResource(RESOURCE_TYPES.MEDKIT);
      if (this.input.wasPressed('KeyC')) this.craftItem('campfire');

      // Collect ice crystals
      for (const c of this.levelData.crystals) {
        if (c.collected) continue;
        const crystalBox = { x: c.x - 12, y: c.y - 14, width: 24, height: 28 };
        if (this.physics.checkAABB(this.player, crystalBox)) {
          c.collected = true;
          this.crystalsCollected += 1;
          this.achievements.unlock('first_crystal');
          this.audio.playCollect();
        }
      }

      // Collect rare artifacts (secret rewards + weapon upgrade)
      if (this.levelData.artifacts) {
        for (const a of this.levelData.artifacts) {
          if (a.collected) continue;
          const artBox = { x: a.x - 14, y: a.y - 14, width: 28, height: 28 };
          if (this.physics.checkAABB(this.player, artBox)) {
            a.collected = true;
            this.inventory.addItem(RESOURCE_TYPES.MEDKIT, 1);
            this.inventory.addItem(RESOURCE_TYPES.WOOD, 1);
            this.survival.restoreHealth(20);
            this.survival.restoreWarmth(20);
            this.weapons.upgradeActive();
            this.achievements.unlock('artifact_hunter');
            if (this.interactionPrompt) {
              this.interactionPrompt.textContent = `★ Discovered ${a.name}! Weapon Upgraded!`;
              this.interactionPrompt.classList.remove('hidden');
            }
          }
        }
      }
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

      // Update & check avalanche boulders
      if (this.levelData.avalanches) {
        for (const av of this.levelData.avalanches) {
          if (!av.triggered && this.player.x >= av.triggerX) {
            av.triggered = true;
            av.active = true;
          }
          if (av.active) {
            av.x += av.vx * dt;
            av.rotation -= (Math.abs(av.vx) * dt) / (av.width / 2);
            if (av.x < av.spawnX - 750) {
              av.x = av.spawnX;
              av.triggered = false;
              av.active = false;
            }
            if (this.player.invulnTimer <= 0 && this.physics.checkAABB(this.player, av)) {
              this.survival.health = Math.max(0, this.survival.health - av.damage);
              this.player.triggerHurt(1.2);
              this.player.vy = -300;
              this.audio.playHurt();
            }
          }
        }
      }

      // Check goal beacon
      if (this.physics.checkAABB(this.player, this.levelData.goal)) {
        this.totalCrystals += this.crystalsCollected;
        if (this.levels.hasNextLevel()) {
          const nextNum = this.levels.currentLevel.id + 1;
          const nextMeta = LEVELS[nextNum - 1];
          this.showStatusModal(
            `LEVEL ${this.levelData.id} COMPLETE`,
            `NEXT: ${nextMeta.name.toUpperCase()}`,
            `"${nextMeta.journal}"`,
            'level_complete'
          );
        } else {
          this.achievements.unlock('summit_victor');
          this.showStatusModal(
            'EXPEDITION COMPLETE',
            'SUMMIT CONQUERED',
            `You conquered all 10 levels and reached the Summit of the Aurora with ${this.totalCrystals} total ice crystals!`,
            'victory'
          );
        }
      }

      // Check fall into crevasse -> respawn at checkpoint if alive, else Game Over
      if (this.player.y > this.renderer.height + 120) {
        this.survival.health = Math.max(0, this.survival.health - 30);
        if (this.survival.isDead()) {
          this.showStatusModal(
            'EXPEDITION FAILED',
            'GAME OVER',
            'You fell into a crevasse and lost your remaining health. Restart to try again!'
          );
        } else if (this.activeCheckpoint) {
          this.player.reset(this.activeCheckpoint.x, this.activeCheckpoint.y);
          this.player.triggerHurt(1.2);
        }
      }

      // Interactive Shelters (warmth recovery & environmental protection)
      this.survival.nearHeatSource = false;
      let promptText = '';
      if (this.levelData.shelters) {
        for (const s of this.levelData.shelters) {
          if (this.physics.checkAABB(this.player, s)) {
            if (s.built) {
              this.survival.nearHeatSource = true;
              promptText = 'Inside Warm Shelter (+Warmth)';
            } else if (this.inventory.getCount(RESOURCE_TYPES.WOOD) >= s.woodCost) {
              promptText = `Press E to light shelter (${s.woodCost} Wood)`;
              if (this.input.wasPressed('KeyE')) {
                this.inventory.removeItem(RESOURCE_TYPES.WOOD, s.woodCost);
                s.built = true;
                this.survival.nearHeatSource = true;
                this.achievements.unlock('first_shelter');
              }
            } else {
              promptText = `Need ${s.woodCost} Wood to light shelter`;
            }
            break;
          }
        }
      }
      if (this.interactionPrompt) {
        if (promptText) {
          this.interactionPrompt.textContent = promptText;
          this.interactionPrompt.classList.remove('hidden');
        } else {
          this.interactionPrompt.classList.add('hidden');
        }
      }

      // Dynamic weather cycle & warmth connection
      this.weatherTimer -= dt;
      if (this.weatherTimer <= 0) {
        const types = ['clear', 'windy', 'fog', 'blizzard'];
        const nextIdx = (types.indexOf(this.weatherType) + 1) % types.length;
        this.weatherType = types[nextIdx];
        this.renderer.setWeather(this.weatherType);
      this.audio.setWindIntensity(this.renderer.weatherIntensity);
        this.weatherTimer = 16 + Math.random() * 8;
      }

      const weatherChill =
        this.weatherType === 'blizzard' ? 1.55 : this.weatherType === 'windy' ? 1.25 : 1.0;
      const coatFactor = this.survival.warmthChillFactor || 1.0;

      this.enemies.update(dt, this.player, this.physics, this.survival);
      this.survival.update(dt, this.levels.currentLevel.chill * weatherChill * coatFactor);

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

    this.craftCampfireBtn.classList.toggle('disabled', !this.inventory.canCraft('campfire'));
    this.craftCoatBtn.classList.toggle('disabled', !this.inventory.canCraft('warming_coat'));
    this.craftMedkitBtn.classList.toggle('disabled', !this.inventory.canCraft('medkit'));

    const total = this.levelData ? this.levelData.crystals.length : 0;
    this.crystalCountEl.textContent = `${this.crystalsCollected} / ${total}`;

    if (this.levelData) {
      const pct = Math.max(0, Math.min(100, (this.player.x / this.levelData.goal.x) * 100));
      this.levelProgressFill.style.width = `${pct.toFixed(1)}%`;
    }

    const activeBoss = this.enemies.enemies.find((e) => e.isBoss && e.active);
    if (this.bossHud) {
      if (activeBoss) {
        this.bossNameEl.textContent = activeBoss.name.toUpperCase();
        this.bossHpFill.style.width = `${((activeBoss.hp / activeBoss.maxHp) * 100).toFixed(1)}%`;
        this.bossHud.classList.remove('hidden');
      } else {
        this.bossHud.classList.add('hidden');
      }
    }
  }

  render() {
    const activePlayer = this.player;
    const activeLevel = this.state !== GAME_STATE.TITLE ? this.levelData : null;
    const activeEnemies = this.state !== GAME_STATE.TITLE ? this.enemies : null;
    this.renderer.render(this.cameraX, activePlayer, activeLevel, activeEnemies);
    if (this.state === GAME_STATE.PLAYING) {
      this.weapons.render(this.renderer.ctx, this.cameraX, this.player);
    }
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    new FrozenExpeditionGame();
  });
} else {
  new FrozenExpeditionGame();
}
