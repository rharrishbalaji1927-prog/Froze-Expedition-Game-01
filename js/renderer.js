class ArcticRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.stars = [];
    this.snowflakes = [];
    this.windStreaks = [];
    this.farMountains = [];
    this.midMountains = [];
    this.trees = [];
    this.worldProps = [];
    this.weatherIntensity = 0.2;
    this.targetWeatherIntensity = 0.2;
    this.fogDensity = 0.15;
    this.targetFogDensity = 0.15;

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.generateSceneAssets();
  }

  generateSceneAssets() {
    // Twinkling stars
    const starCount = Math.floor((this.width * this.height) / 14000);
    this.stars = Array.from({ length: Math.max(40, starCount) }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height * 0.55,
      r: 0.7 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2,
    }));

    // Multi-depth falling & blowing snow particles
    const snowCount = Math.floor(this.width / 7);
    this.snowflakes = Array.from({ length: Math.max(90, snowCount) }, () => {
      const depth = 0.5 + Math.random() * 0.9;
      return {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: (1.0 + Math.random() * 2.2) * depth,
        vy: (26 + Math.random() * 48) * depth,
        vx: (-24 - Math.random() * 34) * depth,
        alpha: 0.3 + Math.random() * 0.5,
        swayPhase: Math.random() * Math.PI * 2,
      };
    });

    // Subtle blowing wind streaks
    this.windStreaks = Array.from({ length: 14 }, () => ({
      x: Math.random() * this.width,
      y: this.height * (0.25 + Math.random() * 0.6),
      len: 45 + Math.random() * 90,
      speed: 180 + Math.random() * 160,
      alpha: 0.04 + Math.random() * 0.07,
    }));

    // Far & mid mountain ridges
    this.farMountains = this.buildMountainRidge(8, 0.4, 0.6);
    this.midMountains = this.buildMountainRidge(6, 0.5, 0.7);

    // Pine forest silhouettes
    const treeCount = Math.ceil(this.width / 44) + 4;
    this.trees = Array.from({ length: treeCount }, (_, i) => ({
      x: (i - 1) * 44 + (Math.random() * 16 - 8),
      scale: 0.72 + Math.random() * 0.65,
      layer: Math.random() > 0.45 ? 'front' : 'back',
    }));

    // Deterministic world landmarks & props for Level 1
    this.worldProps = [
      { x: 220, type: 'signpost' },
      { x: 500, type: 'rock' },
      { x: 860, type: 'ice_spire' },
      { x: 1080, type: 'frozen_tree' },
      { x: 1580, type: 'cairn' },
      { x: 1860, type: 'rock' },
      { x: 2420, type: 'frozen_tree' },
      { x: 2680, type: 'ice_spire' },
      { x: 2910, type: 'campsite' },
    ];
  }

  buildMountainRidge(segments, minYRatio, maxYRatio) {
    const points = [];
    const step = this.width / segments;
    for (let i = 0; i <= segments; i++) {
      const x = i * step;
      const peak = i % 2 === 1 ? minYRatio : maxYRatio;
      const jitter = (Math.random() - 0.5) * 0.08;
      points.push({ x, y: this.height * (peak + jitter) });
    }
    return points;
  }

  setWeather(weatherType) {
    if (weatherType === 'blizzard') {
      this.targetWeatherIntensity = 1.0;
      this.targetFogDensity = 0.42;
    } else if (weatherType === 'windy') {
      this.targetWeatherIntensity = 0.65;
      this.targetFogDensity = 0.22;
    } else if (weatherType === 'fog') {
      this.targetWeatherIntensity = 0.35;
      this.targetFogDensity = 0.55;
    } else {
      this.targetWeatherIntensity = 0.2;
      this.targetFogDensity = 0.15;
    }
  }

  update(dt, time) {
    // Smooth weather transitions
    this.weatherIntensity += (this.targetWeatherIntensity - this.weatherIntensity) * Math.min(1, dt * 0.8);
    this.fogDensity += (this.targetFogDensity - this.fogDensity) * Math.min(1, dt * 0.8);

    const windBoost = 1 + this.weatherIntensity * 1.6;
    for (const flake of this.snowflakes) {
      flake.swayPhase += dt * 1.8;
      flake.x += (flake.vx * windBoost + Math.sin(flake.swayPhase) * 14) * dt;
      flake.y += flake.vy * (0.8 + this.weatherIntensity * 0.6) * dt;

      if (flake.y > this.height + 6) {
        flake.y = -6;
        flake.x = Math.random() * (this.width + 80);
      }
      if (flake.x < -10) {
        flake.x = this.width + 10;
      }
    }

    for (const streak of this.windStreaks) {
      streak.x -= streak.speed * dt;
      if (streak.x + streak.len < -20) {
        streak.x = this.width + 40;
        streak.y = this.height * (0.25 + Math.random() * 0.6);
      }
    }

    this.time = time;
  }

  render(cameraX = 0, player = null, levelData = null, enemies = null) {
    const { ctx, width, height } = this;
    const t = this.time || 0;
    const theme = (levelData && levelData.theme) || {
      skyTop: '#040c18',
      skyMid: '#0b2239',
      skyLow: '#173f5f',
      skyBottom: '#295b7a',
      farMtn: '#13314c',
      midMtn: '#1a4263',
      aurora: 'rgba(64, 235, 195, 0.14)',
    };

    // 1. Arctic twilight sky (unique per level)
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(0.45, theme.skyMid);
    sky.addColorStop(0.78, theme.skyLow);
    sky.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // 2. Stars
    for (const s of this.stars) {
      const twinkle = 0.45 + 0.55 * Math.sin(t * s.speed + s.phase);
      ctx.fillStyle = `rgba(225, 242, 255, ${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Aurora Borealis ribbon
    this.drawAurora(t, theme.aurora);

    // 4. Distant & Midground Mountains (multi-layer parallax)
    this.drawMountainLayer(this.farMountains, theme.farMtn, '#c8e4f8', cameraX * 0.1);
    this.drawAtmosphericFog(height * 0.56, height * 0.16, 0.18);
    this.drawMountainLayer(this.midMountains, theme.midMtn, '#e2f2ff', cameraX * 0.24);

    // 5. Pine Forests (2 parallax layers)
    const groundY = height * 0.78;
    this.drawPineForest(groundY, cameraX * 0.4, 'back', '#0e2c3f', '#9ec9e6');
    this.drawPineForest(groundY + 8, cameraX * 0.6, 'front', '#0a2233', '#cce7fa');
    this.drawAtmosphericFog(groundY - 45, 70, 0.16);

    // 6. Level geometry, landmarks, crystals, and goal (or fallback snowground on title)
    if (levelData) {
      this.drawWorldProps(groundY, cameraX, levelData.landmarks);
      if (levelData.shelters) {
        this.drawShelters(levelData.shelters, cameraX, t);
      }
      this.drawLevelSolids(levelData.solids, cameraX);
      if (levelData.checkpoints) {
        this.drawCheckpoints(levelData.checkpoints, cameraX, t);
      }
      if (levelData.switches) {
        this.drawSwitches(levelData.switches, cameraX);
      }
      if (levelData.rocks) {
        this.drawRocks(levelData.rocks, cameraX);
      }
      if (levelData.avalanches) {
        this.drawAvalanches(levelData.avalanches, cameraX);
      }
      if (levelData.hazards) {
        this.drawHazards(levelData.hazards, cameraX);
      }
      this.drawCrystals(levelData.crystals, cameraX, t);
      if (levelData.resources) {
        this.drawResources(levelData.resources, cameraX, t);
      }
      if (levelData.artifacts) {
        this.drawArtifacts(levelData.artifacts, cameraX, t);
      }
      this.drawGoalBeacon(levelData.goal, cameraX, t);
    } else {
      this.drawSnowGround(groundY);
    }

    // 7. Enemies & Player
    if (enemies) {
      enemies.render(ctx, cameraX);
    }
    if (player) {
      player.render(ctx, cameraX);
    }

    // 8. Blowing Wind Streaks & Snow Particles
    this.drawWindStreaks();
    for (const flake of this.snowflakes) {
      ctx.fillStyle = `rgba(240, 248, 255, ${flake.alpha})`;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 9. Weather fog & subtle edge vignette lighting
    if (this.fogDensity > 0.18) {
      ctx.fillStyle = `rgba(195, 225, 248, ${(this.fogDensity * 0.45).toFixed(2)})`;
      ctx.fillRect(0, 0, width, height);
    }
    this.drawVignette();
  }

  drawAtmosphericFog(y, bandHeight, alpha) {
    const { ctx, width } = this;
    const fog = ctx.createLinearGradient(0, y, 0, y + bandHeight);
    fog.addColorStop(0, 'rgba(180, 222, 248, 0)');
    fog.addColorStop(0.5, `rgba(180, 222, 248, ${alpha})`);
    fog.addColorStop(1, 'rgba(180, 222, 248, 0)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, y, width, bandHeight);
  }

  drawWindStreaks() {
    const { ctx } = this;
    ctx.lineWidth = 1.5;
    for (const s of this.windStreaks) {
      ctx.strokeStyle = `rgba(220, 244, 255, ${s.alpha})`;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + s.len, s.y + 4);
      ctx.stroke();
    }
  }

  drawVignette() {
    const { ctx, width, height } = this;
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.35,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, 'rgba(4, 12, 24, 0.36)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  drawWorldProps(groundY, cameraX, landmarks = null) {
    const { ctx } = this;
    const props = landmarks || this.worldProps;
    for (const prop of props) {
      const sx = prop.x - cameraX;
      if (sx < -80 || sx > this.width + 80) continue;

      ctx.save();
      ctx.translate(sx, groundY);

      if (prop.type === 'rock') {
        ctx.fillStyle = '#3b5770';
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(-14, -20);
        ctx.lineTo(4, -24);
        ctx.lineTo(22, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#e5f4ff';
        ctx.beginPath();
        ctx.moveTo(-14, -20);
        ctx.lineTo(4, -24);
        ctx.lineTo(12, -13);
        ctx.lineTo(-8, -12);
        ctx.closePath();
        ctx.fill();
      } else if (prop.type === 'ice_spire') {
        ctx.fillStyle = 'rgba(130, 215, 255, 0.72)';
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(-4, -44);
        ctx.lineTo(6, -18);
        ctx.lineTo(12, -32);
        ctx.lineTo(18, 0);
        ctx.closePath();
        ctx.fill();
      } else if (prop.type === 'frozen_tree') {
        ctx.fillStyle = '#2d4559';
        ctx.fillRect(-3, -24, 6, 24);
        ctx.fillStyle = '#153a4f';
        for (let i = 0; i < 3; i++) {
          const ty = -20 - i * 16;
          const tw = 22 - i * 5;
          ctx.beginPath();
          ctx.moveTo(0, ty - 22);
          ctx.lineTo(-tw, ty);
          ctx.lineTo(tw, ty);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#e6f5ff';
          ctx.beginPath();
          ctx.moveTo(0, ty - 22);
          ctx.lineTo(-tw * 0.55, ty - 9);
          ctx.lineTo(tw * 0.55, ty - 9);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#153a4f';
        }
      } else if (prop.type === 'signpost') {
        ctx.fillStyle = '#5c4028';
        ctx.fillRect(-2, -36, 4, 36);
        ctx.fillStyle = '#7a5638';
        ctx.beginPath();
        ctx.moveTo(-14, -32);
        ctx.lineTo(14, -32);
        ctx.lineTo(20, -26);
        ctx.lineTo(14, -20);
        ctx.lineTo(-14, -20);
        ctx.closePath();
        ctx.fill();
      } else if (prop.type === 'cairn') {
        ctx.fillStyle = '#47647d';
        ctx.beginPath();
        ctx.ellipse(0, -5, 14, 6, 0, 0, Math.PI * 2);
        ctx.ellipse(0, -14, 10, 5, 0, 0, Math.PI * 2);
        ctx.ellipse(0, -21, 6, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (prop.type === 'campsite') {
        ctx.fillStyle = '#6e4726';
        ctx.fillRect(-10, -4, 20, 4);
        ctx.fillStyle = '#ff9f43';
        ctx.beginPath();
        ctx.arc(0, -8, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  drawLevelSolids(solids, cameraX) {
    const { ctx } = this;
    for (const s of solids) {
      if (s.collapsed) continue;
      const sx = s.x - cameraX;
      if (sx + s.width < -60 || sx > this.width + 60) continue;

      if (s.type === 'ground') {
        const grad = ctx.createLinearGradient(0, s.y, 0, s.y + s.height);
        grad.addColorStop(0, '#eaf6ff');
        grad.addColorStop(0.16, '#b9daf2');
        grad.addColorStop(1, '#487094');
        ctx.fillStyle = grad;
        ctx.fillRect(sx, s.y, s.width, s.height);

        // Crisp snow lip + dangerous cliff-edge icicles
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx, s.y, s.width, 7);

        // Subtle cliff-edge warning icicles at left & right edges
        ctx.fillStyle = '#bfe6ff';
        ctx.beginPath();
        ctx.moveTo(sx, s.y + 7);
        ctx.lineTo(sx + 6, s.y + 20);
        ctx.lineTo(sx + 12, s.y + 7);
        ctx.moveTo(sx + s.width - 12, s.y + 7);
        ctx.lineTo(sx + s.width - 6, s.y + 20);
        ctx.lineTo(sx + s.width, s.y + 7);
        ctx.fill();
      } else if (s.type === 'platform' || s.type === 'moving_platform' || s.type === 'cracking_platform') {
        const jitterX = s.cracking ? (Math.random() - 0.5) * 4 : 0;
        ctx.fillStyle = s.type === 'cracking_platform' ? '#9be8ff' : s.surface === 'ice' ? '#7be8ff' : '#5c96bf';
        ctx.beginPath();
        ctx.roundRect(sx + jitterX, s.y, s.width, s.height, 6);
        ctx.fill();

        ctx.fillStyle = s.surface === 'ice' ? '#e6fbff' : '#eef8ff';
        ctx.beginPath();
        ctx.roundRect(sx + jitterX, s.y, s.width, 8, [6, 6, 2, 2]);
        ctx.fill();
      } else {
        // Ice wall
        ctx.fillStyle = '#4e88b3';
        ctx.beginPath();
        ctx.roundRect(sx, s.y, s.width, s.height, 4);
        ctx.fill();
        ctx.fillStyle = '#dff2ff';
        ctx.fillRect(sx, s.y, s.width, 7);
      }
    }
  }

  drawSwitches(switches, cameraX) {
    const { ctx } = this;
    for (const sw of switches) {
      const sx = sw.x - cameraX;
      if (sx < -40 || sx > this.width + 40) continue;

      ctx.fillStyle = '#3b5770';
      ctx.fillRect(sx, sw.y + 8, sw.width, 10);
      ctx.fillStyle = sw.active ? '#5ef2c8' : '#ff6b4a';
      ctx.fillRect(sx + 4, sw.active ? sw.y + 4 : sw.y, sw.width - 8, 8);
    }
  }

  drawShelters(shelters, cameraX, t) {
    const { ctx } = this;
    for (const s of shelters) {
      const sx = s.x - cameraX;
      if (sx + s.width < -60 || sx > this.width + 60) continue;

      // Warm hearth glow when lit
      if (s.built) {
        const pulse = 0.8 + 0.2 * Math.sin(t * 6);
        const glow = ctx.createRadialGradient(
          sx + s.width / 2,
          s.y + s.height - 16,
          6,
          sx + s.width / 2,
          s.y + s.height - 16,
          75 * pulse
        );
        glow.addColorStop(0, 'rgba(255, 165, 65, 0.45)');
        glow.addColorStop(1, 'rgba(255, 165, 65, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx + s.width / 2, s.y + s.height - 16, 75 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cabin body
      ctx.fillStyle = '#5c4028';
      ctx.fillRect(sx + 8, s.y + 22, s.width - 16, s.height - 22);

      // Doorway
      ctx.fillStyle = s.built ? '#ff9f43' : '#1b2b3b';
      ctx.beginPath();
      ctx.roundRect(sx + s.width / 2 - 10, s.y + 34, 20, s.height - 34, [8, 8, 0, 0]);
      ctx.fill();

      // Snow-covered roof
      ctx.fillStyle = '#eef7ff';
      ctx.beginPath();
      ctx.moveTo(sx, s.y + 26);
      ctx.lineTo(sx + s.width / 2, s.y);
      ctx.lineTo(sx + s.width, s.y + 26);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawCheckpoints(checkpoints, cameraX, t) {
    const { ctx } = this;
    for (const cp of checkpoints) {
      const sx = cp.x - cameraX;
      if (sx < -40 || sx > this.width + 40) continue;

      // Pole
      ctx.fillStyle = '#c8e4f8';
      ctx.fillRect(sx - 2, cp.y - 54, 4, 54);

      // Flag / Lantern
      if (cp.activated) {
        const pulse = 0.75 + 0.25 * Math.sin(t * 5);
        ctx.fillStyle = `rgba(255, 159, 67, ${(0.35 * pulse).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, cp.y - 44, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff9f43';
      } else {
        ctx.fillStyle = '#5c7a94';
      }

      ctx.beginPath();
      ctx.moveTo(sx + 2, cp.y - 52);
      ctx.lineTo(sx + 22, cp.y - 44);
      ctx.lineTo(sx + 2, cp.y - 36);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawRocks(rocks, cameraX) {
    const { ctx } = this;
    for (const r of rocks) {
      const sx = r.x - cameraX;
      if (sx + r.width < -40 || sx > this.width + 40) continue;

      const radius = r.width / 2;
      ctx.save();
      ctx.translate(sx + radius, r.y + radius);
      ctx.rotate(r.rotation || 0);

      // Boulder body
      ctx.fillStyle = '#4a657d';
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      // Rock facets
      ctx.fillStyle = '#364d61';
      ctx.beginPath();
      ctx.arc(-radius * 0.25, radius * 0.2, radius * 0.35, 0, Math.PI * 2);
      ctx.fill();

      // Snow highlight
      ctx.fillStyle = '#dceefb';
      ctx.beginPath();
      ctx.arc(-radius * 0.2, -radius * 0.35, radius * 0.45, Math.PI, Math.PI * 1.85);
      ctx.fill();

      ctx.restore();
    }
  }

  drawAvalanches(avalanches, cameraX) {
    const { ctx } = this;
    for (const av of avalanches) {
      if (!av.active) continue;
      const sx = av.x - cameraX;
      if (sx + av.width < -50 || sx > this.width + 50) continue;

      const r = av.width / 2;
      ctx.save();
      ctx.translate(sx + r, av.y + r);
      ctx.rotate(av.rotation || 0);
      ctx.fillStyle = '#eef8ff';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9ac6e6';
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.2, r * 0.32, 0, Math.PI * 2);
      ctx.arc(r * 0.25, r * 0.25, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawHazards(hazards, cameraX) {
    const { ctx } = this;
    for (const h of hazards) {
      const sx = h.x - cameraX;
      if (sx + h.width < -40 || sx > this.width + 40) continue;

      if (h.type === 'freezing_water') {
        ctx.fillStyle = 'rgba(42, 145, 210, 0.72)';
        ctx.fillRect(sx, h.y, h.width, h.height);
        ctx.fillStyle = 'rgba(180, 235, 255, 0.55)';
        ctx.fillRect(sx, h.y, h.width, 4);
      } else if (h.type === 'falling_icicle') {
        if (h.state === 'broken') continue;
        const jx = h.state === 'warning' ? (Math.random() - 0.5) * 4 : 0;
        ctx.fillStyle = '#bfefff';
        ctx.beginPath();
        ctx.moveTo(sx + jx, h.y);
        ctx.lineTo(sx + h.width + jx, h.y);
        ctx.lineTo(sx + h.width / 2 + jx, h.y + h.height);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#9cf0ff';
        const spikeCount = Math.max(2, Math.floor(h.width / 11));
        const step = h.width / spikeCount;
        for (let i = 0; i < spikeCount; i++) {
          ctx.beginPath();
          ctx.moveTo(sx + i * step, h.y + h.height);
          ctx.lineTo(sx + i * step + step * 0.5, h.y);
          ctx.lineTo(sx + (i + 1) * step, h.y + h.height);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  drawCrystals(crystals, cameraX, t) {
    const { ctx } = this;
    for (const c of crystals) {
      if (c.collected) continue;
      const sx = c.x - cameraX;
      if (sx < -30 || sx > this.width + 30) continue;

      const bob = Math.sin(t * 3.5 + c.x * 0.02) * 5;
      const cy = c.y + bob;

      ctx.save();
      ctx.translate(sx, cy);

      ctx.fillStyle = 'rgba(94, 242, 200, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#7be8ff';
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(9, 0);
      ctx.lineTo(0, 13);
      ctx.lineTo(-9, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#e6fbff';
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(4, -2);
      ctx.lineTo(0, 4);
      ctx.lineTo(-4, -2);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  drawResources(resources, cameraX, t) {
    const { ctx } = this;
    for (const r of resources) {
      if (r.collected) continue;
      const sx = r.x - cameraX;
      if (sx < -30 || sx > this.width + 30) continue;

      const bob = Math.sin(t * 2.8 + r.x * 0.03) * 3;
      const ry = r.y + bob;

      ctx.save();
      ctx.translate(sx, ry);

      if (r.type === 'food') {
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        ctx.arc(-4, 2, 6, 0, Math.PI * 2);
        ctx.arc(4, 2, 6, 0, Math.PI * 2);
        ctx.arc(0, -4, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5ef2c8';
        ctx.fillRect(-1, -12, 3, 5);
      } else if (r.type === 'wood') {
        ctx.fillStyle = '#8b5a2b';
        ctx.beginPath();
        ctx.roundRect(-11, -5, 22, 8, 3);
        ctx.roundRect(-9, -11, 18, 7, 3);
        ctx.fill();
        ctx.fillStyle = '#d29b62';
        ctx.beginPath();
        ctx.arc(10, -1, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (r.type === 'medkit') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(-11, -9, 22, 18, 4);
        ctx.fill();
        ctx.fillStyle = '#ff4757';
        ctx.fillRect(-2, -6, 4, 12);
        ctx.fillRect(-6, -2, 12, 4);
      }

      ctx.restore();
    }
  }

  drawArtifacts(artifacts, cameraX, t) {
    const { ctx } = this;
    for (const a of artifacts) {
      if (a.collected) continue;
      const sx = a.x - cameraX;
      if (sx < -40 || sx > this.width + 40) continue;

      const bob = Math.sin(t * 3 + a.x * 0.02) * 5;
      const ay = a.y + bob;
      ctx.save();
      ctx.translate(sx, ay);

      ctx.fillStyle = 'rgba(241, 196, 15, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f1c40f';
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(5, -4);
      ctx.lineTo(14, 0);
      ctx.lineTo(5, 4);
      ctx.lineTo(0, 14);
      ctx.lineTo(-5, 4);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-5, -4);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  drawGoalBeacon(goal, cameraX, t) {
    const { ctx } = this;
    const sx = goal.x - cameraX;
    if (sx + goal.width < -40 || sx > this.width + 40) return;

    ctx.fillStyle = '#d4ecff';
    ctx.fillRect(sx + goal.width / 2 - 4, goal.y, 8, goal.height);

    const pulse = 0.7 + 0.3 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(94, 242, 200, ${(0.28 * pulse).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx + goal.width / 2, goal.y + 12, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5ef2c8';
    ctx.beginPath();
    ctx.arc(sx + goal.width / 2, goal.y + 12, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  drawAurora(t, auroraColor = 'rgba(64, 235, 195, 0.14)') {
    const { ctx, width, height } = this;
    ctx.save();
    const grad = ctx.createLinearGradient(0, height * 0.08, width, height * 0.36);
    grad.addColorStop(0, 'rgba(64, 235, 195, 0)');
    grad.addColorStop(0.35, auroraColor);
    grad.addColorStop(0.65, 'rgba(110, 190, 255, 0.12)');
    grad.addColorStop(1, 'rgba(64, 235, 195, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.28);
    for (let x = 0; x <= width; x += 40) {
      const wave = Math.sin(x * 0.005 + t * 0.45) * 24 + Math.cos(x * 0.011 - t * 0.3) * 12;
      ctx.lineTo(x, height * 0.22 + wave);
    }
    ctx.lineTo(width, height * 0.42);
    ctx.lineTo(0, height * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawMountainLayer(points, bodyColor, snowColor, offsetX) {
    const { ctx, width, height } = this;
    if (points.length < 2) return;

    const shift = ((offsetX % width) + width) % width;
    for (const pass of [-shift, width - shift]) {
      ctx.save();
      ctx.translate(pass, 0);

      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(points[0].x, height);
      for (const p of points) {
        ctx.lineTo(p.x, p.y);
      }
      ctx.lineTo(points[points.length - 1].x, height);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = snowColor;
      for (let i = 1; i < points.length - 1; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const next = points[i + 1];
        if (curr.y < prev.y && curr.y < next.y) {
          ctx.beginPath();
          ctx.moveTo(curr.x, curr.y);
          ctx.lineTo(curr.x - 26, curr.y + 34);
          ctx.lineTo(curr.x - 6, curr.y + 26);
          ctx.lineTo(curr.x + 8, curr.y + 38);
          ctx.lineTo(curr.x + 28, curr.y + 30);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  drawPineForest(groundY, offsetX, layer, trunkColor, snowColor) {
    const { ctx, width } = this;
    const shift = ((offsetX % width) + width) % width;

    for (const tree of this.trees) {
      if (tree.layer !== layer) continue;
      const x = ((tree.x - shift) % width + width) % width;
      const h = 76 * tree.scale;
      const w = 32 * tree.scale;

      ctx.fillStyle = trunkColor;
      for (let tier = 0; tier < 3; tier++) {
        const tierY = groundY - h * (0.28 + tier * 0.24);
        const tierW = w * (1 - tier * 0.22);
        ctx.beginPath();
        ctx.moveTo(x, tierY - h * 0.34);
        ctx.lineTo(x - tierW, tierY);
        ctx.lineTo(x + tierW, tierY);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = snowColor;
        ctx.beginPath();
        ctx.moveTo(x, tierY - h * 0.34);
        ctx.lineTo(x - tierW * 0.55, tierY - h * 0.14);
        ctx.lineTo(x + tierW * 0.55, tierY - h * 0.14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = trunkColor;
      }
    }
  }

  drawSnowGround(groundY) {
    const { ctx, width, height } = this;
    const groundGrad = ctx.createLinearGradient(0, groundY, 0, height);
    groundGrad.addColorStop(0, '#eaf6ff');
    groundGrad.addColorStop(0.35, '#cde4f7');
    groundGrad.addColorStop(1, '#9abbd6');

    ctx.fillStyle = groundGrad;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    for (let x = 0; x <= width; x += 60) {
      const drift = Math.sin(x * 0.012) * 8;
      ctx.lineTo(x, groundY + drift);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
  }
}
