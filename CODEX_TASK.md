# Task for Codex: Implement `js/traffic.js` for "Dhaka Footpath Fury"

### Project Context
We are collaborating on a web-based arcade game: **Dhaka Footpath Fury** (`/home/lee/dhaka-footpath-fury`).
Antigravity has scaffolded the canvas engine (`engine.js`), player bike physics (`player.js`), sound synthesizer (`audio.js`), particles (`effects.js`), vendor stall mechanics (`vendors.js`), and game loop (`main.js`).

### Your Task
Implement `/home/lee/dhaka-footpath-fury/js/traffic.js`.
It must define `class TrafficManager` and expose `window.TrafficManager = TrafficManager`.

### Specification for `TrafficManager`:

1. **Constructor & Reset**:
   ```javascript
   constructor(bounds) {
     this.bounds = bounds;
     this.vehicles = [];
     this.spawnTimer = 0;
   }
   reset() { ... }
   ```

2. **Vehicle Types**:
   - `'rickshaw'`:
     - Dimensions: `width: 28`, `height: 48`
     - Speed: ~2.2 (slow)
     - Damage to bike: 15
     - Name: `'Rickshaw'`
     - Visuals: 3 wheels (1 front, 2 back), seat cushion, passenger canopy hood with colorful patterns.
   - `'cng'`:
     - Dimensions: `width: 34`, `height: 52`
     - Speed: ~5.5 (moderate)
     - Damage to bike: 25
     - Name: `'Green CNG'`
     - Visuals: Auto-rickshaw shape, dark green body, yellow roof, windshield, side wire mesh.
   - `'bus'`:
     - Dimensions: `width: 54`, `height: 115`
     - Speed: ~4.0 (heavy obstacle)
     - Damage to bike: 45
     - Name: `'Dhaka Local Bus'`
     - Visuals: Long multi-colored bus ("Murir Tin" style), headlights, front bumper grill, passenger windows.

3. **Spawning & Movement (`update(playerSpeed, bounds)`)**:
   - The road has 3 lanes within `bounds.roadLeft` and `bounds.roadRight`.
   - Calculate lane centers: `laneWidth = (bounds.roadRight - bounds.roadLeft) / 3`.
   - Periodically spawn vehicles at `y = -130` moving in one of the 3 lanes.
   - Update each vehicle position:
     `v.y += (playerSpeed - v.speed);`
   - Remove vehicles if `v.y > 900` or `v.y < -180`.

4. **Collision Detection (`checkCollision(hitbox)`)**:
   - AABB bounding box collision against player hitbox `{x, y, w, h}`.
   - Return `{ damage: v.damage, name: v.name, x: v.x, y: v.y }` on hit, or `null`.

5. **Rendering (`draw(ctx)`)**:
   - Draw drop shadow.
   - Draw vehicle body, wheels, details, and headlights for each type.

6. **Export**:
   `window.TrafficManager = TrafficManager;`
