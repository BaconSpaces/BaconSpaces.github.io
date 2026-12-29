// Spaceships from Kenney's Space Kit (CC0): they hop between landing pads.
import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import cargoA from "../assets/ships/craft_cargoA.glb";
import cargoB from "../assets/ships/craft_cargoB.glb";
import miner from "../assets/ships/craft_miner.glb";
import racer from "../assets/ships/craft_racer.glb";
import speederA from "../assets/ships/craft_speederA.glb";
import speederB from "../assets/ships/craft_speederB.glb";
import speederC from "../assets/ships/craft_speederC.glb";
import speederD from "../assets/ships/craft_speederD.glb";

const FILES = [cargoA, cargoB, miner, racer, speederA, speederB, speederC, speederD];
const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.3, flatShading: true });
const PADS = [[-36, 2], [-36, -18], [33, 6], [-36, 22], [-120, 4], [118, 8], [-58, 98], [52, 98], [32, -44], [-100, -135], [96, -135]];

function useShapes() {
  const [shapes, set] = useState([]);
  useEffect(() => {
    Promise.all(FILES.map((data) => new Promise((done, fail) => new GLTFLoader().parse(data.slice().buffer, "", ({ scene }) => {
      scene.traverse((o) => o.isMesh && done(o.geometry));
    }, fail)))).then(set, (e) => console.warn("Ships failed to load", e));
  }, []);
  return shapes;
}

/** The same ships as flyable craft: nose along the arms, sized to fit between them, top just above the collar. */
export function useFlyable() {
  const shapes = useShapes();
  return useMemo(() => shapes.map((shape) => {
    const g = shape.clone().rotateY(Math.PI / 2);
    g.computeBoundingBox();
    const size = g.boundingBox.getSize(new THREE.Vector3());
    const k = Math.min(3.6 / size.x, 1.6 / size.z);
    g.scale(k, k, k).translate(0, 3.9 - size.y * k, 0);
    const group = new THREE.Group().add(new THREE.Mesh(g, paint));
    group.userData.bottom = 3.9 - size.y * k;
    return group;
  }), [shapes]);
}

export default function Ships() {
  const shapes = useShapes();
  const fleet = useRef();
  // Each ship waits on a pad, lifts off, flies to another pad and settles.
  useFrame(({ clock }) => fleet.current?.children.forEach((ship, i) => {
    const t = clock.elapsedTime / (16 + (i % 3) * 3) + i * 0.37, leg = Math.floor(t), u = THREE.MathUtils.clamp((t - leg - 0.2) / 0.8, 0, 1);
    const [ax, az] = PADS[(i + leg * 3) % PADS.length], [bx, bz] = PADS[(i + (leg + 1) * 3) % PADS.length];
    const s = u * u * (3 - 2 * u);
    ship.position.set(ax + (bx - ax) * s, 0.6 + Math.sin(Math.PI * u) * (30 + (i % 4) * 6), az + (bz - az) * s);
    if (u > 0 && u < 1) ship.rotation.y = Math.atan2(bx - ax, bz - az);
  }));
  return (
    <group>
      {PADS.map(([x, z]) => (
        <mesh key={x + ":" + z} position={[x, 0.45, z]}><cylinderGeometry args={[4.6, 4.8, 0.5, 20]} /><meshStandardMaterial color="#4a5263" roughness={0.8} /></mesh>
      ))}
      <group ref={fleet}>{shapes.map((g, i) => <mesh key={i} geometry={g} material={paint} scale={2.8} />)}</group>
    </group>
  );
}
