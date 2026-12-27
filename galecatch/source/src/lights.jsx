// Catcher lights: only in play, and only when Seizure friendly is off.
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { settings } from "./settings.js";

export default function CatcherLights({ children }) {
  const ref = useRef();
  useFrame(() => (ref.current.visible = !settings.calm && settings.playing));
  return <group ref={ref} visible={false}>{children}</group>;
}
