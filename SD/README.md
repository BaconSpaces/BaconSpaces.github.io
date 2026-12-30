# STELLAR DRIFT — Hyperlane Runner

A fast-paced, browser-based space runner where you navigate a hyperlane, dodge debris, and collect energy cells to overcharge your engine.

## 🎮 Overview

**STELLAR DRIFT** is a free, browser-based arcade game built with HTML5 Canvas. Pilot your ship down a glowing hyperlane, steer left and right, thrust forward, and reverse when needed. Dodge procedurally generated asteroid obstacles, grab pulsing energy cells to fill your boost bar, and race for the longest range in light-years (LY). The game features a neon sci-fi aesthetic with a twinkling starfield, particle trails, screen shake on impact, and a persistent high score.

## ✨ Features

- **Canvas-Based Gameplay**: Smooth 60fps rendering with HTML5 Canvas
- **Procedural Obstacles**: Randomly generated multi-sided asteroids with unique shapes and rotation
- **Energy Cell Pickups**: Collect glowing orbs to fill the boost bar and overcharge your engine
- **Boost System**: Fill the boost bar to increase max speed, acceleration, and particle output
- **Particle Effects**: Engine trails and explosion bursts on crash
- **Screen Shake**: Impact feedback when you collide
- **Parallax Starfield**: Three-layer scrolling star background
- **HUD**: Live velocity (WU), range (LY), cells collected, and boost bar
- **High Score**: Best range tracked in-session and displayed in the HUD
- **Start & Game-Over Overlays**: Launch/relaunch screens with final stats
- **Auto-Scaling Stage**: The entire stage scales to fit any viewport
- **Neon Sci-Fi Aesthetic**: Orbitron and Rajdhani fonts, cyan/magenta/gold palette, glow effects

## 🚀 Getting Started

### Play Locally

1. Download the `index.html` file (or the provided `.txt` file and rename it to `.html`)
2. Open it in any modern web browser (Chrome, Firefox, Safari, Edge)
3. Click **LAUNCH** and start drifting!

### No Installation Required

The game requires no build tools, dependencies, or server setup. Simply open the HTML file and play.

## 📱 Compatibility

- **Desktop**: Chrome, Firefox, Safari, Edge (keyboard required)
- **Mobile**: Touch controls are not implemented — keyboard required
- **Viewport**: Auto-scales the stage to fit `96%` of the viewport width and height
- **Fonts**: Loaded from Google Fonts (Orbitron, Rajdhani) — requires internet connection for the intended look

## 🎯 Controls

| Action | Keys |
|--------|------|
| Thrust forward | `↑` or `W` |
| Steer left | `←` or `A` |
| Steer right | `→` or `D` |
| Reverse | `↓` or `S` |
| Launch / Relaunch | Click the button |

> ⚠️ Steering only works while the ship is moving (`|speed| > 1`). The ship is clamped to the hyperlane boundaries.

## 🛠️ Technical Details

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![Canvas](https://img.shields.io/badge/Canvas-2D-FF6B6B?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Single File](https://img.shields.io/badge/Architecture-Single%20File-blue?style=for-the-badge)
![60 FPS](https://img.shields.io/badge/Render-60%20FPS-green?style=for-the-badge)
![Google Fonts](https://img.shields.io/badge/Fonts-Google%20Fonts-4285F4?style=for-the-badge&logo=googlefonts&logoColor=white)
![Arcade](https://img.shields.io/badge/Genre-Arcade-orange?style=for-the-badge)

| Property | Value |
|----------|-------|
| Language | HTML5, CSS3, JavaScript |
| Architecture | Single-file |
| Rendering | HTML5 Canvas 2D (`800 × 600`) |
| Game Loop | `requestAnimationFrame` |
| Lane Width | 380 px (centered) |
| Max Speed | 18 (normal) / 26 (boost) |
| Boost Duration | ~100% bar, drains at 0.35/frame |
| Obstacle Spawn | 550–1050 ms (speed-dependent) |
| Orb Spawn | 2600–4400 ms |
| Star Layers | 3 (40 stars each) |
| High Score | In-session only (not persisted) |
| Fonts | Orbitron (500/700/900), Rajdhani (500/600) via Google Fonts |
| Viewport | Auto-scaled stage, `96%` max |
| Encoding | UTF-8 |

## 🎴 Gameplay at a Glance

| Element | Behavior |
|---------|----------|
| **Ship** | Moves forward with thrust, steers left/right while moving, reverses with down key |
| **Obstacles** | Procedurally shaped asteroids spawn at the top and fall down; collision ends the game |
| **Energy Cells** | Glowing cyan orbs that grant +1 cell and +34% boost on pickup |
| **Boost** | Increases max speed, acceleration, and score multiplier; drains over time |
| **Range (LY)** | `distance / 10` — the primary score metric |
| **Crash** | Explosion burst, screen shake, game-over overlay with final range and cells |
| **Best Range** | Tracked in-session; displays "NEW BEST RANGE" when beaten |

---

**Enjoy the drift!** 🚀✨