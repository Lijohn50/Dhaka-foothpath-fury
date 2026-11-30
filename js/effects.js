// Dhaka Footpath Fury - Particle & Floating FX System

class ParticleSystem {
  constructor() {
    this.particles = [];
    this.floatingTexts = [];
  }

  reset() {
    this.particles = [];
    this.floatingTexts = [];
  }

  // Spawn debris when a stall is smashed
  spawnStallDebris(x, y, stallType) {
    const count = 18 + Math.floor(Math.random() * 10);

    for (let i = 0; i < count; i++) {
      let color = '#8B4513'; // wood splinter default
      let size = 3 + Math.random() * 4;
      let shape = 'rect';

      if (stallType === 'tea') {
        const r = Math.random();
        if (r < 0.4) {
          color = '#d2b48c'; // tea splash / cardboard
        } else if (r < 0.7) {
          color = '#e0f7fa'; // plastic cup
          shape = 'circle';
        } else {
          color = '#b87333'; // copper kettle piece
        }
      } else if (stallType === 'fuchka') {
        const r = Math.random();
        if (r < 0.6) {
          color = '#ffd54f'; // golden crispy fuchka shell
          shape = 'circle';
          size = 4 + Math.random() * 4;
        } else if (r < 0.8) {
          color = '#4caf50'; // tamarind/cilantro water splash
        } else {
          color = '#e0e0e0'; // glass dome shard
        }
      } else if (stallType === 'fruit') {
        const colors = ['#ff9800', '#ffeb3b', '#e91e63', '#8bc34a']; // mango, banana, dragonfruit, guava
        color = colors[Math.floor(Math.random() * colors.length)];
        shape = 'circle';
        size = 5 + Math.random() * 5;
      } else if (stallType === 'vegetable') {
        const colors = ['#4a148c', '#388e3c', '#d32f2f', '#fbc02d']; // eggplant, leafy greens, tomato, potato
        color = colors[Math.floor(Math.random() * colors.length)];
        shape = 'circle';
        size = 4 + Math.random() * 5;
      }

      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 8;

      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2, // slightly upward burst
        size: size,
        color: color,
        shape: shape,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.4,
        alpha: 1.0,
        decay: 0.015 + Math.random() * 0.02
      });
    }
  }

  // Bike skid / smoke exhaust particles
  spawnSmoke(x, y, isBoost = false) {
    this.particles.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y,
      vx: (Math.random() - 0.5) * 1.5,
      vy: 2 + Math.random() * 3, // drifts backward relative to bike
      size: isBoost ? 6 + Math.random() * 5 : 3 + Math.random() * 3,
      color: isBoost ? '#00e5ff' : '#aaaaaa',
      shape: 'circle',
      rotation: 0,
      vRot: 0,
      alpha: 0.7,
      decay: isBoost ? 0.04 : 0.03
    });
  }

  // Floating score text that drifts upward
  spawnFloatingText(x, y, text, color = '#ffd700', size = 12) {
    this.floatingTexts.push({
      x: x,
      y: y,
      text: text,
      color: color,
      size: size,
      alpha: 1.0,
      vy: -2,
      decay: 0.02
    });
  }

  update(worldSpeed) {
    // Update debris & smoke
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy + worldSpeed * 0.2; // slight shift with road motion
      p.rotation += p.vRot;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update floating texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy;
      ft.alpha -= ft.decay;

      if (ft.alpha <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    ctx.save();

    // Draw particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      }
      ctx.restore();
    }

    // Draw floating texts
    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.alpha);
      ctx.font = `bold ${ft.size}px 'Press Start 2P', monospace`;
      ctx.fillStyle = ft.color;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillText(ft.text, ft.x, ft.y);
    }

    ctx.restore();
  }
}

window.particles = new ParticleSystem();
