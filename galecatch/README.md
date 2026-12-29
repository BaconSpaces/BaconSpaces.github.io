# Gale Catch

By Bacon_Space

## How To Play
Open `index.html` (or host the folder on GitHub Pages). F11 for fullscreen.

## Global leaderboard (everyone can see)

Scores are shared with free [dreamlo](https://dreamlo.com) — made for games, works on github.io.

### Setup (no npm, no account)
1. Open https://dreamlo.com and create a leaderboard (no signup).
2. Copy your **Public Code** and **Private Code**.
3. Edit `config.js` (sits next to `index.html`):

```js
window.GALE_LEADERBOARD = {
  publicCode: "paste-public-code-here",
  privateCode: "paste-private-code-here",
};
```

4. Upload **both** `index.html` and `config.js` to your GitHub Pages folder.

Until codes are set, the board is local per device. After setup, every landing syncs and all players see the same top scores.

## Controls
Space thrust · WASD/arrows tilt · hold C top view · Esc menu · Enter continue

## Credits
NASA 3D Resources (not affiliated). Kenney CC0 — https://kenney.nl/
