// Downtown towers, lit low-rise blocks, homes and neighbourhoods, all instanced.
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useMemo, useState, useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { BLOCKS, STREETS } from "./town.js";
import houseGlb from "../assets/house.glb";
import { useKit, Traffic, Props } from "./pack.jsx";
import tallGlb from "../assets/tall.glb";

/** Loads a model as a list of parts that stand on y = 0, centred on x and z. */
function useParts(data) {
  const [model, set] = useState(null);
  useEffect(() => {
    new GLTFLoader().parse(data.slice().buffer, "", ({ scene }) => {
      scene.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(scene, true);
      const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
      const shift = new THREE.Matrix4().makeTranslation(-mid.x, -box.min.y, -mid.z);
      const parts = [];
      scene.traverse((o) => o.isMesh && parts.push({ geometry: o.geometry.clone().applyMatrix4(o.matrixWorld).applyMatrix4(shift), material: o.material }));
      // One draw call per material, where the shapes can be merged.
      const groups = new Map();
      parts.forEach((p) => {
        const key = p.material.uuid + Object.keys(p.geometry.attributes).sort() + !!p.geometry.index;
        groups.set(key, [...(groups.get(key) || []), p]);
      });
      const merged = [...groups.values()].map((list) => ({ geometry: mergeGeometries(list.map((p) => p.geometry)), material: list[0].material }));
      set({ parts: merged, size });
    }, (e) => console.warn("Building failed to load", e));
  }, [data]);
  return model;
}

function Copies({ part, size, spots }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    spots.forEach(([x, z, w, h], i) => {
      const k = h / size.y, flat = Math.min(k, w / Math.max(size.x, size.z));
      d.position.set(x, 0, z);
      d.scale.set(flat, k, flat);
      d.updateMatrix();
      ref.current.setMatrixAt(i, d.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [spots, size]);
  return <instancedMesh ref={ref} args={[part.geometry, part.material, spots.length]} frustumCulled={false} />;
}

const box = new THREE.BoxGeometry(1, 1, 1);
// Rows of houses in front of the pad and out to the sides.
const OUTSKIRTS = [
  ...[56, 70, 84].flatMap((z, r) => Array.from({ length: 19 }, (_, i) => [-99 + i * 11 + (r % 2) * 4, z])),
  ...[-132, 126].flatMap((x) => Array.from({ length: 18 }, (_, i) => [x + (i % 2) * 14, -100 + Math.floor(i / 2) * 16])),
].map(([x, z]) => [x, z, 7, 6.5]);

function windows(seed) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 128;
  const x = c.getContext("2d");
  x.fillStyle = "#000";
  x.fillRect(0, 0, 64, 128);
  for (let row = 0; row < 15; row++) for (let col = 0; col < 6; col++) {
    const n = (row * 7 + col * 13 + seed * 5) % 11;
    if (n > 4) continue;
    x.fillStyle = n < 3 ? "#ffcf8a" : "#7fd8ff";
    x.fillRect(4 + col * 10, 5 + row * 8, 5, 4);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default function City() {
  const house = useParts(houseGlb), tall = useParts(tallGlb), kit = useKit();
  const near = useMemo(() => STREETS.filter((s) => s.at >= -78 && s.at <= 62), []);
  const materials = useMemo(() => [1, 2, 3].map((seed) => new THREE.MeshStandardMaterial({ color: "#2a3348", roughness: 0.8, emissive: "#ffffff", emissiveMap: windows(seed), emissiveIntensity: 0.6 })), []);
  // [x, z, width, height]
  const [homes, lowRise, towers] = useMemo(() => {
    const homes = [], lowRise = [], towers = [];
    BLOCKS.forEach(([x0, x1, z0, z1], i) => {
      const cx = (x0 + x1) / 2, w = (x1 - x0) / 2 - 2;
      const at = (t, u) => [x0 + (x1 - x0) * t, z0 + (z1 - z0) * u];
      if (z0 < -60 && Math.abs(cx) < 45) [0.27, 0.73].forEach((t, j) => towers.push([...at(t, 0.5), w, 20 + ((i * 13 + j * 7) % 16)]));
      else if (i % 3 === 0) [0.27, 0.73].forEach((t, j) => lowRise.push([...at(t, 0.5), w, 7 + ((i * 5 + j * 3) % 8)]));
      else [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]].forEach(([t, u]) => homes.push([...at(t, u), Math.min(w, 6), 4.5]));
    });
    // A second futuristic skyline behind the city.
    for (let row = 0; row < 2; row++) for (let x = -154; x <= 154; x += 22) towers.push([x + row * 11, -182 - row * 48, 11, 28 + ((Math.abs(x) * 7 + row * 13) % 30)]);
    return [homes, lowRise, towers];
  }, []);
  return (
    <group>
      {house?.parts.map((p, i) => <Copies key={i} part={p} size={house.size} spots={homes.filter((_, n) => !(n % 2))} />)}
      {tall?.parts.map((p, i) => <Copies key={i} part={p} size={tall.size} spots={towers} />)}
      {kit?.houses.map((p, i) => <Copies key={i} part={p} size={p.size} spots={[...OUTSKIRTS, ...homes.filter((_, n) => n % 2)].filter((_, n) => n % kit.houses.length === i)} />)}
      <Traffic kit={kit} streets={near} />
      <Props kit={kit} blocks={BLOCKS} />
      {lowRise.map(([x, z, w, h], i) => <mesh key={i} position={[x, h / 2, z]} scale={[w, h, w]} geometry={box} material={materials[i % 3]} />)}
    </group>
  );
}
