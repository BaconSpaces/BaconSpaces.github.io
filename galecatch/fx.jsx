// Sky, stars, neon sea grid, beacons and bloom.
import { useRef, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import * as THREE from "three";
import CatcherLights from "./lights.jsx";
import { settings } from "./settings.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const vertexShader = "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }";
const fragmentShader = `varying vec3 d; void main(){
  float h = clamp(d.y, 0., 1.);
  vec3 c = mix(vec3(.24,.05,.19), vec3(.05,.025,.13), smoothstep(0.,.18,h));
  c = mix(c, vec3(.005,.008,.03), smoothstep(.15,.6,h));
  gl_FragColor = vec4(c, 1.);
}`;

export default function Effects() {
  const beacons = useRef();
  useFrame(({ clock }) => beacons.current?.children.forEach((m, i) => (m.visible = settings.calm || (clock.elapsedTime + i * 0.5) % 2 < 1.3)));
  const [stars] = useState(() => {
    const out = [];
    for (let i = 0; i < 1500; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(380);
      out.push(v.x, Math.abs(v.y) + 90, v.z);
    }
    return new Float32Array(out);
  });
  return (
    <>
      <mesh><sphereGeometry args={[420, 32, 24]} /><shaderMaterial args={[{ vertexShader, fragmentShader }]} side={THREE.BackSide} depthWrite={false} /></mesh>
      <CatcherLights><group ref={beacons}>
        {[10, 22, 35].map((y) => <mesh key={y} position={[16.2, y, 1.8]}><sphereGeometry args={[0.3, 12, 8]} /><meshBasicMaterial color={[0.9, 0.1, 0.1]} toneMapped={false} /></mesh>)}
      </group></CatcherLights>
      {[[-1, 1], [-1, -1], [25, 7], [25, -7]].map(([x, z]) => (
        <mesh key={x + ":" + z} position={[x, 1.1, z]}><sphereGeometry args={[0.25, 8, 8]} /><meshBasicMaterial color={[0, 3, 4]} toneMapped={false} /></mesh>
      ))}
    </>
  );
}

function Glow() {
  const { gl, scene, camera, size } = useThree();
  const [composer, setComposer] = useState(null);
  useEffect(() => {
    // Studio reflections on metal, filmic colour and 4x anti-aliasing.
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.15;
    const pmrem = new THREE.PMREMGenerator(gl), env = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.35;
    const c = new EffectComposer(gl, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.3, 0.4, 0.95));
    c.addPass(new OutputPass());
    c.setPixelRatio(gl.getPixelRatio());
    c.setSize(size.width, size.height);
    c.passes[1].setSize(size.width / 2, size.height / 2);
    setComposer(c);
    return () => { c.passes.forEach((p) => p.dispose?.()); c.dispose(); env.dispose(); pmrem.dispose(); };
  }, [gl, scene, camera, size]);
  useFrame(() => {
    if (!composer) return;
    composer.passes[1].strength = settings.calm ? 0.15 : 0.5;
    composer.render();
  }, 1);
  return null;
}
