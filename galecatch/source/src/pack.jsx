// Pulls single houses and vehicles out of the asset pack, which is laid out as a display sheet.
import { useState, useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import packGlb from "../assets/pack.glb";

const HOUSES = Array.from({ length: 9 }, (_, i) => `Building_${i + 1}_`);
const TRAFFIC = ["Bus_1_", "Fire_Truck_", "Truck_2_", "Gas_Truck_", "Bus_3_", "Truck_1_"];

/** Each named piece, moved to stand on y = 0 around its own centre. */
export function useKit() {
  const [kit, set] = useState(null);
  useEffect(() => {
    new GLTFLoader().parse(packGlb.slice().buffer, "", ({ scene }) => {
      scene.updateMatrixWorld(true);
      const meshes = [];
      scene.traverse((o) => o.isMesh && meshes.push(o));
      const take = (prefix) => {
        const mesh = meshes.find((o) => (o.name + "_").startsWith(prefix));
        if (!mesh) return null;
        const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
        geometry.computeBoundingBox();
        const box = geometry.boundingBox, mid = box.getCenter(new THREE.Vector3());
        geometry.translate(-mid.x, -box.min.y, -mid.z);
        return { geometry, material: mesh.material, size: box.getSize(new THREE.Vector3()) };
      };
      set({ houses: HOUSES.map(take).filter(Boolean), traffic: TRAFFIC.map(take).filter(Boolean) });
    }, (e) => console.warn("Asset pack failed to load", e));
  }, []);
  return kit;
}

/** Buses and trucks driving along the given streets. */
export function Traffic({ kit, streets }) {
  const group = useRef();
  useFrame(({ clock }) => group.current?.children.forEach((v, i) => {
    const s = streets[(i * 2 + 1) % streets.length], dir = i % 2 ? 1 : -1, long = s.to - s.from;
    const p = s.from + ((((i * 53 + clock.elapsedTime * 6 * dir) % long) + long) % long);
    const lane = (s.along === "x" ? dir : -dir) * 1.7;
    v.position.set(s.along === "x" ? p : s.at + lane, 0.15, s.along === "x" ? s.at + lane : p);
    // Turn the long side of the vehicle to follow the road.
    const lengthOnX = v.userData.size.x > v.userData.size.z;
    v.rotation.y = (s.along === "x" ? (lengthOnX ? 0 : Math.PI / 2) : (lengthOnX ? Math.PI / 2 : 0)) + (dir > 0 ? 0 : Math.PI);
  }));
  if (!kit) return null;
  return (
    <group ref={group}>
      {Array.from({ length: 10 }, (_, i) => {
        const part = kit.traffic[i % kit.traffic.length];
        return <mesh key={i} geometry={part.geometry} material={part.material} scale={34} userData={{ size: part.size }} />;
      })}
    </group>
  );
}
