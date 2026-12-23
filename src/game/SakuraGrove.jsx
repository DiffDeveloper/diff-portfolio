import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, DoubleSide, Object3D, Vector3 } from "three";
import { getGroundHeight } from "./worldConfig";

const trees = [
  [-8, 12, 1],
  [8, 9, 0.93],
  [-15, 6, 1.1],
  [16, -1, 1.18],
  [11, -12, 1],
  [-14, -9, 1.2],
  [-7, -19, 1],
  [3, -20, 1.25],
  [18, -14, 0.85],
  [21, 9, 0.86],
  [9, 20, 1.1],
  [-11, 19, 0.87],
  [-21, -2, 0.96],
];
const petals = 112;
const decorative = { ignoreCameraCollision: true };
const colors = ["#d87b91", "#eb92a3", "#ffb5bf", "#ffccd0", "#ffe1d7"];

export default function SakuraGrove({ still }) {
  const wood = useRef(),
    flowers = useRef(),
    shadows = useRef();
  useLayoutEffect(() => {
    const dummy = new Object3D();
    const up = new Vector3(0, 1, 0);
    let branch = 0,
      bloom = 0;
    function stem(a, b, r) {
      const direction = b.clone().sub(a);
      dummy.position.lerpVectors(a, b, 0.5);
      dummy.scale.set(r, direction.length(), r);
      dummy.quaternion.setFromUnitVectors(up, direction.normalize());
      dummy.updateMatrix();
      wood.current.setMatrixAt(branch++, dummy.matrix);
    }
    trees.forEach(([x, z, s], i) => {
      const y = getGroundHeight(x, z);
      const point = (dx, dy, dz) => new Vector3(x + s * dx, y + s * dy, z + s * dz);
      const base = point(0, 0, 0);
      dummy.position.copy(base);
      dummy.position.y += 0.018;
      dummy.rotation.set(-Math.PI / 2, 0, i);
      dummy.scale.set(1.9 * s, 1.44 * s, 1);
      dummy.updateMatrix();
      shadows.current.setMatrixAt(i, dummy.matrix);
      const fork = point(0.32 * Math.cos(i), 1.95, 0.18 * Math.sin(i));
      stem(base, fork, 0.28 * s);
      for (let j = 0; j < 6; j++) {
        const angle = i * 2 + j * 1.257;
        const d = j === 5 ? 0.32 : 1.65 + 0.3 * Math.cos(i + j);
        const tip = point(
          d * Math.sin(angle),
          j === 5 ? 4.3 : 3.15 + 0.48 * Math.cos(angle * 3),
          d * Math.cos(angle),
        );
        stem(fork, tip, 0.138 * s);
        for (let k = 0; k < 5; k++) {
          const a = angle + 2.4 * k;
          const size = (1.18 - 0.07 * k) * s;
          dummy.position
            .copy(tip)
            .addScaledVector(
              new Vector3(0.68 * Math.cos(a), 0.29 * k - 0.4, 0.68 * Math.sin(a)),
              s,
            );
          dummy.scale.set(size, 0.71 * size, size);
          dummy.rotation.set(0.12 * Math.sin(a), a, 0.16 * Math.cos(a));
          dummy.updateMatrix();
          flowers.current.setMatrixAt(bloom, dummy.matrix);
          flowers.current.setColorAt(bloom++, new Color(colors[k]));
        }
      }
    });
    for (const mesh of [wood.current, flowers.current, shadows.current]) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    flowers.current.instanceColor.needsUpdate = true;
  }, []);
  return (
    <>
      <instancedMesh ref={wood} args={[null, null, trees.length * 7]} userData={decorative}>
        <cylinderGeometry args={[0.46, 1, 1, 7]} />
        <meshStandardMaterial color="#603940" flatShading />
      </instancedMesh>
      <instancedMesh ref={flowers} args={[null, null, trees.length * 30]} userData={decorative}>
        <dodecahedronGeometry />
        <meshStandardMaterial flatShading roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={shadows} args={[null, null, trees.length]} userData={decorative}>
        <circleGeometry args={[1, 15]} />
        <meshBasicMaterial color="#703842" transparent opacity={0.15} depthWrite={false} />
      </instancedMesh>
      <Petals still={still} />
    </>
  );
}

function Petals({ still }) {
  const mesh = useRef();
  const dummy = useRef(null);
  useLayoutEffect(() => {
    dummy.current = new Object3D();
    if (still) positionPetals(0);
  }, [still]);
  useFrame(({ clock }) => {
    if (!still) positionPetals(clock.elapsedTime);
  });
  function positionPetals(t) {
    const obj = dummy.current;
    for (let i = 0; i < petals; i++) {
      const a = i * 2.39996,
        r = 5 + ((i * 7.13) % 18);
      obj.position.set(
        r * Math.cos(a) + 1.5 * Math.sin(t * 0.56 + i),
        8 - ((i * 1.7 + t * (0.52 + 0.06 * (i % 6))) % 8),
        r * Math.sin(a) + 0.66 * Math.cos(t + i),
      );
      obj.rotation.set(t + i, a + t * 0.8, Math.sin(t * 2 + i));
      obj.updateMatrix();
      mesh.current.setMatrixAt(i, obj.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  }
  return (
    <instancedMesh
      ref={mesh}
      args={[null, null, petals]}
      frustumCulled={false}
      userData={decorative}
    >
      <planeGeometry args={[0.105, 0.055]} />
      <meshBasicMaterial color="#df6986" side={DoubleSide} />
    </instancedMesh>
  );
}
