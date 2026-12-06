// Rebuild the point geometry and matching no-JavaScript SVG after changing the
// source artwork. Zero npm dependencies; ordinary builds use the tracked output.
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { createPortraitField, glyphPaths, glyphStroke, portraitPose, projectPortraitPoint } from '../src/portrait-model.mjs';

function decodeSourcePng(bytes) {
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20);
  if (bytes[24] !== 8 || bytes[25] !== 6 || bytes[28] !== 0) throw new Error('Use an 8-bit non-interlaced RGBA PNG');
  const chunks = [];
  for (let offset = 8; offset < bytes.length;) {
    const length = bytes.readUInt32BE(offset);
    if (bytes.toString('ascii', offset + 4, offset + 8) === 'IDAT') chunks.push(bytes.subarray(offset + 8, offset + 8 + length));
    offset += length + 12;
  }
  const scanlines = inflateSync(Buffer.concat(chunks));
  const stride = width * 4, rgba = new Uint8Array(stride * height);
  const paeth = (a, b, c) => {
    const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y += 1) {
    const filter = scanlines[y * (stride + 1)];
    if (filter > 4) throw new Error('Unsupported PNG filter');
    for (let x = 0; x < stride; x += 1) {
      const i = y * stride + x;
      const a = x >= 4 ? rgba[i - 4] : 0;
      const b = y ? rgba[i - stride] : 0;
      const c = y && x >= 4 ? rgba[i - stride - 4] : 0;
      const prediction = [0, a, b, Math.floor((a + b) / 2), paeth(a, b, c)][filter];
      rgba[i] = (scanlines[y * (stride + 1) + x + 1] + prediction) & 255;
    }
  }
  return { width, height, rgba };
}

const root = new URL('../', import.meta.url);
const pixels = decodeSourcePng(readFileSync(new URL('src/assets/kevin-orange-dots.png', root)));
const points = createPortraitField(pixels);
writeFileSync(new URL('src/portrait-points.mjs', root),
  '// Generated from the supplied portrait. [x, y, depth, opacity, size, glyph].\n'
  + 'export const portraitPoints = ' + JSON.stringify(points) + ';\n');
const width = 800, height = 1000;
const defs = glyphPaths.map((path, i) => `<path id="g${i}" d="${path}"/>`).join('');
const marks = points.map(point => {
  const p = projectPortraitPoint(point, portraitPose(), width, height);
  const scale = p.size / 12;
  return `<use href="#g${p.glyph}" transform="translate(${(p.x - 4 * scale).toFixed(2)} ${(p.y - 6 * scale).toFixed(2)}) scale(${scale.toFixed(3)})" opacity="${p.opacity.toFixed(2)}"/>`;
}).join('');
writeFileSync(new URL('src/assets/kevin-particle-portrait.svg', root),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="title"><title id="title">Kevin Lin, suggested by sparse orange particles</title><defs>${defs}</defs><g fill="none" stroke="#ff542b" stroke-width="${glyphStroke}" stroke-linecap="square" stroke-linejoin="miter">${marks}</g></svg>\n`);
console.log(`Generated ${points.length} individual portrait particles and matching SVG fallback.`);
