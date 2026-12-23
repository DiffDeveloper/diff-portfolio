import { camera, derivatives } from "./chrome";

// Each ring lies on the envelope of the variable-radius spheres in chrome.js.
// Geometry and ambient occlusion are computed once, then rotated on the GPU.
function tube(points) {
  const sides = 64;
  const vertices = new Float32Array(points.length * sides * 7);
  const indices = new Uint16Array(points.length * sides * 6);
  derivatives(points).forEach((p, i) => {
    const speed = Math.sqrt(p.speed2);
    const tx = p.dx / speed,
      ty = p.dy / speed,
      tz = p.dz / speed;
    const len = Math.hypot(tx, ty);
    const ux = -ty / len,
      uy = tx / len;
    const slope = -p.dr / speed;
    const radial = Math.sqrt(1 - slope * slope);
    for (let j = 0; j < sides; j++) {
      const angle = (2 * Math.PI * j) / sides;
      const a = radial * Math.cos(angle),
        b = radial * Math.sin(angle);
      const x = ux * a - tz * uy * b + tx * slope;
      const y = uy * a + tz * ux * b + ty * slope;
      const z = len * b + tz * slope;
      const at = i * sides + j;
      const next = ((i + 1) % points.length) * sides + j;
      const step = ((j + 1) % sides) - j;
      vertices.set(
        [p.x + p.r * x, p.y + p.r * y, p.z + p.r * z, x, y, z, p.ox * x + p.oy * y + p.oz * z],
        at * 7,
      );
      indices.set([at, next, at + step, next, next + step, at + step], at * 6);
    }
  });
  return { vertices, indices };
}

const vertex = `
  attribute vec3 position;
  attribute vec3 normal;
  attribute float occlusion;
  uniform mat3 rotation;
  uniform vec2 center;
  uniform vec2 scale;
  varying vec3 n;
  varying vec3 view;
  varying float shadow;
  void main() {
    vec3 p = rotation * position;
    view = vec3((p.xy - center) * scale, p.z * scale.y);
    gl_Position = vec4(2.0 * view.x, -2.0 * view.y, -view.z, 1.0);
    n = rotation * normal;
    shadow = occlusion;
  }
`;

const fragment = `
  precision highp float;
  uniform bool sakura;
  varying vec3 n;
  varying vec3 view;
  varying float shadow;

  float band(float u, float w, float sharpness) {
    return clamp((w - abs(u)) * sharpness, 0.0, 1.0);
  }
  void main() {
    vec3 N = normalize(n);
    vec3 r = reflect(vec3(0.,0.,-1.), N);
    r.xy += vec2(.32, .45) * view.xy;
    float h = r.y + .19*r.x - .11*r.z;
    float light = 5.0
      + 85. * clamp((-h-.08)*2.1, 0., 1.)
      + 108. * max(0., 1. - abs(h+.54)*1.65)
      + 116. * band(h+.52,.145,32.) * clamp((.65-r.x)*4.,0.,1.)
      + 165. * band(r.x+.33*r.z-.35*r.y-.64, .042,40.)
      + 93. * max(0.,1. - abs(h-.78)*2.2)
      + 100. * band(h-.46+.16*r.z,.09,25.)
      + 68. * max(0.,1. - 26.*abs(h+.242))
      + (35.+25.*r.z) * band(r.x-.4*r.y+.78,.15,22.)
      + 20. * band(h-.23-.16*r.x,.08,12.);
    float shade = min(1.,.86+.43*view.z);
    float rim = pow(1.-clamp(N.z,0.,1.),4.);
    float value = mix(light*shade,235.,rim)/(255.*(1.+max(0.,shadow)*1.35));
    vec3 metal = vec3(value);
    if (sakura) {
      float pearl = .11 + .91 * sqrt(max(0.,value));
      float blush = band(h-.18+.13*r.x,.20,9.);
      metal = vec3(pearl) + vec3(.035,0.,.005) + blush * vec3(.185,-.038,.005);
    }
    gl_FragColor = vec4(metal,1.);
  }
`;

export function chromeGL(canvas, points, tilt) {
  const gl = canvas.getContext("webgl", {
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  if (!gl || gl.isContextLost()) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const { vertices, indices } = tube(points);
  const vbo = gl.createBuffer(),
    ibo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  for (const [name, count, offset] of [
    ["position", 3, 0],
    ["normal", 3, 12],
    ["occlusion", 1, 24],
  ]) {
    const id = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(id);
    gl.vertexAttribPointer(id, count, gl.FLOAT, false, 28, offset);
  }
  const theme = gl.getUniformLocation(program, "sakura");
  const rotation = gl.getUniformLocation(program, "rotation");
  const center = gl.getUniformLocation(program, "center");
  const size = gl.getUniformLocation(program, "scale");
  return {
    draw(pose) {
      const ratio = Math.min(2, Math.max(1.35, window.devicePixelRatio));
      const w = Math.round(canvas.clientWidth * ratio),
        h = Math.round(canvas.clientHeight * ratio);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      const { matrix, scale, x, y } = camera(points, tilt, pose, w, h);
      gl.uniform1i(theme, pose.sakura ? 1 : 0);
      gl.uniformMatrix3fv(rotation, false, matrix);
      gl.uniform2f(center, x, y);
      gl.uniform2f(size, scale / w, scale / h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
      gl.deleteProgram(program);
    },
  };
}
