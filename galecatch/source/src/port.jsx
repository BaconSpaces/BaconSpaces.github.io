// Spaceport details: fuel tanks, tracking dishes.
import * as THREE from "three";

export default function Port() {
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
    </group>
  );
}
