import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createPortraitField, portraitPose, projectPortraitPoint, glyphPaths } from '../src/portrait-model.mjs';
import { portraitPoints } from '../src/portrait-points.mjs';
import { profile } from '../src/data.mjs';

test('the portrait stays sparse, with finite 3D geometry and visible negative space', () => {
  assert.ok(portraitPoints.length > 1200 && portraitPoints.length < 3200);
  const depths = portraitPoints.map(point => point[2]);
  assert.ok(Math.max(...depths) - Math.min(...depths) > 0.14);
  for (const [x, y, z, opacity, size, glyph] of portraitPoints) {
    assert.ok([x, y, z, opacity, size, glyph].every(Number.isFinite));
    assert.ok(Math.abs(x) < 0.41 && Math.abs(y) < 0.51);
    assert.ok(opacity > 0 && opacity < 1 && size > 0 && size < 0.008);
    assert.ok(Number.isInteger(glyph) && glyph >= 0 && glyph < glyphPaths.length);
  }
});

test('transparent source pixels never become floating background particles', () => {
  assert.deepEqual(createPortraitField({ rgba: new Uint8Array(80 * 100 * 4), width: 80, height: 100 }, 40), []);
  assert.throws(() => createPortraitField({ rgba: [], width: 80, height: 100 }), /Invalid portrait/);
});

test('sampling is deterministic and gives contours more detail than flat planes', () => {
  const width = 160, height = 200, rgba = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
    const i = (y * width + x) * 4, value = x > 75 && x < 100 ? 245 : 45;
    rgba.set([value, value * 0.3, 0, 255], i);
  }
  const pixels = { rgba, width, height };
  const first = createPortraitField(pixels, 40);
  assert.deepEqual(first, createPortraitField(pixels, 40));
  const edges = first.filter(p => Math.abs(p[0]) < 0.13).length / 0.26;
  const planes = first.filter(p => Math.abs(p[0]) > 0.2).length / 0.4;
  assert.ok(edges > planes * 1.5);
});

test('perspective and pointer rotation move different depth layers differently', () => {
  const front = [0, 0, 0.16, 0.8, 0.005, 0], back = [0, 0, 0, 0.8, 0.005, 0];
  const rest = portraitPose(), turned = portraitPose(0, { x: 1, y: 0 });
  assert.ok(projectPortraitPoint(front, rest, 640, 800).size > projectPortraitPoint(back, rest, 640, 800).size);
  const travel = point => projectPortraitPoint(point, turned, 640, 800).x - projectPortraitPoint(point, rest, 640, 800).x;
  assert.ok(travel(front) > travel(back) + 2);
});

test('breathing moves nearby particles together without breaking the silhouette', () => {
  const a = [-0.15, 0.25, 0.03, 0.8, 0.005, 0], b = [-0.149, 0.251, 0.031, 0.8, 0.005, 0];
  const movement = point => {
    const start = projectPortraitPoint(point, portraitPose(), 640, 800);
    const end = projectPortraitPoint(point, portraitPose(1.6), 640, 800);
    return [end.x - start.x, end.y - start.y];
  };
  const av = movement(a), bv = movement(b);
  assert.ok(Math.hypot(...av) > 0.25 && Math.hypot(...av) < 12);
  assert.ok(Math.hypot(av[0] - bv[0], av[1] - bv[1]) < 0.1);
});

test('pointer influence is bounded even for out-of-range input', () => {
  assert.deepEqual(portraitPose(3, { x: 500, y: -500 }), portraitPose(3, { x: 1, y: -1 }));
});

test('animation preserves geometry and stays in frame on desktop and mobile', () => {
  const before = JSON.stringify(portraitPoints);
  for (const [width, height] of [[680, 820], [390, 570]]) {
    for (const seconds of [0, 1.6, 3.2, 6.4, 13]) {
      for (const point of portraitPoints) {
        const p = projectPortraitPoint(point, portraitPose(seconds, { x: 1, y: -1 }), width, height);
        assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.size));
        assert.ok(p.x >= 0 && p.x <= width && p.y >= 0 && p.y <= height);
      }
    }
  }
  assert.equal(JSON.stringify(portraitPoints), before);
});

test('the instant fallback is sparse vector artwork with no raster photograph', () => {
  assert.equal(profile.portrait, '/assets/kevin-particle-portrait.svg');
  const svg = readFileSync(new URL('../src/assets/kevin-particle-portrait.svg', import.meta.url), 'utf8');
  assert.ok(!/<image\b|data:image|\.png|\.jpe?g/i.test(svg));
  assert.ok(svg.includes('stroke="#ff542b"'));
  assert.equal((svg.match(/<use /g) || []).length, portraitPoints.length);
});
