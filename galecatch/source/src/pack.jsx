// Pulls single houses and vehicles out of the asset pack, which is laid out as a display sheet.
import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import packGlb from "../assets/pack.glb";

const HOUSES = Array.from({ length: 9 }, (_, i) => `Building_${i + 1}_`);
const TRAFFIC = ["Bus_1_", "Car_1_1_", "Taxi_", "Car_2_2_", "Police_", "Car_3_3_", "Fire_Truck_", "Car_1_3_", "Ambulance_", "Pickup_1_", "Truck_2_", "Car_2_1_", "Bus_3_", "Pickup_3_", "Gas_Truck_", "Car_3_1_"];
// [name, height in the world]
const PROPS = [["Tree_1_", 3.6], ["Tree_2_", 3.2], ["Bus_Stop_", 2.4], ["Hot_Dog_", 2.4], ["Newspaper_Stand_", 2.6], ["Traffic_Light_1_", 4.2], ["Hydrant_", 0.8]];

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
      set({ houses: HOUSES.map(take).filter(Boolean), traffic: TRAFFIC.map(take).filter(Boolean), props: PROPS.map(([n, h]) => { const p = take(n); return p && { ...p, height: h }; }).filter(Boolean) });
    }, (e) => console.warn("Asset pack failed to load", e));
  }, []);
  return kit;
}

/** Buses and trucks driving along the given streets. */
export function Traffic({ kit, streets }) {
  const group = useRef();
  useFrame(({ clock }) => group.current?.children.forEach((v, i) => {
    const s = streets[(i * 7 + 1) % streets.length], dir = i % 2 ? 1 : -1, long = s.to - s.from;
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
      {Array.from({ length: 64 }, (_, i) => {
        const part = kit.traffic[i % kit.traffic.length];
        return <mesh key={i} geometry={part.geometry} material={part.material} scale={(part.size.y > part.size.x * 1.2 || Math.max(part.size.x, part.size.z) > 0.45 ? 6.5 : 3.4) / Math.max(part.size.x, part.size.z)} userData={{ size: part.size }} />;
      })}
    </group>
  );
}

/** Trees, stalls, stops, lights and hydrants standing along the pavements. */
export function Props({ kit, blocks }) {
  if (!kit) return null;
  return kit.props.map((part, k) => <PropSet key={k} part={part} spots={blocks.flatMap(([x0, x1, z0, z1], i) => {
    const t = 0.15 + ((i * 3 + k * 5) % 8) / 10, side = (i + k) % 2;
    return (i + k) % 3 === 0 || k < 2 ? [[x0 + (x1 - x0) * t, side ? z0 + 0.9 : z1 - 0.9]] : [];
  })} />);
}

function PropSet({ part, spots }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    d.scale.setScalar(part.height / part.size.y);
    spots.forEach(([x, z], i) => {
      d.position.set(x, 0.3, z);
      d.updateMatrix();
      ref.current.setMatrixAt(i, d.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [part, spots]);
  return <instancedMesh ref={ref} args={[part.geometry, part.material, spots.length]} frustumCulled={false} />;
}
