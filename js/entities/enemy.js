const ENEMY_TYPES = {
  ARCTIC_WOLF: 'arctic_wolf',
  POLAR_BEAR: 'polar_bear',
  FROST_WISP: 'frost_wisp',
  FROST_TITAN: 'frost_titan',
};

class Enemy {
  constructor({
    type = ENEMY_TYPES.ARCTIC_WOLF,
    x = 0,
    y = 0,
    patrolRange = 150,
    difficulty = 1,
  }) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.spawnX = x;
    this.spawnY = y;
    this.patrolRange = patrolRange;
    this.difficulty = difficulty;
    this.active = true;
    this.state = 'patrol'; // 'patrol' | 'chase'
    this.attackCooldown = 0;
    this.animTime = Math.random() * Math.PI * 2;

    const scale = 1 + (difficulty - 1) * 0.08;

    if (type === ENEMY_TYPES.FROST_TITAN) {
      this.isBoss = true;
      this.name = difficulty >= 10 ? 'Aurora Guardian' : 'Frost Titan';
      this.maxHp = difficulty >= 10 ? 6 : 4;
      this.hp = this.maxHp;
      this.width = 76;
      this.height = 64;
      this.patrolSpeed = 55 * scale;
      this.chaseSpeed = 125 * scale;
      this.detectRange = 420;
      this.damage = 22;
    } else if (type === ENEMY_TYPES.POLAR_BEAR) {
      this.width = 58;
      this.height = 42;
      this.patrolSpeed = 48 * scale;
      this.chaseSpeed = 95 * scale;
      this.detectRange = 220;
      this.damage = Math.round(18 * scale);
    } else if (type === ENEMY_TYPES.FROST_WISP) {
      this.width = 30;
      this.height = 30;
      this.patrolSpeed = 58 * scale;
      this.chaseSpeed = 115 * scale;
      this.detectRange = 260;
      this.damage = Math.round(12 * scale);
    } else {
      // ARCTIC_WOLF
      this.width = 44;
      this.height = 30;
      this.patrolSpeed = 75 * scale;
      this.chaseSpeed = 145 * scale;
      this.detectRange = 240;
      this.damage = Math.round(14 * scale);
    }

    this.vx = this.patrolSpeed;
    this.facing = 1;
  }

  update(dt, player, physics, survival) {
    if (!this.active) return;

    this.animTime += dt * 5;
    if (this.attackCooldown > 0) {
      this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    }

    // Detection
    const dx = player.x + player.width / 2 - (this.x + this.width / 2);
    const dy = player.y + player.height / 2 - (this.y + this.height / 2);
    const dist = Math.hypot(dx, dy);

    if (dist <= this.detectRange) {
      this.state = 'chase';
      const dir = dx >= 0 ? 1 : -1;
      this.facing = dir;
      this.vx = dir * this.chaseSpeed;
      this.x += this.vx * dt;

      if (this.type === ENEMY_TYPES.FROST_WISP) {
        this.y += Math.sign(dy) * (this.chaseSpeed * 0.45) * dt;
      }
    } else {
      this.state = 'patrol';
      const dir = this.vx >= 0 ? 1 : -1;
      this.vx = dir * this.patrolSpeed;
      this.x += this.vx * dt;

      if (this.x > this.spawnX + this.patrolRange) {
        this.x = this.spawnX + this.patrolRange;
        this.vx = -this.patrolSpeed;
      } else if (this.x < this.spawnX - this.patrolRange) {
        this.x = this.spawnX - this.patrolRange;
        this.vx = this.patrolSpeed;
      }
      this.facing = this.vx >= 0 ? 1 : -1;

      if (this.type === ENEMY_TYPES.FROST_WISP) {
        this.y = this.spawnY + Math.sin(this.animTime) * 14;
      }
    }

    // Attack or Stomp on contact (Red Ball 4 style)
    if (physics.checkAABB(this, player)) {
      const playerBottomPrev = player.y + player.height - player.vy * dt;
      if (player.vy > 0 && playerBottomPrev <= this.y + this.height * 0.6) {
        // Stomped from above!
        if (this.isBoss) {
          this.hp = Math.max(0, this.hp - 1);
          if (this.hp <= 0) {
            this.active = false;
          } else if (this.hp <= Math.ceil(this.maxHp / 2)) {
            this.chaseSpeed *= 1.25;
          }
        } else {
          this.active = false;
        }
        player.vy = -460;
        player.jumpsRemaining = player.maxJumps - 1;
        return;
      }

      if (this.attackCooldown <= 0 && player.invulnTimer <= 0) {
        survival.health = Math.max(0, survival.health - this.damage);
        if (this.type === ENEMY_TYPES.FROST_WISP) {
          survival.warmth = Math.max(0, survival.warmth - 10);
        }
        player.triggerHurt(1.2);
        // Knockback
        player.vy = -260;
        player.vx = this.facing * 240;
        this.attackCooldown = 1.1;
      }
    }
  }

  render(ctx, cameraX) {
    if (!this.active) return;
    const sx = this.x - cameraX;
    if (sx + this.width < -60 || sx > ctx.canvas.width + 60) return;

    ctx.save();
    ctx.translate(sx + this.width / 2, this.y + this.height / 2);
    ctx.scale(this.facing, 1);

    if (this.type === ENEMY_TYPES.FROST_TITAN) {
      ctx.fillStyle = this.hp <= Math.ceil(this.maxHp / 2) ? '#ff6b6b' : '#5899c4';
      ctx.beginPath();
      ctx.roundRect(-34, -26, 68, 52, 12);
      ctx.fill();
      ctx.fillStyle = '#e6f5ff';
      ctx.beginPath();
      ctx.moveTo(-24, -26);
      ctx.lineTo(-16, -40);
      ctx.lineTo(-8, -26);
      ctx.moveTo(8, -26);
      ctx.lineTo(16, -40);
      ctx.lineTo(24, -26);
      ctx.fill();
      ctx.fillStyle = '#ff4757';
      ctx.beginPath();
      ctx.arc(18, -10, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === ENEMY_TYPES.POLAR_BEAR) {
      ctx.fillStyle = '#eef6ff';
      ctx.beginPath();
      ctx.roundRect(-24, -14, 44, 28, 10);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(20, -6, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#132232';
      ctx.beginPath();
      ctx.arc(27, -7, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === ENEMY_TYPES.FROST_WISP) {
      const pulse = 0.75 + 0.25 * Math.sin(this.animTime * 1.5);
      ctx.fillStyle = `rgba(110, 225, 255, ${(0.32 * pulse).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9cf0ff';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(3, -2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // ARCTIC_WOLF
      ctx.fillStyle = '#c8d8e6';
      ctx.beginPath();
      ctx.roundRect(-18, -8, 32, 18, 6);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(10, -13, 14, 12, 4);
      ctx.fill();
      // Ear
      ctx.beginPath();
      ctx.moveTo(12, -13);
      ctx.lineTo(15, -20);
      ctx.lineTo(18, -13);
      ctx.fill();
      // Eye
      ctx.fillStyle = '#ff4757';
      ctx.beginPath();
      ctx.arc(19, -8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Alert indicator when chasing
    if (this.state === 'chase') {
      ctx.scale(this.facing, 1); // unflip text
      ctx.fillStyle = '#ff4757';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 0, -this.height / 2 - 8);
    }

    ctx.restore();
  }
}

class EnemyManager {
  constructor() {
    this.enemies = [];
  }

  loadFromConfigs(configs = [], difficulty = 1) {
    this.enemies = configs.map((cfg) => new Enemy({ ...cfg, difficulty }));
  }

  clear() {
    this.enemies = [];
  }

  update(dt, player, physics, survival) {
    for (const enemy of this.enemies) {
      enemy.update(dt, player, physics, survival);
    }
  }

  render(ctx, cameraX) {
    for (const enemy of this.enemies) {
      enemy.render(ctx, cameraX);
    }
  }
}
