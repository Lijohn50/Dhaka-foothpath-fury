// Dhaka Footpath Fury - Player Motorbike Controller

class PlayerBike {
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;

    this.width = 28;
    this.height = 54;

    this.reset();
  }

  reset() {
    this.x = this.canvasWidth / 2;
    this.y = this.canvasHeight - 130;

    this.vx = 0;
    this.speed = 0; // Forward speed (0 to maxSpeed)
    this.maxSpeed = 16; // ~100 km/h
    this.accel = 0.35;
    this.brake = 0.5;
    this.friction = 0.12;

    this.turnSpeed = 4.8;
    this.tilt = 0; // -1 (left) to 1 (right)

    this.boost = false;
    this.boostTimer = 0;
    this.boostCooldown = 0;

    this.health = 100;
    this.maxHealth = 100;

    this.invulnerableTimer = 0;
    this.onFootpath = false;
  }

  update(keys, roadBounds) {
    // Boost handling
    if (keys.boost && this.boostCooldown <= 0 && this.speed > 2) {
      this.boost = true;
      this.boostTimer = 80; // ~1.3 seconds of boost
      this.boostCooldown = 220;
      window.sounds.playHorn();
    }

    if (this.boost) {
      this.boostTimer--;
      if (this.boostTimer <= 0) {
        this.boost = false;
      }
    }

    if (this.boostCooldown > 0) {
      this.boostCooldown--;
    }

    // Determine surface type: road vs footpath
    const roadLeft = roadBounds.roadLeft;
    const roadRight = roadBounds.roadRight;
    this.onFootpath = (this.x < roadLeft || this.x > roadRight);

    // Speed physics
    const currentMaxSpeed = this.boost ? this.maxSpeed * 1.5 : (this.onFootpath ? this.maxSpeed * 0.85 : this.maxSpeed);

    if (keys.up) {
      this.speed = Math.min(currentMaxSpeed, this.speed + this.accel);
    } else if (keys.down) {
      this.speed = Math.max(-2, this.speed - this.brake);
    } else {
      // Natural rolling friction
      if (this.speed > 0) {
        this.speed = Math.max(0, this.speed - this.friction);
      } else if (this.speed < 0) {
        this.speed = Math.min(0, this.speed + this.friction);
      }
    }

    // Steering physics (can only turn effectively when moving)
    const turnFactor = Math.min(1.0, Math.abs(this.speed) / 4);

    if (keys.left) {
      this.vx = -this.turnSpeed * turnFactor;
      this.tilt = Math.max(-1, this.tilt - 0.18);
    } else if (keys.right) {
      this.vx = this.turnSpeed * turnFactor;
      this.tilt = Math.min(1, this.tilt + 0.18);
    } else {
      this.vx *= 0.7;
      this.tilt *= 0.75;
    }

    this.x += this.vx;

    // Keep within world boundaries (can go deep onto footpaths, but stops at buildings)
    const minX = roadBounds.sidewalkLeft + 15;
    const maxX = roadBounds.sidewalkRight - 15;
    if (this.x < minX) {
      this.x = minX;
      this.vx = 0;
    }
    if (this.x > maxX) {
      this.x = maxX;
      this.vx = 0;
    }

    // Slight speed bump on footpaths
    if (this.onFootpath && this.speed > 4 && Math.random() < 0.25) {
      this.y += (Math.random() - 0.5) * 2;
    } else {
      // Return gently to baseline y
      this.y += (this.canvasHeight - 130 - this.y) * 0.1;
    }

    // Exhaust smoke
    if (this.speed > 1) {
      window.particles.spawnSmoke(this.x, this.y + this.height / 2, this.boost);
    }

    // Invulnerability decay
    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer--;
    }

    // Engine sound sync
    const speedRatio = Math.max(0, this.speed / this.maxSpeed);
    window.sounds.updateEngine(speedRatio);
  }

  takeDamage(amount) {
    if (this.invulnerableTimer > 0) return false;

    this.health = Math.max(0, this.health - amount);
    this.invulnerableTimer = 60; // 1 second invulnerability
    this.speed = Math.max(1, this.speed * 0.4); // Stagger speed
    window.sounds.playTrafficCrash();
    return true;
  }

  getHitbox() {
    return {
      x: this.x - this.width / 2,
      y: this.y - this.height / 2,
      w: this.width,
      h: this.height
    };
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Flashing during invulnerability
    if (this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer / 5) % 2 === 0) {
      ctx.globalAlpha = 0.4;
    }

    // Tilt rotation
    ctx.rotate(this.tilt * 0.25);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(3, 4, this.width / 2 + 2, this.height / 2 + 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Headlight Beam
    if (this.speed > 0) {
      const grad = ctx.createLinearGradient(0, -this.height / 2, 0, -this.height / 2 - 130);
      grad.addColorStop(0, 'rgba(255, 255, 200, 0.4)');
      grad.addColorStop(1, 'rgba(255, 255, 200, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-10, -this.height / 2);
      ctx.lineTo(10, -this.height / 2);
      ctx.lineTo(40, -this.height / 2 - 130);
      ctx.lineTo(-40, -this.height / 2 - 130);
      ctx.closePath();
      ctx.fill();
    }

    // Rear Wheel
    ctx.fillStyle = '#111111';
    ctx.fillRect(-6, this.height / 2 - 14, 12, 16);

    // Front Wheel
    ctx.fillStyle = '#111111';
    ctx.fillRect(-5, -this.height / 2, 10, 14);

    // Motorbike Body (Red Street Racer)
    ctx.fillStyle = this.boost ? '#00e5ff' : '#d32f2f';
    ctx.beginPath();
    ctx.roundRect(-10, -this.height / 2 + 10, 20, 36, 6);
    ctx.fill();

    // Fuel Tank / Black Accents
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(-7, -this.height / 2 + 15, 14, 14);

    // Handlebars
    ctx.fillStyle = '#cfd8dc';
    ctx.fillRect(-16, -this.height / 2 + 8, 32, 4);

    // Handle Grips
    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(-17, -this.height / 2 + 7, 4, 6);
    ctx.fillRect(13, -this.height / 2 + 7, 4, 6);

    // Rider Body (Leather Jacket)
    ctx.fillStyle = '#263238';
    ctx.beginPath();
    ctx.ellipse(0, 3, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rider Helmet (Yellow with visor)
    ctx.fillStyle = '#ffb300';
    ctx.beginPath();
    ctx.arc(0, -4, 9, 0, Math.PI * 2);
    ctx.fill();

    // Helmet Visor
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(-6, -10, 12, 4);

    // Nitro Flame when boosting
    if (this.boost) {
      ctx.fillStyle = '#00ffff';
      ctx.beginPath();
      ctx.moveTo(-5, this.height / 2);
      ctx.lineTo(5, this.height / 2);
      ctx.lineTo(0, this.height / 2 + 18 + Math.random() * 8);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }
}

window.PlayerBike = PlayerBike;
