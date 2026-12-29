// Grass, streets, trees, slow traffic and people. Nothing here blinks or flashes.
import { useMemo, useRef, useLayoutEffect, useState, useEffect } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { BLOCKS, STREETS, ROAD } from "./town.js";
import carGlb from "../assets/car.glb";
import npcGlb from "../assets/npc.glb";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const rnd = (i, k) => (Math.sin(i * 91.7 + k * 47.3) * 43758.5453) % 1;
const at = (i, k) => Math.abs(rnd(i, k));

function grassTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  x.fillStyle = "#2f5a2c";
  x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 700; i++) {
    x.fillStyle = ["#3a6b33", "#294f27", "#447538"][i % 3];
    x.fillRect(at(i, 1) * 128, at(i, 2) * 128, 2, 4);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(60, 60);
  t.anisotropy = 8;
  return t;
}

/** Many copies of one shape, drawn in a single call. Spots are [x, y, z, scaleX, scaleY, scaleZ]. */
function Many({ spots, color, basic, children }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    spots.forEach(([x, y, z, sx = 1, sy = 1, sz = 1], i) => {
      d.position.set(x, y, z);
      d.scale.set(sx, sy, sz);
      d.updateMatrix();
      ref.current.setMatrixAt(i, d.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [spots]);
  return <instancedMesh ref={ref} args={[undefined, undefined, spots.length]} frustumCulled={false}>{children}{basic ? <meshBasicMaterial color={color} /> : <meshStandardMaterial color={color} roughness={0.95} />}</instancedMesh>;
}

/** The single merged, vertex-coloured shape inside one of the slimmed models. */
function useShape(data, scale = 1) {
  const [shape, set] = useState(null);
  useEffect(() => {
    new GLTFLoader().parse(data.slice().buffer, "", ({ scene }) => scene.traverse((o) => {
      if (!o.isMesh) return;
      const g = o.geometry.toNonIndexed();
      g.scale(scale, scale, scale);
      g.computeVertexNormals();
      set(g);
    }), (e) => console.warn("Model failed to load", e));
  }, [data, scale]);
  return shape;
}
const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.2 });

// Legs and arms swing in the vertex shader, so dozens of people cost one draw call.
const stride = { value: 0 };
const walking = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
walking.onBeforeCompile = (shader) => {
  shader.uniforms.stride = stride;
  shader.vertexShader = "uniform float stride;\n" + shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
    float phase = stride * 6.0 + float(gl_InstanceID) * 1.7;
    float side = position.x > 0.0 ? 1.0 : -1.0;
    bool leg = position.y < 0.95 && abs(position.x) < 0.32;
    bool arm = !leg && abs(position.x) > 0.25 && position.y < 1.5;
    if (leg || arm) {
      float pivot = leg ? 0.95 : 1.45;
      float a = sin(phase) * side * (leg ? 0.55 : -0.4);
      float dy = transformed.y - pivot, dz = transformed.z;
      transformed.y = pivot + dy * cos(a) - dz * sin(a);
      transformed.z = dy * sin(a) + dz * cos(a);
    }
    transformed.y += abs(cos(phase)) * 0.06;`);
};

const span = (s, p) => s.from + ((((p % (s.to - s.from)) + (s.to - s.from)) % (s.to - s.from)));

/** Places item number i at distance p along its street, offset sideways. */
function place(d, s, p, offset, y, dir) {
  const v = span(s, p);
  if (s.along === "x") { d.position.set(v, y, s.at + offset); d.rotation.y = (dir * Math.PI) / 2; }
  else { d.position.set(s.at + offset, y, v); d.rotation.y = dir > 0 ? 0 : Math.PI; }
  d.updateMatrix();
}

export default function Life() {
  const grass = useMemo(grassTexture, []);
  const car = useShape(carGlb, 4.2), npc = useShape(npcGlb);
  const cars = useRef(), people = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const near = useMemo(() => STREETS.filter((s) => s.at >= -78 && s.at <= 62), []);
  const plan = useMemo(() => {
    const walks = BLOCKS.map(([x0, x1, z0, z1]) => [(x0 + x1) / 2, 0.15, (z0 + z1) / 2, x1 - x0, 0.3, z1 - z0]);
    const dashes = STREETS.flatMap((s) => Array.from({ length: Math.floor((s.to - s.from) / 6) }, (_, i) => {
      const v = s.from + 3 + i * 6;
      return s.along === "x" ? [v, 0.14, s.at, 2.4, 0.02, 0.2] : [s.at, 0.14, v, 0.2, 0.02, 2.4];
    }));
    const posts = BLOCKS.flatMap(([x0, x1, z0, z1]) => [[x0 + 0.6, 2, z0 + 0.6], [x1 - 0.6, 2, z1 - 0.6]]);
    const trees = [
      ...BLOCKS.flatMap(([x0, x1, z0, z1]) => [[x1 - 1.4, 1.5, z0 + 1.4], [x0 + 1.4, 1.5, z1 - 1.4]]),
      ...Array.from({ length: 30 }, (_, i) => [-105 + i * 7.2, 1.5, 45]),
    ];
    return { walks, dashes, posts, trees, lamps: posts.map(([x, , z]) => [x, 4.1, z]) };
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    stride.value = t;
    if (cars.current) {
      for (let i = 0; i < 36; i++) {
        const s = near[i % near.length], dir = i % 2 ? 1 : -1;
        place(dummy, s, i * 29 + t * (6.5 + (i % 5) * 0.9) * dir, s.along === "x" ? dir * 1.7 : -dir * 1.7, 0.15, dir);
        cars.current.setMatrixAt(i, dummy.matrix);
      }
      cars.current.instanceMatrix.needsUpdate = true;
    }
    if (people.current) {
      for (let i = 0; i < 160; i++) {
        const s = near[(i * 3) % near.length], dir = i % 3 ? 1 : -1;
        place(dummy, s, i * 19 + t * (1.35 + (i % 7) * 0.12) * dir, (i % 2 ? 1 : -1) * (4.2 + (i % 5) * 0.3), 0.3, dir);
        people.current.setMatrixAt(i, dummy.matrix);
      }
      people.current.instanceMatrix.needsUpdate = true;
    }
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[900, 900]} /><meshStandardMaterial map={grass} roughness={1} envMapIntensity={0.3} /></mesh>
      {STREETS.map((s, i) => {
        const long = s.to - s.from + ROAD, mid = (s.from + s.to) / 2, x = s.along === "x";
        return <mesh key={i} position={[x ? mid : s.at, x ? 0.08 : 0.1, x ? s.at : mid]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={x ? [long, ROAD] : [ROAD, long]} /><meshStandardMaterial color="#25282e" roughness={1} /></mesh>;
      })}
      <Many spots={plan.walks} color="#6b6f76"><boxGeometry /></Many>
      <Many spots={plan.dashes} color="#b9b39a" basic><boxGeometry /></Many>
      <Many spots={plan.posts} color="#3a3f48"><cylinderGeometry args={[0.12, 0.16, 4, 5]} /></Many>
      <Many spots={plan.lamps} color="#ffd9a0" basic><sphereGeometry args={[0.38, 6, 4]} /></Many>
      <Many spots={plan.trees} color="#2e6b34"><coneGeometry args={[1.1, 2.8, 7]} /></Many>
      {car && <instancedMesh ref={cars} args={[car, paint, 36]} frustumCulled={false} scale={1} />}
      {npc && <instancedMesh ref={people} args={[npc, walking, 160]} frustumCulled={false} />}
    </group>
  );
}
