// Dhaka Footpath Fury - Encroaching Vendor Stall Generator & Mechanics

class VendorManager {
  constructor(bounds) {
    this.bounds = bounds;
    this.stalls = [];
    this.spawnDistanceTimer = 0;
    this.totalStallsCleared = 0;
  }

  reset() {
    this.stalls = [];
    this.spawnDistanceTimer = 0;
    this.totalStallsCleared = 0;
  }

  update(playerSpeed) {
    // Spawn stalls based on forward travel
    this.spawnDistanceTimer += playerSpeed;

    if (this.spawnDistanceTimer > 75) {
      this.spawnDistanceTimer = 0;
      this.trySpawnStalls();
    }

    // Scroll stalls downward relative to player speed
    for (let i = this.stalls.length - 1; i >= 0; i--) {
      const s = this.stalls[i];
      s.y += playerSpeed;

      // Remove stalls that scrolled off the bottom
      if (s.y > 850) {
        this.stalls.splice(i, 1);
      }
    }
  }

  trySpawnStalls() {
    // Randomly spawn on left sidewalk or right sidewalk, occasionally both
    const spawnLeft = Math.random() < 0.7;
    const spawnRight = Math.random() < 0.7;

    if (spawnLeft) {
      this.spawnStall(true);
    }
    if (spawnRight) {
      this.spawnStall(false);
    }
  }

  spawnStall(isLeft) {
    const types = ['tea', 'fuchka', 'fruit', 'vegetable', 'jhalmuri'];
    const type = types[Math.floor(Math.random() * types.length)];

    let width = 36;
    let height = 36;
    let points = 100;
    let name = 'STALL';

    // Encroachment: how far stall illegally spills over curb onto the road (0 to 45 px)
    const encroachment = 10 + Math.floor(Math.random() * 38);

    let x;
    if (isLeft) {
      // Left side curb is bounds.roadLeft (140). Sidewalk is 72 to 140.
      x = this.bounds.roadLeft - width / 2 + (Math.random() < 0.65 ? encroachment : -22);
      // Ensure stall doesn't clip into building wall (72)
      x = Math.max(this.bounds.sidewalkLeft + 4, x);
    } else {
      // Right side curb is bounds.roadRight (540). Sidewalk is 540 to 608.
      x = this.bounds.roadRight - width / 2 + (Math.random() < 0.65 ? -encroachment : 20);
      // Ensure stall doesn't clip into building wall (608)
      x = Math.min(this.bounds.sidewalkRight - width - 4, x);
    }

    switch (type) {
      case 'tea':
        width = 46;
        height = 38;
        points = 250;
        name = 'CHA ER TONG!';
        break;
      case 'fuchka':
        width = 42;
        height = 42;
        points = 300;
        name = 'FUCHKA CART!';
        break;
      case 'fruit':
        width = 38;
        height = 34;
        points = 180;
        name = 'FRUIT TOKRI!';
        break;
      case 'vegetable':
        width = 48;
        height = 36;
        points = 220;
        name = 'VEGGIE TARP!';
        break;
      case 'jhalmuri':
        width = 32;
        height = 32;
        points = 150;
        name = 'JHALMURI STAND!';
        break;
    }

    this.stalls.push({
      x: x,
      y: -60 - Math.random() * 40,
      width: width,
      height: height,
      type: type,
      name: name,
      points: points,
      destroyed: false,
      isLeft: isLeft,
      encroachment: encroachment,
      wobble: 0
    });
  }

  checkCollision(hitbox) {
    let hitResult = null;

    for (const stall of this.stalls) {
      if (stall.destroyed) continue;

      // Axis-Aligned Bounding Box overlap
      if (
        hitbox.x < stall.x + stall.width &&
        hitbox.x + hitbox.w > stall.x &&
        hitbox.y < stall.y + stall.height &&
        hitbox.y + hitbox.h > stall.y
      ) {
        stall.destroyed = true;
        this.totalStallsCleared++;

        hitResult = {
          points: stall.points,
          name: stall.name,
          type: stall.type,
          x: stall.x + stall.width / 2,
          y: stall.y + stall.height / 2
        };
        break;
      }
    }

    return hitResult;
  }

  draw(ctx) {
    for (const stall of this.stalls) {
      if (stall.destroyed) {
        // Draw crushed debris puddle on the ground
        ctx.save();
        ctx.fillStyle = 'rgba(60, 45, 30, 0.4)';
        ctx.beginPath();
        ctx.ellipse(stall.x + stall.width / 2, stall.y + stall.height / 2, stall.width / 2 + 6, stall.height / 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      ctx.save();
      ctx.translate(stall.x, stall.y);

      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(stall.width / 2, stall.height - 4, stall.width / 2 + 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Encroaching illegal sign/hazard highlight if spilling into road
      const roadLeft = this.bounds.roadLeft;
      const roadRight = this.bounds.roadRight;
      const isRoadSpill = (stall.x + stall.width > roadLeft && stall.x < roadRight);

      if (isRoadSpill) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-2, -2, stall.width + 4, stall.height + 4);
      }

      // Draw specific stall art
      switch (stall.type) {
        case 'tea':
          this.drawTeaTong(ctx, stall);
          break;
        case 'fuchka':
          this.drawFuchkaCart(ctx, stall);
          break;
        case 'fruit':
          this.drawFruitTokri(ctx, stall);
          break;
        case 'vegetable':
          this.drawVeggieTarp(ctx, stall);
          break;
        case 'jhalmuri':
          this.drawJhalmuri(ctx, stall);
          break;
      }

      ctx.restore();
    }
  }

  drawTeaTong(ctx, stall) {
    const w = stall.width;
    const h = stall.height;

    // Wooden Stall Counter
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 4, w, h - 8);

    // Bench / Plastic stool
    ctx.fillStyle = '#dc2626'; // Red Dhaka plastic stool
    ctx.beginPath();
    ctx.arc(w / 2, h - 2, 7, 0, Math.PI * 2);
    ctx.fill();

    // Steel / Copper Kettle
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(w * 0.3, h * 0.35, 7, 0, Math.PI * 2);
    ctx.fill();
    // Kettle spout & handle
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.3 + 7, h * 0.35);
    ctx.lineTo(w * 0.3 + 12, h * 0.3);
    ctx.stroke();

    // Glass biscuit jar
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(w * 0.65, 8, 11, 14);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(w * 0.68, 12, 5, 8); // cookies inside

    // Small tin roof / tarp
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, w, 6);
  }

  drawFuchkaCart(ctx, stall) {
    const w = stall.width;
    const h = stall.height;

    // Wooden cart body
    ctx.fillStyle = '#92400e';
    ctx.fillRect(4, 6, w - 8, h - 12);

    // Cart Wheels
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 10, 4, h - 20);
    ctx.fillRect(w - 4, 10, 4, h - 20);

    // Glass Display Dome filled with crispy golden fuchkas
    ctx.fillStyle = 'rgba(186, 230, 253, 0.7)';
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.45, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Yellow crispy fuchka puffs inside dome
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(w / 2 - 4, h * 0.45 - 3, 3, 0, Math.PI * 2);
    ctx.arc(w / 2 + 4, h * 0.45 - 2, 3.5, 0, Math.PI * 2);
    ctx.arc(w / 2, h * 0.45 + 4, 3, 0, Math.PI * 2);
    ctx.fill();

    // Green spicy tok/tamarind water pot
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(w * 0.25, h * 0.75, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFruitTokri(ctx, stall) {
    const w = stall.width;
    const h = stall.height;

    // Bamboo round basket (Tokri)
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Woven rim
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Colorful fruits: Mangoes, Green Coconuts, Papayas
    ctx.fillStyle = '#ea580c'; // Ripe Mango
    ctx.beginPath();
    ctx.arc(w / 2 - 5, h / 2 - 4, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#16a34a'; // Green Dab / Coconut
    ctx.beginPath();
    ctx.arc(w / 2 + 6, h / 2 - 3, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#eab308'; // Banana / Jackfruit segment
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 + 5, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawVeggieTarp(ctx, stall) {
    const w = stall.width;
    const h = stall.height;

    // Blue polyethylene tarp spread on the ground
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, w, h);

    // Piles of Vegetables (Begun, Alo, Tomato, Shobjir tholi)
    // Purple Eggplants (Begun)
    ctx.fillStyle = '#581c87';
    ctx.fillRect(5, 5, 9, 13);

    // Red Tomatoes
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(w - 12, 10, 4, 0, Math.PI * 2);
    ctx.arc(w - 8, 16, 4, 0, Math.PI * 2);
    ctx.fill();

    // Brown Potatoes (Alo)
    ctx.fillStyle = '#a16207';
    ctx.beginPath();
    ctx.arc(w / 2, h - 9, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawJhalmuri(ctx, stall) {
    const w = stall.width;
    const h = stall.height;

    // Tin stand frame
    ctx.fillStyle = '#64748b';
    ctx.fillRect(4, 4, w - 8, h - 8);

    // Puffed rice container
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(8, 8, 10, 10);

    // Mustard oil bottle with red cap
    ctx.fillStyle = '#eab308';
    ctx.fillRect(w - 14, 8, 6, 12);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(w - 14, 5, 6, 3);
  }
}

window.VendorManager = VendorManager;
