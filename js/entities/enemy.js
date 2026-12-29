export const ENEMY_TYPES = {
  ARCTIC_WOLF: 'arctic_wolf',
  POLAR_BEAR: 'polar_bear',
  FROST_WISP: 'frost_wisp',
};

export class Enemy {
  constructor({ type = ENEMY_TYPES.ARCTIC_WOLF, x = 0, y = 0, patrolRange = 160 }) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.spawnX = x;
    this.patrolRange = patrolRange;
    this.vx = 65;
    this.vy = 0;
    this.width = 46;
    this.height = 32;
    this.active = true;
  }

  update(dt) {
    if (!this.active) return;
    this.x += this.vx * dt;
    if (this.x > this.spawnX + this.patrolRange) {
      this.x = this.spawnX + this.patrolRange;
      this.vx = -Math.abs(this.vx);
    } else if (this.x < this.spawnX - this.patrolRange) {
      this.x = this.spawnX - this.patrolRange;
      this.vx = Math.abs(this.vx);
    }
  }
}

export class EnemyManager {
  constructor() {
    this.enemies = [];
  }

  spawn(config) {
    const enemy = new Enemy(config);
    this.enemies.push(enemy);
    return enemy;
  }

  clear() {
    this.enemies = [];
  }

  update(dt) {
    for (const enemy of this.enemies) {
      enemy.update(dt);
    }
  }
}
