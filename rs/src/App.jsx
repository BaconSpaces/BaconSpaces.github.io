import { useEffect, useRef, useState } from 'react';
import { MEMORIES } from './memories.js';
import { award } from './badges.js';
import { QUESTS, LOOT, makeCrates } from './quests.js';
import { RIDERS, makeTraffic } from './riders.js';
import { createScene, nodeAt, ROAD_END } from './scene.js';
import { startAudio, setMuted, setEngine, chime } from './audio.js';

const SUMMER = 100; // seconds of daylight
const fresh = (state) => ({ state, x: 0, z: 0, vx: 0, speed: 0, time: SUMMER, got: [], flash: null, flashT: 0,
  met: [], talk: null, turbos: 0, boost: 0, msg: '', msgT: 0, traffic: makeTraffic(),
  crates: makeCrates(), close: 0, xp: 0, done: [], rewinds: 3 });
const say = (g, msg) => { g.msg = msg; g.msgT = 3; };

// Advance the trip by dt seconds
function step(g, keys, dt) {
  const has = (...k) => k.some((key) => keys.has(key));
  const steer = has('arrowright', 'd') - has('arrowleft', 'a');
  if (has(' ') && g.turbos && g.boost <= 0) { g.turbos--; g.boost = 3; }
  g.boost -= dt; g.msgT -= dt;
  const target = g.boost > 0 ? 55 : has('arrowup', 'w') ? 34 : has('arrowdown', 's') ? 8 : 20;
  g.speed += (target - g.speed) * Math.min(1, dt * 1.5);
  g.vx += (steer * 9 - g.vx) * Math.min(1, dt * 7); // eased steering
  g.x = Math.max(-4, Math.min(4, g.x + g.vx * dt));
  g.z -= g.speed * dt; g.time -= dt; g.flashT -= dt;
  MEMORIES.forEach((_, i) => {
    const n = nodeAt(i);
    if (!g.got.includes(i) && Math.abs(g.z - n.z) < 1.8 && Math.abs(g.x - n.x) < 1.7) {
      g.got.push(i); g.flash = i; g.flashT = 3.5; chime(i);
    }
  });
  g.traffic.forEach((c) => {
    if (c.hit || Math.abs(c.z - g.z) > 160) return;
    c.z += 12 * dt;
    if (!c.near && c.z > g.z && Math.abs(c.x - g.x) < 3.2) { c.near = true; g.close++; say(g, 'Close one!'); }
    if (Math.abs(c.z - g.z) < 3 && Math.abs(c.x - g.x) < 1.8) { c.hit = true; g.time -= 6; g.speed = 4; say(g, 'Crunch! -6 seconds'); }
  });
  g.crates.forEach((c) => {
    if (c.hit || Math.abs(c.z - g.z) > 1.8 || Math.abs(c.x - g.x) > 1.6) return;
    c.hit = true;
    const roll = Math.random(), [tier, color, item, xp] = LOOT[roll < 0.55 ? 0 : roll < 0.83 ? 1 : roll < 0.96 ? 2 : 3];
    g.xp += xp; say(g, `${tier}: ${item} +${xp} XP`); g.tint = color; chime(tier.length);
  });
  QUESTS.forEach((q, i) => {
    if (g.done.includes(i) || q.count(g) < q.goal) return;
    g.done.push(i); g.xp += q.xp; g.turbos++; g.tint = '#ffd54f'; say(g, `Quest complete: ${q.name} +${q.xp} XP, +1 turbo`);
  });
  RIDERS.forEach((r, i) => {
    if (g.met.includes(i) || Math.abs(g.z - r.z) > 7 || Math.abs(g.x - r.x) > 3.2) return;
    if (g.speed < 13) { g.met.push(i); g.talk = i; g.state = 'talk'; keys.clear(); }
    else say(g, `Slow down (S) to pick up ${r.name}`);
  });
  if (-g.z >= ROAD_END) g.state = 'arrived';
  else if (g.time <= 0) g.state = 'sunset';
}

export default function App() {
  const canvas = useRef(), game = useRef(fresh('title')), keys = useRef(new Set()), history = useRef([]);
  const [, render] = useState(0);
  const [muted, mute] = useState(false);

  useEffect(() => {
    const view = createScene(canvas.current);
    let last = performance.now(), id;
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const g = game.current;
      if (g.state === 'drive') {
        const past = history.current;
        if (keys.current.delete('r') && g.rewinds > 0 && past.length) {
          const then = past[Math.max(0, past.length - 16)]; // about 4 seconds back
          Object.assign(g, structuredClone(then), { rewinds: g.rewinds - 1 }); past.length = 0; say(g, '⟲ Rewinding...'); g.tint = '#9ad7ff';
        }
        step(g, keys.current, dt);
        if (!past.length || past.at(-1).time - g.time > 0.25) { past.push(structuredClone(g)); if (past.length > 16) past.shift(); }
      }
      setEngine(g.state === 'drive' ? g.speed : 0);
      view.draw(g, now / 1000); render((n) => n + 1);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    const down = (e) => { if (e.repeat) return; if (e.key.startsWith('Arrow') || (e.key === ' ' && game.current.state === 'drive')) e.preventDefault(); keys.current.add(e.key.toLowerCase()); };
    const up = (e) => keys.current.delete(e.key.toLowerCase());
    const clear = () => keys.current.clear();
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', clear);
    return () => {
      cancelAnimationFrame(id); view.dispose();
      removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', clear);
    };
  }, []);

  const g = game.current, over = g.state === 'arrived' || g.state === 'sunset';
  const start = (e) => { e.currentTarget.blur(); startAudio(); setMuted(muted); game.current = fresh('drive'); history.current = []; };
  const choose = ([, gain, reply]) => (e) => {
    e.currentTarget.blur();
    g.time += gain.time || 0; g.turbos += gain.turbo || 0;
    if (gain.memory) { const i = MEMORIES.findIndex((_, n) => !g.got.includes(n)); if (i >= 0) g.got.push(i); }
    say(g, reply); g.state = 'drive';
  };
  const badges = useRef([]);
  useEffect(() => { if (over) badges.current = award(game.current); }, [over]);
  const rider = g.state === 'talk' && RIDERS[g.talk];
  const flash = g.state === 'drive' && g.flashT > 0 && MEMORIES[g.flash];

  return (
    <main>
      <canvas ref={canvas} />
      <div className="vignette" />
      <button className="mute" onClick={(e) => { e.currentTarget.blur(); mute(!muted); setMuted(!muted); }}>{muted ? 'Sound off' : 'Sound on'}</button>
      {g.state === 'drive' && (
        <header>
          <span>Memories {g.got.length}/{MEMORIES.length}</span>
          <label>Summer left {Math.ceil(g.time)}s <meter min="0" max={SUMMER} value={g.time} /></label>
          <span>Turbo {g.turbos} (Space)</span>
          <label>Road <meter min="0" max={ROAD_END} value={-g.z} /></label>
        </header>
      )}
      {flash && (
        <aside key={g.flash} style={{ '--tint': flash[2] }}><h2>{flash[0]}</h2><p>{flash[1]}</p></aside>
      )}
      {g.state === 'drive' && g.msgT > 0 && <div className="msg" style={{ color: g.tint }}>{g.msg}</div>}
      {g.state === 'drive' && (
        <nav>
          <b>QUEST LOG · LVL {1 + Math.floor(g.xp / 500)} · {g.xp} XP</b>
          {QUESTS.map((q, i) => <p key={q.name} className={g.done.includes(i) ? 'done' : ''}>{q.name}<small>{q.text} {Math.min(q.goal, q.count(g))}/{q.goal}</small></p>)}
          <em>R: rewind ({g.rewinds})</em>
        </nav>
      )}
      {rider && (
        <section>
          <h2 style={{ color: rider.color }}>{rider.name}</h2>
          <p>“{rider.line}”</p>
          {rider.choices.map((c) => <button key={c[0]} onClick={choose(c)}>{c[0]}</button>)}
        </section>
      )}
      {(g.state === 'title' || over) && (
        <section>
          <h1>{over ? (g.state === 'arrived' ? 'You made it home' : 'Summer is over') : 'REARVIEW SUMMER'}</h1>
          <p>{over ? `You kept ${g.got.length} of ${MEMORIES.length} memories and earned ${g.xp} XP.` : 'Every mile is a memory.'}</p>
          {over && (
            <ul>{MEMORIES.map(([name, line, color], i) => g.got.includes(i)
              ? <li key={name} style={{ borderColor: color }}><b>{name}</b>{line}</li>
              : <li key={name} className="missed">?</li>)}</ul>
          )}
          {over && <p>Badges: {badges.current.join(' · ') || 'none yet'}</p>}
          <button onClick={start}>{over ? 'Drive it again' : 'Start the trip'}</button>
          <small>Steer: A D or ← → · Faster: W or ↑ · Slower: S or ↓</small>
        </section>
      )}
    </main>
  );
}
