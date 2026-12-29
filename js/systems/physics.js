import { PHYSICS } from '../config.js';

export class PhysicsSystem {
  applyGravity(entity, dt) {
    if (!entity.onGround) {
      entity.vy = Math.min(entity.vy + PHYSICS.GRAVITY * dt, PHYSICS.MAX_FALL_SPEED);
    }
  }

  integrate(entity, dt) {
    entity.x += entity.vx * dt;
    entity.y += entity.vy * dt;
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
