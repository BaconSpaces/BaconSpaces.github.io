// A low-cost night skyline: shared geometry and one window texture.
import { useMemo } from "react";
import * as THREE from "three";

const box = new THREE.BoxGeometry(1, 1, 1);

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
  const materials = useMemo(() => [1, 2, 3].map((seed) => new THREE.MeshStandardMaterial({
    color: "#1c2333", roughness: 0.8, emissive: "#ffffff", emissiveMap: windows(seed), emissiveIntensity: 0.6,
  })), []);
  // [x, z, width, height], kept behind and beside the pad so nothing blocks the flight
  const blocks = useMemo(() => {
    const out = [];
    for (let i = 0; i < 26; i++) out.push([-100 + i * 8, -72 - (i % 3) * 11, 5 + (i % 2) * 2, 9 + ((i * 17) % 23)]);
    for (let i = 0; i < 7; i++) out.push([48 + (i % 2) * 10, -55 + i * 9, 6, 7 + ((i * 11) % 15)]);
    for (let i = 0; i < 7; i++) out.push([-62 - (i % 2) * 10, -55 + i * 9, 6, 6 + ((i * 7) % 17)]);
    return out;
  }, []);
  return (
    <group>
      {blocks.map(([x, z, w, h], i) => <mesh key={i} position={[x, h / 2, z]} scale={[w, h, w]} geometry={box} material={materials[i % 3]} />)}
    </group>
  );
}
