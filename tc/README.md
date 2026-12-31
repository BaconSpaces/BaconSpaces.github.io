# Tidewire Courier

A 3D hovercraft courier and stunt game across a coastal archipelago, built with Three.js.

![Tidewire Courier](assets/icon-512.png)

## How to play

Fly to the green beam to collect an energy core, then deliver it to the gold beam.

| Action | Keys |
| --- | --- |
| Fly | WASD or arrow keys |
| Boost | Shift |
| Jump | Space |
| Spin in the air | Q / E |

| Stunt | Points |
| --- | --- |
| Delivery | 500 |
| Sky-ring | 100 |
| Each full mid-air spin | 250 |

Sky-rings also refill boost, and orange pads speed you up.

## Files

- `index.html`, `css/style.css`: page and HUD
- `js/main.js`: game
- `js/discordAuth.js`: Discord login
- `assets/`: icons

## Setup

1. Push these files to your repository and turn on GitHub Pages.
2. In the Discord Developer Portal, under OAuth2, add `https://baconspaces.github.io/tc/` as a redirect.

No client secret is needed. Never commit one.

## Admin menu

The menu appears only for the Discord user `bacon_space`. The buttons run in the browser, so they are not secure against someone editing the code.
