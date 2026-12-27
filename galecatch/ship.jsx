// The upper-stage Ship, caught on even-numbered levels. Same height and pin position as the booster.
const Part = ({ p, r, children, c }) => (
  <mesh position={p} rotation={r}>{children}<meshStandardMaterial color={c} metalness={0.25} roughness={0.4} /></mesh>
);

export default function Ship() {
  return (
    <group>
      <Part p={[0, -1.1, 0]} c="#c9d2dc"><cylinderGeometry args={[0.85, 0.85, 6.6, 24]} /></Part>
      <Part p={[0, -1.1, 0]} c="#171a21"><cylinderGeometry args={[0.87, 0.87, 6.6, 24, 1, true, Math.PI / 2, Math.PI]} /></Part>
      <Part p={[0, 3.3, 0]} c="#c9d2dc"><coneGeometry args={[0.85, 2.2, 24]} /></Part>
      {[-1, 1].map((side) => (
        <group key={side}>
          <Part p={[side * 1.15, 2.4, 0]} r={[0, 0, side * 0.2]} c="#2a303c"><boxGeometry args={[0.8, 1.5, 0.16]} /></Part>
          <Part p={[side * 1.3, -3.3, 0]} c="#2a303c"><boxGeometry args={[1, 2.1, 0.18]} /></Part>
        </group>
      ))}
    </group>
  );
}
