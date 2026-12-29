const PLAYER_STATE = {
  IDLE: 'idle',
  RUNNING: 'running',
  JUMPING: 'jumping',
  FALLING: 'falling',
};

class ArcticExplorer {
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

    // Movement tuning (acceleration, deceleration & air control)
    this.maxSpeed = 310;
    this.accel = 1950;
    this.decel = 2200;
    this.iceAccel = 950;
    this.iceDecel = 360;
    this.airAccel = 1450;
    this.airDecel = 650;
    this.jumpForce = 610;
    this.doubleJumpForce = 540;

    this.maxJumps = 2;
    this.jumpsRemaining = 2;
    this.onIce = false;
    this.standingPlatform = null;

    this.animTime = 0;
    this.scarfTime = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.invulnTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashSpeed = 680;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.onIce = false;
    this.standingPlatform = null;
    this.jumpsRemaining = this.maxJumps;
    this.state = PLAYER_STATE.IDLE;
    this.animTime = 0;
    this.scarfTime = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.invulnTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashSpeed = 680;
  }

  triggerHurt(duration = 1.2) {
    this.invulnTimer = duration;
  }

  handleInput(dt, input, survival = null) {
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      this.vx = this.facing * this.dashSpeed;
      this.vy = 0;
      return;
    }

    if (
      (input.wasPressed('ShiftLeft') || input.wasPressed('ShiftRight') || input.wasPressed('KeyK')) &&
      this.dashCooldown <= 0 &&
      (!survival || survival.stamina >= 25)
    ) {
      if (survival) survival.stamina = Math.max(0, survival.stamina - 25);
      this.dashTimer = 0.16;
      this.dashCooldown = 0.9;
      this.invulnTimer = Math.max(this.invulnTimer, 0.22);
      this.vx = this.facing * this.dashSpeed;
      this.vy = 0;
      return;
    }

    let moveDir = 0;
    if (input.isDown('ArrowLeft') || input.isDown('KeyA')) moveDir -= 1;
    if (input.isDown('ArrowRight') || input.isDown('KeyD')) moveDir += 1;

    const accelRate = this.onGround
      ? (this.onIce ? this.iceAccel : this.accel)
      : this.airAccel;
    const decelRate = this.onGround
      ? (this.onIce ? this.iceDecel : this.decel)
      : this.airDecel;

    if (moveDir !== 0) {
      this.facing = moveDir;
      this.vx += moveDir * accelRate * dt;
      if (Math.abs(this.vx) > this.maxSpeed) {
        this.vx = moveDir * this.maxSpeed;
      }
    } else {
      const decelStep = decelRate * dt;
      if (Math.abs(this.vx) <= decelStep) {
        this.vx = 0;
      } else {
        this.vx -= Math.sign(this.vx) * decelStep;
      }
    }

    // Coyote time & jump reset on ground
    if (this.onGround) {
      this.coyoteTimer = 0.11;
      this.jumpsRemaining = this.maxJumps;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    // Jump buffering
    const jumpPressed =
      input.wasPressed('Space') || input.wasPressed('ArrowUp') || input.wasPressed('KeyW');
    if (jumpPressed) {
      this.jumpBufferTimer = 0.12;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    // Ground/Coyote jump OR Double jump
    if (this.jumpBufferTimer > 0) {
      if (this.coyoteTimer > 0) {
        this.vy = -this.jumpForce;
        this.onGround = false;
        this.coyoteTimer = 0;
        this.jumpsRemaining = this.maxJumps - 1;
        this.jumpBufferTimer = 0;
      } else if (this.jumpsRemaining > 0) {
        this.vy = -this.doubleJumpForce;
        this.jumpsRemaining -= 1;
        this.jumpBufferTimer = 0;
      }
    }

    // Variable jump height on release
    const jumpHeld =
      input.isDown('Space') || input.isDown('ArrowUp') || input.isDown('KeyW');
    if (!jumpHeld && this.vy < -180) {
      this.vy *= 0.55;
    }
  }

  updateState(dt) {
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    const speedRatio = Math.min(1, Math.abs(this.vx) / this.maxSpeed);

    if (!this.onGround) {
      this.state = this.vy < 0 ? PLAYER_STATE.JUMPING : PLAYER_STATE.FALLING;
      this.animTime += dt * 6;
    } else if (Math.abs(this.vx) > 15) {
      this.state = PLAYER_STATE.RUNNING;
      // Synchronized animation speed with actual horizontal velocity
      this.animTime += dt * (4 + speedRatio * 10.5);
    } else {
      this.state = PLAYER_STATE.IDLE;
      this.animTime += dt * 2.4;
    }

    // Scarf physics/flutter responds to movement speed
    this.scarfTime += dt * (3.5 + speedRatio * 9);
  }

  render(ctx, cameraX = 0) {
    const screenX = this.x - cameraX;
    const screenY = this.y;

    const isRunning = this.state === PLAYER_STATE.RUNNING;
    const isJumping = this.state === PLAYER_STATE.JUMPING;
    const isFalling = this.state === PLAYER_STATE.FALLING;
    const speedRatio = Math.min(1, Math.abs(this.vx) / this.maxSpeed);

    const stride = isRunning ? Math.sin(this.animTime) * (0.45 + 0.55 * speedRatio) : 0;
    const lift = isRunning ? Math.max(0, Math.cos(this.animTime)) * 3.5 * speedRatio : 0;
    const bob = isRunning
      ? Math.abs(Math.sin(this.animTime)) * -3 * speedRatio
      : this.state === PLAYER_STATE.IDLE
        ? Math.sin(this.animTime) * 1.3
        : 0;
    const lean = isRunning ? 0.09 * speedRatio : isJumping ? -0.07 : isFalling ? 0.09 : 0;

    ctx.save();
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 14) % 2 === 0) {
      ctx.globalAlpha = 0.4;
    }
    ctx.translate(screenX + this.width / 2, screenY + this.height / 2 + bob);
    ctx.scale(this.facing, 1);
    ctx.rotate(lean);

    // 1. Backpack with rolled sleeping bag
    ctx.fillStyle = '#36485e';
    ctx.beginPath();
    ctx.roundRect(-16, -12, 10, 21, 4);
    ctx.fill();
    ctx.fillStyle = '#c06c3b';
    ctx.beginPath();
    ctx.roundRect(-15, -16, 8, 5, 2.5);
    ctx.fill();

    // 2. Flowing Scarf (reacts to vx & vy)
    const scarfDrag = 10 + speedRatio * 14;
    const scarfLift = isJumping ? 5 : isFalling ? -7 : 0;
    const wave1 = Math.sin(this.scarfTime) * (2 + speedRatio * 3.5);
    const wave2 = Math.cos(this.scarfTime * 1.2) * (2.5 + speedRatio * 4);
    ctx.strokeStyle = '#ff6b4a';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, -10);
    ctx.bezierCurveTo(
      -8 - scarfDrag * 0.4,
      -9 + wave1 + scarfLift * 0.4,
      -10 - scarfDrag * 0.8,
      -5 + wave2 + scarfLift * 0.8,
      -12 - scarfDrag,
      -3 + wave1 + scarfLift
    );
    ctx.stroke();

    // 3. Back Arm & Glove (swings opposite to front leg)
    this.drawArm(ctx, -2, -6, isJumping, isFalling, stride, '#226582', '#d95d1e');

    // 4. Back Leg & Boot
    const backLegX = isJumping ? -6 : isFalling ? -7 : -3 - stride * 9;
    const backLegY = isJumping ? 19 : isFalling ? 21 : 24 - (stride < 0 ? lift : 0);
    this.drawLegAndBoot(ctx, -3, 10, backLegX, backLegY, '#1b2b3b', '#3b2618');

    // 5. Parka Torso, Zipper & Belt
    ctx.fillStyle = '#2b7a9b';
    ctx.beginPath();
    ctx.roundRect(-10, -12, 20, 24, 6);
    ctx.fill();

    // Center zipper line
    ctx.strokeStyle = '#1d5870';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(2, -10);
    ctx.lineTo(2, 10);
    ctx.stroke();

    // Utility belt
    ctx.fillStyle = '#4a3222';
    ctx.fillRect(-10, 3, 20, 3.5);
    ctx.fillStyle = '#f1c40f';
    ctx.fillRect(0, 2.5, 4, 4.5);

    // Parka fur hem
    ctx.fillStyle = '#eef7ff';
    ctx.beginPath();
    ctx.roundRect(-10.5, 8, 21, 4.5, 2);
    ctx.fill();

    // 6. Front Leg & Boot
    const frontLegX = isJumping ? 8 : isFalling ? 6 : 3 + stride * 9;
    const frontLegY = isJumping ? 17 : isFalling ? 22 : 24 - (stride > 0 ? lift : 0);
    this.drawLegAndBoot(ctx, 3, 10, frontLegX, frontLegY, '#263c52', '#4f3320');

    // 7. Head, Fur Hood & Facial Artwork
    ctx.fillStyle = '#2b7a9b';
    ctx.beginPath();
    ctx.arc(0, -18, 11.5, 0, Math.PI * 2);
    ctx.fill();

    // Fur hood rim
    ctx.strokeStyle = '#eef7ff';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(2, -18, 9.8, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.stroke();

    // Face
    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(3.2, -18, 6.8, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cold cheek
    ctx.fillStyle = 'rgba(255, 118, 117, 0.55)';
    ctx.beginPath();
    ctx.arc(5.5, -15.5, 2, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#132232';
    ctx.beginPath();
    ctx.arc(6.5, -18.2, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Ski Goggles with lens highlight
    ctx.fillStyle = '#1c2b3a';
    ctx.beginPath();
    ctx.roundRect(1, -22.2, 9.5, 5, 2.2);
    ctx.fill();
    ctx.fillStyle = '#5ef2c8';
    ctx.beginPath();
    ctx.roundRect(2.2, -21.4, 7.5, 3.4, 1.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillRect(3.2, -21, 3, 1);

    // 8. Front Arm & Glove
    this.drawArm(ctx, 2, -6, isJumping, isFalling, -stride, '#3894b8', '#f07d38');

    ctx.restore();
  }

  drawLegAndBoot(ctx, hipX, hipY, footX, footY, pantColor, bootColor) {
    ctx.strokeStyle = pantColor;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(footX, footY - 3);
    ctx.stroke();

    // Snow boot
    ctx.fillStyle = bootColor;
    ctx.beginPath();
    ctx.roundRect(footX - 4, footY - 4, 10, 6, 2.5);
    ctx.fill();

    // Boot fur cuff
    ctx.fillStyle = '#dceefb';
    ctx.fillRect(footX - 3.5, footY - 5, 7, 2);
  }

  drawArm(ctx, shoulderX, shoulderY, isJumping, isFalling, swing, sleeveColor, gloveColor) {
    const handX = isJumping ? shoulderX + 7 : isFalling ? shoulderX + 9 : shoulderX + 2 + swing * 7;
    const handY = isJumping ? shoulderY - 9 : isFalling ? shoulderY - 4 : shoulderY + 12;

    ctx.strokeStyle = sleeveColor;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Insulated glove
    ctx.fillStyle = gloveColor;
    ctx.beginPath();
    ctx.arc(handX, handY, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}
