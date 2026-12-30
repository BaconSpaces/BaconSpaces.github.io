// Pure HTML5 2D Canvas pseudo-3D arcade racer (no WebGL/Three.js)
import { MEMORIES } from './memories.js';
import { RIDERS } from './riders.js';
import { RAMPS, PADS } from './App.jsx';

export const ROAD_END = 1800;
export const nodeAt = (i) => ({ x: [-3, 2, 0, 3, -2][i % 5], z: -(120 + i * 140) });

const W = 480, H = 270;
const lerp = (a, b, t) => a + (b - a) * t;
const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const fogColor = (hex, fogHex, f) => {
  const [r1, g1, b1] = hexRgb(hex), [r2, g2, b2] = hexRgb(fogHex);
  const t = Math.max(0, Math.min(1, f));
  return `rgb(${Math.round(lerp(r1, r2, t))},${Math.round(lerp(g1, g2, t))},${Math.round(lerp(b1, b2, t))})`;
};

export function createScene(canvas) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  return {
    draw(game, time) {
      const dusk = Math.min(1, -game.z / ROAD_END);
      const fogHex = dusk > 0.5 ? '#26143d' : '#c65f6b';
      const camX = game.state === 'title' ? Math.sin(time / 5) * 2.5 : game.x * 0.65;
      const camZ = game.state === 'title' ? game.z + 6 : game.z + 6;
      const camY = game.state === 'title' ? 2.4 : 2.8 + (game.y || 0) * 0.35;
      const fov = game.boost > 0 ? 185 : 220; // compress vertical FOV during turbo
      const tilt = game.state === 'drive' ? -game.vx * 0.008 : 0;
      const horizonY = H * 0.44;

      ctx.save();
      ctx.clearRect(0, 0, W, H);

      // Subtle horizon tilt when steering
      ctx.translate(W / 2, horizonY);
      ctx.rotate(tilt);
      ctx.translate(-W / 2, -horizonY);

      // 1. Sunset Sky Gradient
      const sky = ctx.createLinearGradient(0, -40, 0, horizonY + 20);
      sky.addColorStop(0, dusk > 0.5 ? '#0b0820' : '#1f1650');
      sky.addColorStop(0.55, dusk > 0.5 ? '#3a184a' : '#8a325c');
      sky.addColorStop(1, dusk > 0.5 ? '#752b54' : '#ff9a5a');
      ctx.fillStyle = sky;
      ctx.fillRect(-40, -40, W + 80, horizonY + 60);

      // Ringed planet & moon
      ctx.fillStyle = '#e2779b';
      ctx.beginPath(); ctx.arc(W * 0.22, H * 0.16, 18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd6a0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(W * 0.22, H * 0.16, 30, 7, 0.25, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#8ff0e0';
      ctx.beginPath(); ctx.arc(W * 0.78, H * 0.14, 7, 0, Math.PI * 2); ctx.fill();

      // Layered mountains
      ['#2a1740', '#56244f', '#93395a'].forEach((col, row) => {
        ctx.fillStyle = fogColor(col, fogHex, dusk * 0.4);
        ctx.beginPath();
        ctx.moveTo(-40, horizonY + 10);
        for (let x = -40; x <= W + 60; x += 36) {
          const h = 14 + row * 8 + ((Math.abs(x * 7 + row * 13)) % 18);
          ctx.lineTo(x + 18, horizonY - h);
          ctx.lineTo(x + 36, horizonY + 10);
        }
        ctx.fill();
      });

      // 2. Ground & Road Strips (painter's algorithm back-to-front)
      const segs = 48, segLen = 3.5;
      const startZ = Math.floor(camZ / segLen) * segLen;
      const proj = (wx, wy, wz) => {
        const dz = camZ - wz;
        if (dz <= 0.5) return null;
        const s = fov / dz;
        return { x: W / 2 + (wx - camX) * s, y: horizonY + (camY - wy) * s, s, dz };
      };

      for (let i = segs; i >= 1; i--) {
        const z1 = startZ - i * segLen, z2 = z1 + segLen;
        const p1 = proj(0, 0, z1), p2 = proj(0, 0, z2);
        if (!p1 || !p2) continue;
        const f = Math.min(1, p1.dz / 155);
        const stripe = Math.floor(z1 / segLen) % 2 === 0;
        ctx.fillStyle = fogColor(stripe ? '#3d5a45' : '#35503d', fogHex, f);
        ctx.fillRect(-40, p1.y, W + 80, Math.max(1, p2.y - p1.y + 1));

        // Road quad
        const rw1 = 5.2 * p1.s, rw2 = 5.2 * p2.s;
        ctx.fillStyle = fogColor(stripe ? '#332b3d' : '#2c2436', fogHex, f);
        ctx.beginPath();
        ctx.moveTo(p1.x - rw1, p1.y); ctx.lineTo(p1.x + rw1, p1.y);
        ctx.lineTo(p2.x + rw2, p2.y + 1); ctx.lineTo(p2.x - rw2, p2.y + 1);
        ctx.fill();

        // Center dashed line
        if (stripe) {
          ctx.fillStyle = fogColor('#ffd58a', fogHex, f);
          ctx.fillRect(p1.x - 0.14 * p1.s, p1.y, Math.max(1, 0.28 * p1.s), Math.max(1, p2.y - p1.y));
        }
      }

      // 3. Collectibles, Props & Traffic sorted back-to-front
      const drawList = [];
      const pushObj = (wx, wy, wz, drawFn) => {
        const p = proj(wx, wy, wz);
        if (p && p.dz < 160) drawList.push({ dz: p.dz, p, f: Math.min(1, p.dz / 155), drawFn });
      };

      // Roadside trees
      for (let i = 0; i < 160; i++) {
        const wz = -i * 12;
        if (Math.abs(camZ - wz) > 160) continue;
        const side = i % 2 ? 1 : -1;
        const wx = side * (8.5 + ((i * 7) % 10));
        pushObj(wx, 0, wz, (p, f) => {
          const w = 1.6 * p.s, h = 3.2 * p.s;
          ctx.fillStyle = 'rgba(10,5,20,0.35)';
          ctx.beginPath(); ctx.ellipse(p.x, p.y, w * 0.6, w * 0.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = fogColor('#5b3a29', fogHex, f);
          ctx.fillRect(p.x - w * 0.14, p.y - h * 0.45, w * 0.28, h * 0.45);
          ctx.fillStyle = fogColor(i % 3 ? '#d4743b' : '#4a8f63', fogHex, f);
          ctx.beginPath(); ctx.moveTo(p.x, p.y - h); ctx.lineTo(p.x - w * 0.6, p.y - h * 0.35); ctx.lineTo(p.x + w * 0.6, p.y - h * 0.35); ctx.fill();
        });
      }

      // Speed pads & Jump ramps
      PADS.forEach((pad) => pushObj(pad.x, 0, pad.z, (p, f) => {
        ctx.fillStyle = fogColor('#5ff2ff', fogHex, f * 0.5);
        ctx.fillRect(p.x - 1.1 * p.s, p.y - 0.15 * p.s, 2.2 * p.s, Math.max(2, 0.3 * p.s));
      }));
      RAMPS.forEach((r) => pushObj(r.x, 0, r.z, (p, f) => {
        const w = 1.3 * p.s, h = 0.7 * p.s;
        ctx.fillStyle = fogColor('#ff6f61', fogHex, f * 0.5);
        ctx.beginPath(); ctx.moveTo(p.x - w, p.y); ctx.lineTo(p.x + w, p.y); ctx.lineTo(p.x + w * 0.8, p.y - h); ctx.lineTo(p.x - w * 0.8, p.y - h); ctx.fill();
      }));

      // Crates
      game.crates.forEach((c) => {
        if (c.hit) return;
        pushObj(c.x, 0, c.z, (p, f) => {
          const s = 1.2 * p.s;
          ctx.fillStyle = 'rgba(10,5,20,0.4)';
          ctx.beginPath(); ctx.ellipse(p.x, p.y, s * 0.6, s * 0.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = fogColor('#d9822b', fogHex, f);
          ctx.fillRect(p.x - s / 2, p.y - s, s, s);
          ctx.fillStyle = fogColor('#5ff2ff', fogHex, f * 0.4);
          ctx.fillRect(p.x - s / 2, p.y - s * 0.6, s, Math.max(1, s * 0.2));
        });
      });

      // Memories
      MEMORIES.forEach((m, i) => {
        if (game.got.includes(i)) return;
        const n = nodeAt(i);
        pushObj(n.x, 1.3 + Math.sin(time * 3 + i) * 0.25, n.z, (p, f) => {
          const s = 1.0 * p.s;
          ctx.fillStyle = 'rgba(10,5,20,0.35)';
          ctx.beginPath(); ctx.ellipse(p.x, p.y + 1.3 * p.s, s * 0.5, s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = fogColor('#fff6e5', fogHex, f * 0.3);
          ctx.fillRect(p.x - s * 0.45, p.y - s * 0.55, s * 0.9, s * 1.1);
          ctx.fillStyle = m[2];
          ctx.fillRect(p.x - s * 0.35, p.y - s * 0.45, s * 0.7, s * 0.65);
        });
      });

      // Hitchhikers
      RIDERS.forEach((r, i) => {
        if (game.met.includes(i)) return;
        pushObj(r.x, 0, r.z, (p, f) => {
          const s = 1.1 * p.s;
          ctx.fillStyle = 'rgba(10,5,20,0.4)';
          ctx.beginPath(); ctx.ellipse(p.x, p.y, s * 0.5, s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = fogColor(r.color, fogHex, f);
          ctx.fillRect(p.x - s * 0.3, p.y - s * 1.4, s * 0.6, s * 1.4);
        });
      });

      // Oncoming traffic
      game.traffic.forEach((c) => {
        if (c.hit) return;
        pushObj(c.x, 0, c.z, (p, f) => {
          const w = 1.8 * p.s, h = 1.1 * p.s;
          ctx.fillStyle = 'rgba(10,5,20,0.45)';
          ctx.beginPath(); ctx.ellipse(p.x, p.y, w * 0.6, w * 0.18, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = fogColor('#3a3552', fogHex, f);
          ctx.fillRect(p.x - w / 2, p.y - h, w, h);
          ctx.fillStyle = '#fff3c4';
          ctx.fillRect(p.x - w * 0.38, p.y - h * 0.45, w * 0.18, h * 0.2);
          ctx.fillRect(p.x + w * 0.2, p.y - h * 0.45, w * 0.18, h * 0.2);
        });
      });

      drawList.sort((a, b) => b.dz - a.dz).forEach((o) => o.drawFn(o.p, o.f));

      // 4. Player Car + Drop Shadow
      const cp = proj(game.x, game.y || 0, game.z);
      const sp = proj(game.x, 0, game.z);
      if (sp) {
        ctx.fillStyle = 'rgba(10,5,20,0.48)';
        ctx.beginPath(); ctx.ellipse(sp.x, sp.y + 4, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (cp) {
        ctx.save();
        ctx.translate(cp.x, cp.y - 10);
        ctx.rotate(-game.vx * 0.015);
        ctx.fillStyle = '#e0483e';
        ctx.fillRect(-30, -16, 60, 22);
        ctx.fillStyle = '#f6e2c4';
        ctx.fillRect(-20, -28, 40, 14);
        ctx.fillStyle = '#ff3b30';
        ctx.fillRect(-26, -10, 10, 5);
        ctx.fillRect(16, -10, 10, 5);
        ctx.restore();
      }

      ctx.restore();

      // 5. Radial white speed lines during Turbo
      if (game.boost > 0) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + time * 8;
          const r1 = 110 + (i % 3) * 20, r2 = 260;
          ctx.beginPath();
          ctx.moveTo(W / 2 + Math.cos(a) * r1, H / 2 + Math.sin(a) * r1);
          ctx.lineTo(W / 2 + Math.cos(a) * r2, H / 2 + Math.sin(a) * r2);
          ctx.stroke();
        }
      }
    },
    dispose: () => {},
  };
}
