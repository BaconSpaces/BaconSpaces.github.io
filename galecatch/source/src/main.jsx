// Gale Catch by Bacon_Space. react-three-fiber draws; Bevy ECS (WebAssembly) simulates.
import { useState, useRef, useEffect, memo, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import wasm from "../core/gale_core.wasm";
import intro from "../assets/intro.mp3";
import glb from "../assets/booster.glb";
import saturn from "../assets/saturn.glb";
import srb from "../assets/srb.glb";
import logo from "../assets/logo.jpg";
import Crash from "./crash.jsx";
import Effects from "./fx.jsx";
import Ship from "./ship.jsx";
import City from "./city.jsx";
import Port from "./port.jsx";
import Ships from "./ships.jsx";
import Ground from "./ground.jsx";
import Colony from "./colony.jsx";
import Life from "./life.jsx";
import { settings, setCalm, setMode, MODES } from "./settings.js";
import { Environment } from "./cinematic.jsx";
import Smoke from "./smoke.jsx";
import { Tower, Arm, Headquarters } from "./tower.jsx";
import { startRadar } from "./radar.js";
import { reportOutcome, onAchievement, getAchievements } from "./achievements.js";
import { getLeaderboard, recordScore, getPilotName, resolvePilotName, refreshLeaderboard, isGlobalEnabled } from "./leaderboard.js";

let sim;
// One craft per level, repeating. All are sized to fit between the closed arms.
const fleet = ["Booster", "Ship", "Saturn V", "Rocket Booster"].map((name) => ({ name }));
let activeShip = 0; // chosen ship; levels always start at 1
const craft = (level) => activeShip % fleet.length;
const keys = {};
const read = () => {
  const [state, level, score, points, x, y, vx, vy, a, fuel, wind, thrust, z, vz, p, arm, tide] = Array.from({ length: 17 }, (_, i) => sim.get(i));
  return { state, level, score, points, x, y, vx, vy, a, fuel, wind, thrust, z, vz, p, arm, tide };
};

const Box = ({ s, p, c, r }) => (
  <mesh position={p} rotation={r}><boxGeometry args={s} /><meshStandardMaterial color={c} roughness={0.55} metalness={0.35} /></mesh>
);

function useModel(data, above) {
  const [model, set] = useState(null);
  useEffect(() => {
    new GLTFLoader().parse(data.slice().buffer, "", ({ scene }) => {
      const box = new THREE.Box3().setFromObject(scene, true);
      const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
      const ax = ["x", "y", "z"].sort((a, b) => size[b] - size[a])[0];
      const others = ["x", "y", "z"].filter((a) => a !== ax);
      const radius = [0, 0], v = new THREE.Vector3();
      scene.traverse((o) => {
        if (!o.isMesh) return;
        o.material.metalness = 0.35;
        o.material.roughness = 0.45;
        o.castShadow = true;
        const p = o.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).sub(mid);
          if (Math.abs(v[ax]) > size[ax] * 0.47) {
            const end = v[ax] > 0 ? 0 : 1;
            radius[end] = Math.max(radius[end], Math.hypot(v[others[0]], v[others[1]]));
          }
        }
      });
      const dir = new THREE.Vector3();
      dir[ax] = radius[0] < radius[1] ? 1 : -1;
      scene.position.sub(mid);
      const holder = new THREE.Group().add(scene);
      holder.scale.setScalar(8.8 / size[ax]);
      holder.quaternion.setFromUnitVectors(dir, new THREE.Vector3(0, 1, 0));
      if (above !== undefined) {
        // Shrink to fit between the arms, then hang it so the collar sits "above" below its top.
        const fit = new THREE.Box3().setFromObject(holder, true);
        const k = Math.min(1, 0.8 / (fit.getSize(new THREE.Vector3()).z / 2)), c = fit.getCenter(new THREE.Vector3());
        holder.scale.multiplyScalar(k);
        holder.position.set(-c.x * k, 3.2 + above - fit.max.y * k, -c.z * k);
      }
      const out = new THREE.Group().add(holder);
      out.userData.bottom = new THREE.Box3().setFromObject(out, true).min.y;
      set(out);
    }, (e) => console.warn("Model failed to load", e));
  }, []);
  return model;
}

const World = memo(function World({ tick }) {
  const [kind, setKind] = useState(0), ship = useRef(), flame = useRef(), arms = useRef([]), stars = useRef(), gap = useRef(3), shown = useRef({ state: -1, time: 0 }), swing = useRef(0.4), marker = useRef(), look = useRef(new THREE.Vector3(0, 32, 0));
  const models = [useModel(glb), null, useModel(saturn, 2.4), useModel(srb, 0.9)];
  const [crash, setCrash] = useState(null);
  const [dots] = useState(() => Float32Array.from({ length: 1050 }, (_, i) => [Math.random() * 80 - 40, Math.random() * 70, Math.random() * 30 - 18][i % 3]));
  useFrame(({ camera }, delta) => {
    const dt = Math.min(0.033, delta);
    sim.step(keys.left ? 1 : 0, keys.up ? 1 : 0, keys.right ? 1 : 0, keys.away ? 1 : 0, keys.toward ? 1 : 0, dt);
    const g = read();
    const won = g.state === 2;
    settings.playing = g.state !== 0;
    marker.current && (marker.current.visible = !won);
    ship.current.position.set((g.x - 180) / 10, (650 - g.y) / 10, g.z / 10);
    ship.current.rotation.set(-g.p, 0, -g.a);
    marker.current.position.set((g.x - 180) / 10, 17.2, g.z / 10);
    const sx = (g.x - 180) / 10, sy = Math.max(18, (650 - g.y) / 10), k = 1 - Math.exp(-4 * dt);
    const mid = (sy + 17) / 2, far = Math.max(56, (sy - 17) * 2);
    const eye = keys.top ? new THREE.Vector3(sx, sy + 45, g.z / 10 + 8) : new THREE.Vector3(sx * 0.4 - 10, mid + 10, g.z / 20 + far);
    if (won) eye.set(sx - 12, 17, 23);
    camera.position.lerp(eye, won ? k * 0.5 : k);
    look.current.lerp(new THREE.Vector3(sx * 0.5 + 2, keys.top ? 17 : mid - 2, g.z / 20), k);
    if (won) look.current.lerp(new THREE.Vector3(sx + 1, 13.5, 0), k);
    camera.lookAt(look.current);
    if (g.thrust && !settings.calm) { camera.position.x += (Math.random() - 0.5) * 0.12; camera.position.y += (Math.random() - 0.5) * 0.12; }
    const burn = THREE.MathUtils.damp(flame.current.scale.x, g.thrust ? 1 : 0, 3, dt);
    flame.current.scale.setScalar(burn);
    if (!settings.calm) flame.current.scale.y *= 0.85 + Math.random() * 0.3;
    flame.current.visible = burn > 0.05;
    flame.current.position.y = models[craft(g.level)]?.userData.bottom ?? -4.4;
    // Chopsticks: swing in as the craft nears, then clamp onto it.
    const near = THREE.MathUtils.clamp((480 - (g.y - 32)) / 250, 0.2, 1);
    gap.current = THREE.MathUtils.damp(gap.current, won ? 1.15 : 3, 2.5, dt);
    swing.current = THREE.MathUtils.damp(swing.current, won ? 0 : 0.4 * near, 3, dt);
    arms.current.forEach((arm, i) => { const side = i ? 1 : -1; arm.position.z = side * gap.current + g.arm / 10; arm.rotation.y = side * swing.current; });
    ship.current.visible = g.state < 3;
    if (g.state >= 3 && !crash) setCrash(g);
    if (g.state < 3 && crash) setCrash(null);
    setKind(craft(g.level));
    // The HUD only needs about 10 updates a second.
    const now = performance.now();
    if (g.state !== shown.current.state || now - shown.current.time > 100) { shown.current = { state: g.state, time: now }; tick(g); }
  });
  return (
    <>
      <fog attach="fog" args={["#1a0828", 180, 620]} />
      <Effects />
      <hemisphereLight args={["#d4e8ff", "#12081c", 1.05]} />
      <directionalLight color="#ffc98a" intensity={1.75} position={[-28, 55, 38]} />
      <pointLight position={[0, 18, -40]} intensity={0.55} distance={180} color="#6ab0ff" />
      <pointLight position={[-50, 12, 20]} intensity={0.35} distance={120} color="#ff9a5c" />
      <Environment />
      <Life />
      <Box s={[26, 1, 14]} p={[12, 0.5, 0]} c="#4a566b" />
      <Tower />
      <Smoke read={read} bottom={(g) => models[craft(g.level)]?.userData.bottom ?? -4.4} />
      <Headquarters />
      <City />
      <Port />
      <Ships />
      <Ground />
      <Colony />
      {[0, 1].map((i) => (
        <group key={i} position={[13.8, 0, 0]} ref={(el) => el && (arms.current[i] = el)}><Arm side={i ? 1 : -1} /></group>
      ))}
      <mesh ref={marker} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.9, 1.2, 32]} /><meshBasicMaterial color="#8ff0b0" side={THREE.DoubleSide} /></mesh>
      <group ref={ship}>
        {kind > 1 && <mesh position={[0, 3.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.75, 0.12, 10, 32]} /><meshStandardMaterial color="#39465a" metalness={0.4} /></mesh>}
        {kind === 1 ? <Ship /> : models[kind] && <primitive key={kind} object={models[kind]} />}
        {[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}><Box s={[0.9, 0.7, 0.15]} p={[0.95, 3.2, 0]} c="#39465a" /></group>)}
        <group ref={flame} position={[0, -4.4, 0]}>
          {[[0.9, 5, "#ff7a1a"], [0.45, 3, "#fff0b0"]].map(([r, h, c]) => (
            <mesh key={c} position={[0, -h / 2, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[r, h, 16]} /><meshBasicMaterial color={new THREE.Color(c).multiplyScalar(0.8)} transparent opacity={0.75} depthWrite={false} /></mesh>
          ))}
        </group>
      </group>
    </>
  );
});

// The welcome line plays once, on the first click or key press (browsers block sound before that).
const events = ["pointerdown", "keydown"];
function welcome() {
  events.forEach((e) => removeEventListener(e, welcome, true));
  new Audio(intro).play().catch((e) => console.warn("Voice clip blocked", e));
}
events.forEach((e) => addEventListener(e, welcome, true));

const stored = () => { try { return +localStorage.getItem("gale-best") || 0; } catch { return 0; } };
const messages = { 4: "Too much sideways drift. Limit 70.", 5: "Came in tilted. Straighten up.", 6: "You hit the tower.", 7: "You hit the ground. The arms are higher up.", 8: "The booster left the range." };

function App() {
  const [g, setG] = useState(read);
  const radar = useRef();
  useEffect(() => { startRadar(radar.current, read).catch((e) => console.error("Radar failed", e)); }, []);
  const [best, setBest] = useState(stored);
  const [picking, setPicking] = useState(false);
  const [mode, setModeState] = useState(settings.mode);
  const [maxFall, maxDrift] = [[100, 70], [70, 45], [75, 50]][mode];
  const [calm, setCalmState] = useState(settings.calm);
  const [toast, setToast] = useState(null);
  const [showAch, setShowAch] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [board, setBoard] = useState(() => getLeaderboard());
  const [pilotName, setPilotName] = useState(() => getPilotName());
  useEffect(() => { resolvePilotName().then(setPilotName); }, []);
  const prevState = useRef(g.state);

  useEffect(() => onAchievement((a) => {
    setToast(a);
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }), []);

  useEffect(() => {
    const prev = prevState.current;
    prevState.current = g.state;
    if (prev === 1 && g.state !== 1) {
      reportOutcome(g, settings.mode, settings.calm);
      if (g.state === 2) {
        recordScore(getPilotName(), g.score, g.level).then((list) => setBoard(list));
      }
    }
  }, [g.state]);

  const [picked, setPicked] = useState(0); // ship the player chose — always starts level 1 / score 0
  const toMenu = () => { Object.keys(keys).forEach((k) => (keys[k] = false)); sim.menu(); setPicking(false); setG(read()); };
  // Picking a ship (or Try again) always starts at level 1, score 0. After a catch, continue next level.
  const go = (ship) => {
    Object.keys(keys).forEach((k) => (keys[k] = false));
    const continuing = sim.get(0) === 2;
    if (typeof ship === "number") { setPicked(ship); activeShip = ship % fleet.length; }
    // WASM: non-continue sets level = 1 + shipArg; pass 0 so level is always 1 and score 0
    sim.launch(continuing ? (typeof ship === "number" ? ship : picked) : 0, settings.mode);
    setPicking(false);
    setG(read());
  };
  useEffect(() => {
    if (g.score > best && g.state !== 1) { setBest(g.score); try { localStorage.setItem("gale-best", g.score); } catch {} }
  }, [g.state]);
  useEffect(() => {
    const map = { ArrowUp: "away", KeyW: "away", ArrowDown: "toward", KeyS: "toward", Space: "up", KeyC: "top", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
    const set = (v) => (e) => {
      if (map[e.code]) { e.preventDefault(); keys[map[e.code]] = v; }
      else if (v && e.code === "Escape") { if (sim.get(0) !== 0) toMenu(); }
      else if (v && e.code === "Enter" && sim.get(0) > 1) { e.preventDefault(); go(picked); }
    };
    const down = set(true), up = set(false), clear = () => Object.keys(keys).forEach((k) => (keys[k] = false));
    addEventListener("keydown", down); addEventListener("keyup", up); addEventListener("blur", clear);
    return () => { removeEventListener("keydown", down); removeEventListener("keyup", up); removeEventListener("blur", clear); };
  }, []);
  const btn = (k, label) => <button className={"k-" + k} onContextMenu={(e) => e.preventDefault()} onPointerDown={() => (keys[k] = true)} onPointerUp={() => (keys[k] = false)} onPointerLeave={() => (keys[k] = false)} onPointerCancel={() => (keys[k] = false)}>{label}</button>;
  const tone = (bad) => ({ color: bad ? "#ff7a6b" : "#8ff0b0" });

  const achievements = getAchievements();
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <main>
      <div className="stage">
        <Canvas gl={{ powerPreference: "high-performance", antialias: false }} camera={{ position: [-16, 45, 50], fov: 45, near: 1, far: 900 }} dpr={1}><World tick={setG} /></Canvas>
      </div>
      <div className="panel tl"><img src={logo} alt="Gale Catch logo" /><div>Level<b>{g.level}</b></div><div>Score<b>{g.score}</b></div></div>
      <canvas ref={radar} className="radar" width="220" height="220" />
      <div className="panel tr">Best<b>{best}</b></div>
      <div className="panel bl">Fuel {Math.ceil(g.fuel)}%<div className="bar"><i style={{ width: g.fuel + "%" }} /></div></div>
      <div className="panel br">
        <div className="row"><span>Height</span><span>{Math.max(0, Math.round(440 - g.y))}</span></div>
        <div className="row" style={tone(g.vy > maxFall)}><span>Fall / {maxFall}</span><span>{Math.round(g.vy)}</span></div>
        <div className="row" style={tone(Math.hypot(g.vx, g.vz) > maxDrift)}><span>Drift / {maxDrift}</span><span>{Math.round(Math.hypot(g.vx, g.vz))}</span></div>
        {mode === 2 && <div className="row"><span>Gravity</span><span>{Math.round(14 + g.tide)}</span></div>}
        <div className="row"><span>Wind</span><span>{g.wind < 0 ? "←" : "→"} {Math.abs(Math.round(g.wind))}</span></div>
      </div>
      {g.state !== 0 && g.state !== 2 && <div className={g.state === 1 ? "panel keys" : "panel keys end"}>{g.state === 1 ? "Space thrust · WASD tilt · hold C top view · Esc menu" : "Enter continue · Esc menu"}</div>}
        {g.state !== 1 && (
          <div className={g.state === 2 ? "card won" : g.state === 0 ? "card start" : "card"}>
            {g.state !== 0 && <img src={logo} alt="Gale Catch" />}
            <h1>{g.state === 0 ? "Gale Catch" : `${fleet[craft(g.level)].name} ${g.state === 2 ? "caught" : "lost"}`}</h1>
            <p>{g.state === 0 ? "Settle your craft’s side pins onto the white arms, between the green lights. Come in slow and upright. Space to thrust, WASD or arrows to tilt in any direction, hold C for a top view, and Esc in game returns to this menu. The ring shows where you are over the arms." : g.state === 2 ? `+${g.points} points. Next up: level ${g.level + 1} with ${fleet[craft(g.level)].name}.` : g.state === 3 ? `Too fast: fall ${Math.ceil(g.vy)}, limit ${maxFall}. Burn earlier.` : g.state === 4 ? `Too much sideways drift. Limit ${maxDrift}.` : messages[g.state]}</p>
            {g.state === 0 && <p><small>By Bacon_Space. Spacecraft models: NASA 3D Resources. City &amp; ships: Kenney (CC0). Not affiliated with or endorsed by NASA.</small></p>}
            {picking && g.state !== 2 ? (
              <div className="pick">
                <h2>Choose your ship</h2>
                {fleet.map((f, i) => <button key={f.name} onClick={() => go(i)}>{f.name}</button>)}
                <div><button className="ghost" onClick={() => setPicking(false)}>Back</button></div>
              </div>
            ) : showAch ? (
              <div className="ach-list">
                <h2>Achievements ({unlockedCount}/{achievements.length})</h2>
                <ul>
                  {achievements.map((a) => (
                    <li key={a.id} className={a.unlocked ? "on" : "off"}>
                      <span className="ico">{a.icon}</span>
                      <div><strong>{a.title}</strong><small>{a.desc}</small></div>
                    </li>
                  ))}
                </ul>
                <button className="ghost" onClick={() => setShowAch(false)}>Back</button>
              </div>
            ) : showBoard ? (
              <div className="board-panel">
                <h2>Leaderboard</h2>
                <p><small>{window.GALE_LEADERBOARD?.apiBase ? "Global leaderboard — username is linked to your IP across devices." : isGlobalEnabled() ? "Global board — everyone can see these scores." : "Local only — configure the leaderboard service in config.js."} Your pilot name is assigned automatically.</small></p>
                <p className="pilot-id">You are <b>{pilotName}</b></p>
                <ol className="board-list">
                  {board.length === 0 && <li className="empty">No scores yet — land a craft!</li>}
                  {board.map((e, i) => (
                    <li key={e.name + e.t + i}>
                      <span className="rank">{i + 1}</span>
                      <span className="who">{e.name}</span>
                      <span className="pts">{e.score}</span>
                    </li>
                  ))}
                </ol>
                <button className="ghost" onClick={() => setShowBoard(false)}>Back</button>
              </div>
            ) : (
              <>
                {g.state !== 0 && <button onClick={() => go(picked)}>{g.state === 2 ? "Fly next level" : "Try again"}</button>}
                {g.state !== 2 && <button className="ghost" onClick={() => setPicking(true)}>Choose your ship</button>}
                <div><button className="ghost" onClick={(e) => { const next = (mode + 1) % 3; setMode(next); setModeState(next); e.currentTarget.blur(); }}>Difficulty: {MODES[mode]}</button>{mode === 2 && <p><small>Mythic: living chopsticks weave in depth, gravity tides pull, no landing assist, triple points.</small></p>}</div>
                <h2>More</h2>
                <button className="ghost" onClick={() => setShowAch(true)}>Achievements ({unlockedCount}/{achievements.length})</button>
                <button className="ghost" onClick={() => { setShowBoard(true); setBoard(getLeaderboard()); refreshLeaderboard().then((r) => setBoard(r.list)); }}>Leaderboard</button>
                <h2>Accessibility</h2>
                <button className="ghost" role="switch" aria-checked={calm} onClick={(e) => { setCalm(!calm); setCalmState(!calm); e.currentTarget.blur(); }}>Light mode: {calm ? "On" : "Off"}</button>
              </>
            )}
          </div>
        )}
      {g.state === 1 && <div className="pad">{btn("left", "Left")}{btn("away", "Away")}{btn("up", "Thrust")}{btn("toward", "Toward")}{btn("right", "Right")}</div>}
      {toast && (
        <div className="toast" role="status">
          <span className="ico">{toast.icon}</span>
          <div><strong>Achievement unlocked</strong><span>{toast.title}</span></div>
        </div>
      )}
    </main>
  );
}

WebAssembly.instantiate(wasm, {}).then(({ instance }) => {
  sim = instance.exports;
  createRoot(document.getElementById("root")).render(<App />);
});
