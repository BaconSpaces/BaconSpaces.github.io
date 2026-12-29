// The outer space colony and its monorail, from Kenney's Space Kit (CC0). One draw call per model.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import hangarB from "../assets/colony/hangar_largeB.glb";
import roundA from "../assets/colony/hangar_roundA.glb";
import roundB from "../assets/colony/hangar_roundB.glb";
import smallA from "../assets/colony/hangar_smallA.glb";
import smallB from "../assets/colony/hangar_smallB.glb";
import frame from "../assets/colony/structure_detailed.glb";
import block from "../assets/colony/structure_closed.glb";
import gate from "../assets/colony/gate_complex.glb";
import base from "../assets/colony/rocket_baseA.glb";
import fuel from "../assets/colony/rocket_fuelA.glb";
import top from "../assets/colony/rocket_topA.glb";
import chimney from "../assets/colony/chimney_detailed.glb";
import ring from "../assets/colony/pipe_ringHigh.glb";
import crystals from "../assets/colony/rock_crystalsLargeA.glb";
import track from "../assets/colony/monorail_trackStraight.glb";
import engine from "../assets/colony/monorail_trainFront.glb";
import car from "../assets/colony/monorail_trainPassenger.glb";
import dish from "../assets/colony/satelliteDish_detailed.glb";
import turret from "../assets/colony/turret_double.glb";

const FILES = { hangarB, roundA, roundB, smallA, smallB, frame, block, gate, base, fuel, top, chimney, ring, crystals, track, engine, car, dish, turret };
// What gets scattered over the outer map: [model, width in the world]
const SCATTER = [["hangarB", 18], ["roundA", 17], ["roundB", 17], ["smallA", 13], ["smallB", 13], ["frame", 12], ["block", 12], ["gate", 16], ["chimney", 7], ["ring", 14], ["crystals", 12], ["dish", 10], ["turret", 9]];
const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, metalness: 0.25, flatShading: true });
const hash = (i) => Math.abs(Math.sin(i * 127.1) * 43758.5453) % 1;

// Monorail loop around the city.
const W = 156, N = -150, S = 108;
const LOOP = [[-W, N], [W, N], [W, S], [-W, S]];
const SIDES = LOOP.map((a, i) => { const b = LOOP[(i + 1) % 4]; return { a, b, length: Math.hypot(b[0] - a[0], b[1] - a[1]), turn: Math.atan2(b[0] - a[0], b[1] - a[1]) }; });
const TOTAL = SIDES.reduce((sum, s) => sum + s.length, 0);
function onLoop(distance) {
  let d = ((distance % TOTAL) + TOTAL) % TOTAL;
  const side = SIDES.find((s) => (d < s.length ? true : ((d -= s.length), false))) || SIDES[0];
  const t = d / side.length;
  return [side.a[0] + (side.b[0] - side.a[0]) * t, side.a[1] + (side.b[1] - side.a[1]) * t, side.turn];
}

function Batch({ part, spots }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    spots.forEach(([x, y, z, scale, turn], i) => {
      d.position.set(x, y, z);
      d.scale.setScalar(scale);
      d.rotation.y = turn;
      d.updateMatrix();
      ref.current.setMatrixAt(i, d.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [part, spots]);
  return <instancedMesh ref={ref} args={[part.geometry, paint, spots.length]} frustumCulled={false} />;
}

/** Works out every placement once. */
function layout(kit) {
  const spots = Object.fromEntries(Object.keys(kit).map((k) => [k, []]));
  const fit = (name, width) => width / Math.max(kit[name].size.x, kit[name].size.z);
  let i = 0;
  for (let x = -330; x <= 330; x += 24) for (let z = -330; z <= 260; z += 24) {
    i++;
    if (Math.abs(x) < 168 && z > -162 && z < 120) continue; // the city itself
    if (Math.abs(x) < 170 && z < -168 && z > -250) continue; // the back skyline
    const px = x + (hash(i) - 0.5) * 8, pz = z + (hash(i + 7) - 0.5) * 8, turn = Math.floor(hash(i + 3) * 4) * (Math.PI / 2);
    if (i % 9 === 0) {
      // A rocket on its stand, stacked from three parts.
      let y = 0;
      for (const name of ["base", "fuel", "top"]) {
        const k = fit(name === "base" ? "base" : name, name === "base" ? 8 : 6);
        spots[name].push([px, y, pz, k, turn]);
        y += kit[name].size.y * k;
      }
    } else {
      const [name, width] = SCATTER[Math.floor(hash(i + 11) * SCATTER.length)];
      spots[name].push([px, 0, pz, fit(name, width), turn]);
    }
  }
  const step = 8;
  SIDES.forEach((s) => {
    for (let d = step / 2; d < s.length; d += step) {
      const t = d / s.length;
      spots.track.push([s.a[0] + (s.b[0] - s.a[0]) * t, 5, s.a[1] + (s.b[1] - s.a[1]) * t, fit("track", step), s.turn]);
    }
  });
  return spots;
}

export default function Colony() {
  const [data, set] = useState(null);
  const train = useRef();
  useEffect(() => {
    Promise.all(Object.entries(FILES).map(([name, file]) => new Promise((done, fail) => new GLTFLoader().parse(file.slice().buffer, "", ({ scene }) => {
      scene.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.computeBoundingBox();
        done([name, { geometry: o.geometry, size: o.geometry.boundingBox.getSize(new THREE.Vector3()) }]);
      });
    }, fail)))).then((list) => { const kit = Object.fromEntries(list); set({ kit, spots: layout(kit) }); }, (e) => console.warn("Colony failed to load", e));
  }, []);
  useFrame(({ clock }) => train.current?.children.forEach((c, i) => {
    const [x, z, turn] = onLoop(clock.elapsedTime * 16 - i * 8.2);
    c.position.set(x, 6.4, z);
    c.rotation.y = turn;
  }));
  if (!data) return null;
  const { kit, spots } = data;
  return (
    <group>
      {Object.entries(spots).map(([name, list]) => list.length > 0 && <Batch key={name} part={kit[name]} spots={list} />)}
      <group ref={train}>
        {["engine", "car", "car", "car", "car"].map((name, i) => <mesh key={i} geometry={kit[name].geometry} material={paint} scale={8 / Math.max(kit[name].size.x, kit[name].size.z)} />)}
      </group>
    </group>
  );
}
