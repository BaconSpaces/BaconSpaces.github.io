// Grass, streets, trees, slow traffic and people. Nothing here blinks or flashes.
import { useMemo, useRef, useLayoutEffect } from "react";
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

/** Many copies of one shape, drawn in a single call. */
function Many({ spots, color, children }) {
  const ref = useRef();
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    spots.forEach((p, i) => ref.current.setMatrixAt(i, m.makeTranslation(...p)));
    ref.current.instanceMatrix.needsUpdate = true;
  }, [spots]);
  return <instancedMesh ref={ref} args={[undefined, undefined, spots.length]} frustumCulled={false}>{children}<meshStandardMaterial color={color} roughness={0.9} /></instancedMesh>;
}

const ROADS = [[0, -56, 200, 7], [0, 38, 200, 7], [-44, -9, 7, 90], [40, -9, 7, 90]]; // x, z, width, depth

export default function Life() {
  const grass = useMemo(grassTexture, []);
  const cars = useRef();
  const trees = useMemo(() => Array.from({ length: 90 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    return i < 50 ? [-96 + i * 4, 2, i % 2 ? -49 : 46] : [side * (50 + at(i, 3) * 6), 2, -45 + at(i, 4) * 75];
  }), []);
  const people = useRef();
  const walkers = useMemo(() => Array.from({ length: 36 }, (_, i) => ({ x: -90 + at(i, 5) * 180, z: i % 2 ? -51 : 33, v: (i % 3 ? 1 : -1) * (0.6 + at(i, 6)) })), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    cars.current.children.forEach((car, i) => {
      const dir = i % 2 ? 1 : -1;
      car.position.set(((((i * 17 + t * 7 * dir) % 190) + 190) % 190) - 95, 0.8, (i < 8 ? -56 : 38) + dir * 1.6);
    });
    walkers.forEach((w, i) => {
      dummy.position.set(((((w.x + w.v * t + 95) % 190) + 190) % 190) - 95, 0.8, w.z);
      dummy.updateMatrix();
      people.current.setMatrixAt(i, dummy.matrix);
    });
    people.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[900, 900]} /><meshStandardMaterial map={grass} roughness={1} envMapIntensity={0.3} /></mesh>
      {ROADS.map(([x, z, w, d]) => <mesh key={x + ":" + z} position={[x, 0.08, z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, d]} /><meshStandardMaterial color="#2a2d33" roughness={1} /></mesh>)}
      <Many spots={trees} color="#2e6b34"><coneGeometry args={[1.6, 4, 8]} /></Many>
      <instancedMesh ref={people} args={[undefined, undefined, walkers.length]} frustumCulled={false}><capsuleGeometry args={[0.3, 0.8, 3, 8]} /><meshStandardMaterial color="#d9b48f" /></instancedMesh>
      <group ref={cars}>
        {Array.from({ length: 16 }, (_, i) => (
          <group key={i}>
            <mesh><boxGeometry args={[3, 0.9, 1.5]} /><meshStandardMaterial color={["#b8434e", "#3b6fb5", "#d0a23a", "#c9ced6"][i % 4]} roughness={0.5} /></mesh>
            <mesh position={[0, 0.7, 0]}><boxGeometry args={[1.6, 0.6, 1.4]} /><meshStandardMaterial color="#202a38" /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
