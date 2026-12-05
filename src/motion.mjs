// Progressive enhancement: content stays visible if animation APIs are unavailable.
const root = document.documentElement;
const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const control = document.querySelector('.motion-toggle');
const running = new Set();
let navigationTime = -Infinity;
const instantViewport = new WeakSet();
let userPaused = false;
try { userPaused = localStorage.getItem('kevin-portfolio-motion') === 'off'; } catch {}

export const motionEnabled = () => !preference.matches && !userPaused;

export function animateIn(element, frames, options = {}) {
  if (!element || !motionEnabled() || !element.animate) return;
  const animation = element.animate(frames, {
    duration: 720,
    easing: 'cubic-bezier(.16,1,.3,1)',
    fill: 'backwards',
    ...options,
  });
  running.add(animation);
  const clear = () => running.delete(animation);
  animation.addEventListener('finish', clear, { once: true });
  animation.addEventListener('cancel', clear, { once: true });
  return animation;
}

function syncPreference() {
  const enabled = motionEnabled();
  root.dataset.motion = enabled ? 'full' : 'off';
  if (control) {
    control.setAttribute('aria-pressed', String(enabled));
    control.setAttribute('aria-disabled', String(preference.matches));
    const label = preference.matches ? 'Animations paused by your reduced-motion setting'
      : enabled ? 'Pause site animations' : 'Enable site animations';
    control.setAttribute('aria-label', label);
    control.title = label;
  }
  if (!enabled) [...running].forEach(animation => animation.cancel());
  window.dispatchEvent(new Event('portfolio:motion'));
}
control?.addEventListener('click', () => {
  if (preference.matches) return;
  userPaused = !userPaused;
  try { localStorage.setItem('kevin-portfolio-motion', userPaused ? 'off' : 'auto'); } catch {}
  syncPreference();
});
preference.addEventListener('change', syncPreference);
syncPreference();

function revealHeading(heading) {
  if (!motionEnabled()) return;
  // Keep the original emphasis, line breaks, selection, and one readable heading name.
  const readable = heading.cloneNode(true);
  readable.querySelectorAll('[aria-hidden="true"]').forEach(node => node.remove());
  readable.querySelectorAll('br').forEach(node => node.replaceWith(' '));
  heading.setAttribute('aria-label', readable.textContent.replace(/\s+/g, ' ').trim());
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.textContent.trim() && !node.parentElement.closest('[aria-hidden="true"]')) nodes.push(node);
  }
  let index = 0;
  nodes.forEach(node => {
    const fragment = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach(word => {
      if (!word.trim()) { fragment.append(word); return; }
      const mask = document.createElement('span');
      mask.className = 'word-mask';
      mask.setAttribute('aria-hidden', 'true');
      const ink = document.createElement('span');
      ink.className = 'word-ink';
      ink.textContent = word;
      mask.append(ink);
      fragment.append(mask);
      animateIn(ink, [
        { transform: 'translate3d(0,110%,0) rotate(3deg)', opacity: 0 },
        { transform: 'translate3d(0,0,0) rotate(0)', opacity: 1 },
      ], { duration: 650, delay: Math.min(index * 30, 180) });
      index += 1;
    });
    node.replaceWith(fragment);
  });
}

const entranceTargets = [...document.querySelectorAll(
  'h1, h2, .reveal, .hero .eyebrow, .hero-description, .hero-links, .hero-footnote, '
  + '.heading-row > p, .case-summary, .case-metrics > div, .value-grid article, '
  + '.lab-panel, .opensource-grid article, .contact-details, .contact-form, .education-banner'
)];
window.addEventListener('portfolio:navigate', () => {
  navigationTime = performance.now();
  const active = document.querySelector('.app-view.is-active');
  if (!active) return;
  const photos = [...active.querySelectorAll('.photo-wrap, .experience-photo, .about-photo')];
  [...entranceTargets.filter(element => active.contains(element)), ...photos].forEach(element => {
    const box = element.getBoundingClientRect();
    if (box.bottom > 0 && box.top < innerHeight) instantViewport.add(element);
  });
});
if ('IntersectionObserver' in window) {
  const entrance = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      entrance.unobserve(element);
      element.classList.add('is-visible');
      // A tab change shows its first viewport immediately. Scroll entrances
      // further down still animate; motion never acts as a loading screen.
      if (instantViewport.has(element) || performance.now() - navigationTime < 250) return;
      if (element.matches('h1, h2')) { revealHeading(element); return; }
      const stagger = element.matches('.hero-description') ? 180
        : element.matches('.hero-links') ? 290
        : element.matches('.hero-footnote') ? 390
        : element.matches('.project-card, .value-grid article, .opensource-grid article')
          ? [...element.parentElement.children].indexOf(element) % 2 * 100 : 0;
      animateIn(element, [
        { opacity: 0, transform: 'translate3d(0,34px,0)' },
        { opacity: 1, transform: 'translate3d(0,0,0)' },
      ], { duration: 900, delay: stagger });
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -16px 0px' });
  entranceTargets.forEach(element => entrance.observe(element));

  // Expensive and looping artwork runs only when it is in the viewport.
  const artwork = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.target.classList.toggle('is-in-view', entry.isIntersecting));
  }, { rootMargin: '60px' });
  document.querySelectorAll('.project-art, .hero-visual, .signal-strip, .footer-invite, .architecture-flow')
    .forEach(element => artwork.observe(element));

  const images = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      images.unobserve(entry.target);
      if (instantViewport.has(entry.target) || performance.now() - navigationTime < 250) return;
      animateIn(entry.target, [
        { clipPath: 'inset(0 100% 0 0 round 8px)', transform: 'translateY(16px)' },
        { clipPath: 'inset(0 0% 0 0 round 8px)', transform: 'translateY(0)' },
      ], { duration: 1200 });
    });
  }, { threshold: 0.14 });
  document.querySelectorAll('.photo-wrap, .experience-photo, .about-photo').forEach(element => images.observe(element));
}

function pageVisibility() { root.classList.toggle('tab-hidden', document.hidden); }
document.addEventListener('visibilitychange', pageVisibility);
pageVisibility();

// Pointer effects stay inside the artwork and never move a link's hit area.
document.querySelectorAll('.project-cover').forEach(cover => {
  let frame;
  let point;
  function reset() {
    cancelAnimationFrame(frame);
    frame = null;
    cover.style.removeProperty('--tilt-x');
    cover.style.removeProperty('--tilt-y');
    cover.classList.remove('is-tracking');
  }
  cover.addEventListener('pointermove', event => {
    if (!motionEnabled() || !finePointer.matches) return;
    point = { x: event.clientX, y: event.clientY };
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      const box = cover.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (point.x - box.left) / box.width));
      const y = Math.max(0, Math.min(1, (point.y - box.top) / box.height));
      cover.style.setProperty('--tilt-x', `${(0.5 - y) * 7}deg`);
      cover.style.setProperty('--tilt-y', `${(x - 0.5) * 9}deg`);
      cover.style.setProperty('--shine-x', `${x * 100}%`);
      cover.style.setProperty('--shine-y', `${y * 100}%`);
      cover.classList.add('is-tracking');
    });
  });
  cover.addEventListener('pointerleave', reset);
  cover.addEventListener('pointercancel', reset);
  window.addEventListener('portfolio:motion', reset);
  window.addEventListener('portfolio:navigate', reset);
});

// A short, one-shot acknowledgement, also used for tabs and filters in app.mjs.
document.querySelectorAll('.button, .contact-button, .round-link').forEach(button => {
  button.addEventListener('pointerdown', event => {
    if (!motionEnabled()) return;
    const box = button.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'button-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.left = `${event.clientX - box.left}px`;
    ripple.style.top = `${event.clientY - box.top}px`;
    const size = Math.max(box.width, box.height) * 2;
    ripple.style.width = ripple.style.height = `${size}px`;
    button.append(ripple);
    const animation = animateIn(ripple, [
      { opacity: 0.22, transform: 'translate(-50%,-50%) scale(0)' },
      { opacity: 0, transform: 'translate(-50%,-50%) scale(1)' },
    ], { duration: 600 });
    if (animation) {
      animation.addEventListener('finish', () => ripple.remove(), { once: true });
      animation.addEventListener('cancel', () => ripple.remove(), { once: true });
    } else ripple.remove();
  });
});

// A scroll-linked offset adds depth without a permanent animation loop.
const parallaxPhotos = [...document.querySelectorAll('.photo-wrap img, .about-photo img, .experience-photo img')];
let scrollFrame;
function updateDepth() {
  scrollFrame = null;
  parallaxPhotos.forEach(image => {
    const box = image.parentElement.getBoundingClientRect();
    if (!motionEnabled()) { image.style.removeProperty('--photo-offset'); return; }
    if (box.bottom < 0 || box.top > window.innerHeight) return;
    const distance = (box.top + box.height / 2 - window.innerHeight / 2) / window.innerHeight;
    image.style.setProperty('--photo-offset', `${Math.max(-16, Math.min(16, distance * 24))}px`);
  });
}
function queueDepth() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateDepth);
}
window.addEventListener('scroll', queueDepth, { passive: true });
window.addEventListener('resize', queueDepth);
window.addEventListener('portfolio:motion', queueDepth);
window.addEventListener('portfolio:navigate', queueDepth);
queueDepth();

// Cross-document navigation is progressive: ordinary links still work everywhere.
// The browser owns history, focus, scroll restoration, and canceled navigations.
window.addEventListener('pageswap', event => {
  if (!motionEnabled()) event.viewTransition?.skipTransition();
});
window.addEventListener('pagereveal', event => {
  if (!motionEnabled()) event.viewTransition?.skipTransition();
});
