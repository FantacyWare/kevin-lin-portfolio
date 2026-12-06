import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decodeSourcePng } from '../scripts/decode-portrait-png.mjs';
import { createContourFragments, portraitPose, projectFragment, orbitalMotes, orbitalArcs, projectAtmosphere } from '../src/contour-scene.mjs';
import { contourFragments, contourSize } from '../src/contour-fragments.mjs';
import { profile } from '../src/data.mjs';

const source = decodeSourcePng(readFileSync(new URL('../src/assets/kevin-contour-portrait.png', import.meta.url)));

test('the hero selects the supplied contour artwork with transparent negative space', () => {
  assert.equal(profile.portrait, '/assets/kevin-contour-portrait.png');
  assert.equal(profile.portraitStyle, 'contour');
  assert.deepEqual(contourSize, [source.width, source.height]);
  let transparent = 0;
  for (let i = 3; i < source.rgba.length; i += 4) if (source.rgba[i] < 16) transparent += 1;
  assert.ok(transparent / (source.width * source.height) > 0.85);
});

test('fragments retain every visible source pixel without duplicate source rectangles', () => {
  const coverage = new Uint8Array(source.width * source.height);
  for (const { source: [x, y, w, h] } of contourFragments) {
    assert.ok(x >= 0 && y >= 0 && x + w <= source.width && y + h <= source.height);
    for (let dy = 0; dy < h; dy += 1) for (let dx = 0; dx < w; dx += 1) {
      const i = (y + dy) * source.width + x + dx;
      assert.equal(coverage[i], 0); coverage[i] = 1;
    }
  }
  for (let i = 0; i < coverage.length; i += 1) if (source.rgba[i * 4 + 3] > 4) assert.equal(coverage[i], 1);
});

test('transparent pixels do not generate portrait fragments', () => {
  assert.deepEqual(createContourFragments({ rgba: new Uint8Array(40 * 50 * 4), width: 40, height: 50 }), []);
  assert.throws(() => createContourFragments({ rgba: [], width: 40, height: 50 }), /Invalid contour/);
});

test('fragment preparation is deterministic and retains short edge tiles', () => {
  const width = 13, height = 17, rgba = new Uint8Array(width * height * 4);
  rgba[((height - 1) * width + width - 1) * 4 + 3] = 255;
  const input = { rgba, width, height };
  const first = createContourFragments(input, 10);
  assert.deepEqual(first, createContourFragments(input, 10));
  assert.deepEqual(first[0].source, [10, 10, 3, 7]);
});

test('portrait depth is finite and supports foreground/background parallax', () => {
  assert.ok(contourFragments.length > 1500 && contourFragments.length < 6500);
  assert.ok(Math.max(...contourFragments.map(f => f.point[2])) > 0.14);
  const fragment = depth => ({ point: [0, 0, depth, 1, 0.01, 0], source: [0, 0, 10, 10] });
  const front = fragment(0.16), back = fragment(0);
  const position = (f, pointer) => projectFragment(f, portraitPose(0, pointer), 640, 800);
  const travel = f => position(f, { x: 1, y: 0 }).x - position(f, { x: 0, y: 0 }).x;
  assert.ok(travel(front) > travel(back) + 2);
  assert.ok(position(front, { x: 0, y: 0 }).height > position(back, { x: 0, y: 0 }).height);
});

test('nearby source fragments breathe together with small displacements', () => {
  const a = { point: [-0.15, 0.25, 0.03, 1, 0.007, 0], source: [0, 0, 10, 10] };
  const b = { point: [-0.149, 0.251, 0.031, 1, 0.007, 0], source: [10, 0, 10, 10] };
  const movement = f => {
    const start = projectFragment(f, portraitPose(), 640, 800), end = projectFragment(f, portraitPose(1.6), 640, 800);
    return [end.x - start.x, end.y - start.y];
  };
  const av = movement(a), bv = movement(b);
  assert.ok(Math.hypot(...av) > 0.25 && Math.hypot(...av) < 12);
  assert.ok(Math.hypot(av[0] - bv[0], av[1] - bv[1]) < 0.1);
});

test('pointer influence stays bounded', () => {
  assert.deepEqual(portraitPose(3, { x: 999, y: -999 }), portraitPose(3, { x: 1, y: -1 }));
});

test('desktop and mobile projections preserve source data and keep the portrait framed', () => {
  const before = JSON.stringify(contourFragments);
  for (const [width, height] of [[680, 820], [390, 570]]) for (const time of [0, 1.6, 3.2, 6.4, 13]) {
    for (const fragment of contourFragments) {
      const p = projectFragment(fragment, portraitPose(time, { x: 1, y: -1 }), width, height);
      assert.ok(Object.values(p).every(Number.isFinite));
      assert.ok(p.width > 0 && p.height > 0);
      assert.ok(p.x >= -8 && p.y >= -8 && p.x + p.width <= width + 8 && p.y + p.height <= height + 8);
    }
  }
  assert.equal(JSON.stringify(contourFragments), before);
});

test('orbital sparks remain outside the central face and move smoothly', () => {
  const a = orbitalMotes(0), b = orbitalMotes(0.1);
  assert.equal(a.length, 42);
  a.forEach((point, i) => {
    assert.ok((point[0] / 0.29) ** 2 + (point[1] / 0.35) ** 2 > 1);
    assert.ok(point[3] > 0 && point[3] < 0.6);
    assert.ok(Math.hypot(point[0] - b[i][0], point[1] - b[i][1]) < 0.006);
    const p = projectAtmosphere(point, portraitPose(), 680, 820);
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
  });
});

test('orbital arcs are continuous and deterministic', () => {
  const arcs = orbitalArcs(2);
  assert.deepEqual(arcs, orbitalArcs(2));
  assert.equal(arcs.length, 2);
  for (const arc of arcs) for (let i = 1; i < arc.length; i += 1) {
    assert.ok(arc[i].every(Number.isFinite));
    assert.ok(Math.hypot(arc[i][0] - arc[i - 1][0], arc[i][1] - arc[i - 1][1]) < 0.04);
  }
});
