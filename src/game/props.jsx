import { useMemo, useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getGroundHeight } from "./worldConfig";

// A shared falloff for local light shafts, pools of light and lens halos.
export function Glow({ radius = 1, strength = 0.25, beam = false, ...props }) {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, a] of [
      [0, 1],
      [0.1, 0.75],
      [0.35, 0.25],
      [0.72, 0.045],
      [1, 0],
    ])
      g.addColorStop(r, "rgba(255,255,255," + a + ")");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  const material = {
    map,
    transparent: true,
    depthWrite: false,
    opacity: strength,
    blending: THREE.AdditiveBlending,
  };
  return beam ? (
    <sprite scale={radius} {...props}>
      <spriteMaterial {...material} />
    </sprite>
  ) : (
    <mesh rotation-x={-Math.PI / 2} {...props}>
      <planeGeometry args={[radius, radius]} />
      <meshBasicMaterial {...material} />
    </mesh>
  );
}

export function Inscription({ text, y, sakura }) {
  const ref = useRef();
  const point = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }) => {
    const sprite = ref.current;
    sprite.getWorldPosition(point);
    const distance = point.distanceTo(camera.position);
    point.project(camera);
    // Keep distant labels and cropped names out of the HUD.
    const halfWidth =
      2.3 / (Math.max(1, distance) * camera.aspect * Math.tan((camera.fov * Math.PI) / 360));
    sprite.visible =
      distance < 23 &&
      point.z < 1 &&
      point.y < 0.72 &&
      point.y > -0.63 &&
      Math.abs(point.x) + halfWidth < 0.99;
    sprite.material.opacity = 1 - THREE.MathUtils.smoothstep(distance, 17, 23);
  });
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 96;
    const c = canvas.getContext("2d");
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "500 41px Arial";
    c.letterSpacing = "5px";
    c.fillStyle = sakura ? "#301524" : "#fff";
    c.shadowBlur = 7;
    c.shadowColor = sakura ? "#fff" : "#000";
    c.fillText(text.toUpperCase(), 256, 48, 480);
    return new THREE.CanvasTexture(canvas);
  }, [text, sakura]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <sprite ref={ref} position={[0, y, 0]} scale={[4.6, 0.86, 1]}>
      <spriteMaterial map={map} transparent depthWrite={false} />
    </sprite>
  );
}

export function MemoryFragment({ position: [x, z], still, sakura }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (still) return;
    ref.current.position.y = 0.94 + 0.19 * Math.sin(clock.elapsedTime * 1.85 + x);
    ref.current.rotation.y = clock.elapsedTime * 1.5;
  });
  return (
    <group position={[x, getGroundHeight(x, z), z]}>
      <group position-y={1} ref={ref}>
        <mesh scale={[0.13, 0.27, 0.13]}>
          <octahedronGeometry />
          <meshBasicMaterial color={sakura ? "#b61347" : "white"} toneMapped={false} />
        </mesh>
        <Glow radius={[1.6, 1.6, 1]} strength={0.58} beam />
      </group>
      <Glow radius={1.2} strength={0.35} position-y={0.05} />
    </group>
  );
}

// Integrate a thin layer of drifting mist along the viewing ray.
export function Horizon({ still, sakura }) {
  const shader = useRef();
  useFrame(({ clock }) => {
    shader.current.uniforms.spring.value = sakura;
    if (!still) shader.current.uniforms.time.value = clock.elapsedTime;
  });
  const uniforms = useMemo(() => ({ spring: { value: false }, time: { value: 0 } }), []);
  return (
    <mesh userData={{ ignoreCameraCollision: true }}>
      <sphereGeometry args={[115, 48, 24]} />
      <shaderMaterial
        ref={shader}
        uniforms={uniforms}
        depthWrite={false}
        side={THREE.BackSide}
        vertexShader={`
 varying vec3 direction;
 void main(){
  direction=position;
  gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
 }`}
        fragmentShader={`
 varying vec3 direction;
 uniform bool spring;
 uniform float time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(63.31,183.3)))*12345.67);}
 float grain(vec2 p){
  vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
  vec3 d=normalize(direction);
  float haze=0.;
  for(int i=0;i<5;i++){
    vec3 p=d*(float(i)*.65+2.);
    vec2 uv=vec2(p.x+p.z*.61,p.y*4.+p.z*.5)+vec2(.014*time,0.);
    haze+=grain(uv)*.12+grain(uv*4.)*.05+grain(uv*12.)*.03;
  }
  float l=.001+.17*exp(-abs(d.y+.018)*5.)*(.32+haze);
  float r=distance(d,normalize(vec3(-.49,.23,-1.)));
  l+=.045/(abs(r-.119)*18.+.04)+.6*exp(-abs(r-.119)*200.);
  l*=mix(.04,1.,smoothstep(.116,.12,r));
  l+=.004*(hash(gl_FragCoord.xy)-.5);
  vec3 sky=mix(vec3(1.,.78,.7),vec3(.67,.42,.53),smoothstep(-.18,.65,d.y));
 sky+=.21*(haze-.5)+.15*exp(-5.*r)+.42*(1.-smoothstep(.112,.115,r));
 gl_FragColor=vec4(spring?sky:vec3(l),1.);
  #include <colorspace_fragment>
 }`}
      />
    </mesh>
  );
}

export function Drift({ still }) {
  const ref = useRef();
  const stars = useMemo(() => {
    const arr = new Float32Array(3300);
    for (let i = 0; i < arr.length; i += 3) {
      arr[i] = Math.sin(174.17 * i) * 39;
      arr[i + 1] = 16 + Math.sin(i * 1.965) * 16;
      arr[i + 2] = Math.sin(i * 23.577) * 39;
    }
    return arr;
  }, []);
  useFrame(({ clock }) => {
    if (!still) {
      ref.current.rotation.y = clock.elapsedTime * 0.009;
      ref.current.position.y = 0.5 * Math.sin(clock.elapsedTime * 0.43);
    }
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[stars, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.063} opacity={0.74} transparent depthWrite={false} />
    </points>
  );
}
