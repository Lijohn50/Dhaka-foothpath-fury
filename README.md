# Dhaka Footpath Fury (`ফুটপাত সাফাই অভিযান`)

A satirical, retro-styled 2D top-down arcade web game set on the bustling streets of Dhaka, Bangladesh. Take control of a street motorbike, weave between three lanes of Dhaka traffic, ride up onto the sidewalks, and smash through encroaching roadside stalls to reclaim the footpaths.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack & Tools Used](#tech-stack--tools-used)
- [Architecture Overview](#architecture-overview)
- [Repository Structure](#repository-structure)
- [Module Breakdown](#module-breakdown)
- [Gameplay Mechanics & World Geometry](#gameplay-mechanics--world-geometry)
- [Controls](#controls)
- [Running Locally](#running-locally)
- [License & Credits](#license--credits)

---

## Project Overview

**Dhaka Footpath Fury** is built as a zero-dependency, pure client-side browser game. Every visual element—from the neon-lit Bangla shopfronts and overhead tangled power lines to the rickshaws, green CNGs, "Murir Tin" local buses, and street vendor stalls—is procedurally drawn on an HTML5 `<canvas>` at runtime. All sound effects and the dynamic engine rumble are synthesized in real time using the Web Audio API without any external sprite sheets or audio files.

### Core Gameplay Loop
1. **Accelerate & Steer** along a 3-lane Dhaka roadway flanked by left and right concrete sidewalks.
2. **Clear Encroaching Stalls** (`Cha er Tong`, `Fuchka Cart`, `Fruit Tokri`, `Veggie Tarp`, `Jhalmuri Stand`) to score points, build up to an **8x combo streak**, and fill the **Road Cleared** meter.
3. **Dodge Moving Traffic** (`Rickshaw`, `Green CNG`, `Dhaka Local Bus`) to preserve your **100 HP** bike health; hitting zero health triggers **Gridlock Collapse** (Game Over).
4. **Nitro Boost & Horn** (`Space`) temporarily raises top speed by 1.5x and blasts a dual-tone hydraulic horn.

---

## Tech Stack & Tools Used

| Layer | Technology / API | Purpose |
| :--- | :--- | :--- |
| **Markup & Layout** | HTML5 (`index.html`) | Game container, `<canvas id="gameCanvas">`, HUD overlay, Start & Game Over modals |
| **Styling & UI** | CSS3 (`style.css`) | Retro arcade neon theme, HUD progress bars, keycap badges, pulsing combo banner (`@keyframes pulseBanner`) |
| **Application Logic** | Vanilla JavaScript (ES6 Classes) | Modular game loop, physics, spawning, collision detection, and state management with no frameworks or build step |
| **2D Graphics** | HTML5 Canvas 2D API (`CanvasRenderingContext2D`) | Procedural rendering of buildings, Bangla neon signs, road markings, vehicles, stalls, bike, particles, and floating combat/score text |
| **Audio Synthesis** | Web Audio API (`AudioContext`) | Procedural 8-bit/arcade SFX (engine rumble, stall smash, glass clatter, hydraulic horn, combo chimes, crash, game over) |
| **Persistence** | Browser `localStorage` | Persists high score locally under the `dff_high_score` key |
| **Typography** | Google Fonts | `Press Start 2P` (arcade HUD/UI), `Tiro Bangla` & `Hind Siliguri` (Bangla title & storefront signage) |
| **Dev Server** | Python 3 `http.server` (`package.json`) | Lightweight local static file serving via `npm start` (`python3 -m http.server 8080`) |

---

## Architecture Overview

The application uses a **central coordinator pattern** (`Game` in `js/main.js`) driving a `requestAnimationFrame` loop. Scripts are loaded in dependency order in `index.html` and communicate through class instances and global singletons (`window.sounds`, `window.particles`, `window.TrafficManager`, `window.Game`).

```mermaid
flowchart TD
    HTML["index.html + style.css<br/>(DOM Overlays, HUD, Canvas)"] --> MAIN["Game (js/main.js)<br/>State Machine, Input, RAF Loop, localStorage"]

    MAIN -->|updates & renders| ENGINE["GameEngine (js/engine.js)<br/>680x780 Canvas, Road, Sidewalks,<br/>Bangla Shopfronts, Overhead Wires"]
    MAIN -->|physics & hitbox| PLAYER["PlayerBike (js/player.js)<br/>Acceleration, Steering, Boost, HP"]
    MAIN -->|spawns & AABB checks| VENDOR["VendorManager (js/vendors.js)<br/>5 Encroaching Stall Types"]
    MAIN -->|spawns & AABB checks| TRAFFIC["TrafficManager (js/traffic.js)<br/>3-Lane Vehicles"]
    MAIN -->|triggers FX| FX["ParticleSystem (js/effects.js)<br/>Debris, Exhaust, Floating Text"]
    MAIN -->|triggers SFX| AUDIO["SoundEngine (js/audio.js)<br/>Procedural Web Audio Synth"]

    PLAYER -->|exhaust & engine pitch| FX
    PLAYER -->|horn & crash SFX| AUDIO
```

### Script Load Order (`index.html`)
1. `js/audio.js` — initializes `window.sounds`
2. `js/effects.js` — initializes `window.particles`
3. `js/vendors.js` — exposes `window.VendorManager`
4. `js/traffic.js` — exposes `window.TrafficManager`
5. `js/player.js` — exposes `window.PlayerBike`
6. `js/engine.js` — exposes `window.GameEngine`
7. `js/main.js` — waits for `DOMContentLoaded`, instantiates `window.game = new Game()`, and starts `loop()`

---

## Repository Structure

```text
dhaka-footpath-fury/
├── index.html        # Entry point, canvas element, HUD, start & game-over screens
├── style.css         # Retro neon arcade styling and modal/HUD layout
├── package.json      # Project metadata and `npm start` local HTTP server script
├── CODEX_TASK.md     # Collaboration spec used for implementing js/traffic.js
├── README.md         # Project documentation and architecture report
└── js/
    ├── main.js       # Game controller, state machine (MENU/PLAYING/GAMEOVER), loop & HUD sync
    ├── engine.js     # Scenery & road renderer (lanes, curbs, sidewalks, 8 Bangla shop types, wires)
    ├── player.js     # Player motorbike physics, boost/horn cooldowns, damage & procedural sprite
    ├── vendors.js    # Sidewalk/curb-spilling stall spawner, AABB collision & stall artwork
    ├── traffic.js    # 3-lane traffic spawner, movement, AABB collision & vehicle artwork
    ├── effects.js    # Particle debris/smoke emitter and floating score/damage text
    └── audio.js      # Zero-asset Web Audio API synthesizer
```

---

## Module Breakdown

### 1. `js/main.js` — `Game`
- **State Machine:** Manages `'MENU'`, `'PLAYING'`, and `'GAMEOVER'` states and toggles the `#startScreen`, `#hud`, and `#gameOverScreen` DOM overlays.
- **Game Loop (`loop()`):** Runs `update()` and `render()` every animation frame via `requestAnimationFrame`.
- **Collision & Scoring:**
  - Checks `TrafficManager.checkCollision(playerHitbox)`: applies damage, triggers `1`-second invulnerability, resets combo to `x1`, spawns red floating HP text, and ends the run if `health <= 0`.
  - Checks `VendorManager.checkCollision(playerHitbox)`: awards `stallHit.points * combo`, increments `roadClearancePercent` by `1.8%` (capped at `100%`), refreshes a `160`-frame combo decay timer, and escalates the multiplier up to `x8`.
- **HUD Synchronization (`updateHUD()`):** Updates score, streak (`DHAKA RUSH` at `x3+`, `MEGA FOOTPATH RUSH` at `x6+`), clearance bar, health bar, and speedometer (`player.speed * 6.5` km/h).

### 2. `js/engine.js` — `GameEngine`
- **Canvas Dimensions:** Fixed `680 × 780` viewport.
- **World Bounds:**
  - Left & Right Buildings: `72px` wide each (`0–72` and `608–680`)
  - Left & Right Sidewalks: `68px` wide each (`72–140` and `540–608`)
  - 3-Lane Roadway: `400px` wide (`140–540`)
- **Procedural Dhaka Scenery:**
  - Concrete tiled sidewalks, yellow-and-black striped curbs, asphalt seams, and dashed yellow lane dividers.
  - **8 Alternating Commercial Shopfronts** (`220px` per block) with upper-story windows, veranda grilles, AC compressor units, corrugated shutters or striped awnings, glowing flickering neon Bangla signs, and emblems (barber pole, pharmacy cross, steaming biryani handi):
    - `নিউ হেয়ার কাট সেলুন` (Salon)
    - `ভাই ভাই মোটরস` (Motorcycle Workshop)
    - `জননী জেনারেল স্টোর` (Grocery & Confectionery)
    - `মা ফার্মেসী` (24-Hour Pharmacy)
    - `হাজী নান্না বিরিয়ানি` (Biryani House)
    - `ডিজিটাল টেলিকম` (bKash / Nagad / Flexiload)
    - `বনফুল সুইটস` (Sweets & Bakery)
    - `রাজধানী টি স্টল` (Tea Stall)
  - Swaying overhead power cables with street junction boxes every `380px`.

### 3. `js/player.js` — `PlayerBike`
- **Physics:** Smooth acceleration (`0.35`), braking (`0.5`), rolling friction (`0.12`), speed-dependent steering (`turnSpeed = 4.8`), and lean tilt animation.
- **Surface Modifiers:** Riding on either footpath (`x < roadLeft || x > roadRight`) caps top speed to `0.85 * maxSpeed` and adds subtle vertical rumble; Nitro Boost sets top speed to `1.5 * maxSpeed` for `80` frames with a `220`-frame cooldown.
- **Health & Hitbox:** `28 × 54` hitbox, `100` max HP, `60`-frame post-hit invulnerability with speed stagger (`speed * 0.4`).
- **Rendering:** Top-down red street racer (cyan during boost) with dynamic headlight cone, handlebars, yellow helmet, and boost flame.

### 4. `js/vendors.js` — `VendorManager`
- **Spawning:** Spawns stalls along left/right sidewalks every `75` units of forward distance, with randomized illegal encroachment spilling onto the roadway (highlighted with a red outline when overlapping the road).
- **Stall Catalog:**

  | Type | Display Name | Size (`W × H`) | Base Points |
  | :--- | :--- | :---: | :---: |
  | `fuchka` | `FUCHKA CART!` | `42 × 42` | `300` |
  | `tea` | `CHA ER TONG!` | `46 × 38` | `250` |
  | `vegetable` | `VEGGIE TARP!` | `48 × 36` | `220` |
  | `fruit` | `FRUIT TOKRI!` | `38 × 34` | `180` |
  | `jhalmuri` | `JHALMURI STAND!` | `32 × 32` | `150` |

- **Destruction:** Marks hit stalls as `destroyed`, increments `totalStallsCleared`, and renders a crushed ground smudge while `ParticleSystem` spawns type-specific debris.

### 5. `js/traffic.js` — `TrafficManager`
- **3-Lane Spawning:** Computes lane centers across the `400px` road and filters out occupied lanes at `y = -130` with a `32px` vertical clearance buffer so vehicles do not overlap on spawn.
- **Relative Motion:** Updates each vehicle every frame by `v.y += playerSpeed - v.speed`.
- **Vehicle Catalog:**

  | Type | Name | Size (`W × H`) | Speed | Collision Damage |
  | :--- | :--- | :---: | :---: | :---: |
  | `rickshaw` | `Rickshaw` | `28 × 48` | `2.2` | `15 HP` |
  | `cng` | `Green CNG` | `34 × 52` | `5.5` | `25 HP` |
  | `bus` | `Dhaka Local Bus` | `54 × 115` | `4.0` | `45 HP` |

### 6. `js/effects.js` — `ParticleSystem` (`window.particles`)
- **Debris Bursts:** Type-aware particles on stall smash (e.g., tea/copper/cups for `tea`, golden puffs/tamarind splash/glass shards for `fuchka`, colorful produce for `fruit` and `vegetable`).
- **Exhaust Trail:** Grey smoke during normal riding and cyan glow particles during Nitro Boost.
- **Floating Text:** Outlined pixel-font popups for score gains and traffic collision damage.

### 7. `js/audio.js` — `SoundEngine` (`window.sounds`)
- **Engine Loop:** Continuous `sawtooth` oscillator routed through a `320 Hz` low-pass filter, scaling frequency (`45 Hz` to `170 Hz`) and gain dynamically with `speedRatio`.
- **One-Shot SFX:** Filtered white-noise impact + triangle-wave glass clatter (`playVendorSmash`), dual-oscillator `440 Hz + 554.37 Hz` horn (`playHorn`), pitch-escalating sine combo chimes (`playComboChime`), square-wave crash (`playTrafficCrash`), rickshaw bell (`playRickshawBell`), and game-over sweep (`playGameOver`).
- **Audio Toggle:** Controlled live from the start screen checkbox (`#soundToggle`).

---

## Controls

| Key(s) | Action |
| :--- | :--- |
| `W` / `▲` | Accelerate / Gas |
| `S` / `▼` | Brake / Reverse |
| `A` / `D` or `◀` / `▶` | Steer across road lanes and sidewalks |
| `Space` | Activate Nitro Boost & sound Dhaka Horn |

---

## Running Locally

Because the game uses plain HTML, CSS, and JavaScript, any static web server works (no `npm install` or build step required):

```bash
# Using npm script (runs python3 -m http.server 8080)
npm start

# Or directly with Python
python3 -m http.server 8080
```

Then open **http://localhost:8080** in your browser.

---

## License & Credits

- **License:** MIT (`package.json`)
- **Authors:** Antigravity & Codex
