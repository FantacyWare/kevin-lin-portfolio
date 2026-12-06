// Rebuild the point geometry and matching no-JavaScript SVG after changing the
// source artwork. Zero npm dependencies; ordinary builds use the tracked output.
import { readFileSync, writeFileSync } from 'node:fs';
import { decodeSourcePng } from './decode-portrait-png.mjs';
import { createPortraitField, glyphPaths, glyphStroke, portraitPose, projectPortraitPoint } from '../src/portrait-model.mjs';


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
