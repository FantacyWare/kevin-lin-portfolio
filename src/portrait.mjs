import { motionEnabled } from './motion.mjs';

// Original canvas motion for local artwork. The browser never uploads the
// portrait to another service. Pre-rendered dots retain their fine texture.
export function initializePortrait() {
  const canvas = document.querySelector('#hero-portrait');
  const context = canvas?.getContext('2d', { alpha: true });
  if (!context) return;
  const source = document.createElement('canvas');
  source.width = 240;
  source.height = 300;
  const sampling = source.getContext('2d', { willReadFrequently: true });
  let pixels;
  let particles = [];
  let width = 680;
  let height = 820;
  let animation = null;
  let visible = false;
  let previous = 0;
  let formationStart = performance.now();
  let pointer = null;
  let color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ff541d';
  let loadedImage = null;
  const isDotArtwork = canvas.dataset.portraitStyle === 'dots';

  function sample() {
    sampling.clearRect(0, 0, source.width, source.height);
    if (loadedImage) {
      const scale = Math.max(source.width / loadedImage.naturalWidth, source.height / loadedImage.naturalHeight);
      const w = loadedImage.naturalWidth * scale;
      const h = loadedImage.naturalHeight * scale;
      sampling.drawImage(loadedImage, (source.width - w) / 2, (source.height - h) / 2, w, h);
    } else {
      // Optional monogram fallback for future source configurations without a photo.
      sampling.fillStyle = '#fff';
      sampling.textAlign = 'center';
      sampling.textBaseline = 'middle';
      sampling.font = 'bold 226px Georgia, serif';
      sampling.fillText('K', 108, 105);
      sampling.font = 'normal 242px Georgia, serif';
      sampling.fillText('L', 143, 218);
    }
    pixels = sampling.getImageData(0, 0, source.width, source.height).data;
    rebuild();
  }

  function rebuild() {
    if (isDotArtwork && loadedImage) {
      draw(performance.now());
      schedule();
      return;
    }
    if (!pixels || !width || !height) return;
    particles = [];
    const columns = Math.min(98, Math.max(45, Math.floor(width / 6.5)));
    const rows = Math.round(columns * source.height / source.width);
    const areaW = Math.min(width * 0.95, height * source.width / source.height);
    const areaH = areaW * source.height / source.width;
    const offsetX = (width - areaW) / 2;
    const offsetY = (height - areaH) / 2;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < columns; col += 1) {
        const sx = Math.min(source.width - 1, Math.round(col / (columns - 1) * source.width));
        const sy = Math.min(source.height - 1, Math.round(row / (rows - 1) * source.height));
        const i = (sy * source.width + sx) * 4;
        const alpha = pixels[i + 3] / 255;
        if (alpha < 0.15) continue;
        const light = (pixels[i] * 0.2126 + pixels[i + 1] * 0.7152 + pixels[i + 2] * 0.0722) / 255;
        const random = Math.abs(Math.sin(col * 127.1 + row * 311.7));
        const strength = (loadedImage ? Math.pow(light, 0.85) : 0.38 + random * 0.6) * alpha;
        if (strength < 0.075) continue;
        particles.push({
          x: offsetX + col / (columns - 1) * areaW,
          y: offsetY + row / (rows - 1) * areaH,
          strength, random, row,
          radius: 0.45 + strength * Math.min(1.2, areaW / columns * 0.2),
        });
      }
    }
    draw(performance.now());
    schedule();
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = box.width;
    height = box.height;
    const ratio = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    rebuild();
  }

  function draw(time) {
    context.clearRect(0, 0, width, height);
    if (isDotArtwork && loadedImage) {
      drawArtwork(time);
      canvas.parentElement.classList.add('portrait-ready');
      return;
    }
    context.fillStyle = color;
    const moving = motionEnabled();
    const elapsed = Math.max(0, time - formationStart);
    const progress = moving ? Math.min(1, elapsed / 1250) : 1;
    const settle = 1 - Math.pow(1 - progress, 3);
    const phase = time * 0.00045;
    for (const particle of particles) {
      const { strength, random } = particle;
      let x = particle.x;
      let y = particle.y;
      if (moving) {
        x += Math.sin(particle.row * 0.08 + phase) * (1.8 + (1 - strength) * 2.5);
        y += Math.cos(random * 12 + phase) * 1.6;
        x += (random - 0.5) * width * (1 - settle) * 0.5;
        y += Math.sin(random * 60) * height * (1 - settle) * 0.18;
        if (pointer) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 0 && distance < 110) {
            const push = Math.pow(1 - distance / 110, 2) * 30;
            x += dx / distance * push;
            y += dy / distance * push;
          }
        }
      }
      const shimmer = moving ? 0.88 + Math.sin(random * 40 + phase * 2) * 0.12 : 1;
      context.globalAlpha = Math.min(1, (0.12 + strength * 0.88) * shimmer * (0.3 + settle * 0.7));
      if (random > 0.87) {
        const size = particle.radius * 1.55;
        context.fillRect(x - size / 2, y - size / 2, size, size);
      } else {
        context.beginPath();
        context.arc(x, y, particle.radius, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.globalAlpha = 1;
  }

  function drawArtwork(time) {
    const imageW = loadedImage.naturalWidth;
    const imageH = loadedImage.naturalHeight;
    // Contain the entire portrait: no face or shoulder cropping on narrow views.
    const scale = Math.min(width * 0.98 / imageW, height * 0.98 / imageH);
    const drawnW = imageW * scale;
    const drawnH = imageH * scale;
    const left = (width - drawnW) / 2;
    const top = (height - drawnH) / 2;
    if (!motionEnabled()) {
      context.drawImage(loadedImage, left, top, drawnW, drawnH);
      return;
    }
    const progress = Math.min(1, Math.max(0, time - formationStart) / 1000);
    const settle = 1 - Math.pow(1 - progress, 3);
    const phase = time * 0.00065;
    const strip = Math.max(4, Math.round(imageH / 190));
    context.globalAlpha = 0.7 + settle * 0.3;
    for (let sourceY = 0; sourceY < imageH; sourceY += strip) {
      const sourceH = Math.min(strip, imageH - sourceY);
      const targetY = top + sourceY * scale;
      let displacement = Math.sin(sourceY * 0.014 + phase) * 1.7;
      displacement += Math.sin(sourceY * 0.43) * (1 - settle) * 14;
      if (pointer) {
        const distance = targetY - pointer.y;
        const influence = Math.exp(-distance * distance / 9000);
        displacement += Math.sin(distance * 0.035) * influence * 13;
      }
      context.drawImage(loadedImage, 0, sourceY, imageW, sourceH,
        left + displacement, targetY + Math.sin(phase) * 1.3,
        drawnW, sourceH * scale + 0.25);
    }
    context.globalAlpha = 1;
  }

  function tick(time) {
    animation = null;
    if (!visible || document.hidden || !motionEnabled()) return;
    if (time - previous >= 33) { previous = time; draw(time); }
    schedule();
  }
  function schedule() {
    if (animation === null && visible && !document.hidden && motionEnabled()) animation = requestAnimationFrame(tick);
  }
  function sync() {
    if (animation !== null) cancelAnimationFrame(animation);
    animation = null;
    if (!motionEnabled()) { pointer = null; draw(performance.now()); }
    schedule();
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible) { resize(); draw(performance.now()); }
    sync();
  }).observe(canvas);
  canvas.addEventListener('pointermove', event => {
    if (!motionEnabled() || event.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
  });
  canvas.addEventListener('pointerleave', () => { pointer = null; });
  window.addEventListener('portfolio:motion', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('portfolio:theme', () => {
    color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    draw(performance.now());
  });
  sample();
  resize();
  const imageSource = canvas.dataset.portraitSrc;
  if (imageSource) {
    const image = new Image();
    image.addEventListener('load', () => {
      loadedImage = image;
      formationStart = performance.now();
      if (isDotArtwork) { resize(); draw(performance.now()); schedule(); }
      else sample();
    });
    image.src = imageSource;
  }
}
