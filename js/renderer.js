export class ArcticRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.stars = [];
    this.snowflakes = [];
    this.farMountains = [];
    this.midMountains = [];
    this.trees = [];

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

    // Falling snow particles
    const snowCount = Math.floor(this.width / 8);
    this.snowflakes = Array.from({ length: Math.max(80, snowCount) }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: 1.2 + Math.random() * 2.8,
      vy: 28 + Math.random() * 55,
      vx: -18 - Math.random() * 28,
      alpha: 0.35 + Math.random() * 0.55,
      swayPhase: Math.random() * Math.PI * 2,
    }));

    // Far & mid mountain ridges
    this.farMountains = this.buildMountainRidge(8, 0.42, 0.62);
    this.midMountains = this.buildMountainRidge(6, 0.52, 0.72);

    // Pine forest silhouettes
    const treeCount = Math.ceil(this.width / 46) + 4;
    this.trees = Array.from({ length: treeCount }, (_, i) => ({
      x: (i - 1) * 46 + (Math.random() * 18 - 9),
      scale: 0.75 + Math.random() * 0.65,
      layer: Math.random() > 0.45 ? 'front' : 'back',
    }));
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

  update(dt, time) {
    for (const flake of this.snowflakes) {
      flake.swayPhase += dt * 1.8;
      flake.x += (flake.vx + Math.sin(flake.swayPhase) * 14) * dt;
      flake.y += flake.vy * dt;

      if (flake.y > this.height + 6) {
        flake.y = -6;
        flake.x = Math.random() * (this.width + 80);
      }
      if (flake.x < -10) {
        flake.x = this.width + 10;
      }
    }
    this.time = time;
  }

  render(cameraX = 0, player = null, levelData = null) {
    const { ctx, width, height } = this;
    const t = this.time || 0;

    // 1. Arctic twilight sky
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#040c18');
    sky.addColorStop(0.45, '#0b2239');
    sky.addColorStop(0.78, '#173f5f');
    sky.addColorStop(1, '#295b7a');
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

    // 3. Subtle Aurora Borealis ribbon
    this.drawAurora(t);

    // 4. Distant & Midground Mountains (with parallax)
    this.drawMountainLayer(this.farMountains, '#13314c', '#c8e4f8', cameraX * 0.12);
    this.drawMountainLayer(this.midMountains, '#1a4263', '#e2f2ff', cameraX * 0.28);

    // 5. Pine Forests
    const groundY = height * 0.78;
    this.drawPineForest(groundY, cameraX * 0.45, 'back', '#0e2c3f', '#9ec9e6');
    this.drawPineForest(groundY + 8, cameraX * 0.65, 'front', '#0a2233', '#cce7fa');

    // 6. Level geometry, crystals, and goal (or fallback snowground on title)
    if (levelData) {
      this.drawLevelSolids(levelData.solids, cameraX);
      this.drawCrystals(levelData.crystals, cameraX, t);
      if (levelData.resources) {
        this.drawResources(levelData.resources, cameraX, t);
      }
      this.drawGoalBeacon(levelData.goal, cameraX, t);
    } else {
      this.drawSnowGround(groundY);
    }

    // 7. Player (when expedition is active)
    if (player) {
      player.render(ctx, cameraX);
    }

    // 8. Blowing Snow Particles
    for (const flake of this.snowflakes) {
      ctx.fillStyle = `rgba(240, 248, 255, ${flake.alpha})`;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawLevelSolids(solids, cameraX) {
    const { ctx } = this;
    for (const s of solids) {
      const sx = s.x - cameraX;
      if (sx + s.width < -50 || sx > this.width + 50) continue;

      if (s.type === 'ground') {
        const grad = ctx.createLinearGradient(0, s.y, 0, s.y + s.height);
        grad.addColorStop(0, '#eaf6ff');
        grad.addColorStop(0.18, '#b9daf2');
        grad.addColorStop(1, '#5882a6');
        ctx.fillStyle = grad;
        ctx.fillRect(sx, s.y, s.width, s.height);

        // Crisp snow lip
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx, s.y, s.width, 6);
      } else if (s.type === 'platform') {
        ctx.fillStyle = '#6ea7cf';
        ctx.beginPath();
        ctx.roundRect(sx, s.y, s.width, s.height, 6);
        ctx.fill();

        ctx.fillStyle = '#eef8ff';
        ctx.beginPath();
        ctx.roundRect(sx, s.y, s.width, 8, [6, 6, 2, 2]);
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

      // Glow
      ctx.fillStyle = 'rgba(94, 242, 200, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();

      // Diamond crystal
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
        // Warm berry/ration pack
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        ctx.arc(-4, 2, 6, 0, Math.PI * 2);
        ctx.arc(4, 2, 6, 0, Math.PI * 2);
        ctx.arc(0, -4, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5ef2c8';
        ctx.fillRect(-1, -12, 3, 5);
      } else if (r.type === 'wood') {
        // Firewood bundle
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
        // Medical kit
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

  drawGoalBeacon(goal, cameraX, t) {
    const { ctx } = this;
    const sx = goal.x - cameraX;
    if (sx + goal.width < -40 || sx > this.width + 40) return;

    // Beacon pole
    ctx.fillStyle = '#d4ecff';
    ctx.fillRect(sx + goal.width / 2 - 4, goal.y, 8, goal.height);

    // Glowing lantern orb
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

  drawAurora(t) {
    const { ctx, width, height } = this;
    ctx.save();
    const grad = ctx.createLinearGradient(0, height * 0.08, width, height * 0.36);
    grad.addColorStop(0, 'rgba(64, 235, 195, 0)');
    grad.addColorStop(0.35, 'rgba(64, 235, 195, 0.14)');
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

      // Mountain body
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(points[0].x, height);
      for (const p of points) {
        ctx.lineTo(p.x, p.y);
      }
      ctx.lineTo(points[points.length - 1].x, height);
      ctx.closePath();
      ctx.fill();

      // Snow caps on peaks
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

      // Pine tiers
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

        // Snow dusting on top of each tier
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
