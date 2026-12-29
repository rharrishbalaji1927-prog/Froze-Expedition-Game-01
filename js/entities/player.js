export class FoxPlayer {
  constructor(x = 160, y = 0) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.width = 44;
    this.height = 30;
    this.facing = 1; // 1 = right, -1 = left
    this.onGround = false;
    this.moveSpeed = 290;
    this.jumpForce = 560;
    this.animTime = 0;
  }

  update(dt, input, groundY) {
    let moveDir = 0;
    if (input.isDown('ArrowLeft') || input.isDown('KeyA')) moveDir -= 1;
    if (input.isDown('ArrowRight') || input.isDown('KeyD')) moveDir += 1;

    if (moveDir !== 0) {
      this.facing = moveDir;
      this.vx = moveDir * this.moveSpeed;
      this.animTime += dt * 10;
    } else {
      this.vx *= 0.82;
      if (Math.abs(this.vx) < 4) this.vx = 0;
    }

    if ((input.wasPressed('Space') || input.wasPressed('ArrowUp') || input.wasPressed('KeyW')) && this.onGround) {
      this.vy = -this.jumpForce;
      this.onGround = false;
    }

    // Simple ground clamp for Phase 01 preview
    if (this.y + this.height >= groundY) {
      this.y = groundY - this.height;
      this.vy = 0;
      this.onGround = true;
    }
  }

  render(ctx, cameraX = 0) {
    const screenX = this.x - cameraX;
    const screenY = this.y;
    const bob = this.onGround && Math.abs(this.vx) > 10 ? Math.sin(this.animTime) * 2.5 : 0;

    ctx.save();
    ctx.translate(screenX + this.width / 2, screenY + this.height / 2 + bob);
    ctx.scale(this.facing, 1);

    // Tail
    ctx.fillStyle = '#e86f2c';
    ctx.beginPath();
    ctx.ellipse(-20, 2, 13, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5f9ff';
    ctx.beginPath();
    ctx.ellipse(-28, 0, 5, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = '#f07d38';
    ctx.beginPath();
    ctx.roundRect(-14, -7, 28, 16, 8);
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.roundRect(8, -14, 16, 14, 6);
    ctx.fill();

    // Ear
    ctx.fillStyle = '#d95d1e';
    ctx.beginPath();
    ctx.moveTo(10, -13);
    ctx.lineTo(14, -22);
    ctx.lineTo(18, -13);
    ctx.closePath();
    ctx.fill();

    // Eye & Nose
    ctx.fillStyle = '#091522';
    ctx.beginPath();
    ctx.arc(19, -8, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(24, -6, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
