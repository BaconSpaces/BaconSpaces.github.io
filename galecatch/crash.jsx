// Rapier physics for failed landings: the booster tumbles and sheds debris.
import { useState } from "react";
import { Physics, RigidBody, CylinderCollider, CuboidCollider } from "@react-three/rapier";

const rand = (n) => (Math.random() - 0.5) * n;

export default function Crash({ g, model }) {
  const [start] = useState(() => {
    const at = [(g.x - 180) / 10, Math.max(5, (650 - g.y) / 10), g.z / 10];
    return {
      at,
      velocity: [g.vx / 10, -g.vy / 10, g.vz / 10],
      body: model?.clone(),
      debris: Array.from({ length: 30 }, () => ({
        p: [at[0] + rand(2), at[1] + rand(6), at[2] + rand(2)],
        v: [g.vx / 10 + rand(14), Math.random() * 9, g.vz / 10 + rand(14)],
        s: 0.25 + Math.random() * 0.5,
        c: Math.random() < 0.35 ? "#ff7a1a" : "#dfe6ee",
      })),
    };
  });
  return (
    <Physics gravity={[0, -9.81, 0]}>
      <RigidBody position={start.at} rotation={[-g.p, 0, -g.a]} linearVelocity={start.velocity} angularVelocity={[rand(1), 0, -g.a * 2 + rand(2)]} colliders={false} ccd>
        <CylinderCollider args={[4.4, 0.6]} />
        {start.body ? <primitive object={start.body} /> : <mesh><cylinderGeometry args={[0.6, 0.6, 8.8]} /><meshStandardMaterial color="#dfe6ee" /></mesh>}
      </RigidBody>
      {start.debris.map((d, i) => (
        <RigidBody key={i} position={d.p} linearVelocity={d.v} angularVelocity={[rand(9), rand(9), rand(9)]} restitution={0.3}>
          <mesh><boxGeometry args={[d.s, d.s * 0.6, d.s]} /><meshStandardMaterial color={d.c} /></mesh>
        </RigidBody>
      ))}
      {/* Invisible solid copies of the sea, pad, tower and arms */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[400, 1, 400]} position={[0, -1, 0]} />
        <CuboidCollider args={[13, 0.5, 7]} position={[12, 0.5, 0]} />
        <CuboidCollider args={[1.3, 17, 1.8]} position={[14.9, 17, 0]} />
        {[-3, 3].map((z) => <CuboidCollider key={z} args={[7.65, 0.35, 0.3]} position={[6.15, 16.65, z]} />)}
      </RigidBody>
    </Physics>
  );
}
