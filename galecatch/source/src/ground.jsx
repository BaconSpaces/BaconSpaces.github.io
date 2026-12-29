// Spaceport ground features from Kenney's Space Kit (CC0): hangars, rovers, astronauts and equipment.
import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import hangar from "../assets/port/hangar_largeA.glb";
import dome from "../assets/port/hangar_roundGlass.glb";
import rover from "../assets/port/rover.glb";
import suitA from "../assets/port/astronautA.glb";
import suitB from "../assets/port/astronautB.glb";
import dish from "../assets/port/satelliteDish_large.glb";
import generator from "../assets/port/machine_generatorLarge.glb";
import barrels from "../assets/port/barrels.glb";

const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2, flatShading: true });
const FILES = { hangar, dome, rover, suitA, suitB, dish, generator, barrels };

/** name, x, z, height, turn */
const FIXED = [
  ["hangar", -54, -12, 6, Math.PI / 2], ["hangar", 54, -38, 6, -Math.PI / 2], ["dome", 33, -44, 4, 0], ["dome", -54, 20, 5, 0],
  ["dish", 36, 28, 7, -0.6], ["generator", 27, -18, 2.4, 0], ["generator", -30, 30, 2.4, 1], ["barrels", 24, 12, 1.2, 0], ["barrels", -24, 14, 1.2, 2],
];

export default function Ground() {
  const [kit, set] = useState(null);
  const rovers = useRef(), crew = useRef();
  useEffect(() => {
    Promise.all(Object.entries(FILES).map(([name, data]) => new Promise((done, fail) => new GLTFLoader().parse(data.slice().buffer, "", ({ scene }) => {
      scene.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.computeBoundingBox();
        done([name, { geometry: o.geometry, height: o.geometry.boundingBox.max.y }]);
      });
    }, fail)))).then((list) => set(Object.fromEntries(list)), (e) => console.warn("Ground features failed to load", e));
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    rovers.current?.children.forEach((r, i) => {
      const a = t * 0.16 * (i % 2 ? 1 : -1) + i * 2.1, rx = 24 + i * 2, rz = 24 + i;
      r.position.set(Math.cos(a) * rx - 6, 0.2, Math.sin(a) * rz - 4);
      r.rotation.y = Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz) + (i % 2 ? 0 : Math.PI);
    });
    crew.current?.children.forEach((p, i) => {
      const a = t * (0.25 + (i % 3) * 0.08) + i, cx = i % 2 ? 26 : -30, cz = -24 + (i % 5) * 11;
      p.position.set(cx + Math.cos(a) * 3, 0.2 + Math.abs(Math.sin(t * 5 + i)) * 0.12, cz + Math.sin(a) * 3);
      p.rotation.y = -a;
    });
  });
  if (!kit) return null;
  const mesh = (name, height, props) => <mesh geometry={kit[name].geometry} material={paint} scale={height / kit[name].height} {...props} />;
  return (
    <group>
      {FIXED.map(([name, x, z, h, turn], i) => <group key={i}>{mesh(name, h, { position: [x, 0.3, z], rotation: [0, turn, 0] })}</group>)}
      <group ref={rovers}>{[0, 1, 2, 3].map((i) => <group key={i}>{mesh("rover", 1.8)}</group>)}</group>
      <group ref={crew}>{Array.from({ length: 16 }, (_, i) => <group key={i}>{mesh(i % 2 ? "suitA" : "suitB", 2)}</group>)}</group>
    </group>
  );
}
