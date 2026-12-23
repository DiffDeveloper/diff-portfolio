import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { getGroundHeight } from "./worldConfig";
import { Glow, Inscription } from "./props";

const roseGold = { color: "#dc9982", metalness: 0.89, roughness: 0.2, envMapIntensity: 1.22 };
const marble = { color: "#efd8c8", metalness: 0.14, roughness: 0.55 };
const chrome = { color: "#888888", metalness: 1, roughness: 0.095, envMapIntensity: 1.7 };
const slate = { color: "#373737", metalness: 0.8, roughness: 0.34 };
function SymbolMesh({ id, steel }) {
  switch (id) {
    case "root":
      return (
        <mesh>
          <torusKnotGeometry args={[1, 0.335, 192, 18, 2, 3]} />
          <meshStandardMaterial {...steel} />
        </mesh>
      );
    case "languages":
      return (
        <group>
          {[-1, 0, 1].map((i) => (
            <mesh
              key={i}
              position-x={i * 0.54}
              rotation-z={-0.36}
              scale={[0.26, 1.3 - Math.abs(i) * 0.4, 0.4]}
            >
              <octahedronGeometry />
              <meshStandardMaterial {...steel} />
            </mesh>
          ))}
        </group>
      );
    case "frontend":
      return (
        <group>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation-z={(i * Math.PI) / 3} scale={[1.1, 0.47, 0.7]}>
              <torusGeometry args={[1, 0.087, 12, 64]} />
              <meshStandardMaterial {...steel} />
            </mesh>
          ))}
          <mesh>
            <sphereGeometry args={[0.19]} />
            <meshBasicMaterial toneMapped={false} />
          </mesh>
        </group>
      );
    case "databases":
      return (
        <group>
          {[-1, 0, 1].map((i) => (
            <mesh key={i} position-y={i * 0.55}>
              <cylinderGeometry args={[0.78, 0.78, 0.4, 48]} />
              <meshStandardMaterial {...steel} />
            </mesh>
          ))}
        </group>
      );
    case "tools":
      return (
        <mesh>
          <torusKnotGeometry args={[0.67, 0.13, 155, 12, 3, 5]} />
          <meshStandardMaterial {...steel} />
        </mesh>
      );
    case "backend":
      return (
        <group rotation={[0.54, 0, 0.78]}>
          <mesh>
            <boxGeometry args={[1.1, 1.1, 1.1]} />
            <meshStandardMaterial {...steel} />
          </mesh>
          <mesh>
            <boxGeometry args={[1.44, 1.44, 1.44]} />
            <meshBasicMaterial wireframe />
          </mesh>
        </group>
      );
    case "exploring":
      return (
        <mesh scale={[0.8, 1.26, 0.8]}>
          <icosahedronGeometry />
          <meshStandardMaterial {...steel} flatShading />
        </mesh>
      );
    default:
      return (
        <mesh>
          <octahedronGeometry args={[0.8]} />
          <meshStandardMaterial {...steel} />
        </mesh>
      );
  }
}
function Gallery({ kind, stone }) {
  const count = { workshop: 7, library: 9, beacon: 3, hall: 5, camp: 4 }[kind];
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const t = i / (count - 1) - 0.5;
        const height =
          kind === "beacon"
            ? 5 - 6 * Math.abs(t)
            : kind === "library"
              ? 3 + 2 * t
              : 3 + 2 * Math.abs(t);
        return (
          <group key={i} position={[t * 3.6, 0, -0.45 - Math.cos(t * 4)]} rotation-y={-t * 1.7}>
            <mesh position-y={height / 2}>
              <boxGeometry args={[2.6 / count, height, 0.38]} />
              <meshStandardMaterial {...stone} />
            </mesh>
            <mesh position-y={height + 0.03}>
              <boxGeometry args={[2.6 / count, 0.044, 0.38]} />
              <meshBasicMaterial toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
export function Landmark({ sakura, location, near, visited, power, labels, still }) {
  const steel = sakura ? roseGold : chrome;
  const stone = sakura ? marble : slate;
  const {
    id,
    kind,
    position: [x, z],
    subtitle,
  } = location;
  const core = kind === "core",
    shrine = kind === "shrine";
  const ref = useRef(),
    hoop = useRef();
  const height = core ? 3.6 : 2.12;
  const lit = near || visited || (core && power === 1);
  useFrame(({ clock }) => {
    if (still) return;
    const t = clock.elapsedTime;
    ref.current.rotation.y = t * 0.34 + x;
    ref.current.position.y = height + Math.sin(t * 1.3 + x) * 0.11;
    if (hoop.current) hoop.current.rotation.y = t * 0.19;
  });
  return (
    <group position={[x, getGroundHeight(x, z), z]}>
      <mesh position-y={0.09}>
        <cylinderGeometry args={[1.5, 1.7, 0.23, 48]} />
        <meshStandardMaterial {...stone} />
      </mesh>
      <mesh position-y={0.23} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[1.36, 1.39, 64]} />
        <meshBasicMaterial
          color={sakura ? (lit ? "#ba345b" : "#9e7468") : lit ? "#fff" : "#aaa"}
          toneMapped={false}
        />
      </mesh>
      <Glow radius={lit ? 8 : 4.8} position-y={0.24} strength={lit ? 0.6 : 0.29} />
      {!shrine && !core && <Gallery stone={stone} kind={kind} />}
      {(core || shrine) && (
        <group ref={hoop} position-y={height}>
          <mesh rotation-y={0.25}>
            <torusGeometry args={[core ? 3 : 1.58, 0.029, 8, 112]} />
            <meshBasicMaterial
              color={sakura ? (lit ? "#ba345b" : "#9e7468") : lit ? "white" : "#aaa"}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation={[0.6, -0.46, 0.1]}>
            <torusGeometry args={[core ? 2.8 : 1.42, 0.059, 10, 100]} />
            <meshStandardMaterial {...steel} />
          </mesh>
          {core && (
            <>
              <mesh rotation-x={1.4}>
                <torusGeometry args={[3.5, 0.026, 8, 112]} />
                <meshBasicMaterial toneMapped={false} />
              </mesh>
              {Array.from({ length: 6 }, (_, i) => (
                <mesh
                  key={i}
                  position={[
                    Math.cos((i * Math.PI) / 3) * 3.5,
                    0,
                    Math.sin((i * Math.PI) / 3) * 3.5,
                  ]}
                >
                  <octahedronGeometry args={[0.17]} />
                  <meshBasicMaterial color={i < power * 6 ? "#fff" : "#595959"} />
                </mesh>
              ))}
            </>
          )}
        </group>
      )}
      <group ref={ref} position-y={height} rotation-x={core ? 0.45 : 0.14} scale={core ? 1.45 : 1}>
        <SymbolMesh steel={steel} id={id} />
      </group>
      <Glow
        beam
        position-y={height}
        radius={[core ? 11 : 5, core ? 11 : 5, 1]}
        strength={core ? 0.24 + power * 0.3 : lit ? 0.28 : 0.14}
      />
      <Glow
        beam
        position-y={1}
        radius={[core ? 3 : 1.25, core ? 22 : 8, 1]}
        strength={core ? 0.18 + 0.45 * power : lit ? 0.22 : 0.12}
      />
      {core && power === 1 && (
        <mesh position-y={15}>
          <cylinderGeometry args={[0.025, 0.11, 30, 12]} />
          <meshBasicMaterial transparent opacity={0.82} toneMapped={false} />
        </mesh>
      )}
      {labels && !near && (
        <Inscription
          sakura={sakura}
          y={core ? 7.6 : shrine ? 4.4 : 5.5}
          text={core && power === 1 ? "Core online" : core ? "Talent core" : subtitle}
        />
      )}
    </group>
  );
}
