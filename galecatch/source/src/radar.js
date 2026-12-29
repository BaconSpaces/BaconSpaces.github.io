// Top-down targeting radar, rendered by the Threedog.js engine next to the react-three-fiber scene.
import { createEngine, THREE } from "threedog";

export async function startRadar(canvas, read) {
  const engine = createEngine({ canvas, lights: false });
  engine.scene.background = new THREE.Color(0x07101c);
  engine.camera.position.set(2, 40, 0.01);
  engine.camera.lookAt(2, 0, 0);
  const add = (geometry, color, x, z) => {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color }));
    mesh.position.set(x, 0, z);
    engine.scene.add(mesh);
    return mesh;
  };
  const arms = [-2.6, 2.6].map((z) => add(new THREE.BoxGeometry(15.3, 0.2, 0.5), 0xffb000, 6, z));
  add(new THREE.BoxGeometry(2.6, 0.2, 3.6), 0x8795a8, 15, 0);
  const ring = add(new THREE.RingGeometry(1.9, 2.2, 32).rotateX(-Math.PI / 2), 0x8ff0b0, 2.5, 0);
  const ship = add(new THREE.SphereGeometry(1.1, 16, 12), 0xff28a0, -10, 2.5);
  engine.onFrame(() => {
    const g = read();
    arms.forEach((a, i) => (a.position.z = (i ? 2.6 : -2.6) + g.arm / 10));
    ring.position.z = g.arm / 10;
    ship.position.set((g.x - 180) / 10, 0, g.z / 10);
  });
  await engine.start();
}
