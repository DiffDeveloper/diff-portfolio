import SakuraGrove from "./SakuraGrove";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MeshReflectorMaterial } from "@react-three/drei";
import {
  COLLECTIBLES,
  LOCATIONS_RESOLVED,
  PATHS,
  TEMPLE,
  TUNING,
  getGroundHeight,
} from "./worldConfig";
import { Drift, Horizon, MemoryFragment } from "./props";
import { Landmark } from "./landmarks";

function Studio() {
  const { scene, gl } = useThree();
  useEffect(() => {
    const room = new RoomEnvironment();
    const generator = new THREE.PMREMGenerator(gl);
    const target = generator.fromScene(room, 0.02);
    scene.environment = target.texture;
    room.dispose();
    generator.dispose();
    return () => {
      scene.environment = null;
      target.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Terrain({ simple, sakura }) {
  // Very faint, irregular silver veins and tile seams in the polished stone.
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    const c = canvas.getContext("2d");
    c.fillStyle = sakura ? "#e7dacf" : "#272727";
    c.fillRect(0, 0, 1024, 1024);
    c.strokeStyle = sakura ? "#bb9691" : "#5b5b5b";
    c.lineWidth = 1;
    for (let i = 0; i < 1024; i += 64) {
      c.strokeRect(i, 0, 64, 1024);
      c.strokeRect(0, i, 1024, 64);
    }
    c.lineWidth = 0.9;
    for (let i = 0; i < 65; i++) {
      c.beginPath();
      let y = i * 24;
      for (let x = 0; x <= 1024; x += 2) {
        y +=
          Math.sin(i * 43 + x * 0.095) * 0.73 +
          Math.cos(i * 61 + x * 0.013) * 0.65 +
          Math.sin(x * 6.75 + i) * 1.7 -
          0.42;
        c.lineTo(x, y);
      }
      c.strokeStyle =
        (sakura ? "rgba(118,59,68," : "rgba(255,255,255,") + (0.028 + (i % 5) * 0.019) + ")";
      c.stroke();
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [sakura]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[TUNING.islandRadius, 128]} />
        {simple || sakura ? (
          <meshStandardMaterial
            map={texture}
            metalness={sakura ? 0.1 : 0.32}
            roughness={sakura ? 0.62 : 0.42}
          />
        ) : (
          <MeshReflectorMaterial
            map={texture}
            resolution={384}
            mirror={0.09}
            mixStrength={0.78}
            mixBlur={1.2}
            blur={[112, 48]}
            roughness={0.43}
            metalness={0.22}
          />
        )}
      </mesh>
      <mesh position-y={-1.5}>
        {/* The marble surface above is the lid. A second cap would flicker through it. */}
        <cylinderGeometry args={[TUNING.islandRadius, 24, 3, 128, 1, true]} />
        <meshStandardMaterial color={sakura ? "#b08d87" : "#252525"} flatShading />
      </mesh>
      <mesh rotation-x={Math.PI} position-y={-8.45}>
        <coneGeometry args={[24, 12, 28]} />
        <meshStandardMaterial color={sakura ? "#805560" : "#181818"} flatShading />
      </mesh>
      <mesh position={[TEMPLE.cx, TEMPLE.height / 2, TEMPLE.cz]}>
        <cylinderGeometry args={[TEMPLE.rTop, TEMPLE.rBottom, TEMPLE.height, 112]} />
        <meshStandardMaterial
          color={sakura ? "#d1afa5" : "#202020"}
          metalness={0.38}
          roughness={0.44}
        />
      </mesh>
      {[0, 0.34, 0.92, 1].map((t, i) => (
        <mesh
          key={t}
          position={[0, t * TEMPLE.height + 0.015, TEMPLE.cz]}
          rotation-x={-Math.PI / 2}
        >
          <ringGeometry args={[9.96 - t * 4.5, 10.01 - t * 4.5, 128]} />
          <meshBasicMaterial color={sakura ? "#a25e63" : i === 3 ? "#fff" : "#777"} />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} position-y={0.015}>
        <ringGeometry args={[25.64, 25.75, 128]} />
        <meshBasicMaterial color={sakura ? "#a25569" : "#bbb"} />
      </mesh>
    </group>
  );
}
function Shards({ still }) {
  const ref = useRef();
  useEffect(() => {
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 136; i++) {
      const a = i * 2.39996;
      const r = 32 + 9 * (1 + Math.sin(i * 1.524));
      const size = i % 3 === 0 ? 1.45 : 0.36;
      dummy.position.set(Math.cos(a) * r, Math.sin(i * 32.67) * 8 + 2, Math.sin(a) * r);
      dummy.rotation.set(Math.cos(a) * 0.5, a, 0.24 * Math.sin(i * 5.4));
      dummy.scale.set(size * 1.6, size * (3 + Math.cos(i) * 2.7), size);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame(({ clock }) => {
    if (!still) ref.current.position.y = Math.sin(clock.elapsedTime * 0.42) * 0.52;
  });
  return (
    <instancedMesh ref={ref} args={[null, null, 136]} userData={{ ignoreCameraCollision: true }}>
      <octahedronGeometry />
      <meshStandardMaterial color="#373737" roughness={0.24} metalness={0.85} flatShading />
    </instancedMesh>
  );
}

function Trails({ player, still, sakura }) {
  const geometry = useMemo(() => {
    const parts = PATHS.map((path) => {
      const curve = new THREE.CatmullRomCurve3(path.map(([x, z]) => new THREE.Vector3(x, 0, z)));
      const points = curve.getSpacedPoints(100);
      points.forEach((p) => {
        p.y = getGroundHeight(p.x, p.z) + 0.039;
      });
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 120, 0.035, 4, false);
    });
    return parts;
  }, []);
  useEffect(() => () => geometry.forEach((g) => g.dispose()), [geometry]);
  const uniforms = useMemo(
    () => ({ spring: { value: false }, time: { value: 0 }, hero: { value: new THREE.Vector2() } }),
    [],
  );
  useFrame(({ clock }) => {
    const u = uniforms;
    u.spring.value = sakura;
    if (!still) u.time.value = clock.elapsedTime;
    u.hero.value.set(player.current.x, player.current.z);
  });
  return (
    <group>
      {geometry.map((g, i) => (
        <mesh key={i} geometry={g} userData={{ ignoreCameraCollision: true }}>
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={`
 varying vec2 coord;
 varying float along;
 void main(){coord=position.xz;along=uv.x;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
            fragmentShader={`
 varying vec2 coord;varying float along;
 uniform bool spring; uniform vec2 hero;uniform float time;
 void main(){
 float light=1.-smoothstep(1.,6.,distance(coord,hero));
 float wave=pow(max(cos(along*16.-time*1.5),0.),20.);
 vec3 trail=spring?mix(vec3(.62,.29,.34),vec3(1.,.82,.68),min(1.,light+wave)):vec3(.39+.65*light+.49*wave);
 gl_FragColor=vec4(trail,1.);
 }`}
          />
        </mesh>
      ))}
    </group>
  );
}
export default function World({
  sakura,
  nearId,
  discovered,
  collected,
  power,
  player,
  labels,
  still,
  simple,
}) {
  return (
    <>
      <color attach="background" args={[sakura ? "#ffe9de" : "#111111"]} />
      <fogExp2 attach="fog" args={sakura ? ["#fce0d6", 0.026] : ["#414141", 0.021]} />
      <Studio />
      <hemisphereLight
        args={sakura ? ["#fffaf2", "#dfa395", 1.12] : ["#fafafa", "#383838", 0.66]}
      />
      <directionalLight position={[-10, 17, 8]} intensity={sakura ? 1.08 : 1.55} />
      <directionalLight
        position={[10, 6, -12]}
        color={sakura ? "#ffe1d3" : "white"}
        intensity={sakura ? 1.25 : 2.3}
      />
      <Horizon sakura={sakura} still={still} />
      <Terrain sakura={sakura} simple={simple} />
      <Trails sakura={sakura} player={player} still={still} />
      {sakura ? (
        <SakuraGrove still={still} />
      ) : (
        <>
          <Shards still={still} />
          <Drift still={still} />
        </>
      )}
      {LOCATIONS_RESOLVED.map((loc) => (
        <Landmark
          sakura={sakura}
          key={loc.id}
          location={loc}
          near={nearId === loc.id}
          visited={discovered.has(loc.id)}
          power={power}
          labels={labels}
          still={still}
        />
      ))}
      {COLLECTIBLES.filter((c) => !collected.has(c.id)).map((c) => (
        <MemoryFragment sakura={sakura} key={c.id} position={c.position} still={still} />
      ))}
    </>
  );
}
