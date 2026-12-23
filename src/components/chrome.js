const { sin, cos, min, max, sqrt, abs } = Math;

// Sample a monochrome studio environment in the mirror direction. Two softboxes,
// a narrow strip light and a dark horizon keep the metal legible on black.
function studio(x, y, z) {
  const h = y + 0.19 * x - 0.11 * z;
  const ceiling = max(0, min(1, (-h - 0.08) * 2.1));
  const falloff = max(0, 1 - abs(h + 0.54) * 1.65);
  const key = max(0, min(1, (0.145 - abs(h + 0.52)) * 32)) * max(0, min(1, (0.65 - x) * 4));
  const strip = max(0, min(1, (0.042 - abs(x + z * 0.33 - y * 0.35 - 0.64)) * 40));
  const floor = max(0, 1 - abs(h - 0.78) * 2.2);
  const bounce = max(0, min(1, (0.09 - abs(h - 0.46 + 0.16 * z)) * 25));
  const edge = max(0, 1 - 26 * abs(h + 0.242));
  const panel = max(0, min(1, (0.15 - abs(x - 0.4 * y + 0.78)) * 22));
  const fill = max(0, min(1, (0.08 - abs(h - 0.23 - 0.16 * x)) * 12));
  return (
    5 +
    ceiling * 85 +
    falloff * 108 +
    key * 116 +
    strip * 165 +
    floor * 93 +
    bounce * 100 +
    edge * 68 +
    panel * (35 + 25 * z) +
    fill * 20
  );
}

// Both renderers use the same view, so changing device or pausing keeps
// the silhouette and reflections in the same place.
export function samples(form) {
  return Array.from({ length: form.count }, (_, i) => {
    const t = (i * Math.PI * 2) / form.count;
    const [x, y, z] = form.point(t);
    return { x, y, z, r: form.radius * (1 + 0.085 * cos(3 * t + 0.7)) };
  });
}

export function camera(points, tilt, pose, width, height) {
  const [a, b, c] = tilt;
  const px = a + pose.pitch,
    py = b + pose.yaw,
    pz = c + pose.roll;
  const cx = cos(px),
    sx = sin(px),
    cy = cos(py),
    sy = sin(py);
  const cz = cos(pz),
    sz = sin(pz);
  // Column-major rotation for the WebGL uniform and CPU projection.
  const matrix = [
    cy * cz,
    cy * sz,
    -sy,
    sx * sy * cz - cx * sz,
    sx * sy * sz + cx * cz,
    sx * cy,
    cx * sy * cz + sx * sz,
    cx * sy * sz - sx * cz,
    cx * cy,
  ];
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity;
  for (const p of points) {
    const x = matrix[0] * p.x + matrix[3] * p.y + matrix[6] * p.z;
    const y = matrix[1] * p.x + matrix[4] * p.y + matrix[7] * p.z;
    left = min(left, x - p.r);
    right = max(right, x + p.r);
    top = min(top, y - p.r);
    bottom = max(bottom, y + p.r);
  }
  const scale = min(width / (right - left), height / (bottom - top)) * 0.966;
  return { matrix, scale, x: (left + right) / 2, y: (top + bottom) / 2 };
}

// Sweep overlapping spheres along the curve. Each pixel keeps only its nearest
// surface, so the knot naturally hides the parts that pass behind it.
function surface(points, width, height) {
  const depth = new Float32Array(width * height).fill(-Infinity);
  const ids = new Uint16Array(width * height);
  points.forEach(({ x, y, z, r }, i) => {
    const last = Math.floor(y + r);
    for (let row = Math.ceil(y - r); row <= last; ++row) {
      const chord = r * r - (row - y) ** 2;
      const extent = sqrt(chord);
      const end = Math.floor(x + extent);
      for (let col = Math.ceil(x - extent); col <= end; ++col) {
        const k = row * width + col;
        const d = z + sqrt(chord - (col - x) ** 2);
        if (d > depth[k]) {
          depth[k] = d;
          ids[k] = i;
        }
      }
    }
  });
  return { depth, ids };
}

// Refine the closest point between samples with the local tangent and curvature.
// This removes the ripples that discrete spheres would leave in polished metal.
export function derivatives(points) {
  return points.map((p, i) => {
    const a = points[(i + points.length - 1) % points.length];
    const b = points[(i + 1) % points.length];
    const dx = (b.x - a.x) / 2;
    const dy = (b.y - a.y) / 2;
    const dz = (b.z - a.z) / 2;
    // Estimate light blocked by nearby branches along the knot. Ignore
    // adjacent samples, which belong to this part of the surface.
    let ox = 0,
      oy = 0,
      oz = 0;
    for (let j = 0; j < points.length; j += 4) {
      const gap = abs(i - j);
      if (min(gap, points.length - gap) < 0.115 * points.length) continue;
      const q = points[j];
      const x = (q.x - p.x) / p.r;
      const y = (q.y - p.y) / p.r;
      const z = (q.z - p.z) / p.r;
      const weight = 1 / (1 + x * x + y * y + z * z) ** 2;
      ox += x * weight;
      oy += y * weight;
      oz += z * weight;
    }
    return {
      ...p,
      ox,
      oy,
      oz,
      dx,
      dy,
      dz,
      dr: (b.r - a.r) / 2,
      ax: b.x + a.x - 2 * p.x,
      ay: b.y + a.y - 2 * p.y,
      az: b.z + a.z - 2 * p.z,
      speed2: dx * dx + dy * dy + dz * dz,
    };
  });
}

export function drawChrome(canvas, curvePoints, tilt, pose, moving) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.clientWidth || !canvas.clientHeight) return;
  // Cap the fallback renderer’s work during motion and restore sharp detail on pause.
  const ratio = min(moving ? 1 : 2, (moving ? 460 : 1100) / canvas.clientWidth);
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(canvas.clientHeight * ratio);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const { matrix: m, scale, x: cx, y: cy } = camera(curvePoints, tilt, pose, width, height);
  const points = curvePoints.map(({ x, y, z, r }) => ({
    x: width / 2 + scale * (m[0] * x + m[3] * y + m[6] * z - cx),
    y: height / 2 + scale * (m[1] * x + m[4] * y + m[7] * z - cy),
    z: scale * (m[2] * x + m[5] * y + m[8] * z),
    r: r * scale,
  }));
  const { depth, ids } = surface(points, width, height);
  const curve = derivatives(points);
  const image = ctx.createImageData(width, height);
  const pixels = image.data;

  for (let k = 0; k < depth.length; k++) {
    if (depth[k] === -Infinity) continue;
    const p = curve[ids[k]];
    let x = (k % width) - p.x;
    let y = Math.floor(k / width) - p.y;
    let z = depth[k] - p.z;
    const slope = x * p.dx + y * p.dy + z * p.dz + p.r * p.dr;
    const curvature = p.speed2 - x * p.ax - y * p.ay - z * p.az;
    const t = max(-1, min(1, slope / max(0.001, curvature)));
    const r = p.r + t * p.dr;
    x = (x - t * (p.dx + 0.5 * t * p.ax)) / r;
    y = (y - t * (p.dy + 0.5 * t * p.ay)) / r;
    z = sqrt(max(0, 1 - x * x - y * y));

    const u = (k % width) / width - 0.5;
    const v = Math.floor(k / width) / height - 0.5;
    const light = studio(2 * x * z + 0.32 * u, 2 * y * z + 0.45 * v, 2 * z * z - 1);
    const shade = min(1, 0.86 + (0.43 * depth[k]) / height);
    const rim = (1 - z) ** 4;
    const occlusion = max(0, p.ox * x + p.oy * y + p.oz * z);
    const silver = (light * shade * (1 - rim) + rim * 235) / (1 + occlusion * 1.35);
    const offset = k * 4;
    if (pose.sakura) {
      const pearl = 28 + 232 * sqrt(max(0, silver / 255));
      const blush = max(0, 1 - 3 * Math.abs(2 * y * z - 0.18));
      pixels[offset] = pearl + 9 + 47 * blush;
      pixels[offset + 1] = pearl - 10 * blush;
      pixels[offset + 2] = pearl + 2;
    } else pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = silver;
    pixels[offset + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
}
