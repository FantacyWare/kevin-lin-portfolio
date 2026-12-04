import { assessDocument, processEvents, assessCanary } from './logic.mjs';
import { motionEnabled, animateIn } from './motion.mjs';

const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
try {
  if (localStorage.getItem('kevin-portfolio-theme') === 'light') root.dataset.theme = 'light';
} catch {}
function updateThemeLabel() {
  themeButton?.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'light' ? 'dark' : 'light'} theme`);
}
updateThemeLabel();
themeButton?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  updateThemeLabel();
  try { localStorage.setItem('kevin-portfolio-theme', root.dataset.theme); } catch {}
  window.dispatchEvent(new Event('portfolio:theme'));
});

const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
function closeMenu() {
  if (!menuButton || !mobileNav) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  mobileNav.hidden = true;
}
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mobileNav.hidden = !open;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
window.matchMedia('(min-width: 841px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

const progress = document.querySelector('.reading-progress');
let scrollQueued = false;
function updateProgress() {
  const height = root.scrollHeight - window.innerHeight;
  if (progress) progress.style.width = `${height > 0 ? Math.min(100, window.scrollY / height * 100) : 0}%`;
  scrollQueued = false;
}
window.addEventListener('scroll', () => {
  if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateProgress); }
}, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

document.querySelectorAll('[role="tablist"]').forEach(tablist => {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  function selectTab(tab, focus = false) {
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) {
        const wasHidden = panel.hidden;
        panel.hidden = !selected;
        if (selected && wasHidden) animateIn(panel, [
          { opacity: 0, transform: 'translateY(16px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 500 });
      }
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); selectTab(tabs[next], true); }
    });
  });
});

const filterButtons = [...document.querySelectorAll('[data-project-filter]')];
const projectCards = [...document.querySelectorAll('[data-category]')];
filterButtons.forEach(button => button.addEventListener('click', () => {
  const selection = button.dataset.projectFilter;
  document.querySelector('.work-gallery .project-grid')?.classList.toggle('is-filtered', selection !== 'all');
  filterButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  let visible = 0;
  projectCards.forEach(card => {
    card.hidden = selection !== 'all' && card.dataset.category !== selection;
    if (!card.hidden) {
      visible += 1;
      card.classList.add('is-visible');
      animateIn(card, [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 550, delay: (visible - 1) * 65 });
    }
  });
  const count = document.querySelector('#project-count');
  if (count) count.textContent = `${visible} case ${visible === 1 ? 'study' : 'studies'}`;
}));

function renderResult(container, result) {
  if (container.dataset.state !== result.state) animateIn(container, [
    { opacity: 0.65, transform: 'translateY(5px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ], { duration: 350 });
  container.dataset.state = result.state;
  container.querySelector('strong').textContent = result.label;
  container.querySelector('p').textContent = result.detail;
}
const confidence = document.querySelector('#document-confidence');
const completeness = document.querySelector('#document-completeness');
const documentResult = document.querySelector('#document-result');
if (confidence && completeness && documentResult) {
  const update = () => {
    document.querySelector('#confidence-value').value = `${confidence.value}%`;
    document.querySelector('#completeness-value').value = `${completeness.value}%`;
    renderResult(documentResult, assessDocument(confidence.value, completeness.value));
  };
  confidence.addEventListener('input', update);
  completeness.addEventListener('input', update);
  update();
}

const processButton = document.querySelector('#process-events');
if (processButton) {
  const batch = [{ id: 'order-104', amount: 42 }, { id: 'order-105', amount: 19 }, { id: 'order-104', amount: 42 }, { id: 'order-106', amount: -1 }];
  let seen = new Set();
  let run = 0;
  const resultsContainer = document.querySelector('#event-results');
  const counter = document.querySelector('#event-counter');
  processButton.addEventListener('click', () => {
    const result = processEvents(batch, seen);
    seen = result.seen;
    run += 1;
    resultsContainer.replaceChildren();
    result.results.forEach(item => {
      const row = document.createElement('div');
      row.className = 'event-result';
      row.dataset.state = item.state;
      const id = document.createElement('code');
      id.textContent = item.id;
      const state = document.createElement('span');
      state.textContent = item.label;
      row.append(id, state);
      resultsContainer.append(row);
    });
    counter.textContent = `Run ${run} · ${seen.size} unique orders applied`;
  });
  document.querySelector('#reset-events').addEventListener('click', () => {
    seen = new Set(); run = 0;
    resultsContainer.textContent = 'Run the batch to inspect validation and duplicate handling.';
    counter.textContent = 'Ready for the first run';
  });
}

const traffic = document.querySelector('#canary-traffic');
const errors = document.querySelector('#canary-errors');
const canaryResult = document.querySelector('#canary-result');
if (traffic && errors && canaryResult) {
  const update = () => {
    document.querySelector('#traffic-value').value = `${traffic.value}%`;
    document.querySelector('#errors-value').value = `${Number(errors.value).toFixed(1)}%`;
    const result = assessCanary(traffic.value, errors.value);
    renderResult(canaryResult, result);
    const counts = canaryResult.querySelector('.canary-counts');
    counts.replaceChildren();
    [[result.exposed, 'sample requests exposed'], [result.affected, 'estimated sample errors']].forEach(([value, label]) => {
      const item = document.createElement('div');
      const number = document.createElement('strong');
      number.textContent = value.toLocaleString();
      const caption = document.createElement('span');
      caption.textContent = label;
      item.append(number, caption);
      counts.append(item);
    });
  };
  traffic.addEventListener('input', update);
  errors.addEventListener('input', update);
  update();
}

let toastTimer;
function notify(message) {
  const toast = document.querySelector('.toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 3500);
}
document.querySelector('#copy-email')?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('kevinlin96@outlook.com');
    notify('Email copied. One less thing to type.');
  } catch { notify('Select and copy the email address above.'); }
});

document.querySelector('#contact-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const subject = `${values.get('topic')} — ${values.get('name')}`;
  const body = `Hi Kevin,\n\n${values.get('message')}\n\nFrom: ${values.get('name')}\nReply to: ${values.get('email')}`;
  window.location.href = `mailto:kevinlin96@outlook.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  document.querySelector('#contact-feedback').textContent = 'Your email app can review and send this draft. You can also use the email link directly.';
});

function initializeGlobe() {
  const canvas = document.querySelector('#hero-globe');
  if (!canvas) return;
  const context = canvas.getContext('2d');
  if (!context) return;
  const nodes = [];
  const count = 950;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - i / (count - 1) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = i * golden;
    nodes.push({ x: Math.cos(angle) * radius, y, z: Math.sin(angle) * radius, size: i % 11 === 0 ? 1.65 : 0.85 });
  }
  let angle = 0.25;
  let pointerX = 0;
  let pointerY = 0;
  let width = 600;
  let height = 600;
  let animation;
  let previous = 0;
  let visible = true;
  let foreground = [225, 240, 208];
  let accent = [197, 245, 130];
  function colors() {
    const light = root.dataset.theme === 'light';
    foreground = light ? [43, 68, 34] : [225, 240, 208];
    accent = light ? [65, 103, 30] : [197, 245, 130];
  }
  colors();
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (!motionEnabled()) draw();
  }
  function project(point) {
    const rotation = angle + pointerX * 0.12;
    const x = point.x * Math.cos(rotation) + point.z * Math.sin(rotation);
    const z = -point.x * Math.sin(rotation) + point.z * Math.cos(rotation);
    const tilt = -0.28 + pointerY * 0.1;
    const y = point.y * Math.cos(tilt) - z * Math.sin(tilt);
    const depth = point.y * Math.sin(tilt) + z * Math.cos(tilt);
    const scale = Math.min(width, height) * 0.345;
    const perspective = 3.4 / (3.4 - depth * 0.25);
    return { x: width * 0.52 + x * scale * perspective, y: height * 0.49 + y * scale * perspective, z: depth };
  }
  function line(points, alpha = 0.15, color = foreground) {
    context.beginPath();
    points.forEach((point, i) => { const p = project(point); if (i === 0) context.moveTo(p.x, p.y); else context.lineTo(p.x, p.y); });
    context.strokeStyle = `rgba(${color.join(',')},${alpha})`;
    context.lineWidth = 0.7;
    context.stroke();
  }
  function draw() {
    context.clearRect(0, 0, width, height);
    for (let latitude = -2; latitude <= 2; latitude += 1) {
      const y = latitude * 0.32;
      const radius = Math.sqrt(1 - y * y);
      const points = [];
      for (let step = 0; step <= 120; step += 1) {
        const phi = step / 120 * Math.PI * 2;
        points.push({ x: Math.cos(phi) * radius, y, z: Math.sin(phi) * radius });
      }
      line(points, 0.12);
    }
    for (let longitude = 0; longitude < 12; longitude += 1) {
      const phi = longitude / 12 * Math.PI * 2;
      const points = [];
      for (let step = 0; step <= 90; step += 1) {
        const theta = step / 90 * Math.PI;
        points.push({ x: Math.sin(theta) * Math.cos(phi), y: Math.cos(theta), z: Math.sin(theta) * Math.sin(phi) });
      }
      line(points, 0.08);
    }
    const projected = nodes.map(node => ({ ...project(node), size: node.size })).sort((a, b) => a.z - b.z);
    projected.forEach(point => {
      const alpha = 0.13 + (point.z + 1) / 2 * 0.72;
      const color = point.size > 1 ? accent : foreground;
      context.fillStyle = `rgba(${color.join(',')},${alpha})`;
      context.beginPath();
      context.arc(point.x, point.y, point.size * (0.65 + (point.z + 1) * 0.3), 0, Math.PI * 2);
      context.fill();
    });
    const route = [];
    for (let step = 0; step <= 120; step += 1) {
      const phi = step / 120 * Math.PI * 2;
      route.push({ x: Math.cos(phi) * 1.13, y: Math.sin(phi) * 0.45, z: Math.sin(phi) * 1.02 });
    }
    line(route, 0.45, accent);
  }
  function frame(time) {
    animation = requestAnimationFrame(frame);
    if (!visible || document.hidden || time - previous < 33) return;
    previous = time;
    angle += 0.0025;
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const visibility = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; });
  visibility.observe(canvas);
  canvas.addEventListener('pointermove', event => {
    if (!motionEnabled()) return;
    const rect = canvas.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) / rect.width - 0.5;
    pointerY = (event.clientY - rect.top) / rect.height - 0.5;
  });
  canvas.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });
  window.addEventListener('portfolio:theme', () => { colors(); draw(); });
  window.addEventListener('portfolio:motion', () => {
    cancelAnimationFrame(animation);
    pointerX = 0; pointerY = 0;
    if (!motionEnabled()) draw(); else animation = requestAnimationFrame(frame);
  });
  resize(); draw();
  if (motionEnabled()) animation = requestAnimationFrame(frame);
}
initializeGlobe();
