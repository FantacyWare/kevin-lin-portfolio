import { motionEnabled } from './motion.mjs';
import { renderContourScene } from './contour-scene.mjs';
import { contourFragments } from './contour-fragments.mjs';

export function initializePortrait() {
  const canvas = document.querySelector('#hero-portrait');
  const context = canvas?.getContext('2d', { alpha: true });
  const container = canvas?.parentElement;
  const artwork = container?.querySelector('.portrait-static');
  if (!context || !artwork) return;
  let width = 0, height = 0, ready = false, visible = false;
  let animation = null, previous = null, elapsed = 0;
  let ink = '#68b27b';
  const pointer = { x: 0, y: 0 }, target = { x: 0, y: 0 };

  function updateInk() {
    const candidate = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    if (/^#[0-9a-f]{6}$/i.test(candidate)) ink = candidate;
  }

  function draw() {
    if (!ready || !width || !height) return;
    renderContourScene(context, artwork, contourFragments, width, height, elapsed, pointer, ink);
    container.classList.add('portrait-ready');
    canvas.dataset.fragmentCount = String(contourFragments.length);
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
    if (animation === null && ready && visible && !document.hidden && motionEnabled()) animation = requestAnimationFrame(tick);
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
    animation = null; previous = null;
    draw();
    schedule();
  }
  function imageReady() {
    ready = artwork.naturalWidth > 0;
    resize();
    sync();
  }

  updateInk();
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
  window.addEventListener('portfolio:theme', () => { updateInk(); draw(); });
  if (artwork.complete && artwork.naturalWidth) imageReady();
  else artwork.addEventListener('load', imageReady, { once: true });
}
