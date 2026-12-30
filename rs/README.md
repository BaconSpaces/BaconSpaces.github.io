# REARVIEW SUMMER
Every mile is a memory.

## Run locally (Node 18+)
    npm install
    npm run dev

## Deploy to GitHub Pages
1. Push this folder to a GitHub repo.
2. `npm run deploy` (builds and pushes `dist` to the `gh-pages` branch).
3. In Settings > Pages, choose "Deploy from a branch" and pick `gh-pages`.

Paths are relative (`base: './'`), so any repo name works.

## 3D models (downloaded automatically)
`npm run dev` and `npm run deploy` fetch these CC0 GLB files into `public/models/`. If a download fails, save them there by hand.
- https://mint.gg/free-3d-models/sport-hatchback (Kenney)
- https://mint.gg/free-3d-models/low-poly-autumn-oak-tree (Kenney)
- https://mint.gg/free-3d-models/low-poly-game-pine-tree (Kenney)

## On the road
Dodge oncoming cars, slow beside hitchhikers to make choices, and press Space for turbo. `public/models/npc.glb` is the hitchhiker.

## Quests
Smash crates for loot, finish four side quests for XP and turbos, and press R to rewind time (three per trip).

## Controls
A/D or arrows steer, W speeds up, S slows down. A keyboard is needed.
