import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { loginWithDiscord, checkAdminLogin, saveProgress } from './discordAuth.js';

const $ = id => document.getElementById(id);
const V = THREE.Vector3, rand = (a, b) => a + Math.random() * (b - a);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x9fd0de, 0.0022);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.5, 2500);
scene.add(camera);

// Sky dome, also used as the reflection environment
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 64, 32), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec3 p;void main(){float h=max(normalize(p).y,0.);vec3 c=mix(vec3(1.,.65,.45),vec3(.3,.65,.8),smoothstep(0.,.2,h));gl_FragColor=vec4(mix(c,vec3(.03,.12,.32),smoothstep(.2,.9,h)),1.);}'
}));
const envScene = new THREE.Scene();
envScene.add(sky.clone());
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(envScene, 0, 1, 2000).texture;
scene.add(sky, new THREE.HemisphereLight(0xbfe9ff, 0x14506a, 0.9));
const sun = new THREE.DirectionalLight(0xffd2a0, 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, far: 300 });
sun.shadow.normalBias = 0.05;
scene.add(sun, sun.target);

function texture(draw, repeat, color = true) {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const grain = texture(g => {
  g.fillStyle = '#ddd'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 30000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '80,60,40' : '255,255,255'},.25)`; g.beginPath(); g.arc(rand(0, 1024), rand(0, 1024), rand(1, 3), 0, 7); g.fill(); }
}, 4);
const brushed = texture(g => {
  g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 2) { g.fillStyle = `rgba(0,0,0,${rand(0, .15)})`; g.fillRect(0, y, 1024, 1); }
}, 1);
const ripples = texture(g => {
  const img = g.createImageData(1024, 1024), k = Math.PI * 2 / 1024;
  for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) {
    const i = (y * 1024 + x) * 4;
    img.data.set([128 + 30 * Math.sin(k * (9 * x + 4 * y)) + 20 * Math.sin(k * (23 * x - 17 * y)), 128 + 30 * Math.cos(k * (5 * x - 11 * y)) + 20 * Math.sin(k * (19 * x + 29 * y)), 255, 255], i);
  }
  g.putImageData(img, 0, 0);
}, 60, false);

const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .3, metalness: .5, clearcoat: 1, ...o });
const glow = (color, power = 2.5) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power });
function mesh(geo, material, parent = scene, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

// Ocean: the GPU waves match wave() used by the physics
const time = { value: 0 };
const tide = t => Math.sin(t * .07) * 2.5;
const wave = (x, z, t) => tide(t) + Math.sin(x * .06 + t * 1.4) * .7 + Math.sin(z * .09 + t * 1.1) * .5;
const sea = mat(0x06657f, { roughness: .12, metalness: .35, normalMap: ripples, normalScale: new THREE.Vector2(.5, .5) });
sea.onBeforeCompile = s => {
  s.uniforms.time = time;
  s.vertexShader = 'uniform float time;\n' + s.vertexShader
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(-.042*cos(position.x*.06+time*1.4),.0+ .045*cos(-position.y*.09+time*1.1),1.));')
    .replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.z+=sin(position.x*.06+time*1.4)*.7+sin(-position.y*.09+time*1.1)*.5;');
};
const ocean = mesh(new THREE.PlaneGeometry(2400, 2400, 400, 400), sea);
ocean.rotation.x = -Math.PI / 2;

const islands = [];
const sand = mat(0xe6c38d, { map: grain, metalness: 0, roughness: .85, clearcoat: 0 });
for (let i = 0; i < 16; i++) {
  const a = i * 2.4, d = 80 + i * 22, r = rand(18, 36), h = rand(4, 10), x = Math.cos(a) * d, z = Math.sin(a) * d;
  const island = { x, z, r, h, lit: false };
  islands.push(island);
  const pts = Array.from({ length: 33 }, (_, j) => new THREE.Vector2(r * (1 - j / 32), h * (1 - (1 - j / 32) ** 2)));
  mesh(new THREE.LatheGeometry(pts, 96), sand, scene, x, 0, z);
  mesh(new THREE.CylinderGeometry(.6, 1.4, 14, 32), mat(0xf4f7fa, { map: brushed }), scene, x, h + 6, z);
  island.lamp = mesh(new THREE.SphereGeometry(1.5, 48, 32), glow(0x36f0d0, .05), scene, x, h + 14, z);
}
const ground = (x, z, t) => islands.reduce((y, s) => Math.max(y, s.h * (1 - ((x - s.x) ** 2 + (z - s.z) ** 2) / s.r ** 2)), wave(x, z, t));

const rings = [], pads = [];
for (let i = 0; i < 24; i++) {
  const a = i * .9, d = 50 + i * 14;
  const ring = mesh(new THREE.TorusGeometry(6, .45, 32, 128), glow(0xff7ac8), scene, Math.cos(a) * d, rand(7, 13), Math.sin(a) * d);
  ring.rotation.y = -a; rings.push(ring);
  const pad = mesh(new THREE.TorusGeometry(4, .35, 24, 96), glow(0xffb45e), scene, Math.cos(a + .45) * d, 1.6, Math.sin(a + .45) * d);
  pad.rotation.x = Math.PI / 2; pads.push(pad);
}

const craft = new THREE.Group();
scene.add(craft);
const paint = mat(0xff5a3c, { map: brushed, metalness: .65, roughness: .25 });
mesh(new THREE.SphereGeometry(1, 64, 48), paint, craft).scale.set(1.3, .55, 2.7);
mesh(new THREE.SphereGeometry(.7, 64, 48), mat(0x0b2233, { metalness: .9, roughness: .05 }), craft, 0, .45, -.4).scale.set(1, .7, 1.5);
for (const x of [-1.7, 1.7]) {
  mesh(new THREE.CapsuleGeometry(.45, 2.2, 16, 48), paint, craft, x, -.1, .5).rotation.x = Math.PI / 2;
  mesh(new THREE.SphereGeometry(.36, 48, 32), glow(0x55dfff, 4), craft, x, -.1, 2.1);
}

const core = mesh(new THREE.IcosahedronGeometry(1.8, 5), glow(0x7dff9a, 3));
const beam = mesh(new THREE.CylinderGeometry(.5, .5, 120, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x7dff9a, transparent: true, opacity: .35 }));
let carrying = false, score = 0;
let target, heat = 0, loop = 0, lastAngle = null, storm = 0, note = '';
function placeTarget() {
  const dark = islands.filter(s => !s.lit);
  target = dark[Math.floor(rand(0, dark.length))];
  if (target) core.position.set(target.x + target.r * .5, target.h + 3, target.z);
  core.visible = beam.visible = !!target;
}
function light(i) {
  islands[i].lit = true;
  islands[i].lamp.material.emissiveIntensity = 4;
}

// Loop-to-light: circle the island once while carrying its core
function mission(dt, t, p, boosting) {
  if (!target) return 'All 16 lighthouses are lit. The archipelago is safe!';
  const d = Math.hypot(p.x - target.x, p.z - target.z);
  if (!carrying) {
    if (core.position.distanceTo(p) < 6) { carrying = true; heat = loop = 0; lastAngle = null; note = ''; }
    return `${note}Collect the core, ${Math.round(core.position.distanceTo(p))} m`;
  }
  // Living core: boosting heats it, skimming the sea cools it
  const skimming = p.y - wave(p.x, p.z, t) < 2.4;
  heat = Math.max(0, heat + (boosting ? 18 : skimming ? -14 : 3) * dt);
  core.position.copy(p).y += 2.5;
  if (heat >= 100) { carrying = false; note = 'The core overheated! '; placeTarget(); return note; }
  if (d < target.r + 30) {
    const angle = Math.atan2(p.z - target.z, p.x - target.x);
    if (lastAngle !== null) loop += Math.atan2(Math.sin(angle - lastAngle), Math.cos(angle - lastAngle));
    lastAngle = angle;
  } else lastAngle = null;
  if (Math.abs(loop) >= Math.PI * 2) {
    light(islands.indexOf(target));
    storm = Math.max(0, storm - 40);
    carrying = false;
    award(500 + Math.round(100 - heat) * 5);
    placeTarget();
    saveProgress(score, islands.flatMap((s, i) => s.lit ? [i] : []));
    return '';
  }
  return `Loop the gold island: ${Math.floor(Math.abs(loop) / (Math.PI * 2) * 100)}%, ${Math.round(d)} m. Core heat ${Math.round(heat)}%`;
}

const lines = new THREE.BufferGeometry();
const lp = [];
for (let i = 0; i < 160; i++) { const a = rand(0, 7), r = rand(5, 16), x = Math.cos(a) * r, y = Math.sin(a) * r, z = rand(-60, -10); lp.push(x, y, z, x, y, z - 4); }
lines.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
const streaks = new THREE.LineSegments(lines, new THREE.LineBasicMaterial({ color: 0xdffaff, transparent: true, depthWrite: false }));
camera.add(streaks);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .45, .4, .95));
composer.addPass(new OutputPass());
composer.setPixelRatio(renderer.getPixelRatio());
composer.renderTarget1.samples = composer.renderTarget2.samples = 4;
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
});

const keys = {};
addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('blur', () => Object.keys(keys).forEach(k => keys[k] = false));
const down = (...k) => k.some(c => keys[c]) ? 1 : 0;

const vel = new V(), fwd = new V(), camPos = new V(0, 8, 14), clock = new THREE.Clock();
let heading = 0, vy = 0, boost = 100, spin = 0, air = false, infinite = false;
craft.position.y = 2; placeTarget();

function award(n) { score += n; $('score').textContent = score; }

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), .05), t = time.value += dt, p = craft.position;
  const steer = down('KeyA', 'ArrowLeft') - down('KeyD', 'ArrowRight');
  heading += steer * 1.8 * dt;
  fwd.set(-Math.sin(heading), 0, -Math.cos(heading));
  const boosting = down('ShiftLeft', 'ShiftRight') && boost > 0;
  vel.addScaledVector(fwd, ((down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') * .7) * 40 + (boosting ? 45 : 0)) * dt);
  const along = vel.dot(fwd);
  vel.lerp(fwd.clone().multiplyScalar(along), 1 - Math.exp(-3 * dt)).multiplyScalar(Math.exp(-.55 * dt));
  if (boosting && !infinite) boost -= 30 * dt; else boost = Math.min(100, boost + 10 * dt);
  p.addScaledVector(vel, dt);

  const floor = ground(p.x, p.z, t) + 1.6;
  if (down('Space') && !air) { vy = 18; air = true; }
  vy -= 24 * dt;
  if (p.y < floor + .5) vy += ((floor - p.y) * 45 - vy * 8) * dt + 24 * dt;
  p.y = Math.max(p.y + vy * dt, floor - 1);
  if (p.y > floor + 2) air = true;
  if (air) spin += (down('KeyQ') - down('KeyE')) * 7 * dt;
  if (air && p.y <= floor + .5 && vy <= 0) {
    const turns = Math.round(Math.abs(spin) / (Math.PI * 2));
    if (turns) award(turns * 250);
    air = false; spin = 0;
  }
  craft.rotation.set(THREE.MathUtils.clamp(vy * .015, -.3, .3), heading + spin, steer * .35, 'YXZ');

  for (const r of rings) {
    r.userData.cool -= dt;
    if (!(r.userData.cool > 0) && r.position.distanceTo(p) < 5.5) { r.userData.cool = 4; award(100); boost = Math.min(100, boost + 25); }
  }
  for (const pad of pads) if (pad.position.distanceTo(p) < 4.5) vel.addScaledVector(fwd, 90 * dt);
  core.rotation.y += dt;
  ocean.position.y = tide(t);
  storm = Math.min(300, storm + dt);
  scene.fog.density = target ? .0022 + storm * .000015 : .0012;
  const task = mission(dt, t, p, boosting);
  core.material.color.set(carrying ? 0xffe066 : 0x7dff9a);
  core.material.emissive.copy(core.material.color);
  if (target) {
    beam.material.color.copy(core.material.color);
    beam.position.set(carrying ? target.x : core.position.x, 60, carrying ? target.z : core.position.z);
  }

  const speed = vel.length(), k = 1 - Math.exp(-5 * dt);
  camPos.lerp(p.clone().addScaledVector(fwd, -13).add(new V(0, 5, 0)), k);
  camPos.y = Math.max(camPos.y, ground(camPos.x, camPos.z, t) + 2);
  camera.position.copy(camPos);
  camera.lookAt(p.x + fwd.x * 8, p.y + 1, p.z + fwd.z * 8);
  camera.rotateZ(steer * Math.min(speed / 60, 1) * .08);
  camera.fov += (65 + Math.min(speed * .35, 30) - camera.fov) * k;
  camera.updateProjectionMatrix();
  streaks.material.opacity = THREE.MathUtils.clamp((speed - 30) / 60, 0, .6);
  streaks.position.z = (t * speed * 2) % 20;
  sun.target.position.copy(p);
  sun.position.copy(p).add(new V(60, 70, 40));
  sky.position.copy(camera.position);
  ripples.offset.set(t * .01, t * .007);

  $('kmh').textContent = Math.round(speed * 3.6);
  $('boost').style.width = boost + '%';
  $('task').textContent = task;
  composer.render();
});

// Built only for the admin, so it is absent from the DOM for everyone else
function showAdminMenu() {
  const menu = Object.assign(document.createElement('div'), { id: 'admin', className: 'glass' });
  for (const [label, action] of [['Toggle infinite boost', () => { infinite = !infinite; boost = 100; }], ['Add 1,000 points', () => award(1000)], ['Jump to target', () => craft.position.copy(core.position)]]) {
    menu.append(Object.assign(document.createElement('button'), { textContent: label, onclick: e => { e.target.blur(); action(); } }));
  }
  document.body.append(menu);
}

$('discord-login').addEventListener('click', loginWithDiscord);
checkAdminLogin().then(({ loggedIn, username, isAdmin, score: saved, lit }) => {
  if (loggedIn) {
    $('discord-login').textContent = `${username} (log out)`;
    lit.forEach(light);
    award(saved);
    if (target?.lit) { carrying = false; placeTarget(); }
  }
  if (isAdmin) showAdminMenu();
});
