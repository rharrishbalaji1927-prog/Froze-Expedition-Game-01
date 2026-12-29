export const PLAYER_STATE = {
  IDLE: 'idle',
  RUNNING: 'running',
  JUMPING: 'jumping',
  FALLING: 'falling',
};

export class ArcticExplorer {
  constructor(x = 120, y = 200) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.width = 34;
    this.height = 52;
    this.facing = 1; // 1 = right, -1 = left
    this.onGround = false;
    this.state = PLAYER_STATE.IDLE;

    // Movement tuning (acceleration & deceleration)
    this.maxSpeed = 310;
    this.accel = 1900;
    this.decel = 2200;
    this.airAccel = 1200;
    this.jumpForce = 610;

    this.animTime = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.state = PLAYER_STATE.IDLE;
    this.animTime = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
  }

  handleInput(dt, input) {
    let moveDir = 0;
    if (input.isDown('ArrowLeft') || input.isDown('KeyA')) moveDir -= 1;
    if (input.isDown('ArrowRight') || input.isDown('KeyD')) moveDir += 1;

    const accelRate = this.onGround ? this.accel : this.airAccel;

    if (moveDir !== 0) {
      this.facing = moveDir;
      this.vx += moveDir * accelRate * dt;
      if (Math.abs(this.vx) > this.maxSpeed) {
        this.vx = moveDir * this.maxSpeed;
      }
    } else {
      // Smooth deceleration
      const decelStep = this.decel * dt;
      if (Math.abs(this.vx) <= decelStep) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * decelStep;
      }
    }

    // Coyote time & jump buffer for responsive jumping
    if (this.onGround) {
      this.coyoteTimer = 0.09;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (input.wasPressed('Space') || input.wasPressed('ArrowUp') || input.wasPressed('KeyW')) {
      this.jumpBufferTimer = 0.1;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = -this.jumpForce;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
    }
  }

  updateState(dt) {
    if (!this.onGround) {
      this.state = this.vy < 0 ? PLAYER_STATE.JUMPING : PLAYER_STATE.FALLING;
      this.animTime += dt * 6;
    } else if (Math.abs(this.vx) > 18) {
      this.state = PLAYER_STATE.RUNNING;
      this.animTime += dt * (8 + (Math.abs(this.vx) / this.maxSpeed) * 6);
    } else {
      this.state = PLAYER_STATE.IDLE;
      this.animTime += dt * 2.4;
    }
  }

  render(ctx, cameraX = 0) {
    const screenX = this.x - cameraX;
    const screenY = this.y;

    const isRunning = this.state === PLAYER_STATE.RUNNING;
    const isJumping = this.state === PLAYER_STATE.JUMPING;
    const isFalling = this.state === PLAYER_STATE.FALLING;

    const stride = isRunning ? Math.sin(this.animTime) : 0;
    const bob = isRunning ? Math.abs(Math.sin(this.animTime)) * -3 : this.state === PLAYER_STATE.IDLE ? Math.sin(this.animTime) * 1.2 : 0;
    const lean = isRunning ? 0.08 : isJumping ? -0.06 : isFalling ? 0.08 : 0;

    ctx.save();
    ctx.translate(screenX + this.width / 2, screenY + this.height / 2 + bob);
    ctx.scale(this.facing, 1);
    ctx.rotate(lean);

    // Backpack
    ctx.fillStyle = '#3b4d63';
    ctx.beginPath();
    ctx.roundRect(-15, -12, 9, 20, 4);
    ctx.fill();

    // Flowing scarf
    const scarfWave = Math.sin(this.animTime * 1.4) * (isRunning ? 4 : 1.5);
    ctx.strokeStyle = '#ff6b4a';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -10);
    ctx.quadraticCurveTo(-14, -8 + scarfWave, -22, -4 + scarfWave);
    ctx.stroke();

    // Back leg
    ctx.strokeStyle = '#1d2d3e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-3, 10);
    if (isJumping) {
      ctx.lineTo(-7, 20);
    } else if (isFalling) {
      ctx.lineTo(-8, 18);
    } else {
      ctx.lineTo(-3 - stride * 8, 24);
    }
    ctx.stroke();

    // Parka torso
    ctx.fillStyle = '#2b7a9b';
    ctx.beginPath();
    ctx.roundRect(-10, -12, 20, 24, 6);
    ctx.fill();

    // Parka fur trim
    ctx.fillStyle = '#e8f4fc';
    ctx.fillRect(-10, 8, 20, 4);

    // Front leg
    ctx.strokeStyle = '#293f57';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(3, 10);
    if (isJumping) {
      ctx.lineTo(8, 18);
    } else if (isFalling) {
      ctx.lineTo(7, 22);
    } else {
      ctx.lineTo(3 + stride * 8, 24);
    }
    ctx.stroke();

    // Head & Hood
    ctx.fillStyle = '#2b7a9b';
    ctx.beginPath();
    ctx.arc(0, -18, 11, 0, Math.PI * 2);
    ctx.fill();

    // Fur hood rim
    ctx.strokeStyle = '#eef7ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(2, -18, 9.5, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();

    // Face & Goggles
    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(3, -18, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5ef2c8';
    ctx.beginPath();
    ctx.roundRect(2, -21, 8, 4.5, 2);
    ctx.fill();

    // Front Arm
    ctx.strokeStyle = '#3894b8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(2, -6);
    if (isJumping) {
      ctx.lineTo(9, -15);
    } else if (isFalling) {
      ctx.lineTo(11, -10);
    } else {
      ctx.lineTo(4 - stride * 7, 6);
    }
    ctx.stroke();

    ctx.restore();
  }
}
