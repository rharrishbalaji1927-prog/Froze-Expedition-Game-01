import { PHYSICS } from '../config.js';

export class PhysicsSystem {
  applyGravity(entity, dt) {
    entity.vy = Math.min(entity.vy + PHYSICS.GRAVITY * dt, PHYSICS.MAX_FALL_SPEED);
  }

  /**
   * Moves entity along X then Y, resolving solid AABB collisions
   * against ground segments, platforms, and walls.
   */
  moveAndCollide(entity, solids, dt, levelWidth) {
    // Horizontal pass
    entity.x += entity.vx * dt;

    // Clamp to level horizontal bounds
    if (entity.x < 0) {
      entity.x = 0;
      entity.vx = 0;
    } else if (entity.x + entity.width > levelWidth) {
      entity.x = levelWidth - entity.width;
      entity.vx = 0;
    }

    for (const solid of solids) {
      if (this.checkAABB(entity, solid)) {
        if (entity.vx > 0) {
          entity.x = solid.x - entity.width;
          entity.vx = 0;
        } else if (entity.vx < 0) {
          entity.x = solid.x + solid.width;
          entity.vx = 0;
        }
      }
    }

    // Vertical pass
    entity.y += entity.vy * dt;
    entity.onGround = false;

    for (const solid of solids) {
      if (this.checkAABB(entity, solid)) {
        if (entity.vy > 0) {
          entity.y = solid.y - entity.height;
          entity.vy = 0;
          entity.onGround = true;
        } else if (entity.vy < 0) {
          entity.y = solid.y + solid.height;
          entity.vy = 0;
        }
      }
    }
  }

  checkAABB(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }
}
