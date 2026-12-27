// Spaceport details: fuel tanks, tracking dishes and slow drones with steady lights.
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function Port() {
  const drones = useRef();
  useFrame(({ clock }) => drones.current.children.forEach((d, i) => {
    const a = clock.elapsedTime * (0.05 + (i % 3) * 0.015) + i * 1.05, r = 62 + (i % 3) * 14;
    d.position.set(Math.cos(a) * r, 34 + (i % 4) * 4, Math.sin(a) * r - 40);
    d.rotation.y = -a;
  }));
  return (
    <group>
      {[[30, -30], [35, -22], [30, -14]].map(([x, z]) => (
        <group key={z} position={[x, 0, z]}>
          <mesh position={[0, 3, 0]}><cylinderGeometry args={[2.4, 2.4, 6, 16]} /><meshStandardMaterial color="#cfd6de" metalness={0.5} roughness={0.4} /></mesh>
          <mesh position={[0, 6, 0]}><sphereGeometry args={[2.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#cfd6de" metalness={0.5} roughness={0.4} /></mesh>
        </group>
      ))}
      {[[-36, 18], [32, 22]].map(([x, z]) => (
        <group key={x} position={[x, 0, z]}>
          <mesh position={[0, 2, 0]}><cylinderGeometry args={[0.4, 0.7, 4, 8]} /><meshStandardMaterial color="#8c96a6" /></mesh>
          <mesh position={[0, 4.6, 0]} rotation={[0.8, 0, 0]}><sphereGeometry args={[2.6, 16, 8, 0, Math.PI * 2, Math.PI * 0.68, Math.PI * 0.32]} /><meshStandardMaterial color="#dfe7f2" side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
      <group ref={drones}>
        {Array.from({ length: 6 }, (_, i) => (
          <group key={i}>
            <mesh><boxGeometry args={[0.9, 0.5, 2.4]} /><meshStandardMaterial color="#aab4c4" metalness={0.6} roughness={0.3} /></mesh>
            <mesh><boxGeometry args={[3, 0.12, 0.7]} /><meshStandardMaterial color="#3b6fb5" /></mesh>
            <mesh position={[0, 0, -1.3]}><sphereGeometry args={[0.2, 8, 6]} /><meshBasicMaterial color="#8fd8ff" /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
