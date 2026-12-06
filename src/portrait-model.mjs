// The photo supplies contours, never a painted surface. Every visible mark is
// an independent point on a shallow 3D relief, projected into the canvas.
export const glyphPaths = [
  'M2 2h4v3H3v3h4v3H2', 'M2 1v4h5v6M1 8h4',
  'M2 2h5M5 2v8M2 7h5', 'M2 1h4v4H2v5h5',
  'M2 2v3h4v5M1 10h3', 'M1 2l5 7M5 1L2 5',
  'M2 1v9h4M2 6h3', 'M1 3h5v4H3v3',
  'M2 2h3v3H2zM4 8h2v2', 'M2 2v2M5 7v3',
  'M2 2h4v2M4 6v4H1', 'M1 2l4 3-3 4M6 8v2',
];
export const glyphStroke = 2;

const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));
const smooth = (low, high, value) => {
  const t = clamp((value - low) / (high - low));
  return t * t * (3 - 2 * t);
};
const hash = (x, y, salt = 0) => {
  const value = Math.sin(x * 127.1 + y * 311.7 + salt * 73.3) * 43758.5453;
  return value - Math.floor(value);
};
const gaussian = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));

export function createPortraitField({ rgba, width, height }, columns = 88) {
  if (!width || !height || rgba.length !== width * height * 4) throw new Error('Invalid portrait pixels');
  const rows = Math.round(columns * height / width);
  const light = new Float32Array(columns * rows);
  const alpha = new Float32Array(columns * rows);
  // Area averaging removes the old halftone grid before choosing new marks.
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      let total = 0, opacity = 0, count = 0;
      const x0 = Math.floor(col * width / columns), x1 = Math.floor((col + 1) * width / columns);
      const y0 = Math.floor(row * height / rows), y1 = Math.floor((row + 1) * height / rows);
      for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
        const i = (y * width + x) * 4;
        const a = rgba[i + 3] / 255;
        total += (rgba[i] * 0.25 + rgba[i + 1] * 0.65 + rgba[i + 2] * 0.1) / 255 * a;
        opacity += a; count += 1;
      }
      const index = row * columns + col;
      light[index] = total / Math.max(opacity, 1);
      alpha[index] = opacity / Math.max(count, 1);
    }
  }
  const at = (values, x, y) => values[clamp(y, 0, rows - 1) * columns + clamp(x, 0, columns - 1)];
  const points = [];
  for (let row = 1; row < rows - 1; row += 1) {
    for (let col = 1; col < columns - 1; col += 1) {
      const i = row * columns + col;
      if (alpha[i] < 0.3) continue;
      const u = (col + 0.5) / columns, v = (row + 0.5) / rows;
      const gradient = Math.hypot(at(light, col + 2, row) - at(light, col - 2, row),
        at(light, col, row + 2) - at(light, col, row - 2));
      const edge = smooth(0.035, 0.24, gradient);
      const rim = 1 - Math.min(at(alpha, col - 2, row), at(alpha, col + 2, row),
        at(alpha, col, row - 2), at(alpha, col, row + 2));
      const face = gaussian(u, v, 0.49, 0.47, 0.21, 0.23);
      const torso = smooth(0.69, 0.96, v);
      const fade = 1 - smooth(0.87, 0.98, v);
      // Broad facial planes are mostly empty; contours carry recognition.
      const density = clamp((0.12 + edge * 0.72 + rim * 0.42 - face * 0.09) * (1 - torso * 0.78) * fade, 0, 0.84);
      if (hash(col, row) > density || fade < 0.02) continue;
      const keyLight = 0.38 + gaussian(u, v, 0.32, 0.4, 0.3, 0.45) * 0.62;
      const strength = Math.pow(clamp((0.18 + edge * 1.14 + rim * 0.75) * keyLight * fade * (1 - torso * 0.52), 0.08, 0.98), 0.8);
      const head = Math.sqrt(Math.max(0, 1 - ((u - 0.5) / 0.27) ** 2 - ((v - 0.46) / 0.32) ** 2));
      const nose = gaussian(u, v, 0.49, 0.46, 0.055, 0.09);
      const z = head * 0.11 + nose * 0.075 - torso * 0.035 + (hash(col, row, 3) - 0.5) * 0.009;
      const jitterX = (hash(col, row, 1) - 0.5) * 0.0014;
      const jitterY = (hash(col, row, 2) - 0.5) * 0.0014;
      points.push([
        (u - 0.5) * 0.8 + jitterX, v - 0.5 + jitterY, z, strength,
        0.0054 + hash(col, row, 4) * 0.0017, Math.floor(hash(col, row, 5) * glyphPaths.length),
      ].map((value, index) => index === 5 ? value : Number(value.toFixed(5))));
    }
  }
  return points.sort((a, b) => a[2] - b[2]);
}

export function portraitPose(seconds = 0, pointer = { x: 0, y: 0 }) {
  return {
    breath: Math.sin(seconds * Math.PI * 2 / 6.4),
    yaw: Math.sin(seconds * 0.34) * 0.035 + clamp(pointer.x, -1, 1) * 0.045,
    pitch: Math.sin(seconds * 0.27) * 0.012 - clamp(pointer.y, -1, 1) * 0.022,
    phase: seconds * 0.55,
  };
}

export function projectPortraitPoint(point, pose, width, height) {
  const [restX, restY, restZ, opacity, size, glyph] = point;
  const chest = smooth(0.13, 0.43, restY);
  const expansion = pose.breath * (0.0014 + chest * 0.008);
  let x = restX * (1 + expansion);
  let y = restY - pose.breath * (0.0008 + chest * 0.0018);
  let z = restZ + pose.breath * (0.0016 + chest * 0.007);
  // Nearby points share the same low-frequency field: no independent jitter.
  const wave = Math.sin(pose.phase + restY * 3 + restX * 1.5);
  x += wave * 0.0012;
  z += Math.sin(pose.phase + restX * 2) * 0.0018;
  const rotatedX = x * Math.cos(pose.yaw) + z * Math.sin(pose.yaw);
  const rotatedZ = z * Math.cos(pose.yaw) - x * Math.sin(pose.yaw);
  y = y * Math.cos(pose.pitch) - rotatedZ * Math.sin(pose.pitch);
  z = rotatedZ * Math.cos(pose.pitch) + restY * Math.sin(pose.pitch);
  const perspective = 2.8 / (2.8 - z);
  const scale = Math.min(width / 0.8, height) * 1.02;
  return {
    x: width / 2 + rotatedX * scale * perspective,
    y: height / 2 + y * scale * perspective,
    size: size * scale * perspective,
    opacity: opacity * (0.97 + pose.breath * 0.03), glyph,
  };
}
