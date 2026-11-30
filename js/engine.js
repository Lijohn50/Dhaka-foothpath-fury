// Dhaka Footpath Fury - Road Engine & Detailed Dhaka City Scenery Renderer

class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    this.roadOffset = 0;
    this.totalDistance = 0;

    // Viewport dimensions
    this.width = 680;
    this.height = 780;

    this.canvas.width = this.width;
    this.canvas.height = this.height;

    // Architectural Geometry
    this.buildingWidth = 72; // Detailed building frontage on both left and right
    this.sidewalkWidth = 68; // Walking / footpath stall space
    this.roadWidth = 400;    // Main 3-lane road width

    this.bounds = {
      sidewalkLeft: this.buildingWidth,                                      // 72
      roadLeft: this.buildingWidth + this.sidewalkWidth,                     // 140
      roadRight: this.width - (this.buildingWidth + this.sidewalkWidth),     // 540
      sidewalkRight: this.width - this.buildingWidth,                        // 608
      roadCenter: this.width / 2
    };

    // Overhead power wires nodes
    this.wireJitter = 0;
    this.flickerTimer = 0;

    // Catalog of authentic Dhaka Shops & Commercial Buildings
    this.shopTypes = [
      {
        id: 'salon',
        title: 'নিউ হেয়ার কাট সেলুন',
        subtitle: '★ এসি হেয়ার স্পা ★',
        neonPrimary: '#00f0ff',
        neonSecondary: '#ff007f',
        wallColor: '#1e293b',
        brickColor: '#0f172a',
        trimColor: '#0284c7',
        icon: 'scissors',
        hasBarberPole: true
      },
      {
        id: 'garage',
        title: 'ভাই ভাই মোটরস',
        subtitle: 'মোটরসাইকেল ওয়ার্কশপ',
        neonPrimary: '#ff5500',
        neonSecondary: '#ffcc00',
        wallColor: '#262626',
        brickColor: '#1c1917',
        trimColor: '#78716c',
        icon: 'wrench',
        hasRollingShutter: true,
        hasTires: true
      },
      {
        id: 'grocery',
        title: 'জননী জেনারেল স্টোর',
        subtitle: 'মুদি ও কনফেকশনারী',
        neonPrimary: '#00ff66',
        neonSecondary: '#ffd700',
        wallColor: '#451a03',
        brickColor: '#78350f',
        trimColor: '#d97706',
        icon: 'basket',
        hasAwning: true,
        awningColors: ['#16a34a', '#ffffff']
      },
      {
        id: 'pharmacy',
        title: 'মা ফার্মেসী',
        subtitle: '২৪ ঘন্টা ড্রাগ হাউস',
        neonPrimary: '#39ff14',
        neonSecondary: '#ffffff',
        wallColor: '#064e3b',
        brickColor: '#042f2e',
        trimColor: '#0d9488',
        icon: 'cross',
        hasGlowingCross: true
      },
      {
        id: 'biryani',
        title: 'হাজী নান্না বিরিয়ানি',
        subtitle: 'স্পেশাল কাচ্চি ও বোরহানী',
        neonPrimary: '#ff0033',
        neonSecondary: '#ffaa00',
        wallColor: '#450a0a',
        brickColor: '#7f1d1d',
        trimColor: '#dc2626',
        icon: 'handi',
        hasAwning: true,
        awningColors: ['#dc2626', '#fbbf24']
      },
      {
        id: 'telecom',
        title: 'ডিজিটাল টেলিকম',
        subtitle: 'বিকাশ • নগদ • ফ্লেক্সিলোড',
        neonPrimary: '#e2136e',
        neonSecondary: '#00e5ff',
        wallColor: '#1e1b4b',
        brickColor: '#312e81',
        trimColor: '#4f46e5',
        icon: 'phone',
        hasSimCards: true
      },
      {
        id: 'sweets',
        title: 'বনফুল সুইটস',
        subtitle: 'তাজা মিষ্টি ও বেকারি',
        neonPrimary: '#b026ff',
        neonSecondary: '#facc15',
        wallColor: '#3b0764',
        brickColor: '#581c87',
        trimColor: '#a855f7',
        icon: 'cake',
        hasAwning: true,
        awningColors: ['#d946ef', '#ffffff']
      },
      {
        id: 'tea_bakery',
        title: 'রাজধানী টি স্টল',
        subtitle: 'স্পেশাল মালাই চা',
        neonPrimary: '#ffb703',
        neonSecondary: '#fb8500',
        wallColor: '#291206',
        brickColor: '#431407',
        trimColor: '#b45309',
        icon: 'teacup',
        hasAwning: true,
        awningColors: ['#ea580c', '#ffffff']
      }
    ];

    this.buildingBlockHeight = 220; // Height per shop/building story
  }

  update(speed) {
    this.roadOffset = (this.roadOffset + speed) % (this.buildingBlockHeight * 8);
    this.totalDistance += speed;
    this.wireJitter = Math.sin(Date.now() / 240) * 2.2;
    this.flickerTimer++;
  }

  drawRoad() {
    const ctx = this.ctx;

    // 1. Sidewalks (Left and Right)
    this.drawSidewalk(this.bounds.sidewalkLeft, this.sidewalkWidth);
    this.drawSidewalk(this.bounds.roadRight, this.sidewalkWidth);

    // 2. Asphalt Center Roadway
    ctx.fillStyle = '#21252d';
    ctx.fillRect(this.bounds.roadLeft, 0, this.roadWidth, this.height);

    // Subtle asphalt noise / road seams
    ctx.fillStyle = '#2b303a';
    for (let y = (this.totalDistance % 44) - 44; y < this.height; y += 44) {
      ctx.fillRect(this.bounds.roadLeft, y, this.roadWidth, 2);
    }

    // 3. Solid White Road Shoulder Lines
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(this.bounds.roadLeft + 3, 0, 4, this.height);
    ctx.fillRect(this.bounds.roadRight - 7, 0, 4, this.height);

    // 4. Dhaka Curbs (Yellow & Black Striped)
    this.drawCurbs();

    // 5. Center Lane Dividers (Dashed Yellow Lines)
    const laneWidth = this.roadWidth / 3;
    this.drawLaneDividers(this.bounds.roadLeft + laneWidth);
    this.drawLaneDividers(this.bounds.roadLeft + laneWidth * 2);

    // 6. Detailed Commercial Buildings & Neon Shopfronts
    this.drawCityBuildings(0, this.buildingWidth, true);
    this.drawCityBuildings(this.bounds.sidewalkRight, this.buildingWidth, false);

    // 7. Overhead Dhaka Wire Tangle
    this.drawOverheadWires();
  }

  drawSidewalk(startX, width) {
    const ctx = this.ctx;

    // Base concrete sidewalk pavement
    ctx.fillStyle = '#64748b';
    ctx.fillRect(startX, 0, width, this.height);

    // Concrete paving tiles
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.4;

    const tileSize = 32;
    const startY = (this.totalDistance % tileSize) - tileSize;

    ctx.beginPath();
    // Horizontal tile seams
    for (let y = startY; y < this.height + tileSize; y += tileSize) {
      ctx.moveTo(startX, y);
      ctx.lineTo(startX + width, y);
    }
    // Vertical tile seams
    for (let x = startX; x <= startX + width; x += tileSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }
    ctx.stroke();

    // Edge shadow from buildings
    const gradLeft = ctx.createLinearGradient(startX, 0, startX + 10, 0);
    gradLeft.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
    gradLeft.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradLeft;
    ctx.fillRect(startX, 0, 10, this.height);
  }

  drawCurbs() {
    const ctx = this.ctx;
    const curbHeight = 24;
    const startY = (this.totalDistance % (curbHeight * 2)) - (curbHeight * 2);

    for (let y = startY; y < this.height + curbHeight * 2; y += curbHeight * 2) {
      // Left Curb Yellow & Black
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(this.bounds.roadLeft - 6, y, 6, curbHeight);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(this.bounds.roadLeft - 6, y + curbHeight, 6, curbHeight);

      // Right Curb Yellow & Black
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(this.bounds.roadRight, y, 6, curbHeight);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(this.bounds.roadRight, y + curbHeight, 6, curbHeight);
    }
  }

  drawLaneDividers(x) {
    const ctx = this.ctx;
    const dashLength = 36;
    const gap = 28;
    const cycle = dashLength + gap;
    const startY = (this.totalDistance % cycle) - cycle;

    ctx.fillStyle = '#fbbf24';
    for (let y = startY; y < this.height + cycle; y += cycle) {
      ctx.fillRect(x - 2, y, 4, dashLength);
    }
  }

  // Draw Detailed Buildings & Neon Shop Banners
  drawCityBuildings(startX, width, isLeft) {
    const ctx = this.ctx;
    const blockH = this.buildingBlockHeight;

    // Calculate vertical scroll offset
    const scrollY = (this.totalDistance % blockH);
    const startBlockIdx = Math.floor(this.totalDistance / blockH);

    // Number of blocks visible on screen + buffers
    const visibleCount = Math.ceil(this.height / blockH) + 2;

    for (let i = -1; i < visibleCount; i++) {
      const blockIndex = (startBlockIdx + i + 1000) % this.shopTypes.length;
      // Stagger right side so shops aren't identical on both sides
      const shopIdx = isLeft ? blockIndex : (blockIndex + 4) % this.shopTypes.length;
      const shop = this.shopTypes[shopIdx];

      const blockY = i * blockH + scrollY;

      ctx.save();
      ctx.translate(startX, blockY);

      this.drawSingleBuilding(ctx, width, blockH, shop, isLeft);

      ctx.restore();
    }
  }

  drawSingleBuilding(ctx, width, height, shop, isLeft) {
    // 1. Exterior Building Wall
    ctx.fillStyle = shop.wallColor;
    ctx.fillRect(0, 0, width, height);

    // Subtle Brick / Panel Lines
    ctx.strokeStyle = shop.brickColor;
    ctx.lineWidth = 1;
    for (let by = 0; by < height; by += 22) {
      ctx.beginPath();
      ctx.moveTo(0, by);
      ctx.lineTo(width, by);
      ctx.stroke();
    }

    // 2. Concrete Architectural Pillar & Floor Divider
    ctx.fillStyle = '#334155';
    ctx.fillRect(isLeft ? width - 5 : 0, 0, 5, height);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, height - 8, width, 8);

    // 3. Upper Story Windows with Warm Light & Balcony Grille
    const winX = isLeft ? 12 : 18;
    const winW = 34;
    const winH = 46;
    const winY = 16;

    // Window Frame
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(winX, winY, winW, winH);

    // Window Interior Warm Glow
    ctx.fillStyle = (shop.id === 'pharmacy') ? '#042f2e' : '#fef08a';
    ctx.fillRect(winX + 3, winY + 3, winW - 6, winH - 6);

    // Curtains / Shadows
    ctx.fillStyle = '#b45309';
    ctx.fillRect(winX + 3, winY + 3, (winW - 6) / 2, winH - 6);

    // Balcony Iron Grille (Dhaka Veranda Style)
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let gx = winX + 5; gx < winX + winW - 4; gx += 6) {
      ctx.moveTo(gx, winY + 20);
      ctx.lineTo(gx, winY + winH - 2);
    }
    ctx.moveTo(winX + 2, winY + 28);
    ctx.lineTo(winX + winW - 2, winY + 28);
    ctx.moveTo(winX + 2, winY + winH - 2);
    ctx.lineTo(winX + winW - 2, winY + winH - 2);
    ctx.stroke();

    // 4. AC Outdoor Compressor Unit on Upper Wall
    const acX = isLeft ? 10 : 38;
    const acY = 70;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(acX, acY, 22, 16);
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(acX + 11, acY + 8, 5, 0, Math.PI * 2);
    ctx.fill();
    // Condensation drain pipe
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(acX + 4, acY + 16);
    ctx.lineTo(acX + 4, acY + 32);
    ctx.stroke();

    // 5. Specific Ground Floor Architectural Details
    if (shop.hasRollingShutter) {
      // Roll-up corrugated steel garage shutter
      const shutX = isLeft ? 10 : 8;
      const shutY = 135;
      const shutW = 54;
      const shutH = height - shutY - 8;
      ctx.fillStyle = '#475569';
      ctx.fillRect(shutX, shutY, shutW, shutH);

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      for (let sy = shutY; sy < shutY + shutH; sy += 5) {
        ctx.beginPath();
        ctx.moveTo(shutX, sy);
        ctx.lineTo(shutX + shutW, sy);
        ctx.stroke();
      }

      // Tire stack outside garage
      if (shop.hasTires) {
        const tx = isLeft ? width - 12 : 4;
        ctx.fillStyle = '#111827';
        ctx.fillRect(tx, height - 24, 10, 16);
        ctx.fillStyle = '#374151';
        ctx.fillRect(tx + 2, height - 20, 6, 8);
      }
    } else if (shop.hasAwning) {
      // Striped Canvas Awning projecting over the shopfront
      const awnX = 0;
      const awnY = 126;
      const awnW = width;
      const awnH = 22;

      const stripeW = 8;
      let colIdx = 0;
      for (let ax = awnX; ax < awnX + awnW; ax += stripeW) {
        ctx.fillStyle = shop.awningColors[colIdx % shop.awningColors.length];
        colIdx++;
        ctx.beginPath();
        ctx.moveTo(ax, awnY);
        ctx.lineTo(ax + stripeW, awnY);
        ctx.lineTo(ax + stripeW + (isLeft ? 4 : -4), awnY + awnH);
        ctx.lineTo(ax + (isLeft ? 4 : -4), awnY + awnH);
        ctx.closePath();
        ctx.fill();
      }
      // Scalloped bottom edge
      ctx.fillStyle = shop.awningColors[0];
      ctx.fillRect(isLeft ? awnW - 6 : 0, awnY + awnH - 2, 6, 4);
    }

    // 6. GLOWING NEON BANNER & BANGLA SIGNAGE
    this.drawNeonShopSign(ctx, width, height, shop, isLeft);
  }

  drawNeonShopSign(ctx, width, height, shop, isLeft) {
    const signX = isLeft ? 4 : 4;
    const signY = 96;
    const signW = width - 8;
    const signH = 34;

    // Slight organic neon flicker on some frames
    const flicker = (Math.sin(this.flickerTimer * 0.15 + shop.title.length) > 0.96) ? 0.4 : 1.0;

    ctx.save();

    // 1. Signboard Dark Acrylic Box Background
    ctx.fillStyle = '#050811';
    ctx.fillRect(signX, signY, signW, signH);

    // 2. Glowing Neon Border Tube
    ctx.shadowColor = shop.neonPrimary;
    ctx.shadowBlur = 10 * flicker;
    ctx.strokeStyle = shop.neonPrimary;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(signX + 1.5, signY + 1.5, signW - 3, signH - 3);

    // Inner subtle glow border
    ctx.strokeStyle = shop.neonSecondary;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(signX + 3.5, signY + 3.5, signW - 7, signH - 7);

    // 3. Primary Bangla Shop Name (Neon Lit Typography)
    ctx.font = 'bold 9px "Hind Siliguri", "Tiro Bangla", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const centerX = signX + signW / 2;
    const textY = signY + 13;

    // Neon Glow Stroke
    ctx.shadowColor = shop.neonPrimary;
    ctx.shadowBlur = 8 * flicker;
    ctx.strokeStyle = shop.neonPrimary;
    ctx.lineWidth = 2.4;
    ctx.strokeText(shop.title, centerX, textY);

    // Neon Core Pure White/Tinted Text
    ctx.shadowBlur = 2;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(shop.title, centerX, textY);

    // 4. Secondary Subtitle / Speciality Text
    ctx.font = '7px "Hind Siliguri", sans-serif';
    ctx.shadowColor = shop.neonSecondary;
    ctx.shadowBlur = 6 * flicker;
    ctx.strokeStyle = shop.neonSecondary;
    ctx.lineWidth = 1.6;
    ctx.strokeText(shop.subtitle, centerX, signY + 25);

    ctx.fillStyle = '#f8fafc';
    ctx.fillText(shop.subtitle, centerX, signY + 25);

    // 5. Specialty Neon Emblems & Icons
    this.drawShopEmblem(ctx, signX, signY, signW, signH, shop, isLeft, flicker);

    ctx.restore();
  }

  drawShopEmblem(ctx, signX, signY, signW, signH, shop, isLeft, flicker) {
    if (shop.hasGlowingCross) {
      // Pharmacy Neon Green Cross
      const cx = isLeft ? signX + signW - 8 : signX + 8;
      const cy = signY + 8;

      ctx.save();
      ctx.shadowColor = '#00ff66';
      ctx.shadowBlur = 12 * flicker;
      ctx.fillStyle = '#39ff14';
      ctx.fillRect(cx - 5, cy - 2, 10, 4);
      ctx.fillRect(cx - 2, cy - 5, 4, 10);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 4, cy - 1, 8, 2);
      ctx.fillRect(cx - 1, cy - 4, 2, 8);
      ctx.restore();
    } else if (shop.hasBarberPole) {
      // Rotating Barber Pole on Salon Wall
      const px = isLeft ? signX + signW + 2 : signX - 6;
      const py = signY + 4;
      const ph = 26;
      const pw = 6;

      ctx.save();
      ctx.fillStyle = '#111827';
      ctx.fillRect(px, py, pw, ph);

      // Helical barber stripes (red, white, blue)
      const offset = (this.flickerTimer * 1.5) % 9;
      for (let sy = py - 6; sy < py + ph + 6; sy += 9) {
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(px, sy + offset, pw, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px, sy + offset + 3, pw, 3);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(px, sy + offset + 6, pw, 3);
      }
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, pw, ph);
      ctx.restore();
    } else if (shop.icon === 'handi') {
      // Biryani Steaming Handi
      const hx = isLeft ? signX + signW - 8 : signX + 8;
      const hy = signY + signH - 8;

      ctx.save();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(hx, hy, 4, 0, Math.PI);
      ctx.fill();
      // Steam
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hx, hy - 2);
      ctx.lineTo(hx - 1, hy - 6);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawOverheadWires() {
    const ctx = this.ctx;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 1.3;

    const poleInterval = 380;
    const startY = (this.totalDistance % poleInterval) - poleInterval;

    for (let y = startY; y < this.height + poleInterval; y += poleInterval) {
      // Street Power Junction Box on building edge
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(this.buildingWidth - 4, y + 10, 8, 14);
      ctx.fillRect(this.bounds.sidewalkRight - 4, y + 15, 8, 14);

      ctx.beginPath();
      // Swagging wires across street
      ctx.moveTo(this.buildingWidth, y + 15);
      ctx.quadraticCurveTo(this.width / 2, y + 75 + this.wireJitter, this.bounds.sidewalkRight, y + 20);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(this.buildingWidth, y + 25);
      ctx.quadraticCurveTo(this.width / 2 - 35, y + 90 - this.wireJitter, this.bounds.sidewalkRight, y + 32);
      ctx.stroke();
    }
  }
}

window.GameEngine = GameEngine;
