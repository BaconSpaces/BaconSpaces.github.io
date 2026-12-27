// Launch tower, chopstick arms and NASA Headquarters scenery.
import { useEffect, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import CatcherLights from "./lights.jsx";
import hq from "../assets/hq.glb";
import launcher from "../assets/launcher.glb";
import canadarm from "../assets/canadarm.glb";

const dark = new THREE.MeshStandardMaterial({ color: "#2b313d", metalness: 0.6, roughness: 0.45 });
const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.05, 0.8), toneMapped: false });
const cube = new THREE.BoxGeometry(1, 1, 1);

const Block = ({ p, s, m }) => <mesh position={p} scale={s} geometry={cube} material={m} />;

function useGlb(data) {
  const [scene, set] = useState(null);
  useEffect(() => {
    new GLTFLoader().parse(data.slice().buffer, "", (gltf) => set(gltf.scene), (e) => console.warn("Model failed to load", e));
  }, [data]);
  return scene;
}

/** NASA's Mobile Launcher. Its mast sits off-centre, so it is shifted to stand at x = 15.1. */
export function Tower() {
  const model = useGlb(launcher);
  const k = 36 / 2.46;
  return (
    <group>
      {model && <primitive object={model} scale={k} position={[15.1 - 0.45 * k, 0, 0]} />}
      <CatcherLights>{[10, 24, 34].map((y) => <Block key={y} p={[12.8, y, 0]} s={[0.2, 0.35, 0.7]} m={lamp} />)}</CatcherLights>
    </group>
  );
}

/** One catcher arm: NASA's Canadarm stretched from the hinge toward -x. */
export function Arm() {
  const model = useGlb(canadarm);
  const [copy, set] = useState(null);
  useEffect(() => {
    if (!model) return;
    const arm = model.clone();
    const box = new THREE.Box3().setFromObject(arm, true);
    const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    const scale = new THREE.Vector3(0.6 / size.x, 0.9 / size.y, 15.3 / size.z);
    const inner = new THREE.Group().add(arm);
    inner.scale.copy(scale);
    inner.position.copy(mid).multiply(scale).negate();
    const turned = new THREE.Group().add(inner);
    turned.rotation.y = Math.PI / 2;
    set(turned);
  }, [model]);
  return (
    <group>
      {copy && <group position={[-7.65, 16.6, 0]}><primitive object={copy} /></group>}
      <CatcherLights>{[-15.3, -7.3].map((x) => <mesh key={x} position={[x, 17.3, 0]}><sphereGeometry args={[0.18, 10, 8]} /><meshBasicMaterial color={[0.3, 2.4, 1]} toneMapped={false} /></mesh>)}</CatcherLights>
    </group>
  );
}

export function Headquarters() {
  const [model, set] = useState(null);
  useEffect(() => {
    new GLTFLoader().parse(hq.slice().buffer, "", ({ scene }) => {
      const box = new THREE.Box3().setFromObject(scene, true);
      const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
      const k = 34 / Math.max(size.x, size.z);
      scene.scale.setScalar(k);
      scene.position.set(-c.x * k, -box.min.y * k, -c.z * k);
      set(scene);
    }, (e) => console.warn("Headquarters failed to load", e));
  }, []);
  return (
    <group position={[-22, 0, -38]}>
      <Block p={[0, 0.3, 0]} s={[40, 0.6, 30]} m={dark} />
      {model && <group position={[0, 0.6, 0]}><primitive object={model} /></group>}
      {[-18, -6, 6, 18].map((x) => <Block key={x} p={[x, 1, 14]} s={[0.5, 0.5, 0.5]} m={lamp} />)}
    </group>
  );
}
