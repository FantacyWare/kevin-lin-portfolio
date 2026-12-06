import { portraitPose, projectPortraitPoint } from './portrait-model.mjs';

export { portraitPose };
const bell = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));

// Retain every visible part of the supplied artwork, including its actual
// binary-digit marks. Transparent tiles are discarded, not replaced by glyphs.
export function createContourFragments({ rgba, width, height }, step = 10) {
  if (width < 1 || height < 1 || rgba.length !== width * height * 4 || step < 1) throw new Error('Invalid contour pixels');
  const fragments = [];
  for (let y = 0; y < height; y += step) for (let x = 0; x < width; x += step) {
    const w = Math.min(step, width - x), h = Math.min(step, height - y);
    let visible = false;
    for (let dy = 0; dy < h && !visible; dy += 1) for (let dx = 0; dx < w; dx += 1) {
      if (rgba[((y + dy) * width + x + dx) * 4 + 3] > 4) { visible = true; break; }
    }
    if (!visible) continue;
    const u = (x + w / 2) / width, v = (y + h / 2) / height;
    const head = Math.sqrt(Math.max(0, 1 - ((u - 0.5) / 0.28) ** 2 - ((v - 0.45) / 0.33) ** 2));
    const depth = head * 0.105 + bell(u, v, 0.49, 0.45, 0.06, 0.09) * 0.065;
    fragments.push({
      source: [x, y, w, h],
      point: [(u - 0.5) * 0.8, v - 0.5, depth, 1, h / height, 0].map(n => Number(n.toFixed(6))),
    });
  }
  return fragments.sort((a, b) => a.point[2] - b.point[2]);
}

export function projectFragment(fragment, pose, width, height) {
  const p = projectPortraitPoint(fragment.point, pose, width, height);
  const h = p.size, w = h * fragment.source[2] / fragment.source[3];
  return { x: p.x - w / 2, y: p.y - h / 2, width: w, height: h };
}

export function orbitalMotes(seconds, count = 42) {
  return Array.from({ length: count }, (_, index) => {
    const seed = (index * 0.61803398875) % 1;
    const angle = index * 2.39996323 + seconds * (0.045 + seed * 0.025);
    const x = Math.cos(angle) * (0.365 + seed * 0.035);
    const y = Math.sin(angle) * (0.46 + seed * 0.025);
    const z = Math.sin(angle + 0.8) * 0.09;
    const alpha = 0.12 + seed * 0.35;
    return [x, y, z, alpha, 0.0015 + seed * 0.0013, 0];
  });
}

export function orbitalArcs(seconds) {
  return [0, 1].map(layer => Array.from({ length: 65 }, (_, i) => {
    const angle = (i / 64 * 1.13 + layer * 1.06 + seconds * 0.012) * Math.PI;
    return [Math.cos(angle) * (0.386 - layer * 0.012), Math.sin(angle) * 0.48,
      Math.sin(angle + layer) * 0.07, 0.08, 0.001, 0];
  }));
}

export function projectAtmosphere(point, pose, width, height) {
  return projectPortraitPoint(point, pose, width, height);
}

export function renderContourScene(context, artwork, fragments, width, height, seconds, pointer, ink = '#68b27b') {
  const pose = portraitPose(seconds, pointer);
  const rgb = [1, 3, 5].map(start => parseInt(ink.slice(start, start + 2), 16)).join(',');
  context.save();
  context.clearRect(0, 0, width, height);
  const haze = context.createRadialGradient(width * 0.5, height * 0.36, 0,
    width * 0.5, height * 0.36, width * 0.47);
  haze.addColorStop(0, `rgba(${rgb},0.024)`);
  haze.addColorStop(1, `rgba(${rgb},0)`);
  context.fillStyle = haze;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = ink;
  context.lineWidth = 0.65;
  context.globalAlpha = 0.085;
  for (const arc of orbitalArcs(seconds)) {
    context.beginPath();
    arc.forEach((point, i) => {
      const p = projectAtmosphere(point, pose, width, height);
      if (i === 0) context.moveTo(p.x, p.y); else context.lineTo(p.x, p.y);
    });
    context.stroke();
  }
  context.fillStyle = ink;
  for (const point of orbitalMotes(seconds)) {
    const p = projectAtmosphere(point, pose, width, height);
    context.globalAlpha = p.opacity;
    context.beginPath();
    context.arc(p.x, p.y, Math.max(0.55, p.size * 0.55), 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 0.86;
  for (const fragment of fragments) {
    const [sx, sy, sw, sh] = fragment.source;
    const p = projectFragment(fragment, pose, width, height);
    context.drawImage(artwork, sx, sy, sw, sh, p.x, p.y, p.width + 0.12, p.height + 0.12);
  }
  // Retain the source marks and transparency, in the active theme ink.
  context.globalAlpha = 1;
  context.globalCompositeOperation = 'source-in';
  context.fillStyle = ink;
  context.fillRect(0, 0, width, height);
  context.restore();
}
