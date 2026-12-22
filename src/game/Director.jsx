import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector3, Quaternion, Matrix4 } from "three";
import { getGroundHeight, LOCATIONS_RESOLVED, TOUR, STOP_SECONDS } from "./worldConfig";

export default function Director({ time, still, mode }) {
  const ready = useRef(false);
  const rig = useMemo(
    () => ({
      chapter: null,
      origin: new Vector3(),
      aim: new Vector3(),
      initialAim: new Vector3(),
      travel: 1,
      eye: new Vector3(),
      target: new Vector3(),
      rotation: new Quaternion(),
      matrix: new Matrix4(),
    }),
    [],
  );
  useFrame(({ camera, clock }, delta) => {
    const intro = mode === "welcome";
    const shot = intro ? 0 : Math.min(TOUR.length - 1, Math.floor(time.current / STOP_SECONDS));
    const [x, z] = LOCATIONS_RESOLVED.find((loc) => loc.id === TOUR[shot].id).position;
    const vertical = camera.aspect < 1;
    const height = getGroundHeight(x, z) + (shot === 0 ? 3.65 : 2.35);
    const t = still
      ? 0.35
      : intro
        ? 0.5 + 0.5 * Math.sin(clock.elapsedTime * 0.14)
        : (time.current / STOP_SECONDS) % 1;
    const angle = [0.35, -0.51, -0.42, 0.23, 0.12][shot] + (t - 0.5) * (intro ? 0.36 : 1.14);
    const distance = (shot === 0 ? 14 : 9) * (vertical ? 1.35 : 1) * (1.13 - 0.26 * t);
    const side = vertical ? 0 : distance * 0.32;
    rig.eye.set(
      x + distance * Math.sin(angle),
      height + distance * (0.31 - 0.27 * t),
      z + distance * Math.cos(angle),
    );
    rig.target.set(
      x - side * Math.cos(angle),
      height - distance * (vertical ? 0.21 : 0.05),
      z + side * Math.sin(angle),
    );
    // Lift above the columns during a chapter change. A new seek can start
    // anywhere along the arc without snapping back to the previous stop.
    if (rig.chapter !== shot) {
      rig.chapter = shot;
      rig.origin.copy(camera.position);
      rig.initialAim.copy(rig.aim);
      rig.travel = ready.current && !still ? 0 : 1;
    }
    const dt = Math.min(delta, 0.12);
    if (rig.travel < 1) {
      rig.travel = Math.min(1, rig.travel + dt / 1.35);
      const u = rig.travel;
      const blend = u * u * (3 - 2 * u);
      camera.position.lerpVectors(rig.origin, rig.eye, blend);
      camera.position.y += 9 * Math.sin(Math.PI * u) ** 2;
      rig.aim.lerpVectors(rig.initialAim, rig.target, blend);
      camera.lookAt(rig.aim);
    } else {
      const k = !ready.current || still ? 1 : 1 - Math.exp(-dt * 4.5);
      camera.position.lerp(rig.eye, k);
      rig.aim.lerp(rig.target, k);
      rig.matrix.lookAt(camera.position, rig.aim, camera.up);
      camera.quaternion.slerp(rig.rotation.setFromRotationMatrix(rig.matrix), k);
    }
    ready.current = true;
  });
  return null;
}
