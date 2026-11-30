// Dhaka Footpath Fury - Three-lane traffic and canvas vehicle artwork.

class TrafficManager {
  constructor(bounds) {
    this.bounds = bounds;
    this.vehicles = [];
    this.spawnTimer = 0;
    this.vehicleTypes = {
      rickshaw: { width: 28, height: 48, speed: 2.2, damage: 15, name: 'Rickshaw' },
      cng: { width: 34, height: 52, speed: 5.5, damage: 25, name: 'Green CNG' },
      bus: { width: 54, height: 115, speed: 4.0, damage: 45, name: 'Dhaka Local Bus' }
    };
  }

  reset() {
    this.vehicles = [];
    this.spawnTimer = 0;
  }

  update(playerSpeed, bounds = this.bounds) {
    this.bounds = bounds;

    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      v.y += playerSpeed - v.speed;
      if (v.y > 900 || v.y < -180) this.vehicles.splice(i, 1);
    }

    this.spawnTimer--;
    if (this.spawnTimer <= 0) {
      this.spawnVehicle();
      this.spawnTimer = 55 + Math.floor(Math.random() * 41);
    }
  }

  spawnVehicle() {
    const types = Object.keys(this.vehicleTypes);
    const type = types[Math.floor(Math.random() * types.length)];
    const spec = this.vehicleTypes[type];
    const laneWidth = (this.bounds.roadRight - this.bounds.roadLeft) / 3;
    const spawnY = -130;

    // Leave a gap behind traffic still entering the screen in the same lane.
    const lanes = [0, 1, 2].filter((lane) => {
      const x = this.bounds.roadLeft + (lane + 0.5) * laneWidth - spec.width / 2;
      return !this.vehicles.some((v) =>
        x < v.x + v.width && x + spec.width > v.x &&
        spawnY < v.y + v.height + 32 && spawnY + spec.height + 32 > v.y
      );
    });
    if (lanes.length === 0) return;

    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    // As with vendor stalls, x/y describe the top-left of the hitbox.
    this.vehicles.push({
      ...spec,
      type,
      lane,
      x: this.bounds.roadLeft + (lane + 0.5) * laneWidth - spec.width / 2,
      y: spawnY,
      color: ['#dc2626', '#2563eb', '#d97706'][Math.floor(Math.random() * 3)]
    });
  }

  checkCollision(hitbox) {
    for (const v of this.vehicles) {
      if (
        hitbox.x < v.x + v.width && hitbox.x + hitbox.w > v.x &&
        hitbox.y < v.y + v.height && hitbox.y + hitbox.h > v.y
      ) {
        return { damage: v.damage, name: v.name, x: v.x, y: v.y };
      }
    }
    return null;
  }

  draw(ctx) {
    for (const v of this.vehicles) {
      ctx.save();
      ctx.translate(v.x, v.y);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.beginPath();
      ctx.ellipse(v.width / 2 + 3, v.height / 2 + 5,
        v.width / 2 + 3, v.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();

      if (v.type === 'rickshaw') this.drawRickshaw(ctx, v);
      else if (v.type === 'cng') this.drawCng(ctx, v);
      else if (v.type === 'bus') this.drawBus(ctx, v);

      ctx.restore();
    }
  }

  drawRickshaw(ctx, v) {
    const w = v.width;
    const h = v.height;

    // One front tyre, two rear tyres, and a slim cycle frame.
    ctx.fillStyle = '#111827';
    ctx.fillRect(w / 2 - 2, 0, 4, 13);
    ctx.fillRect(0, h - 16, 4, 14);
    ctx.fillRect(w - 4, h - 16, 4, 14);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w / 2, 6);
    ctx.lineTo(w / 2, h - 5);
    ctx.moveTo(3, h - 8);
    ctx.lineTo(w - 3, h - 8);
    ctx.moveTo(6, 12);
    ctx.lineTo(w - 6, 12);
    ctx.stroke();

    // Driver saddle and passenger seat beneath a painted canopy.
    ctx.fillStyle = '#78350f';
    ctx.fillRect(w / 2 - 4, 17, 8, 7);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(4, 26, w - 8, 17);
    ctx.fillStyle = '#be123c';
    ctx.fillRect(6, 29, w - 12, 7);
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.roundRect(3, 22, w - 6, 9, [6, 6, 0, 0]);
    ctx.fill();

    // Bright floral dots and scalloped trim: Dhaka rickshaw decoration.
    ctx.fillStyle = '#fde047';
    for (let x = 7; x < w - 4; x += 7) {
      ctx.beginPath();
      ctx.arc(x, 26, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(5, 39, w - 10, 3);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(w / 2 - 2, 8, 4, 3);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(5, h - 4, 4, 2);
    ctx.fillRect(w - 9, h - 4, 4, 2);
  }

  drawCng(ctx, v) {
    const w = v.width;
    const h = v.height;

    ctx.fillStyle = '#111827';
    ctx.fillRect(w / 2 - 3, 0, 6, 10);
    ctx.fillRect(0, h - 16, 4, 12);
    ctx.fillRect(w - 4, h - 16, 4, 12);
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.roundRect(3, 5, w - 6, h - 7, [10, 10, 4, 4]);
    ctx.fill();
    ctx.fillStyle = '#86d8df';
    ctx.fillRect(7, 10, w - 14, 10);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.roundRect(4, 22, w - 8, 21, [5, 5, 2, 2]);
    ctx.fill();

    // Black door openings with crossed wire-mesh safety grilles.
    ctx.fillStyle = '#052e16';
    ctx.fillRect(3, 25, 5, 14);
    ctx.fillRect(w - 8, 25, 5, 14);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (const x of [3, w - 8]) {
      for (let y = 25; y < 36; y += 4) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + 5, y + 4);
        ctx.moveTo(x + 5, y);
        ctx.lineTo(x, y + 4);
      }
    }
    ctx.moveTo(8, 18);
    ctx.lineTo(w - 10, 13);
    ctx.stroke();

    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(5, 6, 5, 4);
    ctx.fillRect(w - 10, 6, 5, 4);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(8, 3, w - 16, 2);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(5, h - 6, 5, 3);
    ctx.fillRect(w - 10, h - 6, 5, 3);
  }

  drawBus(ctx, v) {
    const w = v.width;
    const h = v.height;

    ctx.fillStyle = '#111827';
    for (const y of [18, h - 27]) {
      ctx.fillRect(0, y, 5, 17);
      ctx.fillRect(w - 5, y, 5, 17);
    }
    ctx.fillStyle = v.color;
    ctx.beginPath();
    ctx.roundRect(4, 0, w - 8, h, 5);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(4, 28, w - 8, h - 40);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(16, 27, w - 32, 4);
    ctx.fillStyle = '#cbd5e1';
    for (let x = 18; x < w - 16; x += 4) ctx.fillRect(x, 27, 1, 4);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(5, 47, w - 10, 9);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(5, 59, w - 10, 4);

    // Windshield, split panes, side passenger windows and rear glass.
    ctx.fillStyle = '#164e63';
    ctx.fillRect(8, 10, w - 16, 15);
    ctx.fillRect(10, h - 15, w - 20, 7);
    for (let y = 33; y < h - 22; y += 15) {
      ctx.fillRect(5, y, 6, 10);
      ctx.fillRect(w - 11, y, 6, 10);
    }
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w / 2, 10);
    ctx.lineTo(w / 2, 25);
    ctx.moveTo(10, 23);
    ctx.lineTo(21, 16);
    ctx.moveTo(w - 10, 23);
    ctx.lineTo(w - 21, 16);
    ctx.stroke();

    // Corrugated roof panels and colorful route-board stripes.
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(14, 34, w - 28, 54);
    ctx.fillStyle = '#94a3b8';
    for (let y = 39; y < 86; y += 7) ctx.fillRect(16, y, w - 32, 1);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(12, 3, w - 24, 4);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(6, 3, 5, 5);
    ctx.fillRect(w - 11, 3, 5, 5);
    ctx.fillStyle = '#334155';
    ctx.fillRect(13, 0, w - 26, 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(6, h - 3, w - 12, 3);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(6, h - 9, 5, 4);
    ctx.fillRect(w - 11, h - 9, 5, 4);
  }
}

window.TrafficManager = TrafficManager;
