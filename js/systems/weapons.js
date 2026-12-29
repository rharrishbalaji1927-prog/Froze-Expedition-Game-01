const WEAPON_CONFIGS = {
  ice_pick: {
    id: 'ice_pick',
    name: 'Ice Pick',
    type: 'melee',
    damage: 1,
    range: 56,
    cooldown: 0.35,
    maxDurability: 30,
  },
  frost_bow: {
    id: 'frost_bow',
    name: 'Frost Bow',
    type: 'ranged',
    damage: 1,
    speed: 520,
    cooldown: 0.45,
    maxDurability: 20,
  },
};

class WeaponSystem {
  constructor() {
    this.unlocked = ['ice_pick', 'frost_bow'];
    this.activeIndex = 0;
    this.durability = {
      ice_pick: WEAPON_CONFIGS.ice_pick.maxDurability,
      frost_bow: WEAPON_CONFIGS.frost_bow.maxDurability,
    };
    this.levels = { ice_pick: 1, frost_bow: 1 };
    this.cooldownTimer = 0;
    this.meleeFlashTimer = 0;
    this.projectiles = [];
  }

  get activeWeapon() {
    const id = this.unlocked[this.activeIndex];
    return {
      ...WEAPON_CONFIGS[id],
      level: this.levels[id],
      damage: WEAPON_CONFIGS[id].damage + (this.levels[id] - 1),
      durability: this.durability[id],
    };
  }

  switchWeapon() {
    this.activeIndex = (this.activeIndex + 1) % this.unlocked.length;
  }

  upgradeActive() {
    const id = this.unlocked[this.activeIndex];
    this.levels[id] += 1;
    this.durability[id] = WEAPON_CONFIGS[id].maxDurability + (this.levels[id] - 1) * 8;
  }

  attack(player, enemies) {
    if (this.cooldownTimer > 0) return false;
    const w = this.activeWeapon;
    if (w.durability <= 0) return false;

    this.cooldownTimer = w.cooldown;
    this.durability[w.id] = Math.max(0, this.durability[w.id] - 1);

    if (w.type === 'melee') {
      this.meleeFlashTimer = 0.14;
      const hitBox = {
        x: player.facing === 1 ? player.x + player.width : player.x - w.range,
        y: player.y,
        width: w.range,
        height: player.height,
      };
      for (const e of enemies) {
        if (!e.active) continue;
        if (
          hitBox.x < e.x + e.width &&
          hitBox.x + hitBox.width > e.x &&
          hitBox.y < e.y + e.height &&
          hitBox.y + hitBox.height > e.y
        ) {
          this.applyHit(e, w.damage, player.facing);
        }
      }
    } else {
      this.projectiles.push({
        x: player.x + player.width / 2 + player.facing * 16,
        y: player.y + player.height * 0.42,
        vx: player.facing * w.speed,
        damage: w.damage,
        life: 1.4,
      });
    }
    return true;
  }

  applyHit(enemy, damage, dir) {
    if (enemy.isBoss) {
      enemy.hp = Math.max(0, enemy.hp - damage);
      if (enemy.hp <= 0) enemy.active = false;
    } else {
      enemy.active = false;
    }
    enemy.x += dir * 18;
  }

  update(dt, enemies) {
    if (this.cooldownTimer > 0) this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);
    if (this.meleeFlashTimer > 0) this.meleeFlashTimer = Math.max(0, this.meleeFlashTimer - dt);

    for (const p of this.projectiles) {
      p.x += p.vx * dt;
      p.life -= dt;
      for (const e of enemies) {
        if (!e.active) continue;
        if (p.x > e.x && p.x < e.x + e.width && p.y > e.y && p.y < e.y + e.height) {
          this.applyHit(e, p.damage, p.vx >= 0 ? 1 : -1);
          p.life = 0;
          break;
        }
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.life > 0);
  }

  render(ctx, cameraX, player) {
    if (this.meleeFlashTimer > 0 && player) {
      const sx = player.x - cameraX + (player.facing === 1 ? player.width : -36);
      ctx.strokeStyle = '#7be8ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sx + 18, player.y + player.height / 2, 24, -0.7, 0.7);
      ctx.stroke();
    }

    ctx.fillStyle = '#7be8ff';
    for (const p of this.projectiles) {
      ctx.beginPath();
      ctx.arc(p.x - cameraX, p.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
