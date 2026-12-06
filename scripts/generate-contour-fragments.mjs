import { readFileSync, writeFileSync } from 'node:fs';
import { decodeSourcePng } from './decode-portrait-png.mjs';
import { createContourFragments } from '../src/contour-scene.mjs';

const input = new URL('../src/assets/kevin-contour-portrait.png', import.meta.url);
const pixels = decodeSourcePng(readFileSync(input));
const fragments = createContourFragments(pixels);
writeFileSync(new URL('../src/contour-fragments.mjs', import.meta.url),
  '// Prepared from the supplied contour artwork. Source rectangles retain its marks.\n'
  + `export const contourSize = [${pixels.width},${pixels.height}];\n`
  + 'export const contourFragments = ' + JSON.stringify(fragments) + ';\n');
let transparent = 0;
for (let i = 3; i < pixels.rgba.length; i += 4) if (pixels.rgba[i] < 16) transparent += 1;
console.log(`Prepared ${fragments.length} depth fragments; ${Math.round(transparent / (pixels.width * pixels.height) * 100)}% transparent negative space.`);
