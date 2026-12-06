import { motionEnabled } from './motion.mjs';
import { glyphPaths, glyphStroke, portraitPose, projectPortraitPoint } from './portrait-model.mjs';
import { portraitPoints } from './portrait-points.mjs';

export function initializePortrait() {
  const canvas = document.querySelector('#hero-portrait');
  const context = canvas?.getContext('2d', { alpha: true });
  if (!context) return; // The matching sparse SVG remains visible.
  const container = canvas.parentElement;
  const atlas = document.createElement('canvas');
  const cell = 32;
  atlas.width = cell * glyphPaths.length;
  atlas.height = cell;
  const ink = atlas.getContext('2d');
  if (!ink) return;
  let width = 0, height = 0;
  let visible = false;
  let animation = null, previous = null, elapsed = 0;
  const pointer = { x: 0, y: 0 }, target = { x: 0, y: 0 };

  function colorAtlas() {
    ink.clearRect(0, 0, atlas.width, atlas.height);
    ink.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ff542b';
    ink.lineWidth = glyphStroke;
    ink.lineCap = 'square';
    for (let i = 0; i < glyphPaths.length; i += 1) {
      ink.save();
      ink.translate(i * cell + 8, 4);
      ink.scale(2, 2);
      ink.stroke(new Path2D(glyphPaths[i]));
      ink.restore();
    }
  }

  function draw() {
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    const pose = portraitPose(elapsed, pointer);
    for (const point of portraitPoints) {
      const p = projectPortraitPoint(point, pose, width, height);
      // The atlas contains only tiny line glyphs. No portrait bitmap is drawn.
      const size = p.size * 4 / 3;
      context.globalAlpha = p.opacity;
      context.drawImage(atlas, p.glyph * cell, 0, cell, cell,
        p.x - size / 2, p.y - size / 2, size, size);
    }
    context.globalAlpha = 1;
    container.classList.add('portrait-ready');
    canvas.dataset.particleCount = String(portraitPoints.length);
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = box.width; height = box.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  function schedule() {
    if (animation === null && visible && !document.hidden && motionEnabled()) animation = requestAnimationFrame(tick);
  }
  function tick(timestamp) {
    animation = null;
    if (!visible || document.hidden || !motionEnabled()) { previous = null; return; }
    if (previous === null) previous = timestamp;
    const delta = (timestamp - previous) / 1000;
    if (delta >= 1 / 30) {
      const step = Math.min(delta, 0.065);
      elapsed += step;
      const easing = 1 - Math.exp(-step / 0.32);
      pointer.x += (target.x - pointer.x) * easing;
      pointer.y += (target.y - pointer.y) * easing;
      previous = timestamp;
      draw();
    }
    schedule();
  }
  function sync() {
    if (animation !== null) cancelAnimationFrame(animation);
    animation = null;
    previous = null;
    // Pausing freezes the current pose; resuming never fast-forwards the clock.
    draw();
    schedule();
  }

  colorAtlas();
  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible) resize();
    sync();
  }).observe(canvas);
  canvas.addEventListener('pointermove', event => {
    if (!motionEnabled() || event.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    target.x = Math.max(-1, Math.min(1, (event.clientX - box.left) / box.width * 2 - 1));
    target.y = Math.max(-1, Math.min(1, (event.clientY - box.top) / box.height * 2 - 1));
  });
  canvas.addEventListener('pointerleave', () => { target.x = 0; target.y = 0; });
  window.addEventListener('portfolio:motion', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('portfolio:theme', () => { colorAtlas(); draw(); });
}
