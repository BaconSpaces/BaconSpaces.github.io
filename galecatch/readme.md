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


## IP-linked global leaderboard (cross-device)

For a shared identity across browsers/devices, deploy the included `leaderboard-worker/` backend. GitHub Pages is static and cannot securely read visitor IP addresses or protect a database credential, so the IP association is performed server-side.

1. Create a Cloudflare D1 database named `gale-catch-leaderboard`.
2. Run `leaderboard-worker/schema.sql` against that database.
3. Put the database ID into `leaderboard-worker/wrangler.toml`.
4. Deploy the Worker with Wrangler. Bind the D1 database as `DB`.
5. Set the Worker secret `IP_HASH_SECRET` to a long random value (for example, `wrangler secret put IP_HASH_SECRET`).
6. Keep `ALLOWED_ORIGIN` set to your actual GitHub Pages origin.
7. Set `apiBase` in both `config.js` copies to the deployed Worker URL, for example `https://gale-catch-leaderboard.YOUR-SUBDOMAIN.workers.dev`.
8. Upload the root `index.html` and `config.js` to GitHub Pages.

The Worker uses Cloudflare's `CF-Connecting-IP` header and stores only an HMAC-SHA256 hash of the IP, never the raw IP. A deterministic pilot name is assigned to each public IP, and the highest score for that IP is retained. People sharing one public IP (home Wi-Fi, school, workplace, carrier NAT) share one pilot identity. VPNs, mobile-network changes and dynamic IP changes can create a different identity. IP-based identity is not proof of a person's identity and should not be used for account security.

Until `apiBase` is configured, the game keeps its existing local/Dreamlo fallback behaviour. The IP-linked mode is not active just because the Worker files are present.

### Security note
The legacy Dreamlo private code is present in the existing client-side config, where every visitor can read it. Treat it as exposed and rotate/revoke it in Dreamlo before continuing to use that board. The Worker mode does not need Dreamlo codes.


## Build the updated browser bundle

The editable source has been updated. After extracting the ZIP, run these commands from the `source` folder:

```bash
npm install
npm run build
```

Then copy `source/index.html` over the root `index.html` before publishing. Keep the root `config.js` beside it. The prebuilt root `index.html` in this package is the original bundle because this build environment could not complete npm dependency installation; the new source changes will take effect after the build above.
