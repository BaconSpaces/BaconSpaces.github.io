// Exhaust smoke and steam puffs behind the engine.
import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function Smoke({ read, bottom }) {
  const group = useRef(), next = useRef(0), wait = useRef(0);
  const [texture] = useState(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  });
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05), g = read(), puffs = group.current.children;
    wait.current -= dt;
    if (g.thrust && wait.current <= 0) {
      wait.current = 0.035;
      const s = puffs[next.current++ % puffs.length], down = bottom(g) - 2.5;
      s.position.set((g.x - 180) / 10 + Math.sin(g.a) * -down, (650 - g.y) / 10 + Math.cos(g.a) * down, g.z / 10 - Math.sin(g.p) * down);
      s.userData = { age: 0, v: new THREE.Vector3((Math.random() - 0.5) * 3, -4 - Math.random() * 3, (Math.random() - 0.5) * 3) };
    }
    for (const s of puffs) {
      const d = s.userData;
      if (!d.v || d.age > 2.2) { s.visible = false; continue; }
      d.age += dt;
      s.visible = true;
      s.position.addScaledVector(d.v, dt);
      d.v.multiplyScalar(1 - dt * 1.2);
      if (s.position.y < 1.5) s.position.y = 1.5;
      s.scale.setScalar(1.5 + d.age * 4);
      s.material.opacity = Math.max(0, 0.38 * (1 - d.age / 2.2));
      s.material.color.setRGB(1, 0.62, 0.35).lerp(new THREE.Color("#8d93a8"), Math.min(1, d.age * 2.5));
    }
  });
  return (
    <group ref={group}>
      {Array.from({ length: 70 }, (_, i) => <sprite key={i} visible={false}><spriteMaterial map={texture} transparent depthWrite={false} /></sprite>)}
    </group>
  );
}
